import type { Job } from './types';

export function formatSalary(job: Pick<Job, 'salaryMin' | 'salaryMax' | 'currency' | 'rateUnit'>): string {
  const { salaryMin, salaryMax, currency, rateUnit } = job;
  if (salaryMin == null && salaryMax == null) return 'Competitive';
  const fmt = (n: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: currency || 'USD', maximumFractionDigits: 0 }).format(n);
  const unit = rateUnit === 'hour' ? '/ hour' : rateUnit === 'day' ? '/ day' : '/ year';
  if (salaryMin != null && salaryMax != null) return `${fmt(salaryMin)} - ${fmt(salaryMax)} ${unit}`;
  if (salaryMin != null) return `From ${fmt(salaryMin)} ${unit}`;
  return `Up to ${fmt(salaryMax!)} ${unit}`;
}

export function formatDate(iso?: string | null): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

export function labelize(value: string): string {
  return value
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}
