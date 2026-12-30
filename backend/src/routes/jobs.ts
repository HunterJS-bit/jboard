import { Router } from 'express';
import { z } from 'zod';
import { and, desc, eq, gte, ilike, lte, or, sql, SQL } from 'drizzle-orm';
import { db } from '../db';
import { companies, jobs } from '../db/schema';
import { requireAdmin } from '../middleware/auth';
import { makeJobSlug, slugify } from '../utils/slug';

export const jobsRouter = Router();

const listQuerySchema = z.object({
  q: z.string().optional(),
  location: z.string().optional(),
  roleCategory: z.string().optional(),
  contractType: z.string().optional(),
  seniority: z.string().optional(),
  timezoneRegion: z.string().optional(),
  travelRequired: z.string().optional(),
  tier: z.string().optional(),
  tag: z.string().optional(), // matches aws_services or tech_stack
  salaryMin: z.coerce.number().optional(),
  salaryMax: z.coerce.number().optional(),
  status: z.string().optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(50).default(12),
  sort: z.enum(['newest', 'oldest', 'salary_desc']).default('newest'),
});

jobsRouter.get('/', async (req, res) => {
  const parsed = listQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid query', details: parsed.error.flatten() });
  }

  const {
    q, location, roleCategory, contractType, seniority, timezoneRegion,
    travelRequired, tier, tag, salaryMin, salaryMax, status, page, limit, sort,
  } = parsed.data;

  const conditions: SQL[] = [];

  // Public listing defaults to published only
  if (status) {
    conditions.push(eq(jobs.status, status));
  } else {
    conditions.push(eq(jobs.status, 'published'));
  }

  if (q) {
    const like = `%${q}%`;
    conditions.push(
      or(
        ilike(jobs.title, like),
        ilike(jobs.descriptionMd, like),
        ilike(companies.name, like),
      )!,
    );
  }
  if (location) {
    const like = `%${location}%`;
    conditions.push(or(ilike(jobs.location, like), ilike(jobs.country, like), ilike(jobs.timezoneRegion, like))!);
  }
  if (roleCategory) conditions.push(eq(jobs.roleCategory, roleCategory));
  if (contractType) conditions.push(eq(jobs.contractType, contractType));
  if (seniority) conditions.push(eq(jobs.seniority, seniority));
  if (timezoneRegion) conditions.push(eq(jobs.timezoneRegion, timezoneRegion));
  if (travelRequired) conditions.push(eq(jobs.travelRequired, travelRequired));
  if (tier) conditions.push(eq(jobs.tier, tier));
  if (salaryMin !== undefined) conditions.push(gte(jobs.salaryMax, salaryMin));
  if (salaryMax !== undefined) conditions.push(lte(jobs.salaryMin, salaryMax));
  if (tag) {
    conditions.push(
      or(
        sql`${jobs.awsServices} @> ARRAY[${tag}]::text[]`,
        sql`${jobs.techStack} @> ARRAY[${tag}]::text[]`,
      )!,
    );
  }

  const where = conditions.length ? and(...conditions) : undefined;
  const offset = (page - 1) * limit;

  const orderBy =
    sort === 'oldest'
      ? jobs.publishedAt
      : sort === 'salary_desc'
        ? desc(jobs.salaryMax)
        : desc(jobs.publishedAt);

  const rows = await db
    .select({
      job: jobs,
      company: {
        id: companies.id,
        name: companies.name,
        slug: companies.slug,
        logoUrl: companies.logoUrl,
        websiteUrl: companies.websiteUrl,
        isVerified: companies.isVerified,
      },
    })
    .from(jobs)
    .innerJoin(companies, eq(jobs.companyId, companies.id))
    .where(where)
    .orderBy(orderBy)
    .limit(limit)
    .offset(offset);

  const [countRow] = await db
    .select({ count: sql<number>`cast(count(*) as int)` })
    .from(jobs)
    .innerJoin(companies, eq(jobs.companyId, companies.id))
    .where(where);

  const total = countRow?.count ?? 0;

  return res.json({
    data: rows.map((r) => ({ ...r.job, company: r.company })),
    meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  });
});

jobsRouter.get('/meta/categories', async (_req, res) => {
  const rows = await db
    .select({ roleCategory: jobs.roleCategory, count: sql<number>`cast(count(*) as int)` })
    .from(jobs)
    .where(eq(jobs.status, 'published'))
    .groupBy(jobs.roleCategory);
  res.json({ data: rows });
});

jobsRouter.get('/:slug', async (req, res) => {
  const { slug } = req.params;
  const [row] = await db
    .select({
      job: jobs,
      company: companies,
    })
    .from(jobs)
    .innerJoin(companies, eq(jobs.companyId, companies.id))
    .where(eq(jobs.slug, slug))
    .limit(1);

  if (!row) return res.status(404).json({ error: 'Job not found' });
  return res.json({ data: { ...row.job, company: row.company } });
});

const publicSubmitSchema = z.object({
  company: z.object({
    name: z.string().min(2).max(150),
    websiteUrl: z.string().url().optional().nullable().or(z.literal('')),
    contactEmail: z.string().email(),
    logoUrl: z.string().url().optional().nullable().or(z.literal('')),
  }),
  job: z.object({
    title: z.string().min(3).max(150),
    roleCategory: z.string().min(1).max(50),
    contractType: z.string().min(1).max(30),
    seniority: z.string().min(1).max(30),
    timezoneRegion: z.string().min(1).max(50),
    travelRequired: z.string().max(50).default('none'),
    location: z.string().max(150).optional().nullable(),
    country: z.string().max(100).optional().nullable(),
    salaryMin: z.number().int().nonnegative().optional().nullable(),
    salaryMax: z.number().int().nonnegative().optional().nullable(),
    rateUnit: z.enum(['year', 'hour', 'day']).default('year'),
    currency: z.string().length(3).default('USD'),
    awsServices: z.array(z.string()).default([]),
    techStack: z.array(z.string()).default([]),
    descriptionMd: z.string().min(10),
    applyUrl: z.string().url().optional().nullable().or(z.literal('')),
    applyEmail: z.string().email().optional().nullable().or(z.literal('')),
  }),
});

// Public: employer submits a job for moderation (created as pending)
jobsRouter.post('/submit', async (req, res) => {
  const parsed = publicSubmitSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid payload', details: parsed.error.flatten() });
  const { company: companyInput, job: jobInput } = parsed.data;

  const companySlug = slugify(companyInput.name);
  const [existingCompany] = await db.select().from(companies).where(eq(companies.slug, companySlug)).limit(1);
  const company = existingCompany || (await db.insert(companies).values({
    name: companyInput.name,
    slug: companySlug,
    websiteUrl: companyInput.websiteUrl || null,
    contactEmail: companyInput.contactEmail,
    logoUrl: companyInput.logoUrl || null,
    isVerified: false,
  }).returning())[0];

  const slug = makeJobSlug(jobInput.title, company.name);
  const [created] = await db.insert(jobs).values({
    companyId: company.id,
    title: jobInput.title,
    slug,
    roleCategory: jobInput.roleCategory,
    contractType: jobInput.contractType,
    seniority: jobInput.seniority,
    timezoneRegion: jobInput.timezoneRegion,
    travelRequired: jobInput.travelRequired || 'none',
    location: jobInput.location || null,
    country: jobInput.country || null,
    salaryMin: jobInput.salaryMin ?? null,
    salaryMax: jobInput.salaryMax ?? null,
    rateUnit: jobInput.rateUnit,
    currency: jobInput.currency.toUpperCase(),
    awsServices: jobInput.awsServices,
    techStack: jobInput.techStack,
    descriptionMd: jobInput.descriptionMd,
    applyUrl: jobInput.applyUrl || null,
    applyEmail: jobInput.applyEmail || null,
    status: 'pending',
    tier: 'standard',
    isCurated: false,
    publishedAt: null,
  }).returning();

  return res.status(201).json({ data: { id: created.id, slug: created.slug, status: created.status } });
});

const jobInputSchema = z.object({
  companyId: z.string().uuid(),
  title: z.string().min(3).max(150),
  slug: z.string().max(180).optional(),
  roleCategory: z.string().min(1).max(50),
  contractType: z.string().min(1).max(30),
  seniority: z.string().min(1).max(30),
  timezoneRegion: z.string().min(1).max(50),
  travelRequired: z.string().max(50).default('none'),
  location: z.string().max(150).optional().nullable(),
  country: z.string().max(100).optional().nullable(),
  salaryMin: z.number().int().nonnegative().optional().nullable(),
  salaryMax: z.number().int().nonnegative().optional().nullable(),
  rateUnit: z.enum(['year', 'hour', 'day']).default('year'),
  currency: z.string().length(3).default('USD'),
  awsServices: z.array(z.string()).default([]),
  techStack: z.array(z.string()).default([]),
  descriptionMd: z.string().min(10),
  applyUrl: z.string().url().optional().nullable().or(z.literal('')),
  applyEmail: z.string().email().optional().nullable().or(z.literal('')),
  status: z.enum(['draft', 'pending', 'published', 'expired', 'archived']).default('draft'),
  tier: z.enum(['standard', 'featured', 'pinned']).default('standard'),
  isCurated: z.boolean().default(false),
  expiresAt: z.string().datetime().optional().nullable(),
});

jobsRouter.post('/', requireAdmin, async (req, res) => {
  const parsed = jobInputSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid payload', details: parsed.error.flatten() });
  }

  const data = parsed.data;
  const [company] = await db.select().from(companies).where(eq(companies.id, data.companyId)).limit(1);
  if (!company) return res.status(400).json({ error: 'Company not found' });

  const slug = data.slug?.trim() ? slugify(data.slug) : makeJobSlug(data.title, company.name);
  const now = new Date();

  const [created] = await db
    .insert(jobs)
    .values({
      companyId: data.companyId,
      title: data.title,
      slug,
      roleCategory: data.roleCategory,
      contractType: data.contractType,
      seniority: data.seniority,
      timezoneRegion: data.timezoneRegion,
      travelRequired: data.travelRequired || 'none',
      location: data.location || null,
      country: data.country || null,
      salaryMin: data.salaryMin ?? null,
      salaryMax: data.salaryMax ?? null,
      rateUnit: data.rateUnit,
      currency: data.currency.toUpperCase(),
      awsServices: data.awsServices,
      techStack: data.techStack,
      descriptionMd: data.descriptionMd,
      applyUrl: data.applyUrl || null,
      applyEmail: data.applyEmail || null,
      status: data.status,
      tier: data.tier,
      isCurated: data.isCurated,
      publishedAt: data.status === 'published' ? now : null,
      expiresAt: data.expiresAt ? new Date(data.expiresAt) : null,
    })
    .returning();

  return res.status(201).json({ data: created });
});

const statusOnlySchema = z.object({
  status: z.enum(['draft', 'pending', 'published', 'expired', 'archived']),
});

jobsRouter.patch('/:id/status', requireAdmin, async (req, res) => {
  const id = String(req.params.id);
  const parsed = statusOnlySchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid payload', details: parsed.error.flatten() });
  const [existing] = await db.select().from(jobs).where(eq(jobs.id, id)).limit(1);
  if (!existing) return res.status(404).json({ error: 'Job not found' });
  const publishedAt = parsed.data.status === 'published' && !existing.publishedAt ? new Date() : existing.publishedAt;
  const [updated] = await db.update(jobs).set({ status: parsed.data.status, publishedAt }).where(eq(jobs.id, id)).returning();
  return res.json({ data: updated });
});

jobsRouter.put('/:id', requireAdmin, async (req, res) => {
  const id = String(req.params.id);
  const parsed = jobInputSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid payload', details: parsed.error.flatten() });
  }

  const [existing] = await db.select().from(jobs).where(eq(jobs.id, id)).limit(1);
  if (!existing) return res.status(404).json({ error: 'Job not found' });

  const data = parsed.data;
  const nextStatus = data.status ?? existing.status;
  const publishedAt =
    nextStatus === 'published' && !existing.publishedAt ? new Date() : existing.publishedAt;

  const [updated] = await db
    .update(jobs)
    .set({
      ...data,
      slug: data.slug ? slugify(data.slug) : undefined,
      currency: data.currency ? data.currency.toUpperCase() : undefined,
      applyUrl: data.applyUrl === '' ? null : data.applyUrl,
      applyEmail: data.applyEmail === '' ? null : data.applyEmail,
      expiresAt: data.expiresAt ? new Date(data.expiresAt) : undefined,
      publishedAt,
    })
    .where(eq(jobs.id, id))
    .returning();

  return res.json({ data: updated });
});

jobsRouter.delete('/:id', requireAdmin, async (req, res) => {
  const id = String(req.params.id);
  const [deleted] = await db.delete(jobs).where(eq(jobs.id, id)).returning({ id: jobs.id });
  if (!deleted) return res.status(404).json({ error: 'Job not found' });
  return res.json({ ok: true });
});
