import { format, formatDistanceToNow } from 'date-fns';

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * Formats recent timestamps as relative time, switching to an absolute date
 * once older than 7 days for crisp scannability.
 */
export function formatEventTime(date: Date, now = Date.now()): string {
  const ageMs = now - date.getTime();
  if (ageMs > SEVEN_DAYS_MS || ageMs < -SEVEN_DAYS_MS) {
    return format(date, 'MMM d, yyyy');
  }
  return formatDistanceToNow(date, { addSuffix: true });
}
