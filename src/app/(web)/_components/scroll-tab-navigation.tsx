'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useMemo, useRef, useState } from 'react';
import { CiStreamOn } from 'react-icons/ci';
import { FaHotjar } from 'react-icons/fa';
import {
  GiAirplane,
  GiCardKingDiamonds,
  GiDragonHead,
  GiFishingHook,
  GiPerspectiveDiceSixFacesRandom,
  GiPokerHand,
  GiRollingDices,
  GiSpades
} from 'react-icons/gi';
// Example heroicons/react-icons imports
import { BiLogoSlackOld } from 'react-icons/bi';
import { BsRobot } from 'react-icons/bs';
import { FaCrown } from 'react-icons/fa6';
import { PiShootingStarFill } from 'react-icons/pi';
import { RiVideoAiLine } from 'react-icons/ri';

const getSections = (t: (key: string) => string) => [
  {
    id: 'live',
    nameKey: 'scrollTabNavigation.live',
    href: '#live',
    icon: <RiVideoAiLine className='mr-1 size-4' />
  },
  {
    id: 'top-events',
    nameKey: 'scrollTabNavigation.topEvents',
    href: '#top-events',
    icon: <FaHotjar className='mr-1 size-4' />
  },
  {
    id: 'betheven-exclusive',
    nameKey: 'scrollTabNavigation.bethevenExclusive',
    href: '#betheven-exclusive',
    icon: <FaCrown className='mr-1 size-4' />
  },
  {
    id: 'popular-games',
    nameKey: 'scrollTabNavigation.popularGames',
    href: '#popular-games',
    icon: <PiShootingStarFill className='mr-1 size-4' />
  },

  {
    id: 'live-casino',
    nameKey: 'scrollTabNavigation.liveCasino',
    href: '#live-casino',
    icon: <CiStreamOn className='mr-1 size-5' />
  },
  {
    id: 'slots',
    nameKey: 'scrollTabNavigation.slots',
    href: '#slots',
    icon: <GiRollingDices className='mr-1 size-5' />
  },
  {
    id: 'virtual-games',
    nameKey: 'scrollTabNavigation.virtualGames',
    href: '#virtual-games',
    icon: <BsRobot className='mr-1 size-4' />
  },
  {
    id: 'crash',
    nameKey: 'scrollTabNavigation.crash',
    href: '#crash',
    icon: <GiAirplane className='mr-1 h-5 w-7' />
  },
  // table and cards
  {
    id: 'table-and-card',
    nameKey: 'scrollTabNavigation.tableAndCard',
    href: '#table-and-card',
    icon: <GiCardKingDiamonds className='mr-1 size-4' />
  },
  {
    id: 'blackjack',
    nameKey: 'scrollTabNavigation.blackjack',
    href: '#blackjack',
    icon: <GiSpades className='mr-1 size-4' />
  },
  {
    id: 'roulette',
    nameKey: 'scrollTabNavigation.roulette',
    href: '#roulette',
    icon: <GiPerspectiveDiceSixFacesRandom className='mr-1 size-4' />
  },
  {
    id: 'fishing-and-arcade',
    nameKey: 'scrollTabNavigation.fishingAndArcade',
    href: '#fishing-and-arcade',
    icon: <GiFishingHook className='mr-1 size-4' />
  },
  {
    id: 'lottery-and-poker',
    nameKey: 'scrollTabNavigation.lotteryAndPoker',
    href: '#lottery-and-poker',
    icon: <GiPokerHand className='mr-1 size-4' />
  },
  {
    id: 'dragon-tiger-and-dice',
    nameKey: 'scrollTabNavigation.dragonTigerAndDice',
    href: '#dragon-tiger-and-dice',
    icon: <GiDragonHead className='mr-1 size-4' />
  },
  {
    id: 'others',
    nameKey: 'scrollTabNavigation.others',
    href: '#others',
    icon: <BiLogoSlackOld className='mr-1 size-5' />
  }
];

const STICKY_HEADER_OFFSET = -40;

const scrollIntoViewOptions: ScrollIntoViewOptions = {
  behavior: 'smooth',
  block: 'nearest',
  inline: 'center'
};

export default function ScrollTabNavigation() {
  const t = useTranslations('BettingHomePage');
  const sections = useMemo(() => getSections(t), [t]);
  const [activeSection, setActiveSection] = useState(sections[0]?.id ?? '');
  const buttonRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY + STICKY_HEADER_OFFSET;

      for (const section of sections) {
        const element = document.getElementById(section.id);
        if (element) {
          const { offsetTop, offsetHeight } = element;
          if (
            scrollPosition >= offsetTop &&
            scrollPosition < offsetTop + offsetHeight
          ) {
            setActiveSection(section.id);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [sections]);

  useEffect(() => {
    if (!activeSection) {
      return;
    }

    const activeButton = buttonRefs.current[activeSection];
    if (activeButton) {
      activeButton.scrollIntoView(scrollIntoViewOptions);
    }
  }, [activeSection]);

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      const targetPosition = element.offsetTop - STICKY_HEADER_OFFSET;
      window.scrollTo({
        top: Math.max(targetPosition, 0),
        behavior: 'smooth'
      });
    }
  };

  return (
    <div className='sticky top-[85px] z-20 bg-[#101D18]'>
      <div className='container mx-auto'>
        <div className='scrollbar-none no-scrollbar w-full overflow-x-auto'>
          <div className='flex items-center space-x-1 px-2 pb-1 text-xs font-medium'>
            {sections.map((section) => (
              <button
                key={section.id}
                onClick={() => scrollToSection(section.id)}
                ref={(el) => {
                  if (el) {
                    buttonRefs.current[section.id] = el;
                  } else {
                    delete buttonRefs.current[section.id];
                  }
                }}
                className={`flex items-center px-3 py-2 whitespace-nowrap transition-colors active:scale-95 ${
                  activeSection === section.id
                    ? 'border-b-2 border-yellow-300 text-yellow-300'
                    : 'text-white hover:text-yellow-400'
                }`}
              >
                {section.icon}
                {t(section.nameKey)}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
