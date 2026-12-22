const pad = (value: number) => String(value).padStart(2, "0");

/** Local calendar date as "YYYY-MM-DD" (what the date field shows and accepts). */
export const toDateInput = (date: Date): string =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

/**
 * Parses "YYYY-MM-DD" as a local date and keeps `timeFrom`'s time of day, so a transaction
 * added "today" sorts by the moment it was entered. Returns null for invalid input.
 */
export const fromDateInput = (value: string, timeFrom: Date = new Date()): Date | null => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const [, year, month, day] = match.map(Number);
  const date = new Date(year, month - 1, day, timeFrom.getHours(), timeFrom.getMinutes(), timeFrom.getSeconds());
  // Reject overflow such as 2026-02-31 (which JavaScript would turn into March 3rd).
  return date.getMonth() === month - 1 && date.getDate() === day ? date : null;
};

export const daysAgo = (days: number): Date => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date;
};
