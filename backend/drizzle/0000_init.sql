CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS companies (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name            VARCHAR(150) NOT NULL,
    slug            VARCHAR(150) UNIQUE NOT NULL,
    website_url     TEXT,
    contact_email   VARCHAR(255) NOT NULL,
    logo_url        TEXT,
    is_verified     BOOLEAN DEFAULT FALSE NOT NULL,
    created_at      TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE TABLE IF NOT EXISTS jobs (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id      UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    title           VARCHAR(150) NOT NULL,
    slug            VARCHAR(180) UNIQUE NOT NULL,

    -- Core Niche Categorization
    role_category   VARCHAR(50) NOT NULL,
    contract_type   VARCHAR(30) NOT NULL,
    seniority       VARCHAR(30) NOT NULL,

    -- Remote & Timezone Filtering
    timezone_region VARCHAR(50) NOT NULL,
    travel_required VARCHAR(50) DEFAULT 'none' NOT NULL,

    -- Location
    location        VARCHAR(150),
    country         VARCHAR(100),

    -- Compensation
    salary_min      INTEGER,
    salary_max      INTEGER,
    rate_unit       VARCHAR(15) DEFAULT 'year' NOT NULL,
    currency        VARCHAR(3) DEFAULT 'USD' NOT NULL,

    -- Technical Tags
    aws_services    TEXT[] DEFAULT '{}'::text[] NOT NULL,
    tech_stack      TEXT[] DEFAULT '{}'::text[] NOT NULL,

    -- Content & Application
    description_md  TEXT NOT NULL,
    apply_url       TEXT,
    apply_email     VARCHAR(255),

    -- Monetization & Lifecycle
    status          VARCHAR(20) DEFAULT 'draft' NOT NULL,
    tier            VARCHAR(20) DEFAULT 'standard' NOT NULL,
    is_curated      BOOLEAN DEFAULT FALSE NOT NULL,
    stripe_session  VARCHAR(255),
    published_at    TIMESTAMPTZ,
    expires_at      TIMESTAMPTZ,
    created_at      TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX IF NOT EXISTS jobs_status_published_idx ON jobs (status, published_at);
CREATE INDEX IF NOT EXISTS jobs_company_idx ON jobs (company_id);
CREATE INDEX IF NOT EXISTS jobs_role_category_idx ON jobs (role_category);
CREATE INDEX IF NOT EXISTS jobs_timezone_region_idx ON jobs (timezone_region);
CREATE INDEX IF NOT EXISTS jobs_contract_type_idx ON jobs (contract_type);
CREATE INDEX IF NOT EXISTS jobs_seniority_idx ON jobs (seniority);
CREATE INDEX IF NOT EXISTS jobs_aws_services_gin ON jobs USING GIN (aws_services);
CREATE INDEX IF NOT EXISTS jobs_tech_stack_gin ON jobs USING GIN (tech_stack);

CREATE TABLE IF NOT EXISTS admin_users (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email         VARCHAR(255) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    name          VARCHAR(120) DEFAULT 'Admin' NOT NULL,
    created_at    TIMESTAMPTZ DEFAULT NOW() NOT NULL
);
