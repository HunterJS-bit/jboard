import Link from 'next/link';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <div className="brand footer-brand">
            <span className="brand-mark">J</span>
            <span>Jobtex</span>
          </div>
          <p className="footer-about">
            Job board for specialized remote tech roles. Find Node.js, AWS, FDE, and solutions architecture opportunities built for modern teams.
          </p>
          <div className="footer-contact">
            <div>hello@jobtex.example</div>
            <div>Remote-first, worldwide</div>
          </div>
        </div>

        <div className="footer-col">
          <h4>For Candidates</h4>
          <ul>
            <li><Link href="/jobs">Browse Jobs</Link></li>
            <li><Link href="/jobs?contractType=full_time_remote">Remote Full-time</Link></li>
            <li><Link href="/jobs?contractType=contract">Contract Roles</Link></li>
            <li><Link href="/jobs?seniority=senior">Senior Roles</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>For Employers</h4>
          <ul>
            <li><Link href="/post-job">Post a Job</Link></li>
            <li><Link href="/admin/jobs">Manage Jobs</Link></li>
            <li><Link href="/admin/applications">Applications</Link></li>
            <li><Link href="/admin/login">Admin Login</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Company</h4>
          <ul>
            <li><Link href="/about">About Us</Link></li>
            <li><Link href="/blog">Blog</Link></li>
            <li><Link href="/terms">Terms &amp; Conditions</Link></li>
            <li><Link href="/jobs">Browse Jobs</Link></li>
          </ul>
        </div>
      </div>

      <div className="container footer-bottom">
        <div>© {new Date().getFullYear()} Jobtex. All rights reserved.</div>
        <div className="footer-bottom-links">
          <Link href="/terms">Terms</Link>
          <Link href="/about">About</Link>
          <Link href="/blog">Blog</Link>
        </div>
      </div>
    </footer>
  );
}
