/**
 * Formats a Date into a concise, readable dashboard date string (e.g. "Tuesday, Dec 22, 2026").
 */
export function formatTodayDate(date: Date = new Date()): string {
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Returns a local YYYY-MM-DD date string shifted by offsetDays from today.
 */
export function getLocalISODate(offsetDays = 0): string {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Validates that a string is a real calendar date in YYYY-MM-DD format.
 */
export function isValidISODate(value: string): boolean {
  const trimmed = value.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return false;
  }
  const [yearStr, monthStr, dayStr] = trimmed.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);
  const parsed = new Date(year, month - 1, day);
  return (
    parsed.getFullYear() === year &&
    parsed.getMonth() === month - 1 &&
    parsed.getDate() === day
  );
}

/**
 * Returns true when a pending task's valid YYYY-MM-DD due date is earlier than today.
 */
export function isTaskOverdue(isoDate: string, completed: boolean): boolean {
  if (completed || !isValidISODate(isoDate)) {
    return false;
  }
  return isoDate.trim() < getLocalISODate(0);
}

/**
 * Formats a YYYY-MM-DD due date into a human-friendly label for task cards.
 */
export function formatDueDate(isoDate: string): string {
  const trimmed = isoDate.trim();
  if (!isValidISODate(trimmed)) {
    return isoDate;
  }
  const today = getLocalISODate(0);
  const tomorrow = getLocalISODate(1);
  const yesterday = getLocalISODate(-1);
  const [yearStr, monthStr, dayStr] = trimmed.split('-');
  const date = new Date(Number(yearStr), Number(monthStr) - 1, Number(dayStr));
  const formatted = date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  if (trimmed === today) {
    return `Today · ${formatted}`;
  }
  if (trimmed === tomorrow) {
    return `Tomorrow · ${formatted}`;
  }
  if (trimmed === yesterday) {
    return `Yesterday · ${formatted}`;
  }
  return formatted;
}
