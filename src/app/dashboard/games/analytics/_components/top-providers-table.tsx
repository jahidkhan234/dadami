import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import { Trophy } from 'lucide-react';

import type { AnalyticsProviderStats } from './types';

type TopProvidersTableProps = {
  providers: AnalyticsProviderStats;
};

export function TopProvidersTable({ providers }: TopProvidersTableProps) {
  return (
    <Card className='border-border/60 bg-card/80 backdrop-blur'>
      <CardHeader className='flex flex-row items-center justify-between'>
        <CardTitle className='text-lg font-semibold'>Top providers</CardTitle>
        <Trophy className='text-primary h-5 w-5' />
      </CardHeader>
      <CardContent className='space-y-3'>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Provider</TableHead>
              <TableHead className='text-right'>Games</TableHead>
              <TableHead className='text-right'>Views</TableHead>
              <TableHead className='text-right'>Plays</TableHead>
              <TableHead className='text-right'>Favorites</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {providers.map((provider) => (
              <TableRow key={provider.provider}>
                <TableCell className='font-medium'>
                  {provider.provider}
                </TableCell>
                <TableCell className='text-right'>
                  {provider.gamesCount.toLocaleString()}
                </TableCell>
                <TableCell className='text-right'>
                  {provider.totalViews.toLocaleString()}
                </TableCell>
                <TableCell className='text-right'>
                  {provider.totalPlays.toLocaleString()}
                </TableCell>
                <TableCell className='text-right'>
                  {provider.totalFavorites.toLocaleString()}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
