export type DateOrder = 'DMY' | 'MDY';

const DATE_RE = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})$/;

function spanOf(rawDates: string[], order: DateOrder): number {
  const times = rawDates
    .map((s) => new Date(toIsoDate(s, order)).getTime())
    .filter((t) => !Number.isNaN(t));
  return times.length ? Math.max(...times) - Math.min(...times) : 0;
}

export function detectDateOrder(rawDates: string[]): DateOrder {
  let dmyVotes = 0;
  let mdyVotes = 0;
  for (const s of rawDates) {
    const m = s.match(DATE_RE);
    if (!m) continue;
    const a = Number(m[1]);
    const b = Number(m[2]);
    if (a > 12) dmyVotes++;
    else if (b > 12) mdyVotes++;
  }
  if (mdyVotes === dmyVotes)
    return spanOf(rawDates, 'MDY') < spanOf(rawDates, 'DMY') ? 'MDY' : 'DMY';
  return mdyVotes > dmyVotes ? 'MDY' : 'DMY';
}

export function toIsoDate(raw: string, order: DateOrder): string {
  const m = raw.match(DATE_RE);
  if (!m) return raw;
  const [, a, b, y] = m;
  const day = order === 'DMY' ? a : b;
  const month = order === 'DMY' ? b : a;
  const year = y.length === 2 ? `20${y}` : y;
  return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}T00:00:00`;
}

export function extractTrailingDate(label: string): string | null {
  const m = label.match(/(\d{1,2}[/.-]\d{1,2}[/.-]\d{2,4})\s*$/);
  return m ? m[1] : null;
}

export function formatDatesIn(text: string, order: DateOrder): string {
  return text.replace(/(?<!\d)\d{1,2}[/.-]\d{1,2}[/.-]\d{2,4}(?!\d)/g, (raw) => {
    const [datePart] = toIsoDate(raw, order).split('T');
    const [y, m, d] = datePart.split('-');
    return `${d}/${m}/${y}`;
  });
}
