'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { apiBase } from '@/lib/api';
import { authHeaders, clearToken, getToken } from '@/lib/admin';
import { BlogPost } from '@/lib/types';
import { formatDate } from '@/lib/format';

export default function AdminBlogPage() {
  const router = useRouter();
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${apiBase()}/api/admin/blog`, { headers: { ...authHeaders() }, cache: 'no-store' });
      const json = await res.json();
      if (!res.ok) {
        if (res.status === 401) { clearToken(); router.push('/admin/login'); return; }
        throw new Error(json.error || 'Failed to load posts');
      }
      setPosts(json.data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load posts');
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

  async function deletePost(id: string) {
    if (!confirm('Delete this post?')) return;
    const res = await fetch(`${apiBase()}/api/blog/${id}`, { method: 'DELETE', headers: { ...authHeaders() } });
    if (res.status === 401) { clearToken(); router.push('/admin/login'); return; }
    if (!res.ok) {
      const json = await res.json().catch(() => ({}));
      alert(json.error || 'Failed to delete');
      return;
    }
    setPosts((prev) => prev.filter((p) => p.id !== id));
  }

  return (
    <div className="admin-shell">
      <div className="container">
        <div className="admin-card">
          <div className="admin-top">
            <div>
              <h1>Blog posts</h1>
              <p>Create and manage blog content.</p>
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <Link href="/admin/blog/new" className="btn btn-primary btn-sm">New post</Link>
              <Link href="/admin/jobs" className="btn btn-ghost btn-sm">Jobs</Link>
              <button className="btn btn-ghost btn-sm" onClick={() => { clearToken(); router.push('/admin/login'); }}>Sign out</button>
            </div>
          </div>

          {error && <div className="notice notice-error">{error}</div>}
          {loading ? (
            <p style={{ color: 'var(--muted)' }}>Loading...</p>
          ) : posts.length === 0 ? (
            <div className="empty-state">
              <h3>No blog posts yet</h3>
              <p>Create your first post.</p>
              <div style={{ marginTop: 18 }}><Link href="/admin/blog/new" className="btn btn-primary btn-sm">Create post</Link></div>
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Title</th><th>Category</th><th>Status</th><th>Published</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {posts.map((post) => (
                    <tr key={post.id}>
                      <td>
                        <div style={{ fontWeight: 700 }}>{post.title}</div>
                        <div style={{ color: 'var(--muted)', fontSize: 12 }}>/{post.slug}</div>
                      </td>
                      <td>{post.category}</td>
                      <td><span className={`status status-${post.status}`}>{post.status}</span></td>
                      <td>{formatDate(post.publishedAt || post.createdAt)}</td>
                      <td>
                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                          <Link href={`/blog/${post.slug}`} className="btn btn-ghost btn-sm">View</Link>
                          <button className="btn btn-ghost btn-sm" onClick={() => deletePost(post.id)} style={{ color: '#b33a3a' }}>Delete</button>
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
