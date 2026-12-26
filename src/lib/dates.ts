const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];

// "August 2026" or "2026" as a count of months. A year alone means January, or December when it is an end date.
export function parseMonth(value: string, end = false): number | null {
  const m = value.trim().toLowerCase().match(/^(?:([a-z]{3,9})\s+)?((?:19|20)\d{2})$/);
  if (!m) return null;
  if (!m[1]) return Number(m[2]) * 12 + (end ? 11 : 0);
  const month = MONTHS.findIndex((name) => name === m[1] || name.slice(0, 3) === m[1]);
  return month < 0 ? null : Number(m[2]) * 12 + month;
}

export function when(start: string, end: string) {
  return end ? `${start} to ${end}` : `since ${start}`;
}

type Dated = { slug: string; short: string; name: string; start: string; end: string; ground: string };

// Positions for the timeline bars, as percentages of whole years.
export function timeline(roles: Dated[], now = new Date()) {
  const today = now.getUTCFullYear() * 12 + now.getUTCMonth();
  const spans = roles.flatMap((r) => {
    const from = parseMonth(r.start);
    if (from === null) return [];
    const to = r.end ? parseMonth(r.end, true) ?? today : today;
    return [{ ...r, from, to: Math.max(from, to) + 1 }];
  });
  if (!spans.length) return { bars: [], years: [] };
  const first = Math.floor(Math.min(...spans.map((s) => s.from)) / 12);
  const last = Math.floor((Math.max(...spans.map((s) => s.to)) - 1) / 12);
  const total = (last - first + 1) * 12;
  const pc = (n: number) => Math.round((n / total) * 1000) / 10;
  const bars = spans.sort((a, b) => a.from - b.from).map((s) => {
    const start = pc(s.from - first * 12);
    const width = pc(s.to - s.from);
    // the label goes inside a long bar, otherwise on whichever side has room
    const label: 'inside' | 'after' | 'before' = width >= 45 ? 'inside' : start + width <= 62 ? 'after' : 'before';
    return { slug: s.slug, name: s.short || s.name, ground: s.ground, start, width, label };
  });
  return { bars, years: Array.from({ length: last - first + 1 }, (_, i) => first + i) };
}
