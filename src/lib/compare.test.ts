import { describe, expect, it } from 'vitest';
import { compareMetric, comparePeriods, isSameExport, summarize } from './compare';
import type { LinkedInExport } from './linkedin-export';

function makeExport(days: number, impressionsPerDay: number, engagementsPerDay: number) {
  const dates = Array.from({ length: days }, (_, i) => `2026-01-${i + 1}`);
  return {
    rangeLabel: `${days} dias`,
    impressions: null,
    membersReached: 500,
    totalFollowers: 1000,
    totalFollowersAsOf: null,
    engagement: dates.map((date) => ({
      date,
      impressions: impressionsPerDay,
      engagements: engagementsPerDay,
    })),
    followers: dates.map((date) => ({ date, newFollowers: 2 })),
    topByEngagement: [],
    topByImpressions: [],
    demographics: [],
  } satisfies LinkedInExport;
}

describe('summarize', () => {
  it('adds up the daily points when there is no total', () => {
    expect(summarize(makeExport(4, 100, 5))).toEqual({
      impressions: 400,
      membersReached: 500,
      newFollowers: 8,
      totalFollowers: 1000,
      engagements: 20,
      engagementRate: 5,
      days: 4,
    });
  });

  it('prefers the total impressions of the export', () => {
    expect(summarize({ ...makeExport(4, 100, 5), impressions: 1000 }).impressions).toBe(1000);
  });
});

describe('compareMetric', () => {
  it('returns the variation up and down in percent', () => {
    expect(compareMetric(150, 100)).toBe(50);
    expect(compareMetric(75, 100)).toBe(-25);
  });

  it('returns null for a zero base or a missing side', () => {
    expect(compareMetric(10, 0)).toBeNull();
    expect(compareMetric(null, 10)).toBeNull();
    expect(compareMetric(10, null)).toBeNull();
  });
});

describe('comparePeriods', () => {
  it('compares totals when both periods have the same number of days', () => {
    const result = comparePeriods(
      summarize(makeExport(10, 200, 10)),
      summarize(makeExport(10, 100, 5)),
    );
    expect(result.byDay).toBe(false);
    expect(result.impressions).toBe(100);
    expect(result.membersReached).toBe(0);
    expect(result.newFollowers).toBe(0);
  });

  it('compares daily averages and skips reach when the lengths differ', () => {
    const result = comparePeriods(
      summarize(makeExport(10, 150, 5)),
      summarize(makeExport(20, 100, 5)),
    );
    expect(result.byDay).toBe(true);
    expect(result.impressions).toBe(50);
    expect(result.newFollowers).toBe(0);
    expect(result.membersReached).toBeNull();
  });

  it('compares the engagement rate in percentage points', () => {
    const result = comparePeriods(
      summarize(makeExport(10, 1000, 54)),
      summarize(makeExport(10, 1000, 50)),
    );
    expect(result.engagementRatePoints).toBeCloseTo(0.4);
  });

  it('has no rate variation when a period has no impressions', () => {
    const result = comparePeriods(
      summarize(makeExport(10, 100, 5)),
      summarize(makeExport(10, 0, 0)),
    );
    expect(result.engagementRatePoints).toBeNull();
  });
});

describe('isSameExport', () => {
  it('matches only the same range and totals', () => {
    expect(isSameExport(makeExport(10, 100, 5), makeExport(10, 100, 5))).toBe(true);
    expect(isSameExport(makeExport(10, 100, 5), makeExport(10, 101, 5))).toBe(false);
  });
});
