const jwt = require('jsonwebtoken');
const CostumError = require('../utils/CostumError');

const JWT_SECRET = process.env.JWT_SECRET;

module.exports = (req,res,next)=> {
    if (!JWT_SECRET || !JWT_SECRET.trim()) {
        return next(new CostumError('JWT_SECRET yapılandırılmamış.', 500));
    }

    const authHeader = req.header('Authorization');

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Erişim reddedildi. Geçerli bir token bulunamadı.' });
  }
  const token = authHeader.split(' ')[1];

  try{
    const decoded = jwt.verify(token,JWT_SECRET);
    req.user = decoded;

    next();
  } catch (error) {
    return res.status(401).json({ error: 'Geçersiz veya süresi dolmuş token.' });
  }
};
  
