import { Cell, Label, Pie, PieChart } from 'recharts';
import { useMemo } from 'react';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '../ui/chart';
import { Card } from '../ui/card';
import { cn } from '../../lib/utils';

export interface PieChartSlice {
  /** Unique key used by tooltip + cell color. */
  key: string;
  label: string;
  value: number;
  color: string;
}

export interface PieChartBlockProps {
  title?: string;
  description?: string;
  data: PieChartSlice[];
  /** When set, renders a donut with the given inner radius (0..1 of outer). */
  donut?: number;
  /** Optional center text for the donut. */
  centerLabel?: string;
  /** Optional center value. */
  centerValue?: string;
  height?: number;
  className?: string;
}

function buildConfig(data: PieChartSlice[]): ChartConfig {
  return Object.fromEntries(data.map((d) => [d.key, { label: d.label, color: d.color }]));
}

export function PieChartBlock({
  title,
  description,
  data,
  donut,
  centerLabel,
  centerValue,
  height = 280,
  className,
}: Readonly<PieChartBlockProps>) {
  const config = useMemo(() => buildConfig(data), [data]);
  // Percentage radii so the pie scales with the host container instead of
  // sitting at a fixed 100 px (which collapsed to a half-disc when the chart
  // container ran taller than 200 px).
  const outer = '80%';
  const inner = donut ? `${Math.round(donut * 80)}%` : 0;
  return (
    <Card className={cn('p-4', className)} title={title} subtitle={description}>
      <ChartContainer config={config} style={{ height }}>
        <PieChart>
          <ChartTooltip content={<ChartTooltipContent hideLabel />} />
          <Pie
            data={data}
            dataKey="value"
            nameKey="key"
            cx="50%"
            cy="50%"
            innerRadius={inner}
            outerRadius={outer}
            strokeWidth={2}
            isAnimationActive={false}
          >
            {data.map((slice) => (
              <Cell key={slice.key} fill={`var(--color-${slice.key})`} />
            ))}
            {donut && (centerLabel || centerValue) && (
              <Label
                position="center"
                content={({ viewBox }) => {
                  if (!viewBox || !('cx' in viewBox)) return null;
                  return (
                    <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle" dominantBaseline="central">
                      {centerValue && (
                        <tspan x={viewBox.cx} dy="-0.2em" className="fill-foreground text-2xl font-bold">
                          {centerValue}
                        </tspan>
                      )}
                      {centerLabel && (
                        <tspan x={viewBox.cx} dy="1.6em" className="fill-muted-foreground text-xs">
                          {centerLabel}
                        </tspan>
                      )}
                    </text>
                  );
                }}
              />
            )}
          </Pie>
        </PieChart>
      </ChartContainer>
    </Card>
  );
}
