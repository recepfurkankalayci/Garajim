const express = require('express');
const prisma = require('./database');
const cors = require('cors');
const helmet = require('helmet');
require('dotenv').config({ path: require('path').resolve(__dirname, '..', '.env') });
const { globalLimiter, authLimiter } = require('./middleware/rateLimiter');
const swaggerUi = require('swagger-ui-express');

let swaggerDocument = {};
try {
  swaggerDocument = require('../swagger-output.json');
} catch (error) {
  console.warn('Swagger dosyası bulunamadı. Lütfen "npm run swagger" komutunu çalıştırın.');
}

const { errorHandler } = require('./middleware/errorHandle');
const CostumError = require('./utils/CostumError');
const carsRouter = require('./router/carsRouter');
const careRouter = require('./router/careRouter');
const userRouter = require('./router/userRouter');
const authRoutes = require('./router/authRouter');
const aiRouter = require('./router/aiRouter');


const app = express();
app.set('trust proxy', 1);
const port = process.env.PORT || 3000;;
const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim());
app.use(helmet());
app.use(cors({ origin: allowedOrigins }));
app.use(express.json());

if (process.env.NODE_ENV !== 'production' && Object.keys(swaggerDocument).length > 0) {
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
}

app.get('/health', async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.status(200).json({ status: 'ok', database: 'connected' });
  } catch (error) {
    res.status(503).json({ status: 'error', database: 'disconnected' });
  }
});

app.use(globalLimiter);
app.use(globalLimiter);
app.use('/araclar', carsRouter);
app.use('/bakimlar', careRouter);
app.use('/kullanicilar', userRouter);
app.use('/auth', authLimiter,authRoutes);
app.use('/ai', aiRouter);

app.all('/{*splat}', (req, res, next) => {
    next(new CostumError(`Bu sunucuda ${req.originalUrl} adresi bulunamadı!`, 404));
});


app.use(errorHandler);

if(process.env.NODE_ENV !== "test"){
  app.listen(port, () => {
  console.log(`Sunucu http://localhost:${port} adresinde dinleniyor...`);
});
}

module.exports = app;
