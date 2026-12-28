import Link from 'next/link';
import { fetchBlogPosts } from '@/lib/api';
import { formatDate } from '@/lib/format';

export const metadata = { title: 'Blog' };

function excerpt(text?: string | null, fallback?: string) {
  const src = (text || fallback || '').replace(/\s+/g, ' ').trim();
  if (src.length <= 160) return src;
  return src.slice(0, 157).trimEnd() + '...';
}

export default async function BlogPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const q = typeof sp.q === 'string' ? sp.q : '';
  const category = typeof sp.category === 'string' ? sp.category : '';
  const page = typeof sp.page === 'string' ? sp.page : '1';

  let data: Awaited<ReturnType<typeof fetchBlogPosts>> = { data: [], meta: { page: 1, limit: 9, total: 0, totalPages: 1 } };
  let error: string | null = null;
  try {
    data = await fetchBlogPosts({ q, category, page, limit: 9 });
  } catch (e) {
    error = e instanceof Error ? e.message : 'Failed to load posts';
  }

  const featured = !q && !category && data.meta.page === 1 ? data.data[0] : null;
  const rest = featured ? data.data.slice(1) : data.data;

  return (
    <>
      <div className="page-banner">
        <div className="container">
          <div className="breadcrumbs"><Link href="/">Home</Link><span>/</span><span>Blog</span></div>
          <h1>Career Advice &amp; News</h1>
          <p className="section-sub" style={{ marginTop: 10 }}>Insights on hiring, remote work, and building great tech careers.</p>
        </div>
      </div>

      <section className="section">
        <div className="container blog-layout">
          <div>
            {error ? (
              <div className="empty-state"><h3>Could not load blog posts</h3><p>{error}</p></div>
            ) : data.data.length === 0 ? (
              <div className="empty-state"><h3>No posts yet</h3><p>Check back soon for career advice and product updates.</p></div>
            ) : (
              <>
                {featured && (
                  <Link href={`/blog/${featured.slug}`} className="featured-post">
                    <div className="featured-post-media" style={featured.coverImageUrl ? { backgroundImage: `url(${featured.coverImageUrl})` } : undefined}>
                      {!featured.coverImageUrl && <div className="featured-post-fallback">Jobtex Blog</div>}
                    </div>
                    <div className="featured-post-body">
                      <div className="post-meta">
                        <span className="pill pill-green">{featured.category}</span>
                        <span>{formatDate(featured.publishedAt || featured.createdAt)}</span>
                      </div>
                      <h2>{featured.title}</h2>
                      <p>{excerpt(featured.excerpt, featured.contentMd)}</p>
                      <span className="post-readmore">Read article →</span>
                    </div>
                  </Link>
                )}

                <div className="blog-grid">
                  {rest.map((post) => (
                    <Link key={post.id} href={`/blog/${post.slug}`} className="blog-card">
                      <div className="blog-card-media" style={post.coverImageUrl ? { backgroundImage: `url(${post.coverImageUrl})` } : undefined}>
                        {!post.coverImageUrl && <div className="blog-card-fallback">{post.category.slice(0, 1)}</div>}
                      </div>
                      <div className="blog-card-body">
                        <div className="post-meta">
                          <span className="post-cat">{post.category}</span>
                          <span>{formatDate(post.publishedAt || post.createdAt)}</span>
                        </div>
                        <h3>{post.title}</h3>
                        <p>{excerpt(post.excerpt, post.contentMd)}</p>
                        <span className="post-readmore">Read more</span>
                      </div>
                    </Link>
                  ))}
                </div>

                {data.meta.totalPages > 1 && (
                  <div className="pagination">
                    {Array.from({ length: data.meta.totalPages }, (_, i) => i + 1).map((p) => {
                      const params = new URLSearchParams();
                      if (q) params.set('q', q);
                      if (category) params.set('category', category);
                      params.set('page', String(p));
                      return <Link key={p} href={`/blog?${params.toString()}`} className={`page-link ${p === data.meta.page ? 'active' : ''}`}>{p}</Link>;
                    })}
                  </div>
                )}
              </>
            )}
          </div>

          <aside className="blog-sidebar">
            <div className="side-card">
              <h3>Search</h3>
              <form action="/blog" method="GET" className="blog-search">
                <input name="q" type="text" placeholder="Search articles..." defaultValue={q} />
                <button type="submit" className="btn btn-primary btn-sm">Search</button>
              </form>
            </div>
            <div className="side-card">
              <h3>Categories</h3>
              <div className="blog-cat-list">
                {['General', 'Career Advice', 'Interview', 'Resume', 'Jobs', 'Workspace'].map((c) => (
                  <Link key={c} href={`/blog?category=${encodeURIComponent(c)}`} className={`blog-cat-link ${category === c ? 'active' : ''}`}>{c}</Link>
                ))}
              </div>
            </div>
            <div className="side-card">
              <h3>Hiring?</h3>
              <p style={{ color: 'var(--muted)', marginTop: 0 }}>Reach specialized Node.js, AWS, and FDE talent.</p>
              <Link href="/admin/jobs/new" className="btn btn-outline btn-sm">Post a Job</Link>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
