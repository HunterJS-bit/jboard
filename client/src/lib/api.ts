import { JobsResponse, Job, Company, BlogResponse, BlogPost, CompanyJobsResponse, CategoryCount } from './types';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:4001';

type ListParams = Record<string, string | number | undefined | null>;

function buildQuery(params: ListParams): string {
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') sp.set(k, String(v));
  });
  const q = sp.toString();
  return q ? `?${q}` : '';
}

export async function fetchJobs(params: ListParams = {}): Promise<JobsResponse> {
  const res = await fetch(`${API_BASE}/api/jobs${buildQuery(params)}`, { cache: 'no-store' });
  if (!res.ok) throw new Error('Failed to fetch jobs');
  return res.json();
}

export async function fetchJob(slug: string): Promise<Job | null> {
  const res = await fetch(`${API_BASE}/api/jobs/${encodeURIComponent(slug)}`, { cache: 'no-store' });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error('Failed to fetch job');
  const json = await res.json();
  return json.data;
}

export async function fetchCompanies(q?: string): Promise<Company[]> {
  const res = await fetch(`${API_BASE}/api/companies${buildQuery({ q })}`, { cache: 'no-store' });
  if (!res.ok) throw new Error('Failed to fetch companies');
  const json = await res.json();
  return json.data;
}

export async function fetchCompanyJobs(slug: string): Promise<CompanyJobsResponse['data'] | null> {
  const res = await fetch(`${API_BASE}/api/companies/${encodeURIComponent(slug)}/jobs`, { cache: 'no-store' });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error('Failed to fetch company jobs');
  const json = (await res.json()) as CompanyJobsResponse;
  return json.data;
}

export async function fetchCategoryCounts(): Promise<CategoryCount[]> {
  const res = await fetch(`${API_BASE}/api/jobs/meta/categories`, { cache: 'no-store' });
  if (!res.ok) throw new Error('Failed to fetch categories');
  const json = await res.json();
  return json.data;
}

export async function fetchBlogPosts(params: ListParams = {}): Promise<BlogResponse> {
  const res = await fetch(`${API_BASE}/api/blog${buildQuery(params)}`, { cache: 'no-store' });
  if (!res.ok) throw new Error('Failed to fetch blog posts');
  return res.json();
}

export async function fetchBlogPost(slug: string): Promise<BlogPost | null> {
  const res = await fetch(`${API_BASE}/api/blog/${encodeURIComponent(slug)}`, { cache: 'no-store' });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error('Failed to fetch blog post');
  const json = await res.json();
  return json.data;
}

export function apiBase() {
  return API_BASE;
}
