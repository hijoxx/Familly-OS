import { PolarAngleAxis, PolarGrid, Radar, RadarChart } from 'recharts';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '../ui/chart';
import { Card } from '../ui/card';
import { cn } from '../../lib/utils';

export interface RadarChartBlockSeries {
  dataKey: string;
  label: string;
  color: string;
}

export interface RadarChartBlockProps {
  title?: string;
  description?: string;
  data: Record<string, unknown>[];
  /** Key used to label the polar axis. */
  angleKey: string;
  series: RadarChartBlockSeries[];
  /** `dots` = visible points ; `lines` = no fill, line only ; `fill` = filled. */
  variant?: 'dots' | 'lines' | 'fill';
  height?: number;
  className?: string;
}

function buildConfig(series: RadarChartBlockSeries[]): ChartConfig {
  return Object.fromEntries(series.map((s) => [s.dataKey, { label: s.label, color: s.color }]));
}

export function RadarChartBlock({
  title,
  description,
  data,
  angleKey,
  series,
  variant = 'fill',
  height = 280,
  className,
}: Readonly<RadarChartBlockProps>) {
  const config = buildConfig(series);
  return (
    <Card className={cn('p-4', className)} title={title} subtitle={description}>
      <ChartContainer config={config} style={{ height }}>
        <RadarChart data={data} outerRadius="72%" margin={{ top: 8, right: 24, bottom: 8, left: 24 }}>
          <PolarGrid stroke="var(--color-border)" strokeOpacity={0.6} />
          <PolarAngleAxis
            dataKey={angleKey}
            tick={{ fill: 'var(--color-muted-foreground)', fontSize: 12 }}
          />
          <ChartTooltip content={<ChartTooltipContent />} />
          {series.map((s) => (
            <Radar
              key={s.dataKey}
              dataKey={s.dataKey}
              stroke={`var(--color-${s.dataKey})`}
              fill={`var(--color-${s.dataKey})`}
              fillOpacity={variant === 'fill' ? 0.35 : variant === 'lines' ? 0 : 0.12}
              dot={variant === 'dots' ? { r: 3, fillOpacity: 1, strokeWidth: 0 } : false}
              strokeWidth={2}
            />
          ))}
        </RadarChart>
      </ChartContainer>
    </Card>
  );
}
