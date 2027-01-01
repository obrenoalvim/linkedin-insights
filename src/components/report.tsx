import { useMemo, useRef, useState } from 'react';
import { Eye, Users, UserPlus, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';
import { StatTile } from './stat-tile';
import { EngagementChart } from './engagement-chart';
import { FollowersChart } from './followers-chart';
import { WeekdayChart } from './weekday-chart';
import { ExtraInsights } from './extra-insights';
import { TopPosts } from './top-posts';
import { TopicsChart } from './topics-chart';
import { Demographics } from './demographics';
import { Button } from './ui';
import { parseLinkedInExport, type LinkedInExport } from '../lib/linkedin-export';
import { readExport, toastReadError } from '../lib/read-export';
import { comparePeriods, isSameExport, summarize } from '../lib/compare';
import { formatCompact, formatNumber, formatPercent } from '../lib/format';

export default function Report({
  data,
  fileName,
}: {
  data: LinkedInExport;
  fileName: string | null;
}) {
  const [compared, setCompared] = useState<{ data: LinkedInExport; fileName: string } | null>(null);
  const compareInputRef = useRef<HTMLInputElement>(null);

  const handleCompareFile = async (current: LinkedInExport, file: File) => {
    try {
      const other = await readExport(file, parseLinkedInExport);
      if (isSameExport(current, other)) {
        toast.error('Esse arquivo é igual ao que já está aberto.');
        return;
      }
      setCompared({ data: other, fileName: file.name });
    } catch (err) {
      toastReadError(err);
    }
  };

  const totals = useMemo(() => summarize(data), [data]);
  const comparedTotals = useMemo(() => (compared ? summarize(compared.data) : null), [compared]);
  const comparison = comparedTotals ? comparePeriods(totals, comparedTotals) : null;
  const percentDelta = (value: number | null | undefined, note?: string) =>
    value === null || value === undefined ? undefined : { value, unit: '%' as const, note };
  const ratePoints = comparison?.engagementRatePoints;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h1 className="font-display text-foreground text-2xl font-semibold">
            Visão geral do período
          </h1>
          {data.rangeLabel && <p className="text-muted-foreground text-sm">{data.rangeLabel}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {fileName && <p className="text-muted-foreground font-mono text-xs">{fileName}</p>}
          {!compared && (
            <Button variant="outline" size="sm" onClick={() => compareInputRef.current?.click()}>
              Comparar com outro período
            </Button>
          )}
          <input
            ref={compareInputRef}
            type="file"
            accept=".xlsx"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleCompareFile(data, file);
              e.target.value = '';
            }}
          />
        </div>
      </div>

      {compared && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-muted-foreground text-sm">
            Comparado com <span className="font-mono text-xs">{compared.fileName}</span>
            {compared.data.rangeLabel && ` (${compared.data.rangeLabel})`}
          </p>
          <Button variant="outline" size="sm" onClick={() => setCompared(null)}>
            Remover comparação
          </Button>
        </div>
      )}

      {comparison?.byDay && (
        <p className="text-muted-foreground text-sm">
          Períodos de tamanhos diferentes ({totals.days} e {comparedTotals?.days} dias): impressões
          e novos seguidores comparados pela média diária.
        </p>
      )}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatTile
          label="Impressões"
          value={formatCompact(totals.impressions)}
          sub={`${formatNumber(totals.impressions)} no total`}
          icon={Eye}
          accent="series-1"
          delta={percentDelta(comparison?.impressions)}
        />
        <StatTile
          label="Alcance"
          value={formatCompact(data.membersReached)}
          sub="pessoas alcançadas"
          icon={Users}
          accent="series-2"
          delta={percentDelta(comparison?.membersReached)}
        />
        <StatTile
          label="Seguidores"
          value={formatCompact(data.totalFollowers)}
          sub={`+${formatNumber(totals.newFollowers)} no período`}
          icon={UserPlus}
          accent="series-3"
          delta={percentDelta(
            comparison?.newFollowers,
            'em novos seguidores vs. período comparado',
          )}
        />
        <StatTile
          label="Taxa de engajamento"
          value={formatPercent(totals.engagementRate, 2)}
          sub={`${formatNumber(totals.engagements)} engajamentos`}
          icon={TrendingUp}
          accent="series-4"
          delta={
            ratePoints === null || ratePoints === undefined
              ? undefined
              : { value: ratePoints, unit: ' p.p.' }
          }
        />
      </div>

      <section className="space-y-4">
        <h2 className="font-display text-foreground text-lg font-medium">Outros insights</h2>
        <ExtraInsights
          engagement={data.engagement}
          totalImpressions={totals.impressions ?? null}
          totalFollowers={data.totalFollowers}
          topByEngagement={data.topByEngagement}
          topByImpressions={data.topByImpressions}
        />
      </section>

      <section className="space-y-4">
        <EngagementChart data={data.engagement} />
      </section>

      <section className="space-y-4">
        <FollowersChart data={data.followers} totalFollowers={data.totalFollowers} />
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-foreground text-lg font-medium">Quando postar</h2>
        <WeekdayChart
          engagement={data.engagement}
          topByEngagement={data.topByEngagement}
          topByImpressions={data.topByImpressions}
        />
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-foreground text-lg font-medium">Posts em destaque</h2>
        <TopPosts byEngagement={data.topByEngagement} byImpressions={data.topByImpressions} />
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-foreground text-lg font-medium">
          Temas que mais performam
        </h2>
        <TopicsChart byEngagement={data.topByEngagement} byImpressions={data.topByImpressions} />
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-foreground text-lg font-medium">
          Demografia da audiência
        </h2>
        <Demographics rows={data.demographics} />
      </section>
    </div>
  );
}
