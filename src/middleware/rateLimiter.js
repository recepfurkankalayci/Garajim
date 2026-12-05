const rateLimit = require("express-rate-limit");
const AI_RATE_LIMIT = 12;

exports.globalLimiter = rateLimit({
    windowMs: 15*60*1000,
    limit : 100,
    standardHeaders : true,
    legacyHeaders:false,
    message: {
        succes:false,
        mesaj:'çok fazla istek gönderdiniz lütfen 15 dk sonra tekrar deneyiniz'
    }
});

exports.authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, 
  limit: 40, 
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    mesaj: 'Çok fazla giriş denemesi yaptınız, hesabınızın güvenliği için 15 dakika bekleyin.'
  }
});

exports.aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: AI_RATE_LIMIT,
  keyGenerator: (req) => String(req.user.userId),
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    mesaj: 'Dakikalık AI istek sınırına ulaştınız. Lütfen biraz bekleyin.',
  },
});

exports.AI_RATE_LIMIT = AI_RATE_LIMIT;