'use client';

import Image from 'next/image';
import { useMemo, useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import { EditProviderDialog } from './edit-provider-dialog';
import type { ProviderListItem } from './types';

interface ProvidersTableProps {
  providers: ProviderListItem[];
}

export function ProvidersTable({ providers }: ProvidersTableProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedProvider, setSelectedProvider] =
    useState<ProviderListItem | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const sortedProviders = useMemo(() => {
    return [...providers].sort((a, b) => {
      if (a.sortOrder !== b.sortOrder) {
        return a.sortOrder - b.sortOrder; // Sort ascending
      }
      return a.name.localeCompare(b.name);
    });
  }, [providers]);

  const filteredProviders = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    if (!query.length) {
      return sortedProviders;
    }

    return sortedProviders.filter((provider) => {
      const currentName = provider.name.toLowerCase();
      const originalName = provider.originalName.toLowerCase();
      return currentName.includes(query) || originalName.includes(query);
    });
  }, [searchTerm, sortedProviders]);

  const handleEditClick = (provider: ProviderListItem) => {
    setSelectedProvider(provider);
    setDialogOpen(true);
  };

  const handleDialogOpenChange = (open: boolean) => {
    if (!open) {
      setSelectedProvider(null);
    }
    setDialogOpen(open);
  };

  return (
    <Card className='h-full'>
      <CardHeader className='flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between'>
        <div>
          <CardTitle>Game Providers</CardTitle>
          <CardDescription>
            Manage provider metadata and logos used across the casino
          </CardDescription>
        </div>
        <div className='flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4'>
          <Input
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder='Search providers…'
            className='h-9 w-full min-w-[220px] sm:w-64'
          />
          <Badge variant='outline' className='text-xs font-medium'>
            {filteredProviders.length.toLocaleString()} /{' '}
            {providers.length.toLocaleString()} providers
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className='h-[calc(100dvh-270px)] overflow-y-auto'>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className='w-[140px]'>Logo</TableHead>
                <TableHead className='w-24 text-center'>Order</TableHead>
                <TableHead>Provider</TableHead>
                <TableHead className='text-center'>Games</TableHead>
                <TableHead className='w-[120px] text-right'>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProviders.map((provider) => (
                <TableRow key={provider.id ?? provider.originalName}>
                  <TableCell>
                    {provider.logoUrl ? (
                      <div className='relative h-10 w-24 overflow-hidden rounded-md border'>
                        <Image
                          src={provider.logoUrl}
                          alt={`${provider.name} logo`}
                          fill
                          sizes='96px'
                          className='object-contain'
                        />
                      </div>
                    ) : (
                      <Badge variant='secondary' className='rounded-full'>
                        No logo
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className='text-center'>
                    <Badge variant='secondary' className='px-2'>
                      {provider.sortOrder}
                    </Badge>
                  </TableCell>
                  <TableCell className='font-medium'>{provider.name}</TableCell>
                  <TableCell className='text-center'>
                    <Badge variant='outline' className='px-3'>
                      {provider.gameCount.toLocaleString()}
                    </Badge>
                  </TableCell>
                  <TableCell className='text-right'>
                    <Button
                      variant='ghost'
                      size='sm'
                      onClick={() => handleEditClick(provider)}
                    >
                      Edit
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
            {!filteredProviders.length ? (
              <TableCaption>No providers match your search.</TableCaption>
            ) : null}
          </Table>
        </div>
      </CardContent>

      <EditProviderDialog
        open={dialogOpen}
        onOpenChange={handleDialogOpenChange}
        provider={selectedProvider}
      />
    </Card>
  );
}
