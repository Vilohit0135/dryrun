// Small date helpers shared by the composer and the scheduler. Call them from
// effects and event handlers, never during render, so prerendering stays stable.

const DAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

/** Parse "8:10 am" into hours and minutes. */
function parseClock(time: string): { h: number; m: number } | null {
  const m = time.trim().toLowerCase().match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm)?$/);
  if (!m) return null;
  let h = Number(m[1]) % 12;
  if (m[3] === "pm") h += 12;
  if (!m[3] && Number(m[1]) === 12) h = 12;
  return { h, m: Number(m[2] ?? 0) };
}

/** The next time it's `day` at `time`, in the browser's local time, at least an hour from `from`. */
export function nextOccurrence(day: string, time: string, from: Date): Date {
  const target = DAYS.indexOf(day.trim().toLowerCase());
  const clock = parseClock(time) ?? { h: 9, m: 0 };
  const d = new Date(from);
  d.setSeconds(0, 0);
  d.setHours(clock.h, clock.m);
  let add = target < 0 ? 1 : (target - from.getDay() + 7) % 7;
  if (add === 0 && d.getTime() - from.getTime() < 3600_000) add = 7;
  d.setDate(d.getDate() + add);
  return d;
}

/** Value for <input type="datetime-local">. */
export function toLocalInput(d: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

/** "Tue, Dec 15, 8:10 AM" */
export function formatWhen(d: Date | string): string {
  const date = typeof d === "string" ? new Date(d) : d;
  return date.toLocaleString("en-US", { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
}
