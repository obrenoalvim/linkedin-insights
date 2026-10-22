export type DateOrder = 'DMY' | 'MDY';

const DATE_RE = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})$/;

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
  if (mdyVotes > dmyVotes) return 'MDY';
  return 'DMY';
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
