import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '../ui/chart';
import { Card } from '../ui/card';
import { cn } from '../../lib/utils';

export interface AreaChartBlockSeries {
  /** Key into each data row. */
  dataKey: string;
  /** Display name shown in tooltip / legend. */
  label: string;
  /** CSS color value for fill+stroke (CSS var or hex). */
  color: string;
}

export interface AreaChartBlockProps {
  title?: string;
  description?: string;
  data: Record<string, unknown>[];
  /** Key in each row used for the X axis. */
  xKey: string;
  series: AreaChartBlockSeries[];
  /** Variant — `linear` (sharp), `natural` (curved), `step`. */
  curve?: 'linear' | 'natural' | 'step';
  /** Stack mode (recharts `stackId`). When set, series stack on the same id. */
  stack?: 'normal' | 'expanded' | null;
  height?: number;
  className?: string;
}

function buildConfig(series: AreaChartBlockSeries[]): ChartConfig {
  const entries = series.map((s) => [s.dataKey, { label: s.label, color: s.color }] as const);
  return Object.fromEntries(entries);
}

export function AreaChartBlock({
  title,
  description,
  data,
  xKey,
  series,
  curve = 'natural',
  stack = null,
  height = 280,
  className,
}: Readonly<AreaChartBlockProps>) {
  const config = buildConfig(series);
  const stackId = stack ? 'a' : undefined;
  const isExpanded = stack === 'expanded';
  const yFormatter = isExpanded
    ? (v: number) => `${Math.round(v * 100)}%`
    : (v: number) => (typeof v === 'number' ? new Intl.NumberFormat('en-US').format(v) : String(v));
  return (
    <Card className={cn('p-4', className)} title={title} subtitle={description}>
      <ChartContainer config={config} style={{ height }}>
        <AreaChart
          data={data}
          margin={{ top: 12, right: 12, left: 4, bottom: 0 }}
          stackOffset={isExpanded ? 'expand' : 'none'}
        >
          <CartesianGrid vertical={false} strokeDasharray="3 3" />
          <XAxis
            dataKey={xKey}
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            fontSize={12}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            fontSize={12}
            width={36}
            tickFormatter={yFormatter}
            domain={isExpanded ? [0, 1] : undefined}
          />
          <ChartTooltip cursor={{ strokeOpacity: 0.4 }} content={<ChartTooltipContent />} />
          <defs>
            {series.map((s) => (
              <linearGradient key={s.dataKey} id={`area-${s.dataKey}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={`var(--color-${s.dataKey})`} stopOpacity={0.45} />
                <stop offset="95%" stopColor={`var(--color-${s.dataKey})`} stopOpacity={0.05} />
              </linearGradient>
            ))}
          </defs>
          {series.map((s) => (
            <Area
              key={s.dataKey}
              type={curve}
              dataKey={s.dataKey}
              stackId={stackId}
              stroke={`var(--color-${s.dataKey})`}
              fill={`url(#area-${s.dataKey})`}
              strokeWidth={2}
              activeDot={{ r: 4, strokeWidth: 0 }}
            />
          ))}
        </AreaChart>
      </ChartContainer>
    </Card>
  );
}
