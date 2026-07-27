import { Label, PolarAngleAxis, PolarRadiusAxis, RadialBar, RadialBarChart } from 'recharts';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '../ui/chart';
import { Card } from '../ui/card';
import { cn } from '../../lib/utils';

export interface RadialChartBlockSeries {
  key: string;
  label: string;
  value: number;
  color: string;
}

export interface RadialChartBlockProps {
  title?: string;
  description?: string;
  /** One or more radial arcs. */
  data: RadialChartBlockSeries[];
  /** Optional center text. */
  centerLabel?: string;
  /** Optional center value (e.g. "78%"). */
  centerValue?: string;
  /** Animation start / end angles. */
  startAngle?: number;
  endAngle?: number;
  /** Whether bars stack from the same id (true) or render side-by-side rings. */
  stacked?: boolean;
  height?: number;
  className?: string;
}

function buildConfig(data: RadialChartBlockSeries[]): ChartConfig {
  return Object.fromEntries(data.map((d) => [d.key, { label: d.label, color: d.color }]));
}

export function RadialChartBlock({
  title,
  description,
  data,
  centerLabel,
  centerValue,
  startAngle = 90,
  endAngle = -270,
  stacked = false,
  height = 280,
  className,
}: Readonly<RadialChartBlockProps>) {
  const config = buildConfig(data);
  const stackId = stacked ? 'a' : undefined;
  // Single-arc mode is interpreted as a 0..100 gauge so the arc reflects the
  // value (e.g. 95 → 95% of the ring) instead of filling the whole circle.
  const isSingle = !stacked && data.length === 1;
  const chartData = stacked
    ? [data.reduce<Record<string, number | string>>((row, d) => ({ ...row, [d.key]: d.value }), { name: 'value' })]
    : data.map((d) => ({ name: d.key, value: d.value, fill: `var(--color-${d.key})` }));

  // Wider inner radius leaves a clean centre well for the label — previously
  // 30 % which made the arc swallow the text in both single-arc and stacked
  // modes.
  const innerR = isSingle ? '70%' : '40%';
  const outerR = isSingle ? '95%' : '100%';

  return (
    <Card className={cn('p-4', className)} title={title} subtitle={description}>
      <ChartContainer config={config} style={{ height }}>
        <RadialBarChart
          data={chartData}
          startAngle={startAngle}
          endAngle={endAngle}
          innerRadius={innerR}
          outerRadius={outerR}
        >
          {isSingle && <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />}
          <ChartTooltip content={<ChartTooltipContent hideLabel />} />
          {stacked
            ? data.map((d) => (
                <RadialBar
                  key={d.key}
                  dataKey={d.key}
                  stackId={stackId}
                  fill={`var(--color-${d.key})`}
                  cornerRadius={4}
                />
              ))
            : (
              <RadialBar dataKey="value" background={{ fill: 'var(--color-muted)' }} cornerRadius={8} />
            )}
          {(centerLabel || centerValue) && (
            <PolarRadiusAxis tick={false} axisLine={false}>
              <Label
                position="center"
                content={({ viewBox }) => {
                  if (!viewBox || !('cx' in viewBox)) return null;
                  return (
                    <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle" dominantBaseline="central">
                      {centerValue && (
                        <tspan x={viewBox.cx} dy="-0.2em" className="fill-foreground text-3xl font-bold">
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
            </PolarRadiusAxis>
          )}
        </RadialBarChart>
      </ChartContainer>
    </Card>
  );
}
