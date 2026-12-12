export function formatPublishedDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return 'Recent';
  }
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function cleanArticleSummary(summary: string): string {
  if (!summary) {
    return 'No summary available for this discovery.';
  }
  const cleaned = summary
    .replace(/\s*The post\s+.+?\s+appeared first on\s+.+?\.?\s*$/i, '')
    .replace(/\s*\[\u2026\]\s*$/, '...')
    .trim();

  return cleaned || summary.trim();
}

export function isSafeExternalUrl(url: string | null | undefined): boolean {
  if (!url) {
    return false;
  }
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function getGreetingPrefix(date = new Date()): string {
  const hour = date.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}
