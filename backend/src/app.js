import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import manufacturerRoutes from './routes/manufacturerRoutes.js';
import instrumentRoutes from './routes/instrumentRoutes.js';
import calculationRoutes from './routes/calculationRoutes.js';
import evaluationRoutes from './routes/evaluationRoutes.js';
import authRoutes from './routes/authRoutes.js';
import attachmentRoutes from './routes/attachmentRoutes.js';
import ruleConfigRoutes from './routes/ruleConfigRoutes.js';
import errorHandler from './middleware/errorHandler.js';

import path from 'path';

const app = express();

// 1. Security Headers (configured to allow PDF viewing & downloads)
app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

// 2. Request Logging (skip during test runs)
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
}

// 3. Rate Limiting (100 requests per 15 mins)
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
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

// 5. Body Parsing (5mb for attachments/photos)
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true, limit: '5mb' }));

// 6. Static File Serving for Generated Reports & Uploads
const reportsDir = path.resolve(process.cwd(), 'uploads', 'reports');
const uploadsDir = path.resolve(process.cwd(), 'uploads');
app.use('/reports', express.static(reportsDir));
app.use('/uploads', express.static(uploadsDir));

// 7. API Routes
app.use('/api/auth', authRoutes);
app.use('/api/manufacturers', manufacturerRoutes);
app.use('/api/instruments', instrumentRoutes);
app.use('/api/evaluations', evaluationRoutes);
app.use('/api/compliance', ruleConfigRoutes);
app.use('/api', attachmentRoutes);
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
