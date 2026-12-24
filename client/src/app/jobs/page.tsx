import Link from 'next/link';
import { fetchJobs } from '@/lib/api';
import { JobCard } from '@/components/JobCard';
import { labelize } from '@/lib/format';

type SP = Record<string, string | string[] | undefined>;

function pick(sp: SP, key: string): string {
  const v = sp[key];
  return Array.isArray(v) ? v[0] || '' : v || '';
}

export const metadata = { title: 'Find Jobs' };

export default async function JobsPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const q = pick(sp, 'q');
  const location = pick(sp, 'location');
  const roleCategory = pick(sp, 'roleCategory');
  const contractType = pick(sp, 'contractType');
  const seniority = pick(sp, 'seniority');
  const timezoneRegion = pick(sp, 'timezoneRegion');
  const travelRequired = pick(sp, 'travelRequired');
  const tag = pick(sp, 'tag');
  const salaryMin = pick(sp, 'salaryMin');
  const sort = pick(sp, 'sort') || 'newest';
  const page = pick(sp, 'page') || '1';

  let data: Awaited<ReturnType<typeof fetchJobs>> = { data: [], meta: { page: 1, limit: 12, total: 0, totalPages: 1 } };
  let error: string | null = null;
  try {
    data = await fetchJobs({ q, location, roleCategory, contractType, seniority, timezoneRegion, travelRequired, tag, salaryMin, sort, page, limit: 12 });
  } catch (e) {
    error = e instanceof Error ? e.message : 'Failed to load jobs';
  }

  const activeFilters = [
    q && { key: 'q', label: `Title: ${q}` },
    location && { key: 'location', label: `Location: ${location}` },
    roleCategory && { key: 'roleCategory', label: `Category: ${labelize(roleCategory)}` },
    contractType && { key: 'contractType', label: `Type: ${labelize(contractType)}` },
    seniority && { key: 'seniority', label: `Seniority: ${labelize(seniority)}` },
    timezoneRegion && { key: 'timezoneRegion', label: `Timezone: ${labelize(timezoneRegion)}` },
    travelRequired && { key: 'travelRequired', label: `Travel: ${labelize(travelRequired)}` },
    tag && { key: 'tag', label: `Tag: ${tag}` },
    salaryMin && { key: 'salaryMin', label: `Min salary: ${salaryMin}` },
  ].filter(Boolean) as { key: string; label: string }[];

  const clearOneHref = (key: string) => {
    const next = new URLSearchParams();
    Object.entries({ q, location, roleCategory, contractType, seniority, timezoneRegion, travelRequired, tag, salaryMin, sort }).forEach(([k, v]) => {
      if (k !== key && v) next.set(k, v);
    });
    const qs = next.toString();
    return `/jobs${qs ? `?${qs}` : ''}`;
  };

  return (
    <>
      <div className="page-banner">
        <div className="container">
          <div className="breadcrumbs">
            <Link href="/">Home</Link>
            <span>/</span>
            <span>Jobs</span>
          </div>
          <h1>Find Jobs</h1>
        </div>
      </div>

      <div className="container listing-layout">
        <aside className="filters">
          <h3>Filter Jobs</h3>
          <form action="/jobs" method="GET">
            <div className="filter-group">
              <label htmlFor="q">Job title</label>
              <input id="q" name="q" type="text" placeholder="e.g. Node.js Engineer" defaultValue={q} />
            </div>
            <div className="filter-group">
              <label htmlFor="location">Location</label>
              <input id="location" name="location" type="text" placeholder="City, country, or region" defaultValue={location} />
            </div>
            <div className="filter-group">
              <label htmlFor="roleCategory">Category</label>
              <select id="roleCategory" name="roleCategory" defaultValue={roleCategory}>
                <option value="">All categories</option>
                <option value="fde">FDE</option>
                <option value="node_backend">Node.js Backend</option>
                <option value="aws_cloud">AWS Cloud</option>
                <option value="solutions_arch">Solutions Architect</option>
              </select>
            </div>
            <div className="filter-group">
              <label htmlFor="contractType">Contract type</label>
              <select id="contractType" name="contractType" defaultValue={contractType}>
                <option value="">Any type</option>
                <option value="contract">Contract</option>
                <option value="b2b">B2B</option>
                <option value="full_time_remote">Full-time Remote</option>
              </select>
            </div>
            <div className="filter-group">
              <label htmlFor="seniority">Seniority</label>
              <select id="seniority" name="seniority" defaultValue={seniority}>
                <option value="">Any level</option>
                <option value="mid">Mid</option>
                <option value="senior">Senior</option>
                <option value="lead">Lead</option>
              </select>
            </div>
            <div className="filter-group">
              <label htmlFor="timezoneRegion">Timezone region</label>
              <select id="timezoneRegion" name="timezoneRegion" defaultValue={timezoneRegion}>
                <option value="">Any timezone</option>
                <option value="global_async">Global / Async</option>
                <option value="cet_overlap">CET Overlap</option>
                <option value="us_east_overlap">US East Overlap</option>
                <option value="americas">Americas</option>
              </select>
            </div>
            <div className="filter-group">
              <label htmlFor="travelRequired">Travel</label>
              <select id="travelRequired" name="travelRequired" defaultValue={travelRequired}>
                <option value="">Any</option>
                <option value="none">None</option>
                <option value="occasional">Occasional</option>
                <option value="frequent">Frequent</option>
              </select>
            </div>
            <div className="filter-group">
              <label htmlFor="tag">Tech / AWS tag</label>
              <input id="tag" name="tag" type="text" placeholder="e.g. Lambda, TypeScript" defaultValue={tag} />
            </div>
            <div className="filter-group">
              <label htmlFor="salaryMin">Minimum salary (USD)</label>
              <input id="salaryMin" name="salaryMin" type="number" min="0" placeholder="e.g. 80000" defaultValue={salaryMin} />
            </div>
            <input type="hidden" name="sort" value={sort} />
            <div className="filter-actions">
              <button type="submit" className="btn btn-primary">Find Jobs</button>
              <Link href="/jobs" className="btn btn-ghost">Reset</Link>
            </div>
          </form>
        </aside>

        <section>
          <div className="results-bar">
            <div className="results-count">
              Showing <strong>{data.data.length}</strong> of <strong>{data.meta.total}</strong> jobs
            </div>
            <form className="results-sort" action="/jobs" method="GET">
              {q && <input type="hidden" name="q" value={q} />}
              {location && <input type="hidden" name="location" value={location} />}
              {roleCategory && <input type="hidden" name="roleCategory" value={roleCategory} />}
              {contractType && <input type="hidden" name="contractType" value={contractType} />}
              {seniority && <input type="hidden" name="seniority" value={seniority} />}
              {timezoneRegion && <input type="hidden" name="timezoneRegion" value={timezoneRegion} />}
              {travelRequired && <input type="hidden" name="travelRequired" value={travelRequired} />}
              {tag && <input type="hidden" name="tag" value={tag} />}
              {salaryMin && <input type="hidden" name="salaryMin" value={salaryMin} />}
              <label htmlFor="sort">Sort by</label>
              <select id="sort" name="sort" defaultValue={sort}>
                <option value="newest">Newest</option>
                <option value="oldest">Oldest</option>
                <option value="salary_desc">Salary (high to low)</option>
              </select>
              <button type="submit" className="btn btn-ghost btn-sm">Apply</button>
            </form>
          </div>

          {activeFilters.length > 0 && (
            <div className="active-filters">
              {activeFilters.map((f) => (
                <span key={f.key} className="filter-chip">
                  {f.label} <Link href={clearOneHref(f.key)} aria-label={`Remove ${f.label}`}>×</Link>
                </span>
              ))}
              <Link href="/jobs" className="filter-chip" style={{ background: '#f3f5f5', color: '#444' }}>Clear all</Link>
            </div>
          )}

          {error ? (
            <div className="empty-state">
              <h3>Could not load jobs</h3>
              <p>{error}. Make sure the backend API is running and <code>NEXT_PUBLIC_API_BASE</code> is configured.</p>
            </div>
          ) : data.data.length === 0 ? (
            <div className="empty-state">
              <h3>No jobs found</h3>
              <p>Try adjusting your filters or check back later for new roles.</p>
            </div>
          ) : (
            <div className="jobs-list">
              {data.data.map((job) => <JobCard key={job.id} job={job} />)}
            </div>
          )}

          {data.meta.totalPages > 1 && (
            <div className="pagination">
              {Array.from({ length: data.meta.totalPages }, (_, i) => i + 1).map((p) => {
                const next = new URLSearchParams();
                Object.entries({ q, location, roleCategory, contractType, seniority, timezoneRegion, travelRequired, tag, salaryMin, sort, page: String(p) }).forEach(([k, v]) => { if (v) next.set(k, v); });
                return (
                  <Link key={p} href={`/jobs?${next.toString()}`} className={`page-link ${p === data.meta.page ? 'active' : ''}`}>{p}</Link>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
