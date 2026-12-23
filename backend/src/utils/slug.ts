export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export function makeJobSlug(title: string, company: string): string {
  const base = slugify(`${title}-${company}`);
  const suffix = Math.random().toString(36).slice(2, 7);
  return `${base}-${suffix}`;
}
