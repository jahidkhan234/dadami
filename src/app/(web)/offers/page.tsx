import {
  getPublicOffers,
  getCasinoCarouselItemsPublic
} from '@/lib/actions/ui.actions';
import { CarouselPlacement } from '@prisma/client';
import Header from '../_components/header';
import OffersPageClient from './_components/offers-page.client';

export default async function OffersPage() {
  // const t = await getTranslations('BettingHomePage');
  const offers = await getPublicOffers();
  const carouselItems = await getCasinoCarouselItemsPublic(
    CarouselPlacement.OFFERS
  );

  return (
    <div>
      <Header />
      <OffersPageClient
        tNamespace='BettingHomePage'
        offers={offers}
        carouselItems={carouselItems}
      />
    </div>
  );
}
