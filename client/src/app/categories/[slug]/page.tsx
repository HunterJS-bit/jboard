import Link from 'next/link';
import { fetchJobs } from '@/lib/api';
import { JobCard } from '@/components/JobCard';
import { labelize } from '@/lib/format';

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

const CATEGORY_DESCRIPTIONS: Record<string, string> = {
  fde: 'Forward Deployed Engineer roles focused on delivering product value directly with customers.',
  node_backend: 'Backend engineering roles building APIs, services, and platforms with Node.js and TypeScript.',
  aws_cloud: 'Cloud engineering roles designing, building, and operating AWS infrastructure and platforms.',
  solutions_arch: 'Solutions architecture roles bridging customer needs, technical design, and delivery.',
};

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  return { title: `${labelize(slug)} Jobs` };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const sp = await searchParams;
  const page = typeof sp.page === 'string' ? sp.page : '1';

  let result = { data: [] as Awaited<ReturnType<typeof fetchJobs>>['data'], meta: { page: 1, limit: 12, total: 0, totalPages: 1 } };
  let error: string | null = null;
  try {
    result = await fetchJobs({ roleCategory: slug, page, limit: 12 });
  } catch (e) {
    error = e instanceof Error ? e.message : 'Failed to load jobs';
  }

  const title = labelize(slug);
  const desc = CATEGORY_DESCRIPTIONS[slug] || `Browse open ${title} positions from companies hiring now.`;

  return (
    <>
      <div className="page-banner">
        <div className="container">
          <div className="breadcrumbs">
            <Link href="/">Home</Link>
            <span>/</span>
            <Link href="/jobs">Jobs</Link>
            <span>/</span>
            <span>{title}</span>
          </div>
          <h1>{title} Jobs</h1>
          <p className="section-sub" style={{ marginTop: 10 }}>{desc}</p>
        </div>
      </div>

      <section className="section">
        <div className="container">
          <div className="results-bar">
            <div className="results-count">Showing <strong>{result.data.length}</strong> of <strong>{result.meta.total}</strong> jobs</div>
            <Link href={`/jobs?roleCategory=${encodeURIComponent(slug)}`} className="btn btn-ghost btn-sm">Open in full filter view</Link>
          </div>

          {error ? (
            <div className="empty-state"><h3>Could not load jobs</h3><p>{error}</p></div>
          ) : result.data.length === 0 ? (
            <div className="empty-state">
              <h3>No jobs in this category yet</h3>
              <p>Try browsing all jobs or check back soon.</p>
              <div style={{ marginTop: 18 }}><Link href="/jobs" className="btn btn-primary btn-sm">Browse all jobs</Link></div>
            </div>
          ) : (
            <div className="jobs-list">
              {result.data.map((job) => <JobCard key={job.id} job={job} />)}
            </div>
          )}

          {result.meta.totalPages > 1 && (
            <div className="pagination">
              {Array.from({ length: result.meta.totalPages }, (_, i) => i + 1).map((p) => (
                <Link key={p} href={`/categories/${slug}?page=${p}`} className={`page-link ${p === result.meta.page ? 'active' : ''}`}>{p}</Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
