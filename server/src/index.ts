import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth';
import orderRoutes from './routes/orders';
import serviceRoutes from './routes/services';
import labRoutes from './routes/labs';
import masterDataRoutes from './routes/masterData';
import notificationRoutes from './routes/notifications';
import { errorHandler } from './middleware/errorHandler';
import { requestLogger } from './middleware/requestLogger';

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(requestLogger);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/labs', labRoutes);
app.use('/api/master-data', masterDataRoutes);
app.use('/api/notifications', notificationRoutes);

// Error handling
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`🚀 SignalQueue server running on port ${PORT}`);
});
