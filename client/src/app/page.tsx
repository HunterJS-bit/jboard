import Link from 'next/link';
import { fetchJobs } from '@/lib/api';
import { JobCard } from '@/components/JobCard';

const categories = [
  { key: 'fde', name: 'Forward Deployed', desc: 'Customer-facing engineering roles', icon: '⚡' },
  { key: 'node_backend', name: 'Node.js Backend', desc: 'APIs, platforms, and services', icon: '🟢' },
  { key: 'aws_cloud', name: 'AWS Cloud', desc: 'Cloud infrastructure & DevOps', icon: '☁️' },
  { key: 'solutions_arch', name: 'Solutions Architect', desc: 'Design systems that scale', icon: '🏗️' },
];

const locations = [
  { name: 'Global / Async', region: 'global_async', image: 'https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?auto=format&fit=crop&w=1200&q=80' },
  { name: 'CET Overlap', region: 'cet_overlap', image: 'https://images.unsplash.com/photo-1467269204594-9661b134dd2b?auto=format&fit=crop&w=1200&q=80' },
  { name: 'US East Overlap', region: 'us_east_overlap', image: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=1200&q=80' },
];

export default async function HomePage() {
  let jobs: Awaited<ReturnType<typeof fetchJobs>>['data'] = [];
  try {
    const res = await fetchJobs({ limit: 6, sort: 'newest' });
    jobs = res.data;
  } catch {
    // Backend may not be running during build; render the shell gracefully.
    jobs = [];
  }

  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="hero-eyebrow">The #1 niche job board for modern tech roles</span>
            <h1>
              Find the job that <span className="accent">fits your life</span>
            </h1>
            <p>
              Discover remote-first opportunities in Node.js, AWS, FDE, and solutions architecture.
              Curated roles from teams that value real engineering impact.
            </p>

            <form className="search-bar" action="/jobs" method="GET">
              <div className="search-field">
                <span className="search-icon">⌕</span>
                <div className="field-body">
                  <label htmlFor="q">Job title</label>
                  <input id="q" name="q" type="text" placeholder="Job title, keyword..." />
                </div>
              </div>
              <div className="search-field">
                <span className="search-icon">◎</span>
                <div className="field-body">
                  <label htmlFor="timezoneRegion">Timezone</label>
                  <select id="timezoneRegion" name="timezoneRegion" defaultValue="">
                    <option value="">All timezones</option>
                    <option value="global_async">Global / Async</option>
                    <option value="cet_overlap">CET Overlap</option>
                    <option value="us_east_overlap">US East Overlap</option>
                    <option value="americas">Americas</option>
                  </select>
                </div>
              </div>
              <div className="search-field">
                <span className="search-icon">▦</span>
                <div className="field-body">
                  <label htmlFor="roleCategory">Category</label>
                  <select id="roleCategory" name="roleCategory" defaultValue="">
                    <option value="">All categories</option>
                    <option value="fde">FDE</option>
                    <option value="node_backend">Node.js Backend</option>
                    <option value="aws_cloud">AWS Cloud</option>
                    <option value="solutions_arch">Solutions Architect</option>
                  </select>
                </div>
              </div>
              <button type="submit" className="btn btn-primary">Find Jobs</button>
            </form>

            <div className="hero-tags">
              <span>Popular:</span>
              <Link href="/jobs?q=Node.js">Node.js</Link>
              <Link href="/jobs?q=AWS">AWS</Link>
              <Link href="/jobs?roleCategory=fde">FDE</Link>
              <Link href="/jobs?roleCategory=solutions_arch">Solutions Architect</Link>
            </div>
          </div>

          <div className="hero-visual" aria-hidden="true">
            <div className="hero-visual-card">
              <div className="hero-person" />
              <div className="hero-float top">10k+ Candidates</div>
              <div className="hero-float bottom">✓ Job Posted</div>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <div className="section-kicker">Featured Jobs</div>
              <h2 className="section-title">Find the right role for you</h2>
              <p className="section-sub">Fresh opportunities from companies hiring for specialized, high-impact tech roles.</p>
            </div>
            <Link href="/jobs" className="btn btn-outline">See more jobs</Link>
          </div>

          <div className="jobs-list">
            {jobs.length > 0 ? (
              jobs.map((job) => <JobCard key={job.id} job={job} />)
            ) : (
              <div className="empty-state">
                <h3>No jobs published yet</h3>
                <p>Once jobs are published, they’ll appear here. Use the admin panel to add your first posting.</p>
                <div style={{ marginTop: 18 }}>
                  <Link href="/admin/jobs/new" className="btn btn-primary btn-sm">Post a job</Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="section section-muted">
        <div className="container split">
          <div className="split-media">
            <div className="split-media-inner" />
          </div>
          <div>
            <div className="section-kicker">Why Jobtex</div>
            <h2>Get the job that's right for you</h2>
            <p>
              A focused job board built for the roles that matter: Node.js backends, AWS cloud, forward deployed engineering,
              and solutions architecture. Less noise, better matches.
            </p>
            <ul className="check-list">
              <li><span className="check">✓</span><span>Curated roles from vetted companies and teams.</span></li>
              <li><span className="check">✓</span><span>Filter by timezone, contract type, seniority, and tech stack.</span></li>
              <li><span className="check">✓</span><span>Transparent compensation and remote-friendly details.</span></li>
              <li><span className="check">✓</span><span>Built for engineers who want signal, not spam.</span></li>
            </ul>
            <Link href="/jobs" className="btn btn-primary">Browse Jobs</Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <div className="section-kicker">Browse by category</div>
              <h2 className="section-title">Jobs by category</h2>
              <p className="section-sub">Explore roles by specialization.</p>
            </div>
          </div>
          <div className="cat-grid">
            {categories.map((c) => (
              <Link key={c.key} href={`/jobs?roleCategory=${encodeURIComponent(c.key)}`} className="cat-card">
                <div className="cat-icon">{c.icon}</div>
                <h3>{c.name}</h3>
                <p>{c.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-muted">
        <div className="container">
          <div className="section-head">
            <div>
              <div className="section-kicker">Jobs by location</div>
              <h2 className="section-title">Work where you thrive</h2>
              <p className="section-sub">Find roles that match your timezone and working style.</p>
            </div>
            <Link href="/jobs" className="btn btn-outline">All jobs</Link>
          </div>
          <div className="location-grid">
            {locations.map((loc) => (
              <Link key={loc.region} href={`/jobs?timezoneRegion=${encodeURIComponent(loc.region)}`} className="location-card">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={loc.image} alt={loc.name} className="location-bg" />
                <div className="location-info">
                  <h3>{loc.name}</h3>
                  <p>Explore open roles</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container" style={{ textAlign: 'center' }}>
          <div className="section-kicker">For employers</div>
          <h2 className="section-title" style={{ marginBottom: 16 }}>Hire specialized tech talent</h2>
          <p className="section-sub" style={{ margin: '0 auto 28px' }}>
            Post your role and reach engineers who specialize in Node.js, AWS, and modern cloud-native systems.
          </p>
          <Link href="/admin/jobs/new" className="btn btn-primary">Post a Job</Link>
        </div>
      </section>
    </>
  );
}
