import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import { Shield, Sparkles } from 'lucide-react';

import type { FreespinLimit, MerchantLimit } from './types';

type LimitsOverviewProps = {
  limits: MerchantLimit[];
  freespinLimits: FreespinLimit[];
};

export function LimitsOverview({
  limits,
  freespinLimits
}: LimitsOverviewProps) {
  const hasLimits = limits.length > 0;
  const hasFreespinLimits = freespinLimits.length > 0;

  return (
    <div className='grid gap-4 lg:grid-cols-2'>
      <Card className='border-border/60 bg-card/80 backdrop-blur'>
        <CardHeader>
          <CardTitle className='flex items-center gap-2 text-base'>
            <Shield className='text-primary h-4 w-4' /> Merchant limits
          </CardTitle>
        </CardHeader>
        <CardContent>
          {hasLimits ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Limit value</TableHead>
                  <TableHead>Currency</TableHead>
                  <TableHead>Providers</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {limits.map((limit, index) => (
                  <TableRow key={`${limit.currency}-${index}`}>
                    <TableCell className='font-medium'>
                      {formatAmount(limit.amount, limit.currency)}
                    </TableCell>
                    <TableCell>{limit.currency}</TableCell>
                    <TableCell>
                      <span className='text-muted-foreground text-xs'>
                        {limit.providers.length
                          ? limit.providers.join(', ')
                          : 'All providers'}
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <p className='text-muted-foreground text-sm'>
              No limits have been reported by Slotegrator for this merchant yet.
            </p>
          )}
        </CardContent>
      </Card>

      <Card className='border-border/60 bg-card/80 backdrop-blur'>
        <CardHeader>
          <CardTitle className='flex items-center gap-2 text-base'>
            <Sparkles className='text-primary h-4 w-4' /> Freespin limits
          </CardTitle>
        </CardHeader>
        <CardContent>
          {hasFreespinLimits ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Quantity</TableHead>
                  <TableHead>Currency</TableHead>
                  <TableHead>Providers</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {freespinLimits.map((limit, index) => (
                  <TableRow key={`${limit.currency}-${index}`}>
                    <TableCell className='font-medium'>
                      {limit.quantity.toLocaleString()}
                    </TableCell>
                    <TableCell>{limit.currency}</TableCell>
                    <TableCell>
                      <span className='text-muted-foreground text-xs'>
                        {limit.providers.length
                          ? limit.providers.join(', ')
                          : 'All providers'}
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <p className='text-muted-foreground text-sm'>
              No freespin limits have been set for this merchant.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function formatAmount(amount: number, currency: string) {
  if (!Number.isFinite(amount)) return `${amount} ${currency}`;
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      maximumFractionDigits: 2
    }).format(amount);
  } catch (error) {
    return `${amount.toLocaleString()} ${currency}`;
  }
}
