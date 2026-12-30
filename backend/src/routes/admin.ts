import { Router } from 'express';
import { and, desc, eq, sql } from 'drizzle-orm';
import { db } from '../db';
import { applications, blogPosts, companies, jobs } from '../db/schema';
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

adminRouter.get('/applications', async (req, res) => {
  const jobId = typeof req.query.jobId === 'string' ? req.query.jobId : undefined;
  const status = typeof req.query.status === 'string' ? req.query.status : undefined;
  const conditions = [] as any[];
  if (jobId) conditions.push(eq(applications.jobId, jobId));
  if (status) conditions.push(eq(applications.status, status));
  const where = conditions.length ? and(...conditions) : undefined;

  const rows = await db
    .select({
      application: applications,
      job: { id: jobs.id, title: jobs.title, slug: jobs.slug },
      company: { id: companies.id, name: companies.name },
    })
    .from(applications)
    .innerJoin(jobs, eq(applications.jobId, jobs.id))
    .innerJoin(companies, eq(jobs.companyId, companies.id))
    .where(where)
    .orderBy(desc(applications.createdAt))
    .limit(300);

  res.json({ data: rows.map((r) => ({ ...r.application, job: r.job, company: r.company })) });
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
