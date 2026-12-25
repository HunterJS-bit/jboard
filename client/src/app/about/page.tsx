import Link from 'next/link';

export const metadata = { title: 'About Us' };

const stats = [
  { value: '4M', label: 'Daily active users' },
  { value: '12k', label: 'Open job positions' },
  { value: '20M', label: 'Stories shared' },
];

export default function AboutPage() {
  return (
    <>
      <div className="page-banner">
        <div className="container">
          <div className="breadcrumbs"><Link href="/">Home</Link><span>/</span><span>About Us</span></div>
          <h1>About Us</h1>
        </div>
      </div>

      <section className="section">
        <div className="container about-grid">
          <div className="about-media">
            <div className="about-photo about-photo-a" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&q=80')" }} />
            <div className="about-photo about-photo-b" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=900&q=80')" }} />
            <div className="about-badge">
              <strong>10+</strong>
              <span>Years building careers</span>
            </div>
          </div>
          <div>
            <div className="section-kicker">About Jobtex</div>
            <h2 className="section-title" style={{ marginBottom: 18 }}>We help talent meet the right opportunity</h2>
            <p className="section-sub" style={{ maxWidth: 'none', marginBottom: 18 }}>
              Jobtex is a focused job board for modern tech teams and specialists. We connect companies hiring for
              Node.js, AWS, forward deployed engineering, and solutions architecture roles with engineers who want
              meaningful work.
            </p>
            <p className="section-sub" style={{ maxWidth: 'none', marginBottom: 28 }}>
              Our goal is simple: less noise, better matches. Every listing is structured around the details that
              actually matter — timezone, contract type, seniority, travel expectations, and the real tech stack.
            </p>
            <div className="about-stats">
              {stats.map((s) => (
                <div key={s.label} className="about-stat">
                  <div className="about-stat-value">{s.value}</div>
                  <div className="about-stat-label">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section section-muted">
        <div className="container">
          <div className="section-head" style={{ justifyContent: 'center', textAlign: 'center' }}>
            <div>
              <div className="section-kicker">How it works</div>
              <h2 className="section-title">Job searching, made simple</h2>
              <p className="section-sub" style={{ marginLeft: 'auto', marginRight: 'auto' }}>A clear path from discovery to application.</p>
            </div>
          </div>
          <div className="value-grid">
            <div className="value-card card-pad">
              <div className="value-icon">1</div>
              <h3>Search roles</h3>
              <p>Filter by category, timezone, contract type, seniority, and the technologies you care about.</p>
            </div>
            <div className="value-card card-pad">
              <div className="value-icon">2</div>
              <h3>Review the details</h3>
              <p>See transparent compensation, travel expectations, and stack information before you apply.</p>
            </div>
            <div className="value-card card-pad">
              <div className="value-icon">3</div>
              <h3>Apply with confidence</h3>
              <p>Apply directly via the employer’s link or email and focus on roles that truly fit your life.</p>
            </div>
            <div className="value-card card-pad">
              <div className="value-icon">4</div>
              <h3>Grow your career</h3>
              <p>Find teams that value real engineering impact, remote collaboration, and long-term growth.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container split">
          <div>
            <div className="section-kicker">Your dream jobs are waiting</div>
            <h2>Built for candidates and employers</h2>
            <p>Whether you’re hiring or looking for your next role, Jobtex gives you a clean, focused experience designed around specialized tech work.</p>
            <ul className="check-list">
              <li><span className="check">✓</span><span>Curated, high-signal job listings.</span></li>
              <li><span className="check">✓</span><span>Simple posting flow for employers.</span></li>
              <li><span className="check">✓</span><span>Remote-first roles with clear expectations.</span></li>
            </ul>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <Link href="/jobs" className="btn btn-primary">Search Jobs</Link>
              <Link href="/admin/jobs/new" className="btn btn-outline">Post a Job</Link>
            </div>
          </div>
          <div className="split-media">
            <div className="split-media-inner" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80')" }} />
          </div>
        </div>
      </section>
    </>
  );
}
