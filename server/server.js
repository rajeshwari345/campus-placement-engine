import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { clerkMiddleware } from '@clerk/express';

import { errorHandler } from './middleware/errorHandler.js';
import { hasServiceKey, supabase } from './config/supabase.js';
import { isClerkConfigured } from './middleware/auth.js';

// Route imports
import authRoutes from './routes/authRoutes.js';
import studentRoutes from './routes/studentRoutes.js';
import companyRoutes from './routes/companyRoutes.js';
import jobRoutes from './routes/jobRoutes.js';
import applicationRoutes from './routes/applicationRoutes.js';
import interviewRoutes from './routes/interviewRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import reportRoutes from './routes/reportRoutes.js';

dotenv.config();

const app = express();

// Security Middleware
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

// CORS setup
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  process.env.CLIENT_URL,
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin) || origin.endsWith('.vercel.app')) {
        return callback(null, true);
      }
      callback(new Error('Blocked by CORS policy'));
    },
    credentials: true,
  })
);

// Rate Limiter
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 1000,
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again after 15 minutes',
  },
});
app.use('/api', limiter);

// Body Parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Clerk Authentication Middleware (parses Bearer session JWTs globally)
if (isClerkConfigured) {
  app.use(clerkMiddleware());
  console.log('[Clerk] Middleware initialized for session JWT verification.');
} else {
  console.warn(
    '[Clerk] Warning: CLERK_PUBLISHABLE_KEY or CLERK_SECRET_KEY missing in server/.env. Protected routes will return 503 until configured.'
  );
}

// Health Check API
app.get('/api/health', async (req, res) => {
  let dbConnected = false;
  if (supabase) {
    try {
      const { error } = await supabase.from('companies').select('id').limit(1);
      dbConnected = !error;
    } catch {
      dbConnected = false;
    }
  }

  res.status(200).json({
    success: true,
    message: 'PlacementCloud API Server is running.',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    integrations: {
      supabaseConfigured: Boolean(supabase),
      supabaseServiceKey: hasServiceKey,
      supabaseConnected: dbConnected,
      clerkConfigured: isClerkConfigured,
    },
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/companies', companyRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/interviews', interviewRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/reports', reportRoutes);

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `API route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Centralized Error Handling Middleware
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log('====================================================');
  console.log(`PlacementCloud API running on port ${PORT}`);
  console.log(`Base API URL: http://localhost:${PORT}/api`);
  console.log(`Health Check: http://localhost:${PORT}/api/health`);
  console.log('====================================================');
});
