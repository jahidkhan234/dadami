'use server';

import type { GameItem } from '@/app/(web)/casino/_components/game.types';
import { prisma } from '@/lib/db';

const GAME_ITEM_SELECT = {
  uuid: true,
  name: true,
  imageUrl: true,
  type: true,
  provider: true,
  technology: true,
  hasFreespins: true,
  hasLobby: true,
  hasTables: true,
  isMobile: true,
  images: {
    select: {
      url: true,
      name: true,
      type: true
    }
  }
};

function mapDbGameToItem(game: any): GameItem {
  return {
    uuid: game.uuid,
    name: game.name,
    image: game.imageUrl,
    type: game.type,
    provider: game.provider,
    technology: game.technology,
    has_freespins: game.hasFreespins ? 1 : 0,
    has_lobby: game.hasLobby ? 1 : 0,
    has_tables: game.hasTables ? 1 : 0,
    is_mobile: game.isMobile ? 1 : 0,
    images: game.images
      ? game.images.map((img: any) => ({ url: img.url, name: img.name }))
      : undefined
  };
}

export async function getFavoriteGameData(userId: string, limit = 24) {
  const favorites = await prisma.userFavoriteGame.findMany({
    where: { userId },
    include: {
      game: {
        select: GAME_ITEM_SELECT
      }
    },
    orderBy: { createdAt: 'desc' },
    take: limit
  });

  const games = favorites
    .map((favorite) => favorite.game)
    .filter(Boolean)
    .map(mapDbGameToItem);

  return {
    ids: favorites.map((favorite) => favorite.gameUuid),
    games
  };
}

export async function getRecentGameItems(userId: string, limit = 12) {
  const plays = await prisma.gamePlay.findMany({
    where: { userId },
    include: {
      game: {
        select: GAME_ITEM_SELECT
      }
    },
    orderBy: { lastPlayedAt: 'desc' },
    take: limit
  });

  return plays
    .map((play) => play.game)
    .filter(Boolean)
    .map(mapDbGameToItem);
}

export { mapDbGameToItem };
