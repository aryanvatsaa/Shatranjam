import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  BookOpen,
  CalendarDays,
  ChevronRight,
  CircleDot,
  Clock3,
  Flame,
  Globe2,
  History,
  Menu,
  Newspaper,
  Play,
  Puzzle,
  Radio,
  Search,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react'
import { dashboardSnapshot } from './data/dashboardData'
import { useNewsFeed } from './hooks/useNewsFeed'
import { useRankings } from './hooks/useRankings'
import { useTournamentFeed } from './hooks/useTournaments'
import NewsPage from './pages/NewsPage'
import TournamentPage from './pages/TournamentPage'
import './App.css'

const RankingPage = lazy(() => import('./pages/RankingPage'))
const PlayerProfilePage = lazy(() => import('./pages/PlayerProfilePage'))
const LearnPage = lazy(() => import('./pages/LearnPage'))
const HistoryPage = lazy(() => import('./pages/HistoryPage'))
const PuzzlesPage = lazy(() => import('./pages/PuzzlesPage'))

const navigation = [
  {
    label: 'Home',
    icon: Sparkles,
    id: 'top',
    group: 'DISCOVER',
  },
  {
    label: 'News',
    icon: Newspaper,
    id: 'news',
    group: 'DISCOVER',
  },
  {
    label: 'Tournaments',
    icon: Radio,
    id: 'events',
    group: 'DISCOVER',
  },
  {
    label: 'Rankings',
    icon: Trophy,
    id: 'rankings',
    group: 'DISCOVER',
  },
  {
    label: 'Puzzles',
    icon: Puzzle,
    id: 'puzzles',
    group: 'DISCOVER',
  },
  {
    label: 'History',
    icon: History,
    id: 'history',
    group: 'EXPLORE',
  },
  {
    label: 'Learn',
    icon: BookOpen,
    id: 'learn',
    group: 'EXPLORE',
  },
]

function scrollToSection(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function Sidebar({ activeItem, mobileOpen, onNavigate, onClose }) {
  const groups = ['DISCOVER', 'EXPLORE']

  return (
    <>
      {mobileOpen && (
        <button
          className="sidebar-scrim"
          type="button"
          aria-label="Close navigation"
          onClick={onClose}
        />
      )}
      <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
        <div className="brand-lockup">
          <div className="brand-mark" aria-hidden="true">
            <span>♞</span>
          </div>
          <div>
            <p className="brand-name">shatranjam</p>
            <p className="brand-caption">THE CHESS JOURNAL</p>
          </div>
          <button
            className="icon-button sidebar-close"
            type="button"
            aria-label="Close navigation"
            onClick={onClose}
          >
            <X size={19} />
          </button>
        </div>

        <div className="sidebar-navigation">
          {groups.map((group) => (
            <div className="nav-group" key={group}>
              <p className="nav-group-label">{group}</p>
              {navigation
                .filter((item) => item.group === group)
                .map(({ label, icon: Icon, id }) => (
                  <button
                    className={`nav-item ${activeItem === label ? 'nav-item-active' : ''}`}
                    key={label}
                    type="button"
                    onClick={() => onNavigate(label, id)}
                  >
                    <Icon size={17} strokeWidth={1.8} />
                    <span>{label}</span>
                  </button>
                ))}
            </div>
          ))}
        </div>

        <div className="sidebar-bottom">
          <div className="sidebar-note">
            <div className="sidebar-note-icon">
              <Globe2 size={16} />
            </div>
            <p>One game.<br />A thousand stories.</p>
          </div>
          <p className="sidebar-footnote">Independent chess, everywhere.</p>
        </div>
      </aside>
    </>
  )
}

function SectionHeading({ eyebrow, title, action, onAction }) {
  return (
    <div className="section-heading">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2>{title}</h2>
      </div>
      {action && (
        <button className="text-action" type="button" onClick={onAction}>
          {action}
          <ArrowRight size={15} />
        </button>
      )}
    </div>
  )
}

function Chessboard() {
  return (
    <div className="board-frame" aria-label="Illustration of a chess position">
      <div className="board-coordinates board-files" aria-hidden="true">
        {'abcdefgh'.split('').map((file) => <span key={file}>{file}</span>)}
      </div>
      <div className="chessboard">
        {dashboardSnapshot.featuredMatch.position.map((row, rowIndex) =>
          row.map((piece, columnIndex) => {
            const isLight = (rowIndex + columnIndex) % 2 === 0
            return (
              <div
                className={`board-square ${isLight ? 'square-light' : 'square-dark'}`}
                key={`${rowIndex}-${columnIndex}`}
              >
                {piece && (
                  <span
                    className={`chess-piece ${piece.color === 'light' ? 'piece-light' : 'piece-dark'}`}
                    aria-hidden="true"
                  >
                    {piece.symbol}
                  </span>
                )}
              </div>
            )
          }),
        )}
      </div>
      <div className="board-coordinates board-ranks" aria-hidden="true">
        {'87654321'.split('').map((rank) => <span key={rank}>{rank}</span>)}
      </div>
    </div>
  )
}

function FeaturedMatch({ onExplore }) {
  const { featuredMatch } = dashboardSnapshot

  return (
    <section className="featured-card" aria-labelledby="featured-title">
      <div className="featured-copy">
        <div className="featured-topline">
          <span className="featured-kicker"><CircleDot size={13} /> EDITOR&apos;S BOARD</span>
          <span className="sample-tag">SAMPLE DATA</span>
        </div>
        <p className="featured-event">{featuredMatch.event} <span>·</span> {featuredMatch.round}</p>
        <h1 id="featured-title">The position that changed everything.</h1>
        <p className="featured-description">
          A critical moment from the Candidates. Find the idea, then follow the story behind the move.
        </p>
        <div className="featured-players">
          {featuredMatch.players.map((player, index) => (
            <div className="featured-player" key={player.name}>
              <span className={`player-monogram ${index === 1 ? 'monogram-coral' : ''}`}>
                {player.initials}
              </span>
              <span>
                <strong>{player.name}</strong>
                <small>{player.rating} <span>·</span> {player.country}</small>
              </span>
              <b className="player-score">{player.score}</b>
            </div>
          ))}
        </div>
        <button className="featured-cta" type="button" onClick={onExplore}>
          Explore the game
          <ArrowUpRight size={16} />
        </button>
      </div>
      <div className="featured-visual">
        <div className="board-caption">
          <span><span className="caption-dot" /> POSITION OF THE DAY</span>
          <span>{featuredMatch.move}</span>
        </div>
        <Chessboard />
        <div className="board-footer">
          <span><Clock3 size={13} /> {featuredMatch.timeControl}</span>
          <span>White to move</span>
        </div>
      </div>
      <div className="featured-decoration" aria-hidden="true">♞</div>
    </section>
  )
}

function NewsCard({ article, index, onClick }) {
  const symbols = ['♛', '♞', '♟']
  const art = ['amber', 'blue', 'green'][index % 3]
  const publicationDate = article.publishedAt
    ? new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeZone: 'UTC' })
        .format(new Date(article.publishedAt))
    : 'Date unavailable'

  return (
    <button className={`news-card news-card-${index + 1}`} type="button" onClick={onClick}>
      <div className={`news-art news-art-${art}`}>
        <span className="news-art-index">0{index + 1}</span>
        <span className="news-art-piece" aria-hidden="true">{symbols[index % symbols.length]}</span>
        <span className="news-art-label">{article.categoryLabel}</span>
      </div>
      <div className="news-card-copy">
        <div className="news-meta"><span>{article.categoryLabel}</span></div>
        <h3>{article.title}</h3>
        <div className="news-byline">
          <span>{article.sourceName}</span><time dateTime={article.publishedAt ?? undefined}>{publicationDate}</time>
        </div>
      </div>
    </button>
  )
}

function NewsSection({ onArticleClick }) {
  const { feed, loading, error, retry } = useNewsFeed()

  return (
    <section id="news" className="content-section anchor-section">
      <SectionHeading
        eyebrow="THE LATEST"
        title="Stories worth your time"
        action="All stories"
        onAction={onArticleClick}
      />
      {loading && <div className="news-preview-state" role="status">Fetching chess news…</div>}
      {!loading && error && (
        <div className="news-preview-state" role="alert">
          <span>News feeds are unavailable.</span>
          <button type="button" onClick={retry}>Try again</button>
        </div>
      )}
      {!loading && !error && feed?.articles?.length === 0 && (
        <div className="news-preview-state">No recent stories are available.</div>
      )}
      {!loading && !error && feed?.articles?.length > 0 && (
        <>
          {feed.sources.some((source) => source.status === 'unavailable') && (
            <p className="news-preview-warning">Some news sources could not be refreshed.</p>
          )}
          <div className="news-grid">
            {feed.articles.slice(0, 3).map((article, index) => (
              <NewsCard
                article={article}
                index={index}
                key={article.id}
                onClick={onArticleClick}
              />
            ))}
          </div>
        </>
      )}
    </section>
  )
}

function EventsSection({ onEventClick, onCalendarClick }) {
  const { data, loading, error, retry } = useTournamentFeed()
  const events = data?.tournaments?.slice(0, 3) ?? []

  return (
    <section id="events" className="content-section anchor-section">
      <SectionHeading
        eyebrow="ON THE CALENDAR"
        title="The game goes on"
        action="Full calendar"
        onAction={onCalendarClick}
      />
      {loading && <div className="news-preview-state" role="status">Loading tournament broadcasts...</div>}
      {!loading && error && (
        <div className="news-preview-state" role="alert">
          <span>Tournament data is unavailable.</span>
          <button type="button" onClick={retry}>Try again</button>
        </div>
      )}
      {!loading && !error && events.length === 0 && (
        <div className="news-preview-state">No recent tournament broadcasts are available.</div>
      )}
      {!loading && !error && events.length > 0 && (
        <>
          <div className="events-grid">
            {events.map((event) => {
              const start = event.startsAt ? new Date(event.startsAt) : null
              const month = start
                ? new Intl.DateTimeFormat(undefined, { month: 'short', timeZone: 'UTC' }).format(start)
                : 'TBA'
              const day = start
                ? new Intl.DateTimeFormat(undefined, { day: '2-digit', timeZone: 'UTC' }).format(start)
                : '--'

              return (
                <button
                  className="event-card"
                  key={event.id}
                  type="button"
                  onClick={() => onEventClick(event.id)}
                >
                  <div className="event-date">
                    <span>{month}</span><strong>{day}</strong>
                  </div>
                  <div className="event-info">
                    <span className="event-type">{event.speed || 'Chess event'} · {event.status}</span>
                    <h3>{event.name}</h3>
                    <p><Globe2 size={13} /> {event.location || 'Location unavailable'}</p>
                  </div>
                  <ChevronRight className="event-arrow" size={17} />
                </button>
              )
            })}
          </div>
          <p className="news-preview-warning">Showing public Lichess broadcasts; this is not a complete global tournament calendar.</p>
        </>
      )}
    </section>
  )
}

function RankingsSection({ onViewRankings }) {
  const { ranking, loading, error, retry } = useRankings('fide', 'classical', 10)

  return (
    <section id="rankings" className="content-section anchor-section">
      <SectionHeading
        eyebrow="THE CLASSICAL TOP 5"
        title="Players to know"
        action="View rankings"
        onAction={onViewRankings}
      />
      <div className="ranking-panel">
        <div className="ranking-table-head">
          <span>RANK</span><span>PLAYER</span><span>FED</span><span>RATING</span><span>EXP. RANK</span>
        </div>
        {loading && <div className="ranking-source">Refreshing official FIDE rankings…</div>}
        {error && (
          <div className="ranking-source" role="alert">
            Rankings could not be refreshed. <button type="button" onClick={retry}>Try again</button>
          </div>
        )}
        {!loading && !error && (ranking?.players ?? []).slice(0, 5).map((player) => {
          const row = (
            <>
              <span className="ranking-number">{String(player.rank).padStart(2, '0')}</span>
              <span className="ranking-player">
                <span className="ranking-avatar">{player.name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('')}</span>
                <span><strong>{player.name}</strong><small>{player.title || 'FIDE rated player'}</small></span>
              </span>
              <span className="ranking-country">{player.federation || '—'}</span>
              <strong className="ranking-rating">{player.rating}</strong>
              <span className={`ranking-trend ${player.trend > 0 ? 'trend-up' : ''}`}>
                {player.trend === null ? '—' : `${player.trend > 0 ? '+' : ''}${player.trend}`}
              </span>
            </>
          )
          return player.profileUrl ? (
            <a className="ranking-row" key={player.name} href={player.profileUrl} target="_blank" rel="noopener noreferrer">
              {row}
            </a>
          ) : (
            <div className="ranking-row" key={player.name}>{row}</div>
          )
        })}
        <div className="ranking-source">
          {ranking?.sourceUrl ? (
            <a href={ranking.sourceUrl} target="_blank" rel="noopener noreferrer">
              Official FIDE list · {ranking.rankingPeriod} · Expected rank movement
            </a>
          ) : 'Official FIDE rating list'}
        </div>
      </div>
    </section>
  )
}

function LearnSection({ onLessonClick }) {
  return (
    <section id="learn" className="content-section anchor-section">
      <SectionHeading
        eyebrow="A LITTLE DEEPER"
        title="Learn something new"
        action="Explore the library"
        onAction={() => onLessonClick('Learning library')}
      />
      <div className="learn-grid">
        {dashboardSnapshot.lessons.map((lesson) => (
          <button
            className={`learn-card learn-card-${lesson.color}`}
            key={lesson.title}
            type="button"
            onClick={() => onLessonClick(lesson.title)}
          >
            <span className="learn-icon">{lesson.icon === 'flame' ? <Flame size={17} /> : <BookOpen size={17} />}</span>
            <span className="lesson-type">{lesson.type}</span>
            <h3>{lesson.title}</h3>
            <p>{lesson.description}</p>
            <span className="lesson-footer">{lesson.duration}<span><Play size={12} fill="currentColor" /></span></span>
          </button>
        ))}
      </div>
    </section>
  )
}

function HistorySection({ onHistoryClick }) {
  return (
    <section id="history" className="history-banner anchor-section">
      <div className="history-icon"><History size={20} /></div>
      <div className="history-copy">
        <p className="eyebrow">FROM THE ARCHIVE</p>
        <h2>Every great move has a past.</h2>
        <p>{dashboardSnapshot.history.description}</p>
      </div>
      <div className="history-year" aria-hidden="true">{dashboardSnapshot.history.year}</div>
      <button className="history-link" type="button" onClick={onHistoryClick}>
        Open the archive <ArrowUpRight size={16} />
      </button>
    </section>
  )
}

function App() {
  const location = useLocation()
  const navigate = useNavigate()
  const [activeItem, setActiveItem] = useState('Home')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [notice, setNotice] = useState('')
  const searchInputRef = useRef(null)
  const targetSectionId = location.state?.targetSectionId
  const tournamentRoute = location.pathname.match(/^\/tournaments(?:\/([^/]+))?$/)
  const tournamentId = tournamentRoute?.[1]
  const legacyPlayersRoute = location.pathname === '/players'
  const rankingRoute = location.pathname === '/rankings' || legacyPlayersRoute
  const playerProfileRoute = location.pathname.match(/^\/players\/([^/]+)\/([^/]+)$/)
  const puzzlesRoute = location.pathname.match(/^\/puzzles(?:\/([^/]+))?$/)
  const puzzleId = puzzlesRoute?.[1] ? decodeURIComponent(puzzlesRoute[1]) : null
  const learnRoute = location.pathname === '/learn' || location.pathname.startsWith('/learn/')
  const historyRoute = location.pathname === '/history'
  const playerSource = playerProfileRoute ? decodeURIComponent(playerProfileRoute[1]) : null
  const playerId = playerProfileRoute ? decodeURIComponent(playerProfileRoute[2]) : null

  useEffect(() => {
    if (legacyPlayersRoute) {
      navigate('/rankings', { replace: true })
    }
  }, [legacyPlayersRoute, navigate])

  useEffect(() => {
    if (location.pathname === '/' && targetSectionId) {
      requestAnimationFrame(() => scrollToSection(targetSectionId))
    }
  }, [location.key, location.pathname, targetSectionId])

  function navigateTo(label, id) {
    setActiveItem(label)
    setMobileOpen(false)
    setSearchQuery('')
    setSearchOpen(false)
    if (label === 'News') {
      navigate('/news')
      return
    }
    if (label === 'Tournaments') {
      navigate('/tournaments')
      return
    }
    if (label === 'Rankings') {
      navigate('/rankings')
      return
    }
    if (label === 'Puzzles') {
      navigate('/puzzles')
      return
    }
    if (label === 'Learn') {
      navigate('/learn')
      return
    }
    if (label === 'History') {
      navigate('/history')
      return
    }
    navigate('/', { state: { targetSectionId: id } })
  }

  function showContent(label) {
    setSearchQuery('')
    setSearchOpen(false)
    setNotice(`${label} is a preview. Connect a content feed to open the full experience.`)
  }

  return (
    <div id="top" className="app-shell">
      <Sidebar
        activeItem={location.pathname === '/news'
          ? 'News'
          : puzzlesRoute
            ? 'Puzzles'
          : tournamentRoute
            ? 'Tournaments'
            : rankingRoute || playerProfileRoute
              ? 'Rankings'
              : learnRoute
                ? 'Learn'
                : historyRoute
                  ? 'History'
              : activeItem}
        mobileOpen={mobileOpen}
        onNavigate={navigateTo}
        onClose={() => setMobileOpen(false)}
      />
      <main className="main-content">
        <header className="topbar">
          <button
            className="icon-button mobile-menu-button"
            type="button"
            aria-label="Open navigation"
            onClick={() => setMobileOpen(true)}
          >
            <Menu size={20} />
          </button>
          <div className="topbar-breadcrumb">
            <span>THE DAILY</span><ChevronRight size={14} />
            <strong>
              {location.pathname === '/news'
                ? 'NEWS DESK'
                : puzzlesRoute
                  ? 'PUZZLE ROOM'
                : tournamentRoute
                  ? 'TOURNAMENT DESK'
                  : rankingRoute || playerProfileRoute
                    ? 'RANKINGS DESK'
                    : learnRoute
                      ? 'LEARNING ROOM'
                      : historyRoute
                        ? 'HISTORY ARCHIVE'
                  : 'CHESS BRIEFING'}
            </strong>
          </div>
          <div className="topbar-actions">
            <div
              className={`search-wrap ${searchOpen ? 'search-wrap-open' : ''}`}
              onClick={() => {
                if (!searchOpen) {
                  setSearchOpen(true)
                  requestAnimationFrame(() => searchInputRef.current?.focus())
                }
              }}
            >
              <Search size={16} />
              <input
                ref={searchInputRef}
                aria-label="Search news, players, and tournaments"
                placeholder="Search anything..."
                value={searchQuery}
                onFocus={() => setSearchOpen(true)}
                onChange={(event) => setSearchQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && searchQuery.trim()) {
                    const target = tournamentRoute ? '/tournaments' : '/news'
                    navigate(`${target}?q=${encodeURIComponent(searchQuery.trim())}`)
                    setSearchQuery('')
                    setSearchOpen(false)
                  }
                  if (event.key === 'Escape') {
                    setSearchQuery('')
                    setSearchOpen(false)
                    event.currentTarget.blur()
                  }
                }}
              />
              {searchQuery && (
                <button
                  className="search-clear"
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setSearchQuery('')}
                ><X size={14} /></button>
              )}
            </div>
            <button className="icon-button notification-button" type="button" aria-label="Notifications">
              <Bell size={17} />
              <span />
            </button>
            <span className="topbar-divider" />
            <span className="edition-label">
              {puzzlesRoute ? 'DAILY CHALLENGE' : learnRoute ? 'LEARNING LIBRARY' : historyRoute ? 'HISTORICAL ARCHIVE' : location.pathname === '/news' || tournamentRoute || rankingRoute || playerProfileRoute ? 'LIVE FEEDS' : 'SAMPLE EDITION'}
            </span>
          </div>
        </header>

        <div className="page-content" onClick={() => searchOpen && setSearchOpen(false)}>
          {puzzlesRoute ? (
            <Suspense fallback={<div className="ranking-source" role="status">Loading puzzle collection…</div>}>
              <PuzzlesPage puzzleId={puzzleId} />
            </Suspense>
          ) : historyRoute ? (
            <Suspense fallback={<div className="ranking-source" role="status">Loading chess history…</div>}>
              <HistoryPage />
            </Suspense>
          ) : learnRoute ? (
            <Suspense fallback={<div className="ranking-source" role="status">Loading learning library…</div>}>
              <LearnPage />
            </Suspense>
          ) : location.pathname === '/news' ? <NewsPage key={location.search} /> : playerProfileRoute ? (
            <Suspense fallback={<div className="ranking-source" role="status">Loading player profile…</div>}>
              <PlayerProfilePage key={`${playerSource}:${playerId}`} source={playerSource} playerId={playerId} />
            </Suspense>
          ) : rankingRoute ? (
            <Suspense fallback={<div className="ranking-source" role="status">Loading rankings dashboard…</div>}>
              <RankingPage key={location.search} />
            </Suspense>
          ) : tournamentRoute ? (
            <TournamentPage key={`${location.pathname}${location.search}`} tournamentId={tournamentId} />
          ) : (
            <>
          <div className="welcome-row">
            <div>
              <p className="welcome-eyebrow"><span /> YOUR FRONT-ROW SEAT TO CHESS</p>
              <h1>Good games. <em>Great stories.</em></h1>
              <p className="welcome-subtitle">
                The people, ideas, and moments shaping the game — all in one place.
              </p>
            </div>
            <div className="edition-stamp">
              <span>CURATED FOR</span>
              <strong>THE CURIOUS</strong>
              <span>AND THE OBSESSED</span>
            </div>
          </div>

          <FeaturedMatch onExplore={() => showContent('Game analysis')} />

          <div className="briefing-strip">
            <div><span className="strip-icon strip-icon-live"><Radio size={15} /></span><span><strong>On the board</strong><small>Broadcasts & events</small></span></div>
            <div><span className="strip-icon strip-icon-news"><Newspaper size={15} /></span><span><strong>In the headlines</strong><small>Stories from the chess world</small></span></div>
            <div><span className="strip-icon strip-icon-learn"><BookOpen size={15} /></span><span><strong>In your corner</strong><small>Ideas to grow your game</small></span></div>
          </div>

          <NewsSection onArticleClick={() => navigate('/news')} />
          <EventsSection
            onEventClick={(id) => navigate(`/tournaments/${encodeURIComponent(id)}`)}
            onCalendarClick={() => navigate('/tournaments')}
          />

          <div className="lower-grid">
            <RankingsSection onViewRankings={() => navigate('/rankings')} />
            <LearnSection onLessonClick={(title) => navigate(
              title === 'Learning library'
                ? '/learn'
                : /italian/i.test(title)
                  ? '/learn/openings/italian-game'
                  : '/learn/tactics',
            )} />
          </div>

          <HistorySection onHistoryClick={() => navigate('/history')} />

          <footer className="page-footer">
            <span><span className="footer-knight">♞</span> SHATRANJAM</span>
            <span>Chess, beyond the board.</span>
            <span><CalendarDays size={13} /> A living game. A daily read.</span>
          </footer>
            </>
          )}
        </div>
      </main>
      {notice && (
        <div className="preview-notice" role="status" aria-live="polite">
          <span>{notice}</span>
          <button type="button" aria-label="Dismiss message" onClick={() => setNotice('')}>
            <X size={15} />
          </button>
        </div>
      )}
    </div>
  )
}

export default App
