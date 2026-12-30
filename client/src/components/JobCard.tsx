import Link from 'next/link';
import { Job } from '@/lib/types';
import { formatSalary, formatDate, labelize } from '@/lib/format';

function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');
}

export function JobCard({ job }: { job: Job }) {
  return (
    <article className={`job-card ${job.tier === 'featured' || job.tier === 'pinned' ? 'featured' : ''}`}>
      <div className="job-logo">
        {job.company.logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={job.company.logoUrl} alt={job.company.name} />
        ) : (
          <span>{initials(job.company.name)}</span>
        )}
      </div>

      <div className="job-body">
        <div className="job-top">
          <div>
            <span className="job-cat">{labelize(job.roleCategory)}</span>
            <h3 className="job-title">
              <Link href={`/jobs/${job.slug}`}>{job.title}</Link>
            </h3>
          </div>
        </div>

        <div className="job-meta">
          <span>📍 {job.location || labelize(job.timezoneRegion)}</span>
          <span>🕒 {formatDate(job.publishedAt || job.createdAt)}</span>
          <span>🏢 <Link href={`/companies/${job.company.slug}`} style={{ textDecoration: 'underline', textUnderlineOffset: 3 }}>{job.company.name}</Link></span>
        </div>

        <div className="job-tags">
          <span className="pill pill-green">{labelize(job.contractType)}</span>
          <span className="pill">{labelize(job.seniority)}</span>
          {job.isCurated && <span className="pill pill-amber">Curated</span>}
          {job.tier !== 'standard' && <span className="pill pill-outline">{labelize(job.tier)}</span>}
        </div>
      </div>

      <div className="job-right">
        <div className="job-salary">
          {formatSalary(job)}
          <div><span>{labelize(job.timezoneRegion)}</span></div>
        </div>
        <Link href={`/jobs/${job.slug}`} className="btn btn-primary btn-sm">Apply Now</Link>
      </div>
    </article>
  );
}
