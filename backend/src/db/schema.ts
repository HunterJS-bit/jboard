import {
  pgTable,
  uuid,
  varchar,
  text,
  boolean,
  timestamp,
  integer,
  jsonb,
  index,
} from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';

export const companies = pgTable('companies', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 150 }).notNull(),
  slug: varchar('slug', { length: 150 }).notNull().unique(),
  websiteUrl: text('website_url'),
  contactEmail: varchar('contact_email', { length: 255 }).notNull(),
  logoUrl: text('logo_url'),
  isVerified: boolean('is_verified').default(false).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const jobs = pgTable(
  'jobs',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    companyId: uuid('company_id')
      .notNull()
      .references(() => companies.id, { onDelete: 'cascade' }),
    title: varchar('title', { length: 150 }).notNull(),
    slug: varchar('slug', { length: 180 }).notNull().unique(),

    // Core Niche Categorization
    roleCategory: varchar('role_category', { length: 50 }).notNull(), // 'fde', 'node_backend', 'aws_cloud', 'solutions_arch'
    contractType: varchar('contract_type', { length: 30 }).notNull(), // 'contract', 'b2b', 'full_time_remote'
    seniority: varchar('seniority', { length: 30 }).notNull(), // 'mid', 'senior', 'lead'

    // Remote & Timezone Filtering
    timezoneRegion: varchar('timezone_region', { length: 50 }).notNull(), // 'global_async', 'cet_overlap', 'us_east_overlap', 'americas'
    travelRequired: varchar('travel_required', { length: 50 }).default('none').notNull(), // 'none', 'occasional', 'frequent'

    // Location (for display/filtering)
    location: varchar('location', { length: 150 }),
    country: varchar('country', { length: 100 }),

    // Compensation
    salaryMin: integer('salary_min'),
    salaryMax: integer('salary_max'),
    rateUnit: varchar('rate_unit', { length: 15 }).default('year').notNull(), // 'year', 'hour', 'day'
    currency: varchar('currency', { length: 3 }).default('USD').notNull(),

    // Technical Tags (Fast filtering with GIN index)
    awsServices: text('aws_services')
      .array()
      .default(sql`'{}'::text[]`)
      .notNull(),
    techStack: text('tech_stack')
      .array()
      .default(sql`'{}'::text[]`)
      .notNull(),

    // Content & Application
    descriptionMd: text('description_md').notNull(),
    applyUrl: text('apply_url'),
    applyEmail: varchar('apply_email', { length: 255 }),

    // Monetization & Lifecycle
    status: varchar('status', { length: 20 }).default('draft').notNull(), // 'draft', 'published', 'expired', 'archived'
    tier: varchar('tier', { length: 20 }).default('standard').notNull(), // 'standard', 'featured', 'pinned'
    isCurated: boolean('is_curated').default(false).notNull(),
    stripeSession: varchar('stripe_session', { length: 255 }),
    publishedAt: timestamp('published_at', { withTimezone: true }),
    expiresAt: timestamp('expires_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('jobs_status_published_idx').on(table.status, table.publishedAt),
    index('jobs_company_idx').on(table.companyId),
    index('jobs_role_category_idx').on(table.roleCategory),
    index('jobs_timezone_region_idx').on(table.timezoneRegion),
    index('jobs_contract_type_idx').on(table.contractType),
    index('jobs_seniority_idx').on(table.seniority),
    index('jobs_aws_services_gin').using('gin', table.awsServices),
    index('jobs_tech_stack_gin').using('gin', table.techStack),
  ],
);

export const adminUsers = pgTable('admin_users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  name: varchar('name', { length: 120 }).default('Admin').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const applications = pgTable(
  'applications',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    jobId: uuid('job_id').notNull().references(() => jobs.id, { onDelete: 'cascade' }),
    name: varchar('name', { length: 120 }).notNull(),
    email: varchar('email', { length: 255 }).notNull(),
    resumeUrl: text('resume_url'),
    coverNote: text('cover_note'),
    status: varchar('status', { length: 30 }).default('new').notNull(), // 'new', 'reviewed', 'shortlisted', 'rejected'
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('applications_job_idx').on(table.jobId),
    index('applications_status_idx').on(table.status),
    index('applications_created_idx').on(table.createdAt),
  ],
);

export const blogPosts = pgTable(
  'blog_posts',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    title: varchar('title', { length: 180 }).notNull(),
    slug: varchar('slug', { length: 200 }).notNull().unique(),
    excerpt: text('excerpt'),
    contentMd: text('content_md').notNull(),
    coverImageUrl: text('cover_image_url'),
    category: varchar('category', { length: 80 }).default('General').notNull(),
    authorName: varchar('author_name', { length: 120 }).default('Admin').notNull(),
    status: varchar('status', { length: 20 }).default('draft').notNull(), // 'draft', 'published'
    publishedAt: timestamp('published_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('blog_posts_status_published_idx').on(table.status, table.publishedAt),
    index('blog_posts_slug_idx').on(table.slug),
  ],
);

export type Company = typeof companies.$inferSelect;
export type NewCompany = typeof companies.$inferInsert;
export type Job = typeof jobs.$inferSelect;
export type NewJob = typeof jobs.$inferInsert;
export type AdminUser = typeof adminUsers.$inferSelect;
export type BlogPost = typeof blogPosts.$inferSelect;
export type NewBlogPost = typeof blogPosts.$inferInsert;

export type Application = typeof applications.$inferSelect;
export type NewApplication = typeof applications.$inferInsert;
