import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="section">
      <div className="container notfound">
        <div className="notfound-code">404</div>
        <h1>Page not found</h1>
        <p>The page you’re looking for doesn’t exist or has been moved.</p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link href="/" className="btn btn-primary">Go home</Link>
          <Link href="/jobs" className="btn btn-ghost">Browse jobs</Link>
        </div>
      </div>
    </section>
  );
}
