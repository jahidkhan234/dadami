import { prisma } from '@/lib/db';

async function main() {
  const games = [
    {
      uuid: 'game_1',
      name: 'Sweet Bonanza',
      provider: 'pragmatic',
      type: 'Slots',
      technology: 'HTML5',
      imageUrl:
        'https://cdn.softswiss.net/i/s3/pragmaticexternal/sweet_bonanza.png',
      hasLobby: false,
      isMobile: true,
      hasFreespins: true,
      searchText: 'sweet bonanza pragmatic',
      isActive: true,
      isPromoted: true,
      isPopular: true,
      isHot: true,
      priority: 100,
      rawData: {}
    },
    {
      uuid: 'game_2',
      name: 'Gates of Olympus',
      provider: 'pragmatic',
      type: 'Slots',
      technology: 'HTML5',
      imageUrl:
        'https://cdn.softswiss.net/i/s3/pragmaticexternal/gates_of_olympus.png',
      hasLobby: false,
      isMobile: true,
      hasFreespins: true,
      searchText: 'gates of olympus pragmatic',
      isActive: true,
      isPromoted: true,
      isPopular: true,
      isHot: true,
      priority: 99,
      rawData: {}
    },
    {
      uuid: 'game_3',
      name: 'Book of Dead',
      provider: 'playngo',
      type: 'Slots',
      technology: 'HTML5',
      imageUrl: 'https://cdn.softswiss.net/i/s3/playngo/BookofDead.png',
      hasLobby: false,
      isMobile: true,
      hasFreespins: true,
      searchText: 'book of dead playngo',
      isActive: true,
      isPopular: true,
      priority: 95,
      rawData: {}
    },
    {
      uuid: 'game_4',
      name: 'Big Bass Bonanza',
      provider: 'pragmatic',
      type: 'Slots',
      technology: 'HTML5',
      imageUrl:
        'https://cdn.softswiss.net/i/s3/pragmaticexternal/big_bass_bonanza.png',
      hasLobby: false,
      isMobile: true,
      hasFreespins: true,
      searchText: 'big bass bonanza pragmatic',
      isActive: true,
      isPopular: true,
      priority: 90,
      rawData: {}
    },
    {
      uuid: 'game_5',
      name: 'Wolf Gold',
      provider: 'pragmatic',
      type: 'Slots',
      technology: 'HTML5',
      imageUrl:
        'https://cdn.softswiss.net/i/s3/pragmaticexternal/wolf_gold.png',
      hasLobby: false,
      isMobile: true,
      hasFreespins: true,
      searchText: 'wolf gold pragmatic',
      isActive: true,
      priority: 85,
      rawData: {}
    },
    {
      uuid: 'game_6',
      name: 'Starburst',
      provider: 'netent',
      type: 'Slots',
      technology: 'HTML5',
      imageUrl: 'https://cdn.softswiss.net/i/s3/netent/starburst.png',
      hasLobby: false,
      isMobile: true,
      hasFreespins: false,
      searchText: 'starburst netent',
      isActive: true,
      isPopular: true,
      priority: 88,
      rawData: {}
    },
    {
      uuid: 'game_7',
      name: 'Gonzo Quest',
      provider: 'netent',
      type: 'Slots',
      technology: 'HTML5',
      imageUrl: 'https://cdn.softswiss.net/i/s3/netent/gonzos_quest.png',
      hasLobby: false,
      isMobile: true,
      hasFreespins: true,
      searchText: 'gonzo quest netent',
      isActive: true,
      priority: 80,
      rawData: {}
    },
    {
      uuid: 'game_8',
      name: 'Dead or Alive 2',
      provider: 'netent',
      type: 'Slots',
      technology: 'HTML5',
      imageUrl: 'https://cdn.softswiss.net/i/s3/netent/deadoralive2.png',
      hasLobby: false,
      isMobile: true,
      hasFreespins: true,
      searchText: 'dead or alive 2 netent',
      isActive: true,
      isNew: true,
      priority: 75,
      rawData: {}
    },
    {
      uuid: 'game_9',
      name: 'Reactoonz',
      provider: 'playngo',
      type: 'Slots',
      technology: 'HTML5',
      imageUrl: 'https://cdn.softswiss.net/i/s3/playngo/Reactoonz.png',
      hasLobby: false,
      isMobile: true,
      hasFreespins: false,
      searchText: 'reactoonz playngo',
      isActive: true,
      priority: 70,
      rawData: {}
    },
    {
      uuid: 'game_10',
      name: 'Fire Joker',
      provider: 'playngo',
      type: 'Slots',
      technology: 'HTML5',
      imageUrl: 'https://cdn.softswiss.net/i/s3/playngo/FireJoker.png',
      hasLobby: false,
      isMobile: true,
      hasFreespins: false,
      searchText: 'fire joker playngo',
      isActive: true,
      isNew: true,
      priority: 65,
      rawData: {}
    }
  ];

  console.log('Adding test games...');

  for (const game of games) {
    await prisma.game.upsert({
      where: { uuid: game.uuid },
      update: game,
      create: game
    });
    console.log(`Added: ${game.name}`);
  }

  const count = await prisma.game.count();
  console.log(`\nDone! Total games in database: ${count}`);
}

main()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
