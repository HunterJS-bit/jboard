import Link from 'next/link';
import { notFound } from 'next/navigation';
import { fetchJob } from '@/lib/api';
import { formatSalary, formatDate, labelize } from '@/lib/format';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const job = await fetchJob(slug);
  return { title: job ? job.title : 'Job not found' };
}

function renderDescription(md: string) {
  // Minimal markdown rendering: headings, bullet lists, paragraphs.
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  const blocks: React.ReactNode[] = [];
  let list: string[] = [];
  let para: string[] = [];
  let key = 0;

  const flushPara = () => {
    if (para.length) {
      blocks.push(<p key={key++}>{para.join(' ')}</p>);
      para = [];
    }
  };
  const flushList = () => {
    if (list.length) {
      blocks.push(<ul key={key++}>{list.map((item, i) => <li key={i}>{item}</li>)}</ul>);
      list = [];
    }
  };

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) { flushPara(); flushList(); continue; }
    const h = line.match(/^(#{1,3})\s+(.*)$/);
    if (h) {
      flushPara(); flushList();
      const level = h[1].length;
      const text = h[2];
      if (level === 1) blocks.push(<h2 key={key++}>{text}</h2>);
      else if (level === 2) blocks.push(<h3 key={key++}>{text}</h3>);
      else blocks.push(<h3 key={key++}>{text}</h3>);
      continue;
    }
    const li = line.match(/^[-*]\s+(.*)$/);
    if (li) { flushPara(); list.push(li[1]); continue; }
    flushList();
    para.push(line);
  }
  flushPara(); flushList();
  return blocks;
}

export default async function JobDetailPage({ params }: Props) {
  const { slug } = await params;
  const job = await fetchJob(slug);
  if (!job) notFound();

  const applyHref = job.applyUrl || (job.applyEmail ? `mailto:${job.applyEmail}?subject=${encodeURIComponent(`Application: ${job.title}`)}` : null);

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
                  <span>🏢 {job.company.name}</span>
                  <span>📍 {job.location || labelize(job.timezoneRegion)}</span>
                  <span>🕒 Posted {formatDate(job.publishedAt || job.createdAt)}</span>
                  <span className="pill pill-green">{labelize(job.contractType)}</span>
                </div>
              </div>
              <div className="detail-actions">
                {applyHref ? (
                  <a href={applyHref} target={job.applyUrl ? '_blank' : undefined} rel="noreferrer" className="btn btn-primary">Apply Now</a>
                ) : (
                  <span className="btn btn-ghost">No apply link</span>
                )}
              </div>
            </div>

            <div className="detail-section">
              <h2>Job Description</h2>
              <div className="prose">{renderDescription(job.descriptionMd)}</div>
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
        </article>

        <aside className="sidebar">
          <div className="side-card">
            <h3>Job Overview</h3>
            <div className="side-row"><span className="label">Salary</span><span className="value">{formatSalary(job)}</span></div>
            <div className="side-row"><span className="label">Category</span><span className="value">{labelize(job.roleCategory)}</span></div>
            <div className="side-row"><span className="label">Seniority</span><span className="value">{labelize(job.seniority)}</span></div>
            <div className="side-row"><span className="label">Contract</span><span className="value">{labelize(job.contractType)}</span></div>
            <div className="side-row"><span className="label">Timezone</span><span className="value">{labelize(job.timezoneRegion)}</span></div>
            <div className="side-row"><span className="label">Travel</span><span className="value">{labelize(job.travelRequired)}</span></div>
            <div className="side-row"><span className="label">Location</span><span className="value">{job.location || '—'}</span></div>
            {job.expiresAt && <div className="side-row"><span className="label">Expires</span><span className="value">{formatDate(job.expiresAt)}</span></div>}
            <div style={{ marginTop: 20 }}>
              {applyHref ? (
                <a href={applyHref} target={job.applyUrl ? '_blank' : undefined} rel="noreferrer" className="btn btn-primary" style={{ width: '100%' }}>Apply for this job</a>
              ) : (
                <p style={{ color: 'var(--muted)', margin: 0 }}>No application link provided.</p>
              )}
            </div>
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
                <h4>{job.company.name}</h4>
                <p>{job.company.isVerified ? 'Verified employer' : 'Employer'}</p>
              </div>
            </div>
            {job.company.websiteUrl && (
              <p style={{ margin: '0 0 8px' }}><a href={job.company.websiteUrl} target="_blank" rel="noreferrer" style={{ color: 'var(--primary)', fontWeight: 700 }}>Visit website →</a></p>
            )}
            {job.company.contactEmail && (
              <p style={{ margin: 0, color: 'var(--muted)', fontSize: 14 }}>Contact: {job.company.contactEmail}</p>
            )}
          </div>
        </aside>
      </div>
    </>
  );
}
