'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { apiBase } from '@/lib/api';
import { authHeaders, clearToken, getToken } from '@/lib/admin';
import { Job } from '@/lib/types';
import { formatDate, labelize } from '@/lib/format';

export default function AdminJobsPage() {
  const router = useRouter();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${apiBase()}/api/admin/jobs`, { headers: { ...authHeaders() }, cache: 'no-store' });
      const json = await res.json();
      if (!res.ok) {
        if (res.status === 401) { clearToken(); router.push('/admin/login'); return; }
        throw new Error(json.error || 'Failed to load jobs');
      }
      setJobs(json.data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load jobs');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const token = getToken();
    if (!token) { router.replace('/admin/login'); return; }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function deleteJob(id: string) {
    if (!confirm('Delete this job?')) return;
    const res = await fetch(`${apiBase()}/api/jobs/${id}`, { method: 'DELETE', headers: { ...authHeaders() } });
    if (res.status === 401) { clearToken(); router.push('/admin/login'); return; }
    if (!res.ok) {
      const json = await res.json().catch(() => ({}));
      alert(json.error || 'Failed to delete');
      return;
    }
    setJobs((prev) => prev.filter((j) => j.id !== id));
  }

  async function setStatus(id: string, status: string) {
    const res = await fetch(`${apiBase()}/api/jobs/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', ...authHeaders() },
      body: JSON.stringify({ status }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      if (res.status === 401) { clearToken(); router.push('/admin/login'); return; }
      alert(json.error || 'Failed to update status');
      return;
    }
    setJobs((prev) => prev.map((j) => (j.id === id ? { ...j, status: json.data.status, publishedAt: json.data.publishedAt } : j)));
  }

  return (
    <div className="admin-shell">
      <div className="container">
        <div className="admin-card">
          <div className="admin-top">
            <div>
              <h1>Job postings</h1>
              <p>Manage all jobs (including drafts).</p>
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <Link href="/admin/jobs/new" className="btn btn-primary btn-sm">New job</Link>
              <Link href="/admin/applications" className="btn btn-ghost btn-sm">Applications</Link>
              <Link href="/admin/blog" className="btn btn-ghost btn-sm">Blog</Link>
              <button className="btn btn-ghost btn-sm" onClick={() => { clearToken(); router.push('/admin/login'); }}>Sign out</button>
            </div>
          </div>

          {error && <div className="notice notice-error">{error}</div>}
          {loading ? (
            <p style={{ color: 'var(--muted)' }}>Loading...</p>
          ) : jobs.length === 0 ? (
            <div className="empty-state">
              <h3>No jobs yet</h3>
              <p>Create your first job posting.</p>
              <div style={{ marginTop: 18 }}><Link href="/admin/jobs/new" className="btn btn-primary btn-sm">Create job</Link></div>
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Company</th>
                    <th>Category</th>
                    <th>Status</th>
                    <th>Created</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {jobs.map((job) => (
                    <tr key={job.id}>
                      <td>
                        <div style={{ fontWeight: 700 }}>{job.title}</div>
                        <div style={{ color: 'var(--muted)', fontSize: 12 }}>{labelize(job.seniority)} · {labelize(job.contractType)}</div>
                      </td>
                      <td>{job.company?.name}</td>
                      <td>{labelize(job.roleCategory)}</td>
                      <td><span className={`status status-${job.status}`}>{job.status}</span></td>
                      <td>{formatDate(job.createdAt)}</td>
                      <td>
                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                          <Link href={`/jobs/${job.slug}`} className="btn btn-ghost btn-sm">View</Link>
                          {job.status !== 'published' && <button className="btn btn-ghost btn-sm" onClick={() => setStatus(job.id, 'published')}>Approve</button>}
                          {job.status === 'published' && <button className="btn btn-ghost btn-sm" onClick={() => setStatus(job.id, 'draft')}>Unpublish</button>}
                          <button className="btn btn-ghost btn-sm" onClick={() => deleteJob(job.id)} style={{ color: '#b33a3a' }}>Delete</button>
                        </div>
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
