import { CartesianGrid, Line, LineChart, XAxis, YAxis } from 'recharts';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '../ui/chart';
import { Card } from '../ui/card';
import { cn } from '../../lib/utils';

export interface LineChartBlockSeries {
  dataKey: string;
  label: string;
  color: string;
}

export interface LineChartBlockProps {
  title?: string;
  description?: string;
  data: Record<string, unknown>[];
  xKey: string;
  series: LineChartBlockSeries[];
  curve?: 'linear' | 'natural' | 'step' | 'monotone';
  /** Render circular dots at each data point. */
  dots?: boolean;
  height?: number;
  className?: string;
}

function buildConfig(series: LineChartBlockSeries[]): ChartConfig {
  return Object.fromEntries(series.map((s) => [s.dataKey, { label: s.label, color: s.color }]));
}

export function LineChartBlock({
  title,
  description,
  data,
  xKey,
  series,
  curve = 'monotone',
  dots = false,
  height = 280,
  className,
}: Readonly<LineChartBlockProps>) {
  const config = buildConfig(series);
  const numberFormatter = (v: number) =>
    typeof v === 'number' ? new Intl.NumberFormat('en-US').format(v) : String(v);
  return (
    <Card className={cn('p-4', className)} title={title} subtitle={description}>
      <ChartContainer config={config} style={{ height }}>
        <LineChart data={data} margin={{ top: 12, right: 12, left: 4, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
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
            tickFormatter={numberFormatter}
          />
          <ChartTooltip cursor={{ strokeOpacity: 0.4 }} content={<ChartTooltipContent />} />
          {series.map((s) => (
            <Line
              key={s.dataKey}
              type={curve}
              dataKey={s.dataKey}
              stroke={`var(--color-${s.dataKey})`}
              strokeWidth={2.25}
              dot={dots ? { r: 3, fill: `var(--color-${s.dataKey})`, strokeWidth: 0 } : false}
              activeDot={{ r: 5, strokeWidth: 0 }}
            />
          ))}
        </LineChart>
      </ChartContainer>
    </Card>
  );
}
