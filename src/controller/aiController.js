const aiService = require('../services/aiService');
const asyncHandler = require('../utils/asyncHandler');

exports.sohbetEt = asyncHandler(async (req, res, next) => {
  const sonuc = await aiService.chatWithAssistant({
    userID: req.user.userId,
    message: req.body.message,
    history: req.body.history,
  });

  res.status(200).json({
    success: true,
    cevap: sonuc.reply,
    kullanilanAraclar: sonuc.toolsUsed,
    toplamToken: sonuc.totalTokens,
  });
});