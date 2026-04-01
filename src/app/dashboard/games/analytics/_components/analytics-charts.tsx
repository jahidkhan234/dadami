'use client';

import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent
} from '@/components/ui/chart';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  XAxis,
  YAxis
} from 'recharts';

import type { AnalyticsChartsData } from './types';

type AnalyticsChartsProps = {
  charts: AnalyticsChartsData;
};

export function AnalyticsCharts({ charts }: AnalyticsChartsProps) {
  const timeSeries = mergeTimeSeries(
    charts.playsOverTime,
    charts.viewsOverTime
  );

  return (
    <div className='grid gap-6 lg:grid-cols-2'>
      <ChartContainer
        className='bg-card/80 h-80 rounded-xl border p-4 backdrop-blur'
        config={{}}
      >
        <ResponsiveContainer width='100%' height='100%'>
          <LineChart data={timeSeries}>
            <CartesianGrid strokeDasharray='3 3' className='stroke-muted/40' />
            <XAxis
              dataKey='date'
              tickLine={false}
              axisLine={false}
              fontSize={12}
            />
            <YAxis tickLine={false} axisLine={false} fontSize={12} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <ChartLegend content={<ChartLegendContent />} />
            <Line
              type='monotone'
              dataKey='plays'
              stroke='hsl(var(--primary))'
              strokeWidth={2}
              dot={false}
              name='Plays'
            />
            <Line
              type='monotone'
              dataKey='views'
              stroke='hsl(var(--secondary))'
              strokeWidth={2}
              dot={false}
              name='Views'
            />
          </LineChart>
        </ResponsiveContainer>
      </ChartContainer>

      <ChartContainer
        className='bg-card/80 h-80 rounded-xl border p-4 backdrop-blur'
        config={{}}
      >
        <ResponsiveContainer width='100%' height='100%'>
          <LineChart data={charts.revenueOverTime}>
            <CartesianGrid strokeDasharray='3 3' className='stroke-muted/40' />
            <XAxis
              dataKey='date'
              tickLine={false}
              axisLine={false}
              fontSize={12}
            />
            <YAxis tickLine={false} axisLine={false} fontSize={12} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Line
              type='monotone'
              dataKey='value'
              stroke='hsl(var(--muted-foreground))'
              strokeWidth={2}
              dot={false}
              name='Revenue (placeholder)'
            />
          </LineChart>
        </ResponsiveContainer>
      </ChartContainer>

      <ChartContainer
        className='bg-card/80 h-96 rounded-xl border p-4 backdrop-blur'
        config={{}}
      >
        <ResponsiveContainer width='100%' height='100%'>
          <BarChart data={charts.topPlays}>
            <CartesianGrid strokeDasharray='3 3' className='stroke-muted/40' />
            <XAxis
              dataKey='name'
              tickLine={false}
              axisLine={false}
              fontSize={12}
              interval={0}
              angle={-35}
              textAnchor='end'
              height={80}
            />
            <YAxis tickLine={false} axisLine={false} fontSize={12} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Bar
              dataKey='plays'
              fill='hsl(var(--primary))'
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </ChartContainer>

      <ChartContainer
        className='bg-card/80 h-96 rounded-xl border p-4 backdrop-blur'
        config={{}}
      >
        <ResponsiveContainer width='100%' height='100%'>
          <BarChart data={charts.topViews}>
            <CartesianGrid strokeDasharray='3 3' className='stroke-muted/40' />
            <XAxis
              dataKey='name'
              tickLine={false}
              axisLine={false}
              fontSize={12}
              interval={0}
              angle={-35}
              textAnchor='end'
              height={80}
            />
            <YAxis tickLine={false} axisLine={false} fontSize={12} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Bar
              dataKey='views'
              fill='hsl(var(--secondary))'
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </ChartContainer>
    </div>
  );
}

function mergeTimeSeries(
  plays: { date: string; value: number }[],
  views: { date: string; value: number }[]
) {
  const map = new Map<string, { date: string; plays: number; views: number }>();

  plays.forEach((point) => {
    map.set(point.date, {
      date: point.date,
      plays: point.value,
      views: 0
    });
  });

  views.forEach((point) => {
    const existing = map.get(point.date) ?? {
      date: point.date,
      plays: 0,
      views: 0
    };
    existing.views = point.value;
    map.set(point.date, existing);
  });

  return Array.from(map.values()).sort((a, b) => (a.date > b.date ? 1 : -1));
}
