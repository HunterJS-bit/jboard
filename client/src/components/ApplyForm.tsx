'use client';

import { FormEvent, useState } from 'react';
import { apiBase } from '@/lib/api';

export function ApplyForm({ jobId, jobTitle, applyUrl, applyEmail }: { jobId: string; jobTitle: string; applyUrl?: string | null; applyEmail?: string | null }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [resumeUrl, setResumeUrl] = useState('');
  const [coverNote, setCoverNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${apiBase()}/api/applications`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobId, name, email, resumeUrl: resumeUrl || null, coverNote: coverNote || null }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to submit application');
      setSuccess(true);
      setName(''); setEmail(''); setResumeUrl(''); setCoverNote('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit application');
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <button className="btn btn-primary" onClick={() => setOpen(true)}>Apply Now</button>
        {applyUrl && <a href={applyUrl} target="_blank" rel="noreferrer" className="btn btn-ghost">Apply on company site</a>}
        {!applyUrl && applyEmail && <a href={`mailto:${applyEmail}?subject=${encodeURIComponent(`Application: ${jobTitle}`)}`} className="btn btn-ghost">Apply via email</a>}
      </div>

      {open && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={(e) => { if (e.target === e.currentTarget) setOpen(false); }}>
          <div className="modal">
            <div className="modal-head">
              <div>
                <h3 style={{ margin: 0 }}>Apply for this job</h3>
                <p style={{ margin: '6px 0 0', color: 'var(--muted)', fontSize: 14 }}>{jobTitle}</p>
              </div>
              <button className="modal-close" onClick={() => setOpen(false)} aria-label="Close">×</button>
            </div>

            {success ? (
              <div className="notice notice-success" style={{ margin: 0 }}>
                Application submitted successfully. The employer will review your details.
                <div style={{ marginTop: 14 }}><button className="btn btn-primary btn-sm" onClick={() => { setSuccess(false); setOpen(false); }}>Close</button></div>
              </div>
            ) : (
              <form onSubmit={onSubmit} className="stack">
                {error && <div className="notice notice-error">{error}</div>}
                <div className="form-group">
                  <label htmlFor="apply-name">Full name *</label>
                  <input id="apply-name" value={name} onChange={(e) => setName(e.target.value)} required />
                </div>
                <div className="form-group">
                  <label htmlFor="apply-email">Email *</label>
                  <input id="apply-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                </div>
                <div className="form-group">
                  <label htmlFor="apply-resume">Resume URL</label>
                  <input id="apply-resume" type="url" value={resumeUrl} onChange={(e) => setResumeUrl(e.target.value)} placeholder="https://... (LinkedIn, Google Drive, portfolio)" />
                </div>
                <div className="form-group">
                  <label htmlFor="apply-note">Cover note</label>
                  <textarea id="apply-note" value={coverNote} onChange={(e) => setCoverNote(e.target.value)} style={{ minHeight: 140 }} placeholder="A short note about why you're a good fit..." />
                </div>
                <div className="form-actions" style={{ marginTop: 8 }}>
                  <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Submitting...' : 'Submit application'}</button>
                  <button type="button" className="btn btn-ghost" onClick={() => setOpen(false)}>Cancel</button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
