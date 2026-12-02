const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validate');
const { aiChatSchema } = require('../validations/aiValidation');
const { sohbetEt } = require('../controller/aiController');
const { aiLimiter } = require('../middleware/rateLimiter');

router.use(authMiddleware);

router.post('/chat', aiLimiter, validate(aiChatSchema), sohbetEt);

module.exports = router;