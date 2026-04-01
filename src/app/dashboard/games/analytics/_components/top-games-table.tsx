import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

import type { AnalyticsTopGames } from './types';

type TopGamesTableProps = {
  data: AnalyticsTopGames;
};

export function TopGamesTable({ data }: TopGamesTableProps) {
  return (
    <Card className='border-border/60 bg-card/80 backdrop-blur'>
      <CardHeader>
        <CardTitle className='text-lg font-semibold'>Top games</CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue='plays' className='w-full'>
          <TabsList className='grid w-full grid-cols-3'>
            <TabsTrigger value='plays'>By plays</TabsTrigger>
            <TabsTrigger value='views'>By views</TabsTrigger>
            <TabsTrigger value='favorites'>By favorites</TabsTrigger>
          </TabsList>
          <TabsContent value='plays'>
            <MetricsTable rows={data.byPlays} metric='playCount' />
          </TabsContent>
          <TabsContent value='views'>
            <MetricsTable rows={data.byViews} metric='viewCount' />
          </TabsContent>
          <TabsContent value='favorites'>
            <MetricsTable rows={data.byFavorites} metric='favoriteCount' />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

type MetricsTableProps = {
  rows: AnalyticsTopGames['byPlays'];
  metric: 'playCount' | 'viewCount' | 'favoriteCount';
};

function MetricsTable({ rows, metric }: MetricsTableProps) {
  const metricLabel =
    metric === 'playCount'
      ? 'Plays'
      : metric === 'viewCount'
        ? 'Views'
        : 'Favorites';

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Game</TableHead>
          <TableHead>Provider</TableHead>
          <TableHead className='text-right'>Views</TableHead>
          <TableHead className='text-right'>Plays</TableHead>
          <TableHead className='text-right'>Favorites</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((game) => (
          <TableRow key={`${metric}-${game.uuid}`}>
            <TableCell>
              <div className='flex flex-col'>
                <span className='font-medium'>{game.name}</span>
                <span className='text-muted-foreground text-xs'>
                  {game.type ?? 'Unknown type'}
                </span>
              </div>
            </TableCell>
            <TableCell>{game.provider}</TableCell>
            <TableCell className='text-right'>
              {game.viewCount.toLocaleString()}
            </TableCell>
            <TableCell className='text-right'>
              {game.playCount.toLocaleString()}
            </TableCell>
            <TableCell className='text-right'>
              {game.favoriteCount.toLocaleString()}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
