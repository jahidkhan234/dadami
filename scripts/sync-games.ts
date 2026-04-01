import { syncGames } from '@/lib/slotegrator/sync';

/**
 * Manual script to sync games
 * Run with: npx tsx scripts/sync-games.ts
 */
async function main() {
  console.log('Starting manual game sync...');

  try {
    const result = await syncGames();
    console.log('Sync completed successfully:', result);
    process.exit(0);
  } catch (error) {
    console.error('Sync failed:', error);
    process.exit(1);
  }
}

main();
