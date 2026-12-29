import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import pinoHttp from 'pino-http';
import { logger } from './utils/logger';
import { errorHandler } from './middleware/errorHandler';
import { healthRouter } from './routes/health';
import { authRouter } from './routes/auth';
import { jobsRouter } from './routes/jobs';
import { companiesRouter } from './routes/companies';
import { adminRouter } from './routes/admin';
import { blogRouter } from './routes/blog';
import { applicationsRouter } from './routes/applications';

const app = express();
const port = Number(process.env.PORT || 4001);

const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:3000')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

app.use(helmet());
app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(pinoHttp({ logger }));

app.get('/', (_req, res) => {
  res.json({ name: 'job-board-api', ok: true });
});

app.use('/api/health', healthRouter);
app.use('/api/auth', authRouter);
app.use('/api/jobs', jobsRouter);
app.use('/api/companies', companiesRouter);
app.use('/api/admin', adminRouter);
app.use('/api/blog', blogRouter);
app.use('/api/applications', applicationsRouter);

app.use(errorHandler);

app.listen(port, () => {
  logger.info({ port }, 'API server listening');
});
