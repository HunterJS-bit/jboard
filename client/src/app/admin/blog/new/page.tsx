'use client';

import { FormEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { apiBase } from '@/lib/api';
import { authHeaders, clearToken, getToken } from '@/lib/admin';

const initial = {
  title: '',
  excerpt: '',
  contentMd: '',
  coverImageUrl: '',
  category: 'Career Advice',
  authorName: 'Admin',
  status: 'published',
};

export default function NewBlogPostPage() {
  const router = useRouter();
  const [form, setForm] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!getToken()) router.replace('/admin/login');
  }, [router]);

  function set<K extends keyof typeof initial>(key: K, value: (typeof initial)[K]) {
    setForm((p) => ({ ...p, [key]: value }));
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);
    try {
      const res = await fetch(`${apiBase()}/api/blog`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify({
          ...form,
          excerpt: form.excerpt || null,
          coverImageUrl: form.coverImageUrl || null,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        if (res.status === 401) { clearToken(); router.push('/admin/login'); return; }
        throw new Error(json.error || 'Failed to create post');
      }
      setSuccess(`Post created: ${json.data.title}`);
      setForm(initial);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create post');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="admin-shell">
      <div className="container">
        <div className="admin-card">
          <div className="admin-top">
            <div>
              <h1>New blog post</h1>
              <p>Publish career advice, updates, and hiring insights.</p>
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <Link href="/admin/blog" className="btn btn-ghost btn-sm">All posts</Link>
              <Link href="/admin/jobs" className="btn btn-ghost btn-sm">Jobs</Link>
              <button className="btn btn-ghost btn-sm" onClick={() => { clearToken(); router.push('/admin/login'); }}>Sign out</button>
            </div>
          </div>

          {error && <div className="notice notice-error">{error}</div>}
          {success && <div className="notice notice-success">{success} <Link href="/admin/blog" style={{ fontWeight: 700, textDecoration: 'underline' }}>View all posts</Link></div>}

          <form onSubmit={onSubmit}>
            <div className="form-grid">
              <div className="form-group full">
                <label htmlFor="title">Title *</label>
                <input id="title" value={form.title} onChange={(e) => set('title', e.target.value)} required placeholder="e.g. How to land your first Node.js role" />
              </div>
              <div className="form-group">
                <label htmlFor="category">Category</label>
                <input id="category" value={form.category} onChange={(e) => set('category', e.target.value)} placeholder="Career Advice" />
              </div>
              <div className="form-group">
                <label htmlFor="status">Status</label>
                <select id="status" value={form.status} onChange={(e) => set('status', e.target.value)}>
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="authorName">Author name</label>
                <input id="authorName" value={form.authorName} onChange={(e) => set('authorName', e.target.value)} />
              </div>
              <div className="form-group">
                <label htmlFor="coverImageUrl">Cover image URL</label>
                <input id="coverImageUrl" type="url" value={form.coverImageUrl} onChange={(e) => set('coverImageUrl', e.target.value)} placeholder="https://..." />
              </div>
              <div className="form-group full">
                <label htmlFor="excerpt">Excerpt</label>
                <textarea id="excerpt" value={form.excerpt} onChange={(e) => set('excerpt', e.target.value)} style={{ minHeight: 100 }} placeholder="Short summary shown on the blog listing..." />
              </div>
              <div className="form-group full">
                <label htmlFor="contentMd">Content (Markdown) *</label>
                <textarea id="contentMd" value={form.contentMd} onChange={(e) => set('contentMd', e.target.value)} required style={{ minHeight: 320 }} placeholder={"## Introduction\n\nWrite your post...\n\n## Key points\n- ..."} />
                <span className="form-hint">Supports basic Markdown: headings (##), bullet lists (-), and paragraphs.</span>
              </div>
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Saving...' : 'Create post'}</button>
              <Link href="/admin/blog" className="btn btn-ghost">Cancel</Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
