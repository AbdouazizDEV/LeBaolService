const MILLISECONDS_PER_SECOND = 1000;
const SECONDS_PER_MINUTE = 60;
const SECONDS_PER_DAY = 86_400;
const MINIMUM_DISPLAY_MINUTES = 1;

export function addSeconds(date: Date, seconds: number): Date {
  return new Date(date.getTime() + seconds * MILLISECONDS_PER_SECOND);
}

export function addDays(date: Date, days: number): Date {
  return addSeconds(date, days * SECONDS_PER_DAY);
}

export function durationMinutes(seconds: number): number {
  return Math.max(MINIMUM_DISPLAY_MINUTES, Math.ceil(seconds / SECONDS_PER_MINUTE));
}
