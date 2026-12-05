const logger = require('../utils/logger');

exports.errorHandler = (err,req,res,next)=>{
    const statusCode = err.statusCode||500
    const cause = err.cause?.cause || err.cause;
    const stack = cause
        ? `${err.stack}\nCaused by: ${cause.stack || cause.message || cause}`
        : err.stack;

    logger.error(err.message || "sunucu hatası", {
        statusCode : statusCode,
        method: req.method,
        url : req.originalUrl,
        ip : req.ip,
        userId : req.user ? req.user.userId : 'giriş yapılmamış',
        stack
    });

    res.status(statusCode).json({
        success:false,
        message: err.message || "Sunucu Hatası",
        stack: ['development', 'test'].includes(process.env.NODE_ENV) ? err.stack : undefined,
    });
}
