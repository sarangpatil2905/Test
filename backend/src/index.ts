import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth';
import receiptDraftRouter from './routes/receiptDraft';
import validateRouter from './routes/validate';
import productRouter from './routes/product';
import internalTransferRouter from './routes/internalTransfer';


dotenv.config();

const app = express();
const PORT = process.env.PORT || 8000;

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL,   // e.g., http://localhost:5173
  credentials: true
}));
app.use(express.json());

// Health Check
app.get('/', (req: Request, res: Response) => {
  res.json({ message: 'StockMaster API is Live 🚀' });
});

//Routes
app.use('/api', authRoutes); // Add this line
app.use('/api/operations', receiptDraftRouter);
app.use('/api/operations', validateRouter);
app.use('/api/products', productRouter);
app.use('/api/operations', internalTransferRouter);
// Global Error Handler
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error(err.stack);
  res.status(500).json({
    error: 'Something went wrong!',
    details: err.message
  });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
