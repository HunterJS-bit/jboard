import { Router } from 'express';
import { and, desc, eq, sql } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '../db';
import { applications, jobs, companies } from '../db/schema';
import { requireAdmin } from '../middleware/auth';

export const applicationsRouter = Router();

const applySchema = z.object({
  jobId: z.string().uuid(),
  name: z.string().min(2).max(120),
  email: z.string().email().max(255),
  resumeUrl: z.string().url().optional().nullable().or(z.literal('')),
  coverNote: z.string().max(5000).optional().nullable().or(z.literal('')),
});

// Public: submit application
applicationsRouter.post('/', async (req, res) => {
  const parsed = applySchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid payload', details: parsed.error.flatten() });
  const data = parsed.data;

  const [job] = await db.select({ id: jobs.id, status: jobs.status }).from(jobs).where(eq(jobs.id, data.jobId)).limit(1);
  if (!job || job.status !== 'published') return res.status(404).json({ error: 'Job not found or not accepting applications' });

  const [created] = await db.insert(applications).values({
    jobId: data.jobId,
    name: data.name,
    email: data.email.toLowerCase(),
    resumeUrl: data.resumeUrl || null,
    coverNote: data.coverNote || null,
    status: 'new',
  }).returning();

  return res.status(201).json({ data: { id: created.id, status: created.status, createdAt: created.createdAt } });
});

const statusSchema = z.object({
  status: z.enum(['new', 'reviewed', 'shortlisted', 'rejected']),
});

// Admin: update status
applicationsRouter.patch('/:id/status', requireAdmin, async (req, res) => {
  const id = String(req.params.id);
  const parsed = statusSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid payload', details: parsed.error.flatten() });
  const [updated] = await db.update(applications).set({ status: parsed.data.status }).where(eq(applications.id, id)).returning();
  if (!updated) return res.status(404).json({ error: 'Application not found' });
  return res.json({ data: updated });
});
