/**
 * Calculates estimated reading time in minutes based on average human
 * technical/non-fiction reading speed (~200 words per minute).
 */
export const AVERAGE_WPM = 200;

export function countWords(text = '') {
  if (!text || typeof text !== 'string') return 0;
  const cleaned = text
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/[*_~>]/g, ' ')
    .trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).filter(Boolean).length;
}

export function calculateReadTime(text = '', wpm = AVERAGE_WPM) {
  const words = countWords(text);
  const minutes = Math.max(1, Math.ceil(words / wpm));
  return `${minutes} min`;
}

export function getBlogReadTime(blog) {
  if (!blog) return '1 min';
  return calculateReadTime(blog.content || blog.excerpt || '');
}
