import express from 'express';
import morgan from 'morgan';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import swaggerUi from 'swagger-ui-express';
import swaggerJsdoc from 'swagger-jsdoc';
import path from 'path';
import { fileURLToPath } from 'url';
import type { ErrorRequestHandler } from 'express';
import { env } from './config/env.js';

import authRouter from './routes/authRoutes.js';
import userRouter from './routes/userRoutes.js';
import eventRouter from './routes/eventRoutes.js';
import orderRouter from './routes/orderRoutes.js';
import mpesaRouter from './routes/mpesaRoutes.js';
import ticketRouter from './routes/ticketRoutes.js';
import orderAdminRouter from './routes/orderAdminRoutes.js';
import ticketValidationRouter from './routes/ticketValidationRoutes.js';
import adminStatsRouter from './routes/adminStatsRoutes.js';
import affiliateRouter from './routes/affiliateRoutes.js';


const app = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(morgan('combined'));
app.use(express.json());
app.use(cookieParser());

// Resolve __dirname for swagger apis path
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);


// ----- Swagger setup with Bearer auth -----
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Online Ticketing',
      version: '1.0.0',
      description: 'Backend Online ticketing System'
    },
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT'
        }
      }
    },
    // Apply globally (individual routes can override)
    security: [{ bearerAuth: [] }]
  },
  apis: ['./src/routes/*.js']
};
const swaggerSpec = swaggerJsdoc(swaggerOptions);

// Root redirect to docs
app.get('/', (_req, res) => res.redirect('/api-docs'));

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', uptime: process.uptime() });
});

// Mount routes
app.use('/auth', authRouter);
app.use('/users', userRouter);
app.use('/events', eventRouter);
app.use('/orders', orderRouter);
app.use('/mpesa', mpesaRouter);
app.use('/tickets', ticketRouter);            // PDF download
app.use('/tickets', ticketValidationRouter);  // validation/use endpoints
app.use('/admin/orders', orderAdminRouter);
app.use('/admin/stats', adminStatsRouter);
app.use('/', affiliateRouter);

// Swagger UI
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Global error handler (with extra detail in non-production)
const globalErrorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  console.error('Unhandled error:', err);

  const payload: {
    error: string;
    details?: string;
  } = {
    error: 'Internal server error'
  };

  if (env.NODE_ENV !== 'production') {
    payload.details =
      err instanceof Error ? err.message : 'Unknown error';
  }

  res.status(500).json(payload);
};

app.use(globalErrorHandler);

const PORT = env.PORT;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Swagger docs available at http://localhost:${PORT}/api-docs`);
});
