# Game Tracking & Favorites

## Data model

- `GamePlay` keeps per-user aggregates for each game (play count, last device,
  first/last played timestamps). A unique constraint on `(userId, gameUuid)`
  simplifies upserts whenever a launch occurs.
- `UserFavoriteGame` links users to their favorite games (also unique on
  `(userId, gameUuid)`). `Game.favoriteCount` is incremented/decremented in the
  API routes to keep a lightweight counter for analytics.

## Server APIs

- `POST /api/v1/games/play` – called from `useGameLauncher` after a successful
  `/games/init`. Upserts the `GamePlay` row and bumps `Game.playCount`.
- `POST /api/v1/games/:uuid/favorite` – adds the specified game to the logged-in
  user’s favorites (idempotent).
- `DELETE /api/v1/games/:uuid/favorite` – removes the favorite entry; `favoriteCount`
  is clamped to `>= 0`.

All endpoints require an authenticated user (via `auth()`).

## UI integration

- `casino/_components/casino-game-grid` now receives favorite IDs, favorite
  games, and recent games from the server. Two new carousels (“My Favorites” and
  “Recently Played”) render ahead of the grid for logged-in users.
- Stars on every game card stay highlighted when a title is in the user’s
  favorites. Tapping the star issues the favorite toggle fetch, with optimistic
  updates to the favorite set and carousels.

## Future analytics hooks

With `GamePlay` and `UserFavoriteGame` in place, it’s straightforward to add:

- Top games by playCount/week, device distribution, retention (compare `firstPlayedAt`
  with `lastPlayedAt` deltas).
- Favorite-based leaderboards (e.g., “most bookmarked games”).
- Personalized recommendations (e.g., “Because you like provider X…”).

## Manual test checklist

1. Launch a game – verify `/api/v1/games/play` returns success and the “Recently
   Played” rail updates immediately.
2. Toggle the star on a game card – the star stays highlighted, the toast shows,
   and the “My Favorites” rail contains the title (toggling again removes it).
3. Reload the casino page – both rails hydrate correctly from server data.
4. Attempt to toggle/launch while logged out – you should see the login modal prompts.
