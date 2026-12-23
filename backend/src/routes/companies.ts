import { Router } from 'express';
import { z } from 'zod';
import { desc, eq, ilike } from 'drizzle-orm';
import { db } from '../db';
import { companies } from '../db/schema';
import { requireAdmin } from '../middleware/auth';
import { slugify } from '../utils/slug';

export const companiesRouter = Router();

companiesRouter.get('/', async (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q : undefined;
  const where = q ? ilike(companies.name, `%${q}%`) : undefined;
  const rows = await db.select().from(companies).where(where).orderBy(desc(companies.createdAt)).limit(100);
  res.json({ data: rows });
});

companiesRouter.get('/:slug', async (req, res) => {
  const [row] = await db.select().from(companies).where(eq(companies.slug, req.params.slug)).limit(1);
  if (!row) return res.status(404).json({ error: 'Company not found' });
  res.json({ data: row });
});

const companySchema = z.object({
  name: z.string().min(2).max(150),
  slug: z.string().max(150).optional(),
  websiteUrl: z.string().url().optional().nullable().or(z.literal('')),
  contactEmail: z.string().email(),
  logoUrl: z.string().url().optional().nullable().or(z.literal('')),
  isVerified: z.boolean().optional(),
});

companiesRouter.post('/', requireAdmin, async (req, res) => {
  const parsed = companySchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid payload', details: parsed.error.flatten() });
  }
  const data = parsed.data;
  const slug = data.slug?.trim() ? slugify(data.slug) : slugify(data.name);

  const [created] = await db
    .insert(companies)
    .values({
      name: data.name,
      slug,
      websiteUrl: data.websiteUrl || null,
      contactEmail: data.contactEmail,
      logoUrl: data.logoUrl || null,
      isVerified: data.isVerified ?? false,
    })
    .returning();

  res.status(201).json({ data: created });
});
