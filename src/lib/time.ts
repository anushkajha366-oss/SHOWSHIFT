import type { LocalISO } from "@/types/festival";

/**
 * Time helpers. All festival times are "local wall-clock" strings. We convert them to
 * epoch-minutes using Date.UTC purely as a calendar calculator so that behaviour is
 * identical in every browser time zone.
 */

export function toEpochMin(iso: LocalISO): number {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(iso);
  if (!m) throw new Error(`Invalid local ISO timestamp: ${iso}`);
  const [, y, mo, d, h, mi] = m;
  return Date.UTC(+y, +mo - 1, +d, +h, +mi) / 60000;
}

export function fromEpochMin(min: number): LocalISO {
  const dt = new Date(min * 60000);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${dt.getUTCFullYear()}-${p(dt.getUTCMonth() + 1)}-${p(dt.getUTCDate())}T${p(
    dt.getUTCHours(),
  )}:${p(dt.getUTCMinutes())}:00`;
}

export function dateToEpochMin(date: string): number {
  return toEpochMin(`${date}T00:00:00`);
}

export function addMinutes(iso: LocalISO, minutes: number): LocalISO {
  return fromEpochMin(toEpochMin(iso) + minutes);
}

/** "HH:MM" from minutes-after-midnight (wraps past 24h). */
export function formatMinutesOfDay(min: number): string {
  const wrapped = ((min % 1440) + 1440) % 1440;
  const h = Math.floor(wrapped / 60);
  const m = wrapped % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function formatTime(iso: LocalISO): string {
  return iso.slice(11, 16);
}

export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${String(m).padStart(2, "0")}m`;
}

const WEEKDAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

export function weekdayOf(date: string): string {
  return WEEKDAYS[new Date(`${date}T00:00:00Z`).getUTCDay()];
}

export function formatDateShort(date: string): string {
  const d = new Date(`${date}T00:00:00Z`);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
}

export function formatNumber(n: number): string {
  return n.toLocaleString("en-GB");
}
