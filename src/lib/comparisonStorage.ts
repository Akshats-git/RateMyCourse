const STORAGE_KEY = 'course_comparison_list';
export const COMPARISON_LIST_UPDATED = 'comparison-list-updated';

export function normalizeCourseIds(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const ids = value
    .filter((id): id is string => typeof id === 'string')
    .map((id) => id.trim().toLowerCase())
    .filter(Boolean);
  return [...new Set(ids)].slice(0, 4);
}

export function getComparisonList(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return stored ? normalizeCourseIds(JSON.parse(stored)) : [];
  } catch {
    return [];
  }
}

export function setComparisonList(courseIds: string[]) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalizeCourseIds(courseIds)));
  window.dispatchEvent(new Event(COMPARISON_LIST_UPDATED));
}
