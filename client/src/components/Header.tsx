'use client';

import Link from 'next/link';
import { useState } from 'react';

export function Header() {
  const [open, setOpen] = useState(false);

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href="/" className="brand" aria-label="Jobtex home">
          <span className="brand-mark">J</span>
          <span>Jobtex</span>
        </Link>

        <button className="mobile-nav-toggle" onClick={() => setOpen((v) => !v)} aria-label="Toggle menu">
          Menu
        </button>

        <nav className={`nav ${open ? 'open' : ''}`}>
          <Link href="/" onClick={() => setOpen(false)}>Home</Link>
          <Link href="/jobs" onClick={() => setOpen(false)}>Find Jobs</Link>
          <Link href="/jobs?roleCategory=node_backend" onClick={() => setOpen(false)}>Node.js</Link>
          <Link href="/jobs?roleCategory=aws_cloud" onClick={() => setOpen(false)}>AWS Cloud</Link>
          <Link href="/admin/jobs" onClick={() => setOpen(false)}>Admin</Link>
        </nav>

        <div className="header-actions">
          <Link href="/admin/login" className="btn btn-ghost btn-sm">Sign in</Link>
          <Link href="/admin/jobs/new" className="btn btn-primary btn-sm">Post a Job</Link>
        </div>
      </div>
    </header>
  );
}
