'use client';

import { FormEvent, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { apiBase, fetchCompanies } from '@/lib/api';
import { authHeaders, clearToken, getToken } from '@/lib/admin';
import { Company } from '@/lib/types';

const initialJob = {
  companyId: '',
  title: '',
  roleCategory: 'node_backend',
  contractType: 'full_time_remote',
  seniority: 'senior',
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
  status: 'published',
  tier: 'standard',
  isCurated: false,
};

const initialCompany = {
  name: '',
  websiteUrl: '',
  contactEmail: '',
  logoUrl: '',
};

export default function NewJobPage() {
  const router = useRouter();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [job, setJob] = useState(initialJob);
  const [companyMode, setCompanyMode] = useState<'existing' | 'new'>('existing');
  const [company, setCompany] = useState(initialCompany);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      router.replace('/admin/login');
      return;
    }
    fetchCompanies()
      .then((rows) => {
        setCompanies(rows);
        if (rows.length === 0) setCompanyMode('new');
        if (rows.length > 0) setJob((j) => ({ ...j, companyId: rows[0].id }));
      })
      .catch(() => {
        // ignore; form still usable for new company
        setCompanyMode('new');
      });
  }, [router]);

  function setJobField<K extends keyof typeof initialJob>(key: K, value: (typeof initialJob)[K]) {
    setJob((prev) => ({ ...prev, [key]: value }));
  }
  function setCompanyField<K extends keyof typeof initialCompany>(key: K, value: (typeof initialCompany)[K]) {
    setCompany((prev) => ({ ...prev, [key]: value }));
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      const headers = { 'Content-Type': 'application/json', ...authHeaders() };
      let companyId = job.companyId;

      if (companyMode === 'new') {
        const resCompany = await fetch(`${apiBase()}/api/companies`, {
          method: 'POST',
          headers,
          body: JSON.stringify({
            name: company.name,
            websiteUrl: company.websiteUrl || null,
            contactEmail: company.contactEmail,
            logoUrl: company.logoUrl || null,
          }),
        });
        const companyJson = await resCompany.json();
        if (!resCompany.ok) {
          if (resCompany.status === 401) { clearToken(); router.push('/admin/login'); return; }
          throw new Error(companyJson.error || 'Failed to create company');
        }
        companyId = companyJson.data.id;
      }

      if (!companyId) throw new Error('Please select or create a company');

      const payload = {
        companyId,
        title: job.title,
        roleCategory: job.roleCategory,
        contractType: job.contractType,
        seniority: job.seniority,
        timezoneRegion: job.timezoneRegion,
        travelRequired: job.travelRequired,
        location: job.location || null,
        country: job.country || null,
        salaryMin: job.salaryMin ? Number(job.salaryMin) : null,
        salaryMax: job.salaryMax ? Number(job.salaryMax) : null,
        rateUnit: job.rateUnit,
        currency: job.currency,
        awsServices: job.awsServices.split(',').map((s) => s.trim()).filter(Boolean),
        techStack: job.techStack.split(',').map((s) => s.trim()).filter(Boolean),
        descriptionMd: job.descriptionMd,
        applyUrl: job.applyUrl || null,
        applyEmail: job.applyEmail || null,
        status: job.status,
        tier: job.tier,
        isCurated: job.isCurated,
      };

      const res = await fetch(`${apiBase()}/api/jobs`, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        if (res.status === 401) { clearToken(); router.push('/admin/login'); return; }
        throw new Error(json.error || 'Failed to create job');
      }

      setSuccess(`Job created: ${json.data.title}`);
      setJob(initialJob);
      setCompany(initialCompany);
      // refresh companies list
      fetchCompanies().then(setCompanies).catch(() => {});
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create job');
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
              <h1>Post a new job</h1>
              <p>Create a company (if needed) and publish a job listing.</p>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <Link href="/admin/jobs" className="btn btn-ghost btn-sm">All jobs</Link>
              <button className="btn btn-ghost btn-sm" onClick={() => { clearToken(); router.push('/admin/login'); }}>Sign out</button>
            </div>
          </div>

          {error && <div className="notice notice-error">{error}</div>}
          {success && <div className="notice notice-success">{success} <Link href="/admin/jobs" style={{ fontWeight: 700, textDecoration: 'underline' }}>View all jobs</Link></div>}

          <form onSubmit={onSubmit}>
            <div className="form-grid">
              <div className="form-divider">Company</div>

              <div className="form-group full">
                <label>Company source</label>
                <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                  <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontWeight: 500 }}>
                    <input type="radio" name="companyMode" checked={companyMode === 'existing'} onChange={() => setCompanyMode('existing')} />
                    Use existing company
                  </label>
                  <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontWeight: 500 }}>
                    <input type="radio" name="companyMode" checked={companyMode === 'new'} onChange={() => setCompanyMode('new')} />
                    Create new company
                  </label>
                </div>
              </div>

              {companyMode === 'existing' ? (
                <div className="form-group full">
                  <label htmlFor="companyId">Company</label>
                  <select id="companyId" value={job.companyId} onChange={(e) => setJobField('companyId', e.target.value)} required={companyMode === 'existing'}>
                    <option value="">Select a company</option>
                    {companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                  {companies.length === 0 && <span className="form-hint">No companies yet. Create a new one.</span>}
                </div>
              ) : (
                <>
                  <div className="form-group">
                    <label htmlFor="companyName">Company name *</label>
                    <input id="companyName" value={company.name} onChange={(e) => setCompanyField('name', e.target.value)} required />
                  </div>
                  <div className="form-group">
                    <label htmlFor="contactEmail">Contact email *</label>
                    <input id="contactEmail" type="email" value={company.contactEmail} onChange={(e) => setCompanyField('contactEmail', e.target.value)} required />
                  </div>
                  <div className="form-group">
                    <label htmlFor="websiteUrl">Website URL</label>
                    <input id="websiteUrl" type="url" value={company.websiteUrl} onChange={(e) => setCompanyField('websiteUrl', e.target.value)} placeholder="https://..." />
                  </div>
                  <div className="form-group">
                    <label htmlFor="logoUrl">Logo URL</label>
                    <input id="logoUrl" type="url" value={company.logoUrl} onChange={(e) => setCompanyField('logoUrl', e.target.value)} placeholder="https://..." />
                  </div>
                </>
              )}

              <div className="form-divider">Job details</div>

              <div className="form-group">
                <label htmlFor="title">Job title *</label>
                <input id="title" value={job.title} onChange={(e) => setJobField('title', e.target.value)} required placeholder="e.g. Senior Node.js Backend Engineer" />
              </div>
              <div className="form-group">
                <label htmlFor="status">Status</label>
                <select id="status" value={job.status} onChange={(e) => setJobField('status', e.target.value)}>
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="roleCategory">Role category *</label>
                <select id="roleCategory" value={job.roleCategory} onChange={(e) => setJobField('roleCategory', e.target.value)}>
                  <option value="fde">FDE</option>
                  <option value="node_backend">Node.js Backend</option>
                  <option value="aws_cloud">AWS Cloud</option>
                  <option value="solutions_arch">Solutions Architect</option>
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="contractType">Contract type *</label>
                <select id="contractType" value={job.contractType} onChange={(e) => setJobField('contractType', e.target.value)}>
                  <option value="contract">Contract</option>
                  <option value="b2b">B2B</option>
                  <option value="full_time_remote">Full-time Remote</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="seniority">Seniority *</label>
                <select id="seniority" value={job.seniority} onChange={(e) => setJobField('seniority', e.target.value)}>
                  <option value="mid">Mid</option>
                  <option value="senior">Senior</option>
                  <option value="lead">Lead</option>
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="timezoneRegion">Timezone region *</label>
                <select id="timezoneRegion" value={job.timezoneRegion} onChange={(e) => setJobField('timezoneRegion', e.target.value)}>
                  <option value="global_async">Global / Async</option>
                  <option value="cet_overlap">CET Overlap</option>
                  <option value="us_east_overlap">US East Overlap</option>
                  <option value="americas">Americas</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="travelRequired">Travel required</label>
                <select id="travelRequired" value={job.travelRequired} onChange={(e) => setJobField('travelRequired', e.target.value)}>
                  <option value="none">None</option>
                  <option value="occasional">Occasional</option>
                  <option value="frequent">Frequent</option>
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="tier">Tier</label>
                <select id="tier" value={job.tier} onChange={(e) => setJobField('tier', e.target.value)}>
                  <option value="standard">Standard</option>
                  <option value="featured">Featured</option>
                  <option value="pinned">Pinned</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="location">Location (display)</label>
                <input id="location" value={job.location} onChange={(e) => setJobField('location', e.target.value)} placeholder="e.g. Berlin, Germany / Remote" />
              </div>
              <div className="form-group">
                <label htmlFor="country">Country</label>
                <input id="country" value={job.country} onChange={(e) => setJobField('country', e.target.value)} placeholder="e.g. Germany" />
              </div>

              <div className="form-group">
                <label htmlFor="salaryMin">Salary min</label>
                <input id="salaryMin" type="number" min="0" value={job.salaryMin} onChange={(e) => setJobField('salaryMin', e.target.value)} />
              </div>
              <div className="form-group">
                <label htmlFor="salaryMax">Salary max</label>
                <input id="salaryMax" type="number" min="0" value={job.salaryMax} onChange={(e) => setJobField('salaryMax', e.target.value)} />
              </div>

              <div className="form-group">
                <label htmlFor="rateUnit">Rate unit</label>
                <select id="rateUnit" value={job.rateUnit} onChange={(e) => setJobField('rateUnit', e.target.value)}>
                  <option value="year">Year</option>
                  <option value="hour">Hour</option>
                  <option value="day">Day</option>
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="currency">Currency</label>
                <input id="currency" value={job.currency} onChange={(e) => setJobField('currency', e.target.value.toUpperCase())} maxLength={3} />
              </div>

              <div className="form-group">
                <label htmlFor="awsServices">AWS services (comma-separated)</label>
                <input id="awsServices" value={job.awsServices} onChange={(e) => setJobField('awsServices', e.target.value)} placeholder="Lambda, DynamoDB, ECS, CDK" />
              </div>
              <div className="form-group">
                <label htmlFor="techStack">Tech stack (comma-separated)</label>
                <input id="techStack" value={job.techStack} onChange={(e) => setJobField('techStack', e.target.value)} placeholder="Node.js, TypeScript, PostgreSQL" />
              </div>

              <div className="form-group">
                <label htmlFor="applyUrl">Apply URL</label>
                <input id="applyUrl" type="url" value={job.applyUrl} onChange={(e) => setJobField('applyUrl', e.target.value)} placeholder="https://..." />
              </div>
              <div className="form-group">
                <label htmlFor="applyEmail">Apply email</label>
                <input id="applyEmail" type="email" value={job.applyEmail} onChange={(e) => setJobField('applyEmail', e.target.value)} placeholder="jobs@company.com" />
              </div>

              <div className="form-group full">
                <label htmlFor="descriptionMd">Job description (Markdown) *</label>
                <textarea id="descriptionMd" value={job.descriptionMd} onChange={(e) => setJobField('descriptionMd', e.target.value)} required placeholder={"## About the role\n\nDescribe the role...\n\n## Responsibilities\n- ...\n\n## Requirements\n- ..."} />
                <span className="form-hint">Supports basic Markdown: headings (##), bullet lists (-), and paragraphs.</span>
              </div>

              <div className="form-group full">
                <label style={{ display: 'flex', gap: 10, alignItems: 'center', fontWeight: 500 }}>
                  <input type="checkbox" checked={job.isCurated} onChange={(e) => setJobField('isCurated', e.target.checked)} />
                  Curated listing (manually added)
                </label>
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Saving...' : 'Create job'}</button>
              <Link href="/admin/jobs" className="btn btn-ghost">Cancel</Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
