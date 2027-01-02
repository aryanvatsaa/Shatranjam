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
alongside the returned events. The homepage featured match uses a published pairing
from the current or most recent tournament broadcast when available and links to the
game or event. Homepage lesson cards and the history teaser remain curated data in
`frontend/src/data/dashboardData.js`.

The dedicated `/history` page presents a curated World Championship timeline,
historical games with local move-by-move replay, and selected chess records. Its
version-controlled data is in `frontend/src/data/historyData.js`; match, record, and
game entries link to their references and PGN sources. Replay uses `chess.js` and
`react-chessboard`; annotations are shown only when supplied with a game. The archive
does not use a database or require a live content provider, and its match list is a
sourced selection rather than a complete championship register.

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

The Rankings page is the single leaderboard and player-discovery view; ranking names
link to provider-specific profiles at `/players/{source}/{providerId}`. Global search
prioritizes internal player profile matches from the FIDE, Lichess, and Chess.com
leaderboards, then offers News and tournament search. The sidebar includes Puzzles,
History, and Learn as separate sections. Profiles use public FIDE, Lichess, and
Chess.com sources: Chess.com provides profile details, ratings, tournament records,
and recent games; Lichess provides public profile data, rating history, and recent
games; FIDE profiles show current top-100 rankings for classical, rapid, and blitz.
FIDE and Chess.com profiles are combined only for verified account pairs listed in
`backend/src/main/java/com/shatranjam/backend/player/VerifiedPlayerLinks.java`.
Combined pages use FIDE identity, rank, title, and ratings alongside available
Chess.com profile details, ratings, career statistics, and tournament participation.
Ratings are labeled by source; rating history and recent games are omitted from
combined pages. Lichess profiles remain provider-specific without tournament
participation. The verified-link registry currently has no entries; add confirmed
account pairs before those accounts resolve as combined profiles. The backend fetches
this data on demand and does not persist it.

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

## Deployment

The frontend is a static Vite app and the backend is a Java 25 Spring Boot API. The
app has no database. Deploy the backend first to get its URL, then use that
URL for the frontend; once Vercel assigns the frontend's hostname, restrict
backend CORS to that exact origin.

### Render backend

1. Create a Render **Web Service** from this GitHub repository and choose **Docker**.
2. Set the **Root Directory** to `backend` and the Dockerfile path to `./Dockerfile`.
   The Dockerfile builds and runs the app on Java 25.
3. Set the health check path to `/api/health`.
4. Deploy and confirm `https://<render-service>.onrender.com/api/health` responds.
   Render supplies `PORT`; the app uses it automatically.

### Vercel frontend

1. Import the same GitHub repository as a Vercel project and set the **Root
   Directory** to `frontend`.
2. Use the Vite defaults: build command `npm run build`, output directory `dist`,
   and install command `npm install`.
3. Set `VITE_API_BASE_URL` to the Render service origin only, for example
   `https://your-service.onrender.com` (no `/api` suffix).
4. Deploy. The Vercel rewrite in `frontend/vercel.json` serves the React app for
   client-side routes, and `VITE_API_BASE_URL` points its API calls to Render.
5. After Vercel assigns the site hostname, add `CORS_ALLOWED_ORIGINS` to the
   Render service with the exact Vercel origin, for example
   `https://your-site.vercel.app`, then redeploy the backend. To allow multiple
   origins, separate them with commas; do not include paths or a trailing slash.
   Add a custom domain or preview origins only if you intend to use them.
6. Check the deployed `/`, `/news`, `/rankings`, and `/tournaments` routes and
   confirm API responses load.

For local development, leave `VITE_API_BASE_URL` unset: Vite continues to proxy
`/api` requests to `http://localhost:8080`. `frontend/.env.example` shows the
production variable's format.