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
  status: 'draft' | 'published' | 'expired' | 'archived';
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

