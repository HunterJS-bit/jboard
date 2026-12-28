CREATE TABLE IF NOT EXISTS blog_posts (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title           VARCHAR(180) NOT NULL,
    slug            VARCHAR(200) UNIQUE NOT NULL,
    excerpt         TEXT,
    content_md      TEXT NOT NULL,
    cover_image_url TEXT,
    category        VARCHAR(80) DEFAULT 'General' NOT NULL,
    author_name     VARCHAR(120) DEFAULT 'Admin' NOT NULL,
    status          VARCHAR(20) DEFAULT 'draft' NOT NULL,
    published_at    TIMESTAMPTZ,
    created_at      TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at      TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX IF NOT EXISTS blog_posts_status_published_idx ON blog_posts (status, published_at);
CREATE INDEX IF NOT EXISTS blog_posts_slug_idx ON blog_posts (slug);
