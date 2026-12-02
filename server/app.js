// External Module
import express from 'express';
import helmet from 'helmet'
import cors from 'cors'
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv'
dotenv.config();

// Local Module
import connectDB from './config/db.js';
import authRouter from './routes/authRouter.js';
import { errorHandler, pageNotFound } from './middleware/errorMiddleware.js';

const app = express();

// Security Header
app.use(helmet());

// Frontend Connection
app.use(cors({
  origin: process.env.CLIENT_URL,
  credentials: true
}));

// Parser Request Data
app.use(express.json({limit: "1mb"}));
app.use(express.urlencoded({extended: true, limit: "1mb"}));

// Read Cookies
app.use(cookieParser());

// General API rate limiting
app.use("/api", rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 200,
  standardHeaders: "draft-8",
  legacyHeaders: false,
}));

// Authentication Routes
app.use("/api/auth", authRouter);

// Error Handling
app.use(pageNotFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server is running on http://localhost:${PORT}`);
    });    
  } catch (error) {
    console.error("Server startup failed:",error.message);
    process.exit(1);
  }
}

startServer();