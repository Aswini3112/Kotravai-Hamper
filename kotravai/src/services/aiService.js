import api, { simulateDelay, IS_DEMO_MODE } from './api'
import { aiRecommendations, chatDemoResponses } from '../data/mockAiResponses'
import { normaliseProduct } from './productService'

// ── Normalise an AI recommendation from the FastAPI service ──────────────────
// Backend returns products with _id, basePrice, stockQuantity
function normaliseRec(rec) {
  if (!rec) return null
  return {
    ...rec,
    id: rec.id || rec._id,
    products: (rec.products || []).map(p => ({
      ...p,
      id:    p._id || p.id,
      price: p.basePrice ?? p.price ?? 0,
      qty:   p.qty ?? 1,
    })),
  }
}

export const aiService = {
  async getRecommendations(requirements) {
    if (IS_DEMO_MODE) {
      await simulateDelay(2000)
      return aiRecommendations
    }
    const { data } = await api.post('/ai/recommend', {
      budget:            Number(requirements.budget) || 1200,
      quantity:          Number(requirements.quantity) || 50,
      occasion:          requirements.occasion || 'General',
      recipientType:     requirements.recipient || requirements.recipientType || 'employee',
      preferredCategory: requirements.category !== 'All Categories' ? requirements.category : null,
      sustainability:    requirements.sustainability?.includes('90%') || false,
      description:       requirements.notes || null,
    })
    const recs = data.data?.recommendations || []
    return recs.map(normaliseRec)
  },

  async generateHampers(requirements) {
    if (IS_DEMO_MODE) {
      await simulateDelay(2500)
      return aiRecommendations.slice(0, 2)
    }
    const { data } = await api.post('/ai/generate-hampers', {
      budget:            Number(requirements.budget) || 1200,
      quantity:          Number(requirements.quantity) || 50,
      occasion:          requirements.occasion || 'General',
      recipientType:     requirements.recipient || requirements.recipientType || 'employee',
      preferredCategory: requirements.category !== 'All Categories' ? requirements.category : null,
      sustainability:    requirements.sustainability?.includes('90%') || false,
      description:       requirements.notes || null,
    })
    const hampers = data.data?.hampers || []
    return hampers.map(normaliseRec)
  },

  async chat(message, history = []) {
    if (IS_DEMO_MODE) {
      await simulateDelay(1500)
      const msg = message.toLowerCase()
      if (msg.includes('hello') || msg.includes('hi') || msg.includes('hey')) {
        return chatDemoResponses.greet
      }
      if (msg.includes('budget') || msg.includes('₹') || msg.includes('price') || msg.includes('cost')) {
        return chatDemoResponses.budget(1200, 100)
      }
      if (msg.includes('diwali') || msg.includes('festival') || msg.includes('occasion')) {
        return chatDemoResponses.occasion('festive')
      }
      if (msg.includes('product') || msg.includes('what') || msg.includes('show')) {
        return chatDemoResponses.products
      }
      return chatDemoResponses.default
    }
    const { data } = await api.post('/ai/chat', { message, history })
    // Backend returns: data.data.response
    return data.data?.response || data.data?.message || 'I could not process that request. Please try again.'
  },

  async getSustainabilityScores(productIds) {
    if (IS_DEMO_MODE) {
      await simulateDelay(1000)
      return {}
    }
    const { data } = await api.post('/ai/sustainability-score', { productIds })
    const scores = data.data?.scores || []
    return Object.fromEntries(scores.map(s => [s.productId, s.score]))
  },
}
