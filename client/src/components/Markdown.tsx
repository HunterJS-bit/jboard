import { marked } from 'marked';
import DOMPurify from 'isomorphic-dompurify';

marked.setOptions({ gfm: true, breaks: false });

export function Markdown({ content, className = 'prose' }: { content: string; className?: string }) {
  const raw = marked.parse(content || '', { async: false }) as string;
  const html = DOMPurify.sanitize(raw, { USE_PROFILES: { html: true } });
  return <div className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}
