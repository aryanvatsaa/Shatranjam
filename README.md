# Shatranjam

Shatranjam is a chess media and discovery platform for news, tournament coverage,
player profiles and rankings, chess history, and learning. It is not a chess-playing
site.

## Technology

- Frontend: React, JavaScript, Vite
- Backend: Java, Spring Boot, Maven

## Data approach

Content comes from external APIs and RSS/Atom feeds, normalized by backend adapters
and exposed to the frontend through REST endpoints. The application does not use a
database or persist content. External credentials and feed configuration belong on
the backend.

The News section currently aggregates the FIDE, Chess.com, and Lichess feeds through
`GET /api/news`. It displays short feed excerpts and links readers to the original
articles. The Tournaments section combines the public Lichess Broadcast API with a
curated set of recent completed events and source links through `GET /api/tournaments`
and `GET /api/tournaments/{id}`. It surfaces event metadata, published rounds,
player pairings, provisional points from published game results, and PGN archive
links where available. Historical references include FIDE Candidates and World
Championship events, Tata Steel Chess, and the Tech Mahindra Global Chess League.
This is not a complete global tournament calendar; provider availability is reported
alongside the returned events. Other homepage sections still use illustrative data in
`frontend/src/data/dashboardData.js`.

The Rankings section uses official FIDE monthly top lists for classical, rapid, and
blitz, plus public Lichess and Chess.com leaderboards where supported through
`GET /api/rankings?source={fide|lichess|chesscom}&format={format}&limit={10|50|100}`.
Chess.com currently returns up to 50 leaderboard entries; FIDE and Lichess support
the Top 100 view. Player ratings, rank, federation, title, source link, and provider
trend are included only where the provider publishes them. Lichess rating histories
can be compared for up to three players with
`GET /api/rankings/history?source=lichess&format={classical|rapid|blitz|bullet}&players={username}`
(repeat `players` for comparisons). The application does not persist snapshots, so it
cannot reconstruct historical overall rank positions. Provider history and FIDE's
expected-rank estimate are labeled separately from historical ranking snapshots.

## Development

Start the frontend:

```powershell
cd frontend
npm install
npm run dev
```

Run frontend checks:

```powershell
cd frontend
npm run lint
npm run build
```

Start the Spring Boot backend from `backend` with `.\mvnw.cmd spring-boot:run`.