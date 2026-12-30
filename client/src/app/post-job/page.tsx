'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { apiBase } from '@/lib/api';

const initial = {
  companyName: '',
  companyWebsite: '',
  companyEmail: '',
  companyLogoUrl: '',
  title: '',
  roleCategory: 'node_backend',
  contractType: 'full_time_remote',
  seniority: 'mid',
  timezoneRegion: 'global_async',
  travelRequired: 'none',
  location: '',
  country: '',
  salaryMin: '',
  salaryMax: '',
  rateUnit: 'year',
  currency: 'USD',
  awsServices: '',
  techStack: '',
  descriptionMd: '',
  applyUrl: '',
  applyEmail: '',
};

function splitTags(v: string): string[] {
  return v.split(',').map((s) => s.trim()).filter(Boolean);
}

export default function PostJobPage() {
  const [form, setForm] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function set<K extends keyof typeof initial>(key: K, value: (typeof initial)[K]) {
    setForm((p) => ({ ...p, [key]: value }));
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);
    try {
      const payload = {
        company: {
          name: form.companyName,
          websiteUrl: form.companyWebsite || null,
          contactEmail: form.companyEmail,
          logoUrl: form.companyLogoUrl || null,
        },
        job: {
          title: form.title,
          roleCategory: form.roleCategory,
          contractType: form.contractType,
          seniority: form.seniority,
          timezoneRegion: form.timezoneRegion,
          travelRequired: form.travelRequired,
          location: form.location || null,
          country: form.country || null,
          salaryMin: form.salaryMin ? Number(form.salaryMin) : null,
          salaryMax: form.salaryMax ? Number(form.salaryMax) : null,
          rateUnit: form.rateUnit,
          currency: form.currency,
          awsServices: splitTags(form.awsServices),
          techStack: splitTags(form.techStack),
          descriptionMd: form.descriptionMd,
          applyUrl: form.applyUrl || null,
          applyEmail: form.applyEmail || null,
        },
      };

      const res = await fetch(`${apiBase()}/api/jobs/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to submit job');
      setSuccess('Your job was submitted for review. An admin will publish it after moderation.');
      setForm(initial);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit job');
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <div className="page-banner">
        <div className="container">
          <div className="breadcrumbs"><Link href="/">Home</Link><span>/</span><span>Post a Job</span></div>
          <h1>Post a Job</h1>
          <p className="section-sub" style={{ marginTop: 10 }}>Submit your role for review. Approved listings go live on the board.</p>
        </div>
      </div>

      <section className="section">
        <div className="container" style={{ maxWidth: 980 }}>
          <div className="admin-card">
            {error && <div className="notice notice-error">{error}</div>}
            {success && <div className="notice notice-success">{success}</div>}

            <form onSubmit={onSubmit}>
              <div className="form-grid">
                <div className="form-divider" style={{ marginTop: 0, paddingTop: 0, borderTop: 'none' }}>Company</div>
                <div className="form-group">
                  <label htmlFor="companyName">Company name *</label>
                  <input id="companyName" value={form.companyName} onChange={(e) => set('companyName', e.target.value)} required />
                </div>
                <div className="form-group">
                  <label htmlFor="companyEmail">Contact email *</label>
                  <input id="companyEmail" type="email" value={form.companyEmail} onChange={(e) => set('companyEmail', e.target.value)} required />
                </div>
                <div className="form-group">
                  <label htmlFor="companyWebsite">Website</label>
                  <input id="companyWebsite" type="url" value={form.companyWebsite} onChange={(e) => set('companyWebsite', e.target.value)} placeholder="https://..." />
                </div>
                <div className="form-group">
                  <label htmlFor="companyLogoUrl">Logo URL</label>
                  <input id="companyLogoUrl" type="url" value={form.companyLogoUrl} onChange={(e) => set('companyLogoUrl', e.target.value)} placeholder="https://..." />
                </div>

                <div className="form-divider">Job details</div>
                <div className="form-group full">
                  <label htmlFor="title">Job title *</label>
                  <input id="title" value={form.title} onChange={(e) => set('title', e.target.value)} required placeholder="e.g. Senior Node.js Backend Engineer" />
                </div>
                <div className="form-group">
                  <label htmlFor="roleCategory">Category *</label>
                  <select id="roleCategory" value={form.roleCategory} onChange={(e) => set('roleCategory', e.target.value)}>
                    <option value="node_backend">Node.js Backend</option>
                    <option value="aws_cloud">AWS Cloud</option>
                    <option value="fde">FDE</option>
                    <option value="solutions_arch">Solutions Architect</option>
                    <option value="fullstack">Fullstack</option>
                    <option value="devops">DevOps</option>
                    <option value="data">Data</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="contractType">Contract type *</label>
                  <select id="contractType" value={form.contractType} onChange={(e) => set('contractType', e.target.value)}>
                    <option value="full_time_remote">Full-time Remote</option>
                    <option value="contract">Contract</option>
                    <option value="b2b">B2B</option>
                    <option value="part_time">Part-time</option>
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="seniority">Seniority *</label>
                  <select id="seniority" value={form.seniority} onChange={(e) => set('seniority', e.target.value)}>
                    <option value="junior">Junior</option>
                    <option value="mid">Mid</option>
                    <option value="senior">Senior</option>
                    <option value="lead">Lead</option>
                    <option value="principal">Principal</option>
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="timezoneRegion">Timezone region *</label>
                  <select id="timezoneRegion" value={form.timezoneRegion} onChange={(e) => set('timezoneRegion', e.target.value)}>
                    <option value="global_async">Global (Async)</option>
                    <option value="us_only">US Only</option>
                    <option value="us_overlap">US Overlap</option>
                    <option value="eu_only">EU Only</option>
                    <option value="emea">EMEA</option>
                    <option value="apac">APAC</option>
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="location">Location label</label>
                  <input id="location" value={form.location} onChange={(e) => set('location', e.target.value)} placeholder="e.g. Remote, New York" />
                </div>
                <div className="form-group">
                  <label htmlFor="country">Country</label>
                  <input id="country" value={form.country} onChange={(e) => set('country', e.target.value)} placeholder="e.g. United States" />
                </div>
                <div className="form-group">
                  <label htmlFor="travelRequired">Travel required</label>
                  <select id="travelRequired" value={form.travelRequired} onChange={(e) => set('travelRequired', e.target.value)}>
                    <option value="none">None</option>
                    <option value="occasional">Occasional</option>
                    <option value="frequent">Frequent</option>
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="currency">Currency</label>
                  <input id="currency" value={form.currency} onChange={(e) => set('currency', e.target.value.toUpperCase())} maxLength={3} />
                </div>
                <div className="form-group">
                  <label htmlFor="salaryMin">Salary min</label>
                  <input id="salaryMin" type="number" value={form.salaryMin} onChange={(e) => set('salaryMin', e.target.value)} />
                </div>
                <div className="form-group">
                  <label htmlFor="salaryMax">Salary max</label>
                  <input id="salaryMax" type="number" value={form.salaryMax} onChange={(e) => set('salaryMax', e.target.value)} />
                </div>
                <div className="form-group">
                  <label htmlFor="rateUnit">Rate unit</label>
                  <select id="rateUnit" value={form.rateUnit} onChange={(e) => set('rateUnit', e.target.value)}>
                    <option value="year">Per year</option>
                    <option value="hour">Per hour</option>
                    <option value="day">Per day</option>
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="applyEmail">Apply email</label>
                  <input id="applyEmail" type="email" value={form.applyEmail} onChange={(e) => set('applyEmail', e.target.value)} />
                </div>
                <div className="form-group">
                  <label htmlFor="applyUrl">Apply URL</label>
                  <input id="applyUrl" type="url" value={form.applyUrl} onChange={(e) => set('applyUrl', e.target.value)} placeholder="https://..." />
                </div>
                <div className="form-group">
                  <label htmlFor="awsServices">AWS services (comma-separated)</label>
                  <input id="awsServices" value={form.awsServices} onChange={(e) => set('awsServices', e.target.value)} placeholder="Lambda, ECS, RDS" />
                </div>
                <div className="form-group">
                  <label htmlFor="techStack">Tech stack (comma-separated)</label>
                  <input id="techStack" value={form.techStack} onChange={(e) => set('techStack', e.target.value)} placeholder="Node.js, TypeScript, PostgreSQL" />
                </div>
                <div className="form-group full">
                  <label htmlFor="descriptionMd">Job description (Markdown) *</label>
                  <textarea id="descriptionMd" value={form.descriptionMd} onChange={(e) => set('descriptionMd', e.target.value)} required style={{ minHeight: 260 }} placeholder={"## About the role\n\n...\n\n## Responsibilities\n- ...\n\n## Requirements\n- ..."} />
                  <span className="form-hint">Supports Markdown (headings, lists, links, tables). Submissions are reviewed before publishing.</span>
                </div>
              </div>

              <div className="form-actions">
                <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Submitting...' : 'Submit for review'}</button>
                <Link href="/jobs" className="btn btn-ghost">Cancel</Link>
              </div>
            </form>
          </div>
        </div>
      </section>
    </>
  );
}
