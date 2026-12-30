import Link from 'next/link';
import { notFound } from 'next/navigation';
import { fetchBlogPost } from '@/lib/api';
import { formatDate } from '@/lib/format';
import { Markdown } from '@/components/Markdown';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const post = await fetchBlogPost(slug);
  return { title: post ? post.title : 'Post not found' };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = await fetchBlogPost(slug);
  if (!post || post.status !== 'published') notFound();

  return (
    <>
      <div className="page-banner">
        <div className="container">
          <div className="breadcrumbs"><Link href="/">Home</Link><span>/</span><Link href="/blog">Blog</Link><span>/</span><span>{post.title}</span></div>
        </div>
      </div>

      <section className="section">
        <div className="container post-layout">
          <article className="post-article">
            {post.coverImageUrl && (
              <div className="post-cover" style={{ backgroundImage: `url(${post.coverImageUrl})` }} />
            )}
            <div className="post-meta" style={{ marginBottom: 14 }}>
              <span className="pill pill-green">{post.category}</span>
              <span>{formatDate(post.publishedAt || post.createdAt)}</span>
              <span>By {post.authorName}</span>
            </div>
            <h1 className="post-title">{post.title}</h1>
            {post.excerpt && <p className="post-lead">{post.excerpt}</p>}
            <Markdown content={post.contentMd} />
          </article>

          <aside className="blog-sidebar">
            <div className="side-card">
              <h3>More from Jobtex</h3>
              <p style={{ color: 'var(--muted)', marginTop: 0 }}>Explore jobs and career resources.</p>
              <div style={{ display: 'grid', gap: 10 }}>
                <Link href="/blog" className="btn btn-ghost btn-sm">All posts</Link>
                <Link href="/jobs" className="btn btn-primary btn-sm">Browse jobs</Link>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
