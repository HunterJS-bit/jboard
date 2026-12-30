'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { apiBase } from '@/lib/api';
import { authHeaders, clearToken, getToken } from '@/lib/admin';
import { Application } from '@/lib/types';
import { formatDate } from '@/lib/format';

const STATUSES = ['all', 'new', 'reviewed', 'shortlisted', 'rejected'] as const;

export default function AdminApplicationsPage() {
  const router = useRouter();
  const [apps, setApps] = useState<Application[]>([]);
  const [status, setStatus] = useState<string>('all');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  async function load(nextStatus = status) {
    setLoading(true);
    setError(null);
    try {
      const qs = nextStatus !== 'all' ? `?status=${encodeURIComponent(nextStatus)}` : '';
      const res = await fetch(`${apiBase()}/api/admin/applications${qs}`, { headers: { ...authHeaders() }, cache: 'no-store' });
      const json = await res.json();
      if (!res.ok) {
        if (res.status === 401) { clearToken(); router.push('/admin/login'); return; }
        throw new Error(json.error || 'Failed to load applications');
      }
      setApps(json.data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load applications');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const token = getToken();
    if (!token) { router.replace('/admin/login'); return; }
    load('all');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function updateStatus(id: string, next: string) {
    const res = await fetch(`${apiBase()}/api/applications/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', ...authHeaders() },
      body: JSON.stringify({ status: next }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      if (res.status === 401) { clearToken(); router.push('/admin/login'); return; }
      alert(json.error || 'Failed to update status');
      return;
    }
    setApps((prev) => prev.map((a) => (a.id === id ? { ...a, status: next as Application['status'] } : a)));
  }

  return (
    <div className="admin-shell">
      <div className="container">
        <div className="admin-card">
          <div className="admin-top">
            <div>
              <h1>Applications</h1>
              <p>Review candidate applications submitted from job pages.</p>
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <Link href="/admin/jobs" className="btn btn-ghost btn-sm">Jobs</Link>
              <Link href="/admin/blog" className="btn btn-ghost btn-sm">Blog</Link>
              <button className="btn btn-ghost btn-sm" onClick={() => { clearToken(); router.push('/admin/login'); }}>Sign out</button>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 20 }}>
            {STATUSES.map((s) => (
              <button
                key={s}
                className={`btn btn-sm ${status === s ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => { setStatus(s); load(s); }}
              >
                {s === 'all' ? 'All' : s}
              </button>
            ))}
          </div>

          {error && <div className="notice notice-error">{error}</div>}
          {loading ? (
            <p style={{ color: 'var(--muted)' }}>Loading...</p>
          ) : apps.length === 0 ? (
            <div className="empty-state">
              <h3>No applications found</h3>
              <p>Applications submitted from job detail pages will appear here.</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Candidate</th>
                    <th>Job</th>
                    <th>Applied</th>
                    <th>Status</th>
                    <th>Note / Resume</th>
                  </tr>
                </thead>
                <tbody>
                  {apps.map((a) => (
                    <tr key={a.id}>
                      <td>
                        <div style={{ fontWeight: 700 }}>{a.name}</div>
                        <div style={{ color: 'var(--muted)', fontSize: 13 }}><a href={`mailto:${a.email}`}>{a.email}</a></div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{a.job?.title || 'Job'}</div>
                        <div style={{ color: 'var(--muted)', fontSize: 13 }}>{a.company?.name}</div>
                        {a.job?.slug && <Link href={`/jobs/${a.job.slug}`} style={{ fontSize: 12, color: 'var(--primary)' }}>View job</Link>}
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>{formatDate(a.createdAt)}</td>
                      <td>
                        <select value={a.status} onChange={(e) => updateStatus(a.id, e.target.value)} style={{ padding: '8px 10px', border: '1px solid var(--line)', borderRadius: 8, background: '#fff' }}>
                          <option value="new">new</option>
                          <option value="reviewed">reviewed</option>
                          <option value="shortlisted">shortlisted</option>
                          <option value="rejected">rejected</option>
                        </select>
                      </td>
                      <td style={{ minWidth: 220 }}>
                        {a.resumeUrl && <div style={{ marginBottom: 6 }}><a href={a.resumeUrl} target="_blank" rel="noreferrer" style={{ color: 'var(--primary)', fontWeight: 700, fontSize: 13 }}>Resume / profile</a></div>}
                        {a.coverNote ? <div style={{ color: 'var(--muted)', fontSize: 13, whiteSpace: 'pre-wrap' }}>{a.coverNote.slice(0, 180)}{a.coverNote.length > 180 ? '…' : ''}</div> : <span style={{ color: '#999', fontSize: 13 }}>—</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
