import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import dotenv from 'dotenv';

dotenv.config();

// Import DB to establish connections on startup
import './config/db';

import authRoutes     from './routes/auth.routes';
import dashboardRoutes from './routes/dashboard.routes';
import crmRoutes      from './routes/crm.routes';
import lmsRoutes      from './routes/lms.routes';
import mediaRoutes    from './routes/media.routes';
import financeRoutes  from './routes/finance.routes';
import auditRoutes    from './routes/audit.routes';

const app = express();

// CORS
app.use(
  cors({
    origin: process.env.FRONTEND_URL
      ? process.env.FRONTEND_URL.split(',')
      : ['http://localhost:3000', 'http://localhost:3001', 'http://localhost:3002', 'http://localhost:3003'],
    credentials: true,
  })
);

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Logging
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Health check
app.get('/health', (_req, res) => {
  res.json({ success: true, message: 'Root ERP API is running', timestamp: new Date() });
});

// Routes
app.use('/api/auth',      authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/crm',       crmRoutes);
app.use('/api/lms',       lmsRoutes);
app.use('/api/media',     mediaRoutes);
app.use('/api/finance',   financeRoutes);
app.use('/api/audit',     auditRoutes);

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// Global error handler
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('[Error]', err);
  res.status(err.status || 500).json({ success: false, message: err.message || 'Internal server error' });
});

export default app;
