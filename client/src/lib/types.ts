export type Company = {
  id: string;
  name: string;
  slug: string;
  websiteUrl?: string | null;
  contactEmail: string;
  logoUrl?: string | null;
  isVerified: boolean;
  createdAt: string;
};

export type Job = {
  id: string;
  companyId: string;
  title: string;
  slug: string;
  roleCategory: string;
  contractType: string;
  seniority: string;
  timezoneRegion: string;
  travelRequired: string;
  location?: string | null;
  country?: string | null;
  salaryMin?: number | null;
  salaryMax?: number | null;
  rateUnit: 'year' | 'hour' | 'day';
  currency: string;
  awsServices: string[];
  techStack: string[];
  descriptionMd: string;
  applyUrl?: string | null;
  applyEmail?: string | null;
  status: 'draft' | 'pending' | 'published' | 'expired' | 'archived';
  tier: 'standard' | 'featured' | 'pinned';
  isCurated: boolean;
  publishedAt?: string | null;
  expiresAt?: string | null;
  createdAt: string;
  company: Pick<Company, 'id' | 'name' | 'slug' | 'logoUrl' | 'websiteUrl' | 'isVerified'> & {
    contactEmail?: string | null;
  };
};

export type JobsResponse = {
  data: Job[];
  meta: { page: number; limit: number; total: number; totalPages: number };
};

export type BlogPost = {
  id: string;
  title: string;
  slug: string;
  excerpt?: string | null;
  contentMd: string;
  coverImageUrl?: string | null;
  category: string;
  authorName: string;
  status: 'draft' | 'published';
  publishedAt?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type BlogResponse = {
  data: BlogPost[];
  meta: { page: number; limit: number; total: number; totalPages: number };
};

export type Application = {
  id: string;
  jobId: string;
  name: string;
  email: string;
  resumeUrl?: string | null;
  coverNote?: string | null;
  status: 'new' | 'reviewed' | 'shortlisted' | 'rejected';
  createdAt: string;
  job?: { id: string; title: string; slug: string };
  company?: { id: string; name: string };
};

export type CompanyJobsResponse = {
  data: {
    company: Company;
    jobs: Job[];
  };
};

export type CategoryCount = {
  roleCategory: string;
  count: number;
};

