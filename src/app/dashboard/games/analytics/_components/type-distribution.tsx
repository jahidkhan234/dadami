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
  Pie,
  PieChart,
  ResponsiveContainer,
  XAxis,
  YAxis
} from 'recharts';

import type { AnalyticsTypeStats } from './types';

type GameTypeDistributionProps = {
  distribution: AnalyticsTypeStats;
};

export function GameTypeDistribution({
  distribution
}: GameTypeDistributionProps) {
  if (!distribution.length) {
    return null;
  }

  const pieData = distribution.map((item) => ({
    name: item.type,
    value: item.gamesCount
  }));

  const barData = distribution.map((item) => ({
    type: item.type,
    plays: item.totalPlays,
    views: item.totalViews
  }));

  return (
    <div className='grid gap-6 lg:grid-cols-2'>
      <ChartContainer
        className='bg-card/80 h-80 rounded-xl border p-4 backdrop-blur'
        config={{}}
      >
        <ResponsiveContainer width='100%' height='100%'>
          <PieChart>
            <ChartTooltip content={<ChartTooltipContent />} />
            <ChartLegend content={<ChartLegendContent />} />
            <Pie
              data={pieData}
              dataKey='value'
              nameKey='name'
              innerRadius={60}
              outerRadius={110}
              paddingAngle={4}
            />
          </PieChart>
        </ResponsiveContainer>
      </ChartContainer>

      <ChartContainer
        className='bg-card/80 h-80 rounded-xl border p-4 backdrop-blur'
        config={{}}
      >
        <ResponsiveContainer width='100%' height='100%'>
          <BarChart data={barData}>
            <CartesianGrid strokeDasharray='3 3' className='stroke-muted/40' />
            <XAxis
              dataKey='type'
              tickLine={false}
              axisLine={false}
              fontSize={12}
            />
            <YAxis tickLine={false} axisLine={false} fontSize={12} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <ChartLegend content={<ChartLegendContent />} />
            <Bar
              dataKey='plays'
              name='Plays'
              fill='hsl(var(--primary))'
              radius={[4, 4, 0, 0]}
            />
            <Bar
              dataKey='views'
              name='Views'
              fill='hsl(var(--secondary))'
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </ChartContainer>
    </div>
  );
}
