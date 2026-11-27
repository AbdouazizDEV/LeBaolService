export function resolveRequestLocale(
  header: string | undefined,
  supported: readonly string[],
  fallback: string,
): string {
  if (!header) {
    return fallback;
  }

  const tags = header
    .split(',')
    .map((part) => part.split(';')[0]?.trim().toLowerCase())
    .filter((tag): tag is string => Boolean(tag));

  for (const tag of tags) {
    if (supported.includes(tag)) {
      return tag;
    }

    const primary = tag.split('-')[0];
    if (primary && supported.includes(primary)) {
      return primary;
    }
  }

  return fallback;
}
