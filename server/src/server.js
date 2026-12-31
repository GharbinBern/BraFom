import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import morgan from 'morgan';
import dotenv from 'dotenv';

import User from './models/User.js';
import authRoutes, { DEMO_EMAILS } from './routes/auth.js';
import jobRoutes from './routes/jobs.js';
import bidRoutes from './routes/bids.js';
import reviewRoutes from './routes/reviews.js';
import analyticsRoutes from './routes/analytics.js';

import errorHandler from './middleware/errors.js';
import { refreshOpenJobs, startJobRefreshSchedule } from './jobRefresh.js';

dotenv.config();

if (!process.env.JWT_SECRET) {
  console.error('Missing JWT_SECRET in server/.env. Set a long random string and restart the server.');
  process.exit(1);
}

// Fail fast if MongoDB is unavailable instead of buffering model operations.
mongoose.set('bufferCommands', false);

const app = express();

// Middleware
app.use(morgan('dev'));
app.use(express.json({ limit: '10mb' }));
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3001',
  credentials: true,
}));

// Connect to MongoDB
const mongoUri = process.env.MONGODB_URI;
const hasPlaceholderMongoUri =
  !mongoUri ||
  mongoUri.includes('username:password@') ||
  mongoUri.includes('cluster.mongodb.net');

// Requests share one connection attempt. A failed attempt is retried by the
// next request, so the server recovers by itself once the database is back.
let connecting = null;
let refreshScheduled = false;

function connectDb() {
  if (mongoose.connection.readyState === 1) return Promise.resolve();
  if (!connecting) {
    connecting = mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 8000 })
      .then(() => {
        console.log('Connected to MongoDB');
        refreshOpenJobs();
        if (!refreshScheduled) {
          refreshScheduled = true;
          startJobRefreshSchedule(6);
        }
      })
      .catch((err) => {
        console.warn('⚠ MongoDB connection error:', err.message);
        throw err;
      })
      .finally(() => {
        connecting = null;
      });
  }
  return connecting;
}

if (hasPlaceholderMongoUri) {
  console.warn('⚠ MongoDB URI is not configured. Update server/.env MONGODB_URI with your real Atlas URI or a local URI (mongodb://127.0.0.1:27017/biddown).');
} else {
  connectDb().catch(() => {});
}

const requireDbConnection = async (req, res, next) => {
  try {
    if (hasPlaceholderMongoUri) throw new Error('MONGODB_URI is not configured');
    await connectDb();
  } catch {
    return res.status(503).json({
      error: 'The database is unavailable right now. Please try again in a minute.',
    });
  }
  next();
};

// Routes
app.use('/api/auth', requireDbConnection, authRoutes);
app.use('/api/jobs', requireDbConnection, jobRoutes);
app.use('/api/bids', requireDbConnection, bidRoutes);
app.use('/api/reviews', requireDbConnection, reviewRoutes);
app.use('/api/analytics', requireDbConnection, analyticsRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date() });
});

// Runs a real query. The daily keep-alive job and the login page call this.
app.get('/api/health/db', requireDbConnection, async (req, res) => {
  try {
    const demoUsers = await User.countDocuments({ email: { $in: DEMO_EMAILS } });
    res.json({ status: 'ok', database: 'ok', demoAccounts: demoUsers === DEMO_EMAILS.length });
  } catch {
    res.status(503).json({ status: 'error', database: 'unavailable' });
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Error handler (last middleware)
app.use(errorHandler);

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
  console.log(`BraFom server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV}`);
});
