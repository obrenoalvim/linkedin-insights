import type { LinkedInExport } from './linkedin-export';

export function summarize(data: LinkedInExport) {
  const engagements = data.engagement.reduce((s, d) => s + d.engagements, 0);
  const impressions = data.impressions ?? data.engagement.reduce((s, d) => s + d.impressions, 0);
  return {
    impressions,
    membersReached: data.membersReached,
    newFollowers: data.followers.reduce((s, d) => s + d.newFollowers, 0),
    totalFollowers: data.totalFollowers,
    engagements,
    engagementRate: impressions > 0 ? (engagements / impressions) * 100 : 0,
    days: data.engagement.filter((d) => d.date).length,
  };
}

export type Summary = ReturnType<typeof summarize>;

export function compareMetric(current: number | null, base: number | null) {
  if (current === null || base === null || base === 0) return null;
  return ((current - base) / base) * 100;
}

export function comparePeriods(current: Summary, base: Summary) {
  const byDay = current.days !== base.days;
  const scaled = (value: number, days: number) => {
    if (!byDay) return value;
    return days > 0 ? value / days : null;
  };
  return {
    byDay,
    impressions: compareMetric(
      scaled(current.impressions, current.days),
      scaled(base.impressions, base.days),
    ),
    membersReached: byDay ? null : compareMetric(current.membersReached, base.membersReached),
    newFollowers: compareMetric(
      scaled(current.newFollowers, current.days),
      scaled(base.newFollowers, base.days),
    ),
    engagementRatePoints:
      current.impressions > 0 && base.impressions > 0
        ? current.engagementRate - base.engagementRate
        : null,
  };
}

export function isSameExport(current: LinkedInExport, other: LinkedInExport) {
  return (
    current.rangeLabel === other.rangeLabel &&
    JSON.stringify(summarize(current)) === JSON.stringify(summarize(other))
  );
}
