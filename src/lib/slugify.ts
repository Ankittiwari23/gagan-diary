/**
 * Generates a URL-safe slug from any string (supports Hindi/Unicode).
 * - Lowercases Latin characters
 * - Replaces spaces/underscores with hyphens
 * - Strips non-alphanumeric, non-Unicode-letter, non-hyphen characters
 * - Collapses multiple hyphens
 * - Trims leading/trailing hyphens
 */
export function slugify(text: string): string {
  return text
    .normalize("NFC")
    .toLowerCase()
    .replace(/[\s_]+/g, "-")
    .replace(/[^\p{L}\p{N}-]/gu, "")
    .replace(/-{2,}/g, "-")
    .replace(/^-+|-+$/g, "")
    || "untitled";
}

/**
 * Ensures a tag is unique among existing tags by appending a numeric suffix.
 */
export function uniqueTag(base: string, existingTags: string[]): string {
  const set = new Set(existingTags);
  if (!set.has(base)) return base;
  let i = 2;
  while (set.has(`${base}-${i}`)) i++;
  return `${base}-${i}`;
}
