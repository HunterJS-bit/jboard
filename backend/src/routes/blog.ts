import { Router } from 'express';
import { and, desc, eq, ilike, or, sql, SQL } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '../db';
import { blogPosts } from '../db/schema';
import { requireAdmin } from '../middleware/auth';
import { slugify } from '../utils/slug';

export const blogRouter = Router();

const listQuerySchema = z.object({
  q: z.string().optional(),
  category: z.string().optional(),
  status: z.string().optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(50).default(9),
});

blogRouter.get('/', async (req, res) => {
  const parsed = listQuerySchema.safeParse(req.query);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid query', details: parsed.error.flatten() });
  const { q, category, status, page, limit } = parsed.data;

  const conditions: SQL[] = [];
  if (status) conditions.push(eq(blogPosts.status, status));
  else conditions.push(eq(blogPosts.status, 'published'));
  if (q) {
    const like = `%${q}%`;
    conditions.push(or(ilike(blogPosts.title, like), ilike(blogPosts.excerpt, like), ilike(blogPosts.contentMd, like))!);
  }
  if (category) conditions.push(eq(blogPosts.category, category));

  const where = conditions.length ? and(...conditions) : undefined;
  const offset = (page - 1) * limit;

  const rows = await db.select().from(blogPosts).where(where).orderBy(desc(blogPosts.publishedAt), desc(blogPosts.createdAt)).limit(limit).offset(offset);
  const [countRow] = await db.select({ count: sql<number>`cast(count(*) as int)` }).from(blogPosts).where(where);
  const total = countRow?.count ?? 0;
  return res.json({ data: rows, meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) } });
});

blogRouter.get('/:slug', async (req, res) => {
  const slug = String(req.params.slug);
  const [row] = await db.select().from(blogPosts).where(eq(blogPosts.slug, slug)).limit(1);
  if (!row) return res.status(404).json({ error: 'Post not found' });
  return res.json({ data: row });
});

const postSchema = z.object({
  title: z.string().min(3).max(180),
  slug: z.string().max(200).optional(),
  excerpt: z.string().max(500).optional().nullable(),
  contentMd: z.string().min(10),
  coverImageUrl: z.string().url().optional().nullable().or(z.literal('')),
  category: z.string().max(80).default('General'),
  authorName: z.string().max(120).default('Admin'),
  status: z.enum(['draft', 'published']).default('draft'),
});

blogRouter.post('/', requireAdmin, async (req, res) => {
  const parsed = postSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid payload', details: parsed.error.flatten() });
  const data = parsed.data;
  const slug = data.slug?.trim() ? slugify(data.slug) : `${slugify(data.title)}-${Math.random().toString(36).slice(2, 7)}`;
  const now = new Date();
  const [created] = await db.insert(blogPosts).values({
    title: data.title,
    slug,
    excerpt: data.excerpt || null,
    contentMd: data.contentMd,
    coverImageUrl: data.coverImageUrl || null,
    category: data.category || 'General',
    authorName: data.authorName || 'Admin',
    status: data.status,
    publishedAt: data.status === 'published' ? now : null,
    updatedAt: now,
  }).returning();
  return res.status(201).json({ data: created });
});

blogRouter.put('/:id', requireAdmin, async (req, res) => {
  const id = String(req.params.id);
  const parsed = postSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid payload', details: parsed.error.flatten() });
  const [existing] = await db.select().from(blogPosts).where(eq(blogPosts.id, id)).limit(1);
  if (!existing) return res.status(404).json({ error: 'Post not found' });
  const data = parsed.data;
  const nextStatus = data.status ?? existing.status;
  const publishedAt = nextStatus === 'published' && !existing.publishedAt ? new Date() : existing.publishedAt;
  const [updated] = await db.update(blogPosts).set({
    ...data,
    slug: data.slug ? slugify(data.slug) : undefined,
    excerpt: data.excerpt === '' ? null : data.excerpt,
    coverImageUrl: data.coverImageUrl === '' ? null : data.coverImageUrl,
    publishedAt,
    updatedAt: new Date(),
  }).where(eq(blogPosts.id, id)).returning();
  return res.json({ data: updated });
});

blogRouter.delete('/:id', requireAdmin, async (req, res) => {
  const id = String(req.params.id);
  const [deleted] = await db.delete(blogPosts).where(eq(blogPosts.id, id)).returning({ id: blogPosts.id });
  if (!deleted) return res.status(404).json({ error: 'Post not found' });
  return res.json({ ok: true });
});
