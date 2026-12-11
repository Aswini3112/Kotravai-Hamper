const express = require('express');
const router = express.Router();
const aiController = require('../controllers/ai.controller');
const { authenticate } = require('../middleware/auth');

// All AI routes require a valid JWT
router.use(authenticate);

// Conversation CRUD
router.get('/conversations',      aiController.getConversations);
router.get('/conversations/:id',  aiController.getConversation);
router.delete('/conversations/:id', aiController.deleteConversation);

// AI features (proxied to Python FastAPI service)
router.post('/recommend',             aiController.getRecommendations);
router.post('/generate-hampers',      aiController.generateHampers);       // was missing
router.post('/chat',                  aiController.chat);
router.post('/sustainability-score',  aiController.sustainabilityScore);   // was missing

module.exports = router;
