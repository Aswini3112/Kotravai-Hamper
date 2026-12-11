/**
 * AI Controller — proxies every AI request to the Python FastAPI service.
 * Falls back to rule-based responses when the AI service is unreachable.
 *
 * All LLM calls, scoring, and recommendation logic live in ai-service/.
 * This controller only handles:
 *   - JWT auth (via route middleware)
 *   - Saving / retrieving conversation history in MongoDB
 *   - Saving recommendation results in MongoDB
 *   - Forwarding requests to AI service with the internal X-Service-Key header
 */
const axios = require('axios');
const AIConversation = require('../models/AIConversation');
const AIRecommendation = require('../models/AIRecommendation');

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';
const AI_SERVICE_KEY = process.env.AI_SERVICE_KEY || '';

/** Shared axios instance pointing at the Python service. */
const aiClient = axios.create({
  baseURL: AI_SERVICE_URL,
  timeout: 35_000,          // 35 s — Groq can be slow on first call
  headers: {
    'Content-Type': 'application/json',
    'X-Service-Key': AI_SERVICE_KEY,
  },
});

// ─── Helpers ─────────────────────────────────────────────────────────────────

/**
 * Call the AI service with a graceful fallback on network error.
 * @param {string} method  'post' | 'get'
 * @param {string} path    e.g. '/ai/recommend'
 * @param {object} data    request body (for POST)
 * @returns {{ aiData, fromFallback }}
 */
async function callAI(method, path, data = {}) {
  try {
    const response = await aiClient[method](path, data);
    return { aiData: response.data, fromFallback: false };
  } catch (err) {
    const isNetwork =
      err.code === 'ECONNREFUSED' ||
      err.code === 'ENOTFOUND' ||
      err.code === 'ETIMEDOUT' ||
      err.response?.status >= 500;

    if (isNetwork) {
      console.error(`[AI] Service unreachable at ${AI_SERVICE_URL}${path}: ${err.message}`);
      return { aiData: null, fromFallback: true };
    }
    // 4xx — surface as an application error
    throw err;
  }
}

// ─── Feature 1: Recommendations ──────────────────────────────────────────────

exports.getRecommendations = async (req, res, next) => {
  try {
    const {
      budget, quantity, occasion,
      recipientType, preferredCategory,
      sustainability, description,
    } = req.body;

    // Check 24-hour cache first
    const cached = await AIRecommendation.findOne({
      user: req.user._id,
      occasion,
      budget: { $gte: budget * 0.9, $lte: budget * 1.1 },
      createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
    }).populate('recommendations.product');

    if (cached) {
      return res.json({ success: true, data: { recommendations: cached.recommendations, cached: true } });
    }

    // Forward to AI service
    const { aiData, fromFallback } = await callAI('post', '/ai/recommend', {
      budget, quantity, occasion,
      recipientType:     recipientType || 'employee',
      preferredCategory: preferredCategory || null,
      sustainability:    sustainability || false,
      description:       description || null,
    });

    if (fromFallback || !aiData?.success) {
      return res.json({
        success: true,
        data: { recommendations: [], cached: false, fallback: true },
        message: 'AI service unavailable. Please try again shortly.',
      });
    }

    // Persist recommendations
    const saved = await AIRecommendation.create({
      user:            req.user._id,
      occasion,
      budget,
      preferences:     { recipientType, preferredCategory, sustainability },
      recommendations: aiData.recommendations.map(r => ({
        product: r.id,
        score:   r.score,
        reason:  r.reason,
      })),
    });

    return res.json({
      success: true,
      data: {
        recommendations: aiData.recommendations,
        totalFound:       aiData.totalFound,
        appliedFilters:   aiData.appliedFilters,
        cached:           false,
      },
    });
  } catch (err) {
    next(err);
  }
};

// ─── Feature 2: Hamper Generation ────────────────────────────────────────────

exports.generateHampers = async (req, res, next) => {
  try {
    const {
      budget, quantity, occasion,
      recipientType, preferredCategory,
      sustainability, description, customMessage,
    } = req.body;

    const { aiData, fromFallback } = await callAI('post', '/ai/generate-hampers', {
      budget, quantity, occasion,
      recipientType:     recipientType || 'employee',
      preferredCategory: preferredCategory || null,
      sustainability:    sustainability || false,
      description:       description || null,
      customMessage:     customMessage || null,
    });

    if (fromFallback || !aiData?.success) {
      return res.json({
        success: true,
        data: { hampers: [], fallback: true },
        message: 'AI service unavailable. Please try again shortly.',
      });
    }

    return res.json({
      success: true,
      data: {
        hampers:  aiData.hampers,
        occasion: aiData.occasion,
        budget:   aiData.budget,
        quantity: aiData.quantity,
      },
    });
  } catch (err) {
    next(err);
  }
};

// ─── Feature 3: Chat ──────────────────────────────────────────────────────────

exports.chat = async (req, res, next) => {
  try {
    // Frontend sends { message, history } — history is now forwarded to AI service
    const { message, history = [], conversationId, context } = req.body;

    // Load or create conversation record
    let conversation;
    if (conversationId) {
      conversation = await AIConversation.findById(conversationId);
      if (!conversation) {
        return res.status(404).json({ success: false, message: 'Conversation not found' });
      }
      if (conversation.user.toString() !== req.user._id.toString()) {
        return res.status(403).json({ success: false, message: 'Access denied' });
      }
    } else {
      conversation = await AIConversation.create({ user: req.user._id, messages: [] });
    }

    // Append user message to DB record
    conversation.messages.push({ role: 'user', content: message });

    // Build history from DB (more reliable than client-sent history)
    const dbHistory = conversation.messages.slice(-20).map(m => ({   // last 20 turns
      role:    m.role,
      content: m.content,
    }));

    // Forward to AI service — sends full history + optional context
    const { aiData, fromFallback } = await callAI('post', '/ai/chat', {
      message,
      history: dbHistory.slice(0, -1),  // exclude the message we just added
      context: context || null,
    });

    // Choose response text — fix the payload mismatch (old stub used .message, new AI uses .response)
    const responseText = fromFallback
      ? _ruleBasedFallback(message)
      : (aiData?.response || _ruleBasedFallback(message));

    // Persist assistant reply
    conversation.messages.push({ role: 'assistant', content: responseText });
    await conversation.save();

    return res.json({
      success: true,
      data: {
        conversationId:    conversation._id,
        response:          responseText,           // frontend reads data.response
        message:           responseText,           // keep legacy key for compatibility
        extractedContext:  aiData?.extractedContext  || null,
        suggestedProducts: aiData?.suggestedProducts || [],
        timestamp:         new Date(),
        fallback:          fromFallback,
      },
    });
  } catch (err) {
    next(err);
  }
};

// ─── Feature 4: Sustainability Scoring ───────────────────────────────────────

exports.sustainabilityScore = async (req, res, next) => {
  try {
    const { productIds } = req.body;

    if (!Array.isArray(productIds) || productIds.length === 0) {
      return res.status(400).json({ success: false, message: 'productIds array is required' });
    }

    const { aiData, fromFallback } = await callAI('post', '/ai/sustainability-score', {
      productIds,
    });

    if (fromFallback || !aiData?.success) {
      return res.json({
        success: true,
        data: { scores: [], fallback: true },
        message: 'AI service unavailable. Please try again shortly.',
      });
    }

    return res.json({ success: true, data: { scores: aiData.scores } });
  } catch (err) {
    next(err);
  }
};

// ─── Conversation CRUD (unchanged) ───────────────────────────────────────────

exports.getConversations = async (req, res, next) => {
  try {
    const conversations = await AIConversation.find({ user: req.user._id })
      .sort({ updatedAt: -1 })
      .limit(20);
    res.json({ success: true, data: { conversations } });
  } catch (err) { next(err); }
};

exports.getConversation = async (req, res, next) => {
  try {
    const conversation = await AIConversation.findById(req.params.id);
    if (!conversation) {
      return res.status(404).json({ success: false, message: 'Conversation not found' });
    }
    if (conversation.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }
    res.json({ success: true, data: { conversation } });
  } catch (err) { next(err); }
};

exports.deleteConversation = async (req, res, next) => {
  try {
    const conversation = await AIConversation.findById(req.params.id);
    if (!conversation) {
      return res.status(404).json({ success: false, message: 'Conversation not found' });
    }
    if (conversation.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }
    await conversation.deleteOne();
    res.json({ success: true, message: 'Conversation deleted successfully' });
  } catch (err) { next(err); }
};

// ─── Rule-based fallback (when AI service is down) ───────────────────────────

function _ruleBasedFallback(message) {
  const t = message.toLowerCase();
  if (t.includes('budget') || t.includes('₹') || t.includes('price')) {
    return "I can help find gifts within your budget! What's your per-hamper amount and how many do you need?";
  }
  if (t.includes('diwali') || t.includes('festival') || t.includes('occasion')) {
    return "Great occasion to gift! We have festive hampers starting at ₹450. What's your budget and quantity?";
  }
  if (t.includes('eco') || t.includes('sustain') || t.includes('green')) {
    return "We have a full eco-friendly range — bamboo, recycled paper, seed paper, organic cotton. What's your budget?";
  }
  if (t.includes('recommend') || t.includes('suggest') || t.includes('what')) {
    return "Happy to recommend! Share your occasion, budget (₹ per hamper), and quantity and I'll curate options.";
  }
  return "I'm here to help you find perfect corporate gifts. Tell me your occasion, budget, and quantity to get started!";
}
