import Link from 'next/link';
import { notFound } from 'next/navigation';
import { fetchJob, fetchJobs } from '@/lib/api';
import { formatSalary, formatDate, labelize } from '@/lib/format';
import { Markdown } from '@/components/Markdown';
import { ApplyForm } from '@/components/ApplyForm';
import { JobCard } from '@/components/JobCard';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const job = await fetchJob(slug);
  return { title: job ? job.title : 'Job not found' };
}

export default async function JobDetailPage({ params }: Props) {
  const { slug } = await params;
  const job = await fetchJob(slug);
  if (!job) notFound();

  let similar: Awaited<ReturnType<typeof fetchJobs>>['data'] = [];
  try {
    const res = await fetchJobs({ roleCategory: job.roleCategory, limit: 4 });
    similar = res.data.filter((j) => j.id !== job.id).slice(0, 3);
  } catch {
    similar = [];
  }

  return (
    <>
      <div className="page-banner">
        <div className="container">
          <div className="breadcrumbs">
            <Link href="/">Home</Link>
            <span>/</span>
            <Link href="/jobs">Jobs</Link>
            <span>/</span>
            <span>{job.title}</span>
          </div>
        </div>
      </div>

      <div className="container detail-layout">
        <article className="detail-main">
          <div className="detail-card">
            <div className="detail-header">
              <div className="detail-logo">
                {job.company.logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={job.company.logoUrl} alt={job.company.name} />
                ) : (
                  <span>{job.company.name.slice(0, 2).toUpperCase()}</span>
                )}
              </div>
              <div>
                <span className="job-cat">{labelize(job.roleCategory)}</span>
                <h1 className="detail-title">{job.title}</h1>
                <div className="detail-meta">
                  <span>🏢 <Link href={`/companies/${job.company.slug}`} style={{ color: 'inherit', textDecoration: 'underline', textUnderlineOffset: 3 }}>{job.company.name}</Link></span>
                  <span>📍 {job.location || labelize(job.timezoneRegion)}</span>
                  <span>🕒 Posted {formatDate(job.publishedAt || job.createdAt)}</span>
                  <span className="pill pill-green">{labelize(job.contractType)}</span>
                </div>
              </div>
            </div>

            <div className="detail-section">
              <ApplyForm jobId={job.id} jobTitle={job.title} applyUrl={job.applyUrl} applyEmail={job.applyEmail} />
            </div>

            <div className="detail-section">
              <h2>Job Description</h2>
              <Markdown content={job.descriptionMd} />
            </div>

            {job.awsServices.length > 0 && (
              <div className="detail-section">
                <h2>AWS Services</h2>
                <div className="tag-list">
                  {job.awsServices.map((s) => <Link key={s} href={`/jobs?tag=${encodeURIComponent(s)}`} className="pill pill-green">{s}</Link>)}
                </div>
              </div>
            )}

            {job.techStack.length > 0 && (
              <div className="detail-section">
                <h2>Tech Stack</h2>
                <div className="tag-list">
                  {job.techStack.map((s) => <Link key={s} href={`/jobs?tag=${encodeURIComponent(s)}`} className="pill">{s}</Link>)}
                </div>
              </div>
            )}
          </div>

          {similar.length > 0 && (
            <div style={{ marginTop: 32 }}>
              <div className="section-head" style={{ marginBottom: 20 }}>
                <div>
                  <h2 className="section-title" style={{ fontSize: 30 }}>Similar jobs</h2>
                  <p className="section-sub">More {labelize(job.roleCategory)} roles you may like.</p>
                </div>
                <Link href={`/categories/${job.roleCategory}`} className="btn btn-outline btn-sm">View category</Link>
              </div>
              <div className="jobs-list">
                {similar.map((j) => <JobCard key={j.id} job={j} />)}
              </div>
            </div>
          )}
        </article>

        <aside className="sidebar">
          <div className="side-card">
            <h3>Job Overview</h3>
            <div className="side-row"><span className="label">Salary</span><span className="value">{formatSalary(job)}</span></div>
            <div className="side-row"><span className="label">Category</span><span className="value"><Link href={`/categories/${job.roleCategory}`} style={{ color: 'var(--primary)' }}>{labelize(job.roleCategory)}</Link></span></div>
            <div className="side-row"><span className="label">Seniority</span><span className="value">{labelize(job.seniority)}</span></div>
            <div className="side-row"><span className="label">Contract</span><span className="value">{labelize(job.contractType)}</span></div>
            <div className="side-row"><span className="label">Timezone</span><span className="value">{labelize(job.timezoneRegion)}</span></div>
            <div className="side-row"><span className="label">Travel</span><span className="value">{labelize(job.travelRequired)}</span></div>
            <div className="side-row"><span className="label">Location</span><span className="value">{job.location || '—'}</span></div>
            {job.expiresAt && <div className="side-row"><span className="label">Expires</span><span className="value">{formatDate(job.expiresAt)}</span></div>}
          </div>

          <div className="side-card">
            <h3>Company</h3>
            <div className="company-mini">
              <div className="logo">
                {job.company.logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={job.company.logoUrl} alt={job.company.name} />
                ) : (
                  <span>{job.company.name.slice(0, 2).toUpperCase()}</span>
                )}
              </div>
              <div>
                <h4><Link href={`/companies/${job.company.slug}`}>{job.company.name}</Link></h4>
                <p>{job.company.isVerified ? 'Verified employer' : 'Employer'}</p>
              </div>
            </div>
            {job.company.websiteUrl && (
              <p style={{ margin: '0 0 8px' }}><a href={job.company.websiteUrl} target="_blank" rel="noreferrer" style={{ color: 'var(--primary)', fontWeight: 700 }}>Visit website →</a></p>
            )}
            {job.company.contactEmail && (
              <p style={{ margin: 0, color: 'var(--muted)', fontSize: 14 }}>Contact: {job.company.contactEmail}</p>
            )}
            <div style={{ marginTop: 16 }}>
              <Link href={`/companies/${job.company.slug}`} className="btn btn-ghost btn-sm" style={{ width: '100%' }}>View company profile</Link>
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
