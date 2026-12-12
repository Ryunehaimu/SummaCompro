/**
 * Converts a stored CMS text value to HTML for rendering/editing.
 * Values saved before the rich-text editor was introduced are plain text
 * with `\n\n` paragraph separators; those are converted to <p>/<br> here.
 */
export function toHtml(value: unknown): string {
  if (value == null) return '';
  // Pasted content often glues every word together with &nbsp; — normalize to
  // regular spaces so lines can wrap between words normally.
  const str = String(value).replace(/&nbsp;/gi, ' ').replace(/ /g, ' ');
  if (!str.trim()) return '';
  if (/<[a-z][\s\S]*?>/i.test(str)) return str; // already HTML
  const esc = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return str
    .split(/\n{2,}/)
    .map((p) => `<p>${esc(p.trim()).replace(/\n/g, '<br>')}</p>`)
    .join('');
}

/** Strips HTML tags — for contexts that need plain text (e.g. PDFs). */
export function toPlainText(value: unknown): string {
  return toHtml(value)
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>\s*<p[^>]*>/gi, '\n\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .trim();
}
