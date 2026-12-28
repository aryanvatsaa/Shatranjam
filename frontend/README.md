# Shatranjam frontend

The React/Vite app is an editorial dashboard for chess news, tournaments, player
rankings, learning, and history. The dedicated `/news` page consumes normalized
articles from the backend's `/api/news` endpoint. The dedicated `/tournaments` page
consumes normalized live broadcast data and recent historical event references from
`/api/tournaments` and `/api/tournaments/{id}`, including published round pairings,
source links, and game archives when available. Live coverage comes from Lichess;
recent completed events link to their published results and organizer sources. Other
homepage sections use illustrative data from `src/data/dashboardData.js`.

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
