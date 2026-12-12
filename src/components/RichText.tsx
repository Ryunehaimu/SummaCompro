import { toHtml } from '@/lib/richtext';

/**
 * Renders a CMS free-text field. Content may be HTML (rich-text editor) or
 * legacy plain text — both are normalized by toHtml().
 */
export default function RichText({
  html,
  className,
}: {
  html?: string | null;
  className?: string;
}) {
  return (
    <div
      className={`rich-text ${className ?? ''}`}
      dangerouslySetInnerHTML={{ __html: toHtml(html) }}
    />
  );
}
