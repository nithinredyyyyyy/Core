/** Keep the export caption scoped to the selected stage and group. */
export function posterStageLabel(
  title: string,
  label: string,
  viewCount: number,
  group?: string,
): string {
  const normalized = (value: string) =>
    value.trim().toLowerCase().replace(/\s+/g, " ");
  if (
    normalized(title) === normalized(label) ||
    (!group &&
      !/^group\s/i.test(label) &&
      (viewCount === 1 || label === title + " standings"))
  ) {
    return title;
  }
  const parts = title
    .split("·")
    .map((part) => part.trim())
    .filter(Boolean);
  const seen = new Set(parts.map(normalized));
  for (const part of label
    .split("·")
    .map((part) => part.trim())
    .filter(Boolean)) {
    const key = normalized(part);
    if (!seen.has(key)) {
      parts.push(part);
      seen.add(key);
    }
  }
  return parts.join(" · ");
}
