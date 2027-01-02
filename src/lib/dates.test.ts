import { describe, expect, it } from 'vitest';
import { detectDateOrder, toIsoDate, extractTrailingDate, formatDatesIn } from './dates';

describe('detectDateOrder', () => {
  it('detects MDY when some first component exceeds 12', () => {
    expect(detectDateOrder(['4/25/2026', '5/1/2026'])).toBe('MDY');
  });

  it('detects DMY when some second component exceeds 12', () => {
    expect(detectDateOrder(['24/07/2025', '01/05/2025'])).toBe('DMY');
  });

  it('picks the order that keeps a short period together when every number fits a month', () => {
    expect(detectDateOrder(['12/1/2026', '12/2/2026', '12/3/2026'])).toBe('MDY');
    expect(detectDateOrder(['01/12/2026', '02/12/2026', '03/12/2026'])).toBe('DMY');
  });

  it('defaults to DMY when nothing disambiguates', () => {
    expect(detectDateOrder(['01/02/2025', '03/04/2025'])).toBe('DMY');
  });

  it('ignores strings that are not dates', () => {
    expect(detectDateOrder(['not a date', '25/12/2025'])).toBe('DMY');
  });
});

describe('toIsoDate', () => {
  it('converts a DMY date to ISO with local-time suffix', () => {
    expect(toIsoDate('24/07/2025', 'DMY')).toBe('2025-07-24T00:00:00');
  });

  it('converts an MDY date to ISO with local-time suffix', () => {
    expect(toIsoDate('4/25/2026', 'MDY')).toBe('2026-04-25T00:00:00');
  });

  it('expands two-digit years to 20xx', () => {
    expect(toIsoDate('24/07/25', 'DMY')).toBe('2025-07-24T00:00:00');
  });

  it('returns the raw string unchanged when it does not match the date pattern', () => {
    expect(toIsoDate('not-a-date', 'DMY')).toBe('not-a-date');
  });
});

describe('extractTrailingDate', () => {
  it('pulls a trailing date off a label', () => {
    expect(extractTrailingDate('Total followers on 7/23/2026')).toBe('7/23/2026');
  });

  it('returns null when there is no trailing date', () => {
    expect(extractTrailingDate('Total followers')).toBeNull();
  });
});

describe('formatDatesIn', () => {
  it('rewrites every date in a range as DD/MM/YYYY using the given order', () => {
    expect(formatDatesIn('4/1/2026 - 4/30/2026', 'MDY')).toBe('01/04/2026 - 30/04/2026');
  });

  it('keeps the rest of the text and numbers that are not dates', () => {
    expect(formatDatesIn('Top 10 posts, 4/1/2026 - 4/30/2026', 'MDY')).toBe(
      'Top 10 posts, 01/04/2026 - 30/04/2026',
    );
  });
});
