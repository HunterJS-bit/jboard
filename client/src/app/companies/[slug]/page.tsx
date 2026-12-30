import Link from 'next/link';
import { notFound } from 'next/navigation';
import { fetchCompanyJobs } from '@/lib/api';
import { JobCard } from '@/components/JobCard';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const data = await fetchCompanyJobs(slug);
  return { title: data ? `${data.company.name} Jobs` : 'Company not found' };
}

export default async function CompanyPage({ params }: Props) {
  const { slug } = await params;
  const data = await fetchCompanyJobs(slug);
  if (!data) notFound();
  const { company, jobs } = data;

  return (
    <>
      <div className="page-banner">
        <div className="container">
          <div className="breadcrumbs">
            <Link href="/">Home</Link>
            <span>/</span>
            <Link href="/jobs">Jobs</Link>
            <span>/</span>
            <span>{company.name}</span>
          </div>
        </div>
      </div>

      <section className="section">
        <div className="container">
          <div className="company-hero">
            <div className="company-hero-logo">
              {company.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={company.logoUrl} alt={company.name} />
              ) : (
                <span>{company.name.slice(0, 2).toUpperCase()}</span>
              )}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', marginBottom: 8 }}>
                <h1 style={{ margin: 0, fontSize: 38, letterSpacing: '-0.02em' }}>{company.name}</h1>
                {company.isVerified && <span className="pill pill-green">Verified</span>}
              </div>
              <p style={{ margin: 0, color: 'var(--muted)' }}>
                {jobs.length} open {jobs.length === 1 ? 'position' : 'positions'}
                {company.websiteUrl ? ' · ' : ''}
                {company.websiteUrl && <a href={company.websiteUrl} target="_blank" rel="noreferrer" style={{ color: 'var(--primary)', fontWeight: 700 }}>Visit website</a>}
              </p>
            </div>
            <Link href="/post-job" className="btn btn-outline btn-sm">Post a job</Link>
          </div>

          <div className="section-head" style={{ marginBottom: 24 }}>
            <div>
              <h2 className="section-title" style={{ fontSize: 30 }}>Open positions</h2>
              <p className="section-sub">Current opportunities at {company.name}.</p>
            </div>
          </div>

          {jobs.length === 0 ? (
            <div className="empty-state">
              <h3>No open positions right now</h3>
              <p>Check back later or browse all available jobs.</p>
              <div style={{ marginTop: 18 }}><Link href="/jobs" className="btn btn-primary btn-sm">Browse jobs</Link></div>
            </div>
          ) : (
            <div className="jobs-list">
              {jobs.map((job) => <JobCard key={job.id} job={job} />)}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
