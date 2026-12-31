# Shatranjam frontend

The React/Vite app is an editorial dashboard for chess news, tournaments, player
rankings, learning, and history. The dedicated `/news` page consumes normalized
articles from the backend's `/api/news` endpoint. The dedicated `/tournaments` page
consumes normalized live broadcast data and recent historical event references from
`/api/tournaments` and `/api/tournaments/{id}`, including published round pairings,
source links, and game archives when available. Live coverage comes from Lichess;
recent completed events link to their published results and organizer sources. Other
homepage sections use illustrative data from `src/data/dashboardData.js`.

The dedicated `/learn` section provides fundamentals, a searchable opening library
with ECO codes and variations, tactics and strategy topics, and guided board lessons.
Its curated lesson data lives in `src/data/learnData.js`; interactive moves are
validated locally with `chess.js`.

The `/rankings` page is the single player-list view; ranking entries open
provider-specific profile routes at `/players/{source}/{providerId}`. The Players
navigation item currently returns to Rankings and is reserved for a future feature.
Profiles use public FIDE, Lichess, and Chess.com endpoints for the fields each source
publishes, with source attribution, retrieval time, and explicit missing-data states.
Provider accounts are not merged based on matching names.

## Development

```powershell
npm install
npm run dev
```

## Checks

```powershell
npm run lint
npm run build
```
