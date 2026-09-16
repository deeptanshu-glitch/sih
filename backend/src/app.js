import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import manufacturerRoutes from './routes/manufacturerRoutes.js';
import instrumentRoutes from './routes/instrumentRoutes.js';
import calculationRoutes from './routes/calculationRoutes.js';
import evaluationRoutes from './routes/evaluationRoutes.js';
import errorHandler from './middleware/errorHandler.js';

const app = express();

// 1. Security Headers
app.use(helmet());

// 2. Request Logging (skip during test runs)
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
}

// 3. Rate Limiting (100 requests per 15 mins)
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: 'Too many requests from this IP, please try again after 15 minutes',
  },
});
app.use('/api/', apiLimiter);

// 4. CORS Configuration
const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(',').map((origin) => origin.trim())
  : '*';

app.use(
  cors({
    origin: allowedOrigins,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// 5. Body Parsing with payload size limit (10kb)
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// 6. Routes
app.use('/api/manufacturers', manufacturerRoutes);
app.use('/api/instruments', instrumentRoutes);
app.use('/api/evaluations', evaluationRoutes);
app.use('/api', calculationRoutes);

// 7. Health Check Endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    message: 'NAWI Master Data Service Operational',
    environment: process.env.NODE_ENV || 'development',
    timestamp: new Date().toISOString(),
  });
});

// 8. 404 Handler
app.use((req, res) => {
  res.status(404).json({ success: false, error: 'Route not found' });
});

// 9. Central Error Handling Middleware
app.use(errorHandler);

export default app;
