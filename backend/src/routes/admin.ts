import { Router } from 'express';
import { desc, eq, sql } from 'drizzle-orm';
import { db } from '../db';
import { blogPosts, companies, jobs } from '../db/schema';
import { requireAdmin } from '../middleware/auth';

export const adminRouter = Router();

adminRouter.use(requireAdmin);

adminRouter.get('/jobs', async (_req, res) => {
  const rows = await db
    .select({
      job: jobs,
      company: { id: companies.id, name: companies.name, slug: companies.slug, logoUrl: companies.logoUrl },
    })
    .from(jobs)
    .innerJoin(companies, eq(jobs.companyId, companies.id))
    .orderBy(desc(jobs.createdAt))
    .limit(200);

  res.json({ data: rows.map((r) => ({ ...r.job, company: r.company })) });
});

adminRouter.get('/blog', async (_req, res) => {
  const rows = await db.select().from(blogPosts).orderBy(desc(blogPosts.createdAt)).limit(200);
  res.json({ data: rows });
});

adminRouter.get('/stats', async (_req, res) => {
  const [jobCounts] = await db.select({
    total: sql<number>`cast(count(*) as int)`,
    published: sql<number>`cast(count(*) filter (where ${jobs.status} = 'published') as int)`,
    draft: sql<number>`cast(count(*) filter (where ${jobs.status} = 'draft') as int)`,
  }).from(jobs);
  const [companyCounts] = await db.select({ total: sql<number>`cast(count(*) as int)` }).from(companies);
  const [postCounts] = await db.select({
    total: sql<number>`cast(count(*) as int)`,
    published: sql<number>`cast(count(*) filter (where ${blogPosts.status} = 'published') as int)`,
    draft: sql<number>`cast(count(*) filter (where ${blogPosts.status} = 'draft') as int)`,
  }).from(blogPosts);

  res.json({ data: { jobs: jobCounts, companies: companyCounts, posts: postCounts } });
});
