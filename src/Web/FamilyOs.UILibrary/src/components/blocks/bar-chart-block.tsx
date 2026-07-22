import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '../ui/chart';
import { Card } from '../ui/card';
import { cn } from '../../lib/utils';

export interface BarChartBlockSeries {
  dataKey: string;
  label: string;
  color: string;
}

export interface BarChartBlockProps {
  title?: string;
  description?: string;
  data: Record<string, unknown>[];
  xKey: string;
  series: BarChartBlockSeries[];
  /** `vertical` = bars rise from the X axis ; `horizontal` = bars stretch from the Y axis. */
  orientation?: 'vertical' | 'horizontal';
  stack?: boolean;
  height?: number;
  className?: string;
}

function buildConfig(series: BarChartBlockSeries[]): ChartConfig {
  return Object.fromEntries(series.map((s) => [s.dataKey, { label: s.label, color: s.color }]));
}

export function BarChartBlock({
  title,
  description,
  data,
  xKey,
  series,
  orientation = 'vertical',
  stack = false,
  height = 280,
  className,
}: Readonly<BarChartBlockProps>) {
  const config = buildConfig(series);
  const layout = orientation === 'horizontal' ? 'vertical' : 'horizontal';
  const stackId = stack ? 'a' : undefined;
  const numberFormatter = (value: number) =>
    typeof value === 'number' ? new Intl.NumberFormat('en-US').format(value) : String(value);
  return (
    <Card className={cn('p-4', className)} title={title} subtitle={description}>
      <ChartContainer config={config} style={{ height }}>
        <BarChart
          data={data}
          layout={layout}
          margin={{ top: 12, right: 12, left: 4, bottom: 0 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={orientation === 'horizontal'}
            horizontal={orientation === 'vertical'}
          />
          {orientation === 'vertical' ? (
            <>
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
            </>
          ) : (
            <>
              <XAxis
                type="number"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                fontSize={12}
                tickFormatter={numberFormatter}
              />
              <YAxis
                dataKey={xKey}
                type="category"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                fontSize={12}
                width={72}
              />
            </>
          )}
          <ChartTooltip cursor={{ fillOpacity: 0.08 }} content={<ChartTooltipContent />} />
          {series.map((s) => (
            <Bar
              key={s.dataKey}
              dataKey={s.dataKey}
              stackId={stackId}
              fill={`var(--color-${s.dataKey})`}
              radius={stack ? 0 : 4}
              maxBarSize={48}
            />
          ))}
        </BarChart>
      </ChartContainer>
    </Card>
  );
}
