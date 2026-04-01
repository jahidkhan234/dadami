import type { ReactNode } from 'react';
import Header from '../_components/header';
import MobileCarousel, { type CarouselItem } from './_components/carousel';
import ProvidersPanel from './_components/providers-panel';

export default async function CasinoLayout({
  children
}: {
  children: ReactNode;
}) {
  // Call cached API route instead of server action
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_APP_URL ?? ''}/api/v1/ui/casino-carousel`,
    {
      // Use Next.js caching + respect API cache headers
      next: { revalidate: 60 }
    }
  );

  let itemsFromApi: any[] = [];

  if (res.ok) {
    const data = await res.json();
    itemsFromApi = (data.items ?? []) as any[];
  }

  const carouselItems: CarouselItem[] = itemsFromApi.map((item) => ({
    id: item.id,
    title: item.title ?? null,
    subtitle: item.subtitle ?? null,
    image: item.imageUrl ?? null,
    buttonText: item.buttonLabel ?? null,
    gradient: item.gradient ?? null,
    buttonType: item.buttonType,
    buttonTarget: item.buttonTarget
  }));

  return (
    <main className='min-h-screen bg-[#101D18]'>
      <Header showNavigation={false} />
      <MobileCarousel items={carouselItems} />
      <div className='mx-auto w-full max-w-[1400px] px-1'>
        <ProvidersPanel>{children}</ProvidersPanel>
      </div>
    </main>
  );
}
