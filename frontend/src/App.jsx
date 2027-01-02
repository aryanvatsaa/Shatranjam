import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  ChevronRight,
  CircleDot,
  ExternalLink,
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
import { playerProfilePath } from './data/playerRoutes'
import { fetchRankings } from './api/rankings'
import { useNewsFeed } from './hooks/useNewsFeed'
import { useRankings } from './hooks/useRankings'
import { useTournamentDetails, useTournamentFeed } from './hooks/useTournaments'
import NewsPage from './pages/NewsPage'
import TournamentPage from './pages/TournamentPage'
import './App.css'

const RankingPage = lazy(() => import('./pages/RankingPage'))
const PlayerProfilePage = lazy(() => import('./pages/PlayerProfilePage'))
const LearnPage = lazy(() => import('./pages/LearnPage'))
const HistoryPage = lazy(() => import('./pages/HistoryPage'))
const PuzzlesPage = lazy(() => import('./pages/PuzzlesPage'))

const playerDirectorySources = [
  { source: 'fide', format: 'classical', limit: 100 },
  { source: 'lichess', format: 'blitz', limit: 100 },
  { source: 'chesscom', format: 'rapid', limit: 50 },
]
const EMPTY_TOURNAMENTS = []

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
      <aside
        aria-label="Main navigation"
        className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}
        id="app-sidebar"
      >
        <div className="brand-lockup">
          <div className="brand-mark" aria-hidden="true">
            <img src="/shatranjam-logo.png" alt="" />
          </div>
          <div>
            <p className="brand-name">Shatranjam</p>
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
          <a
            className="sidebar-footnote"
            href="https://www.linkedin.com/in/aryanvatsaa/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Visit Aryan Vatsa's LinkedIn profile"
          >
            <span>Made by Aryan Vatsa</span>
            <ExternalLink size={11} aria-hidden="true" />
          </a>
        </div>
      </aside>
    </>
  )
}

function GlobalSearch({ navigate }) {
  const [query, setQuery] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const [players, setPlayers] = useState([])
  const [directoryStatus, setDirectoryStatus] = useState('idle')
  const searchRef = useRef(null)
  const searchInputRef = useRef(null)
  const directoryRequestRef = useRef(null)
  const normalizedQuery = query.trim().toLocaleLowerCase()

  const matchingPlayers = useMemo(() => players
    .filter((player) => player.name.toLocaleLowerCase().includes(normalizedQuery))
    .slice(0, 6), [normalizedQuery, players])

  useEffect(() => {
    if (!isOpen) return undefined

    function handleOutsidePointer(event) {
      if (!searchRef.current?.contains(event.target)) setIsOpen(false)
    }

    document.addEventListener('pointerdown', handleOutsidePointer)
    return () => document.removeEventListener('pointerdown', handleOutsidePointer)
  }, [isOpen])

  function loadPlayerDirectory() {
    if (directoryRequestRef.current) return

    setDirectoryStatus('loading')
    directoryRequestRef.current = Promise.allSettled(
      playerDirectorySources.map(({ source, format, limit }) =>
        fetchRankings(source, format, limit)),
    ).then((results) => {
      const available = results.flatMap((result, index) => {
        if (result.status !== 'fulfilled') return []
        const { source } = playerDirectorySources[index]
        return (result.value.players ?? []).flatMap((player) => {
          const profilePath = playerProfilePath(source, player.profileUrl)
          return profilePath
            ? [{ name: player.name, source, profilePath }]
            : []
        })
      })
      const uniquePlayers = [...new Map(
        available.map((player) => [player.profilePath, player]),
      ).values()]
      const failedSources = results.filter((result) => result.status === 'rejected').length

      setPlayers(uniquePlayers)
      setDirectoryStatus(
        uniquePlayers.length === 0 && failedSources === results.length
          ? 'error'
          : failedSources > 0
            ? 'partial'
            : 'ready',
      )
    }).catch(() => {
      setPlayers([])
      setDirectoryStatus('error')
    })
  }

  function retryPlayerDirectory() {
    directoryRequestRef.current = null
    loadPlayerDirectory()
  }

  function runSearch(destination) {
    const value = query.trim()
    if (!value) return
    navigate(`${destination}?q=${encodeURIComponent(value)}`)
    setQuery('')
    setIsOpen(false)
  }

  function openSearch(event) {
    if (isOpen || event.target.closest('button')) return
    setIsOpen(true)
    requestAnimationFrame(() => searchInputRef.current?.focus())
  }

  return (
    <div
      className={`search-wrap ${isOpen ? 'search-wrap-open' : ''}`}
      onClick={openSearch}
      ref={searchRef}
    >
      <Search size={16} />
      <input
        aria-controls="global-search-results"
        aria-expanded={isOpen && normalizedQuery.length >= 2}
        aria-label="Search players, news, and tournaments"
        ref={searchInputRef}
        onChange={(event) => {
          const value = event.target.value
          setQuery(value)
          if (value.trim().length >= 2) loadPlayerDirectory()
        }}
        onFocus={() => setIsOpen(true)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && normalizedQuery) {
            if (directoryStatus === 'loading') {
              event.preventDefault()
              return
            }
            if (matchingPlayers[0]) {
              navigate(matchingPlayers[0].profilePath)
              setQuery('')
              setIsOpen(false)
            } else {
              runSearch('/news')
            }
          }
          if (event.key === 'Escape') {
            setQuery('')
            setIsOpen(false)
            event.currentTarget.blur()
          }
        }}
        placeholder="Search anything..."
        value={query}
      />
      {query && (
        <button
          aria-label="Clear search"
          className="search-clear"
          onClick={() => setQuery('')}
          type="button"
        ><X size={14} /></button>
      )}
      {isOpen && normalizedQuery.length >= 2 && (
        <div className="search-results" id="global-search-results">
          <p className="search-results-heading">PLAYERS</p>
          {matchingPlayers.map((player) => (
            <button
              key={player.profilePath}
              onClick={() => {
                navigate(player.profilePath)
                setQuery('')
                setIsOpen(false)
              }}
              type="button"
            >
              <span>{player.name}</span>
              <small>{player.source}</small>
            </button>
          ))}
          {directoryStatus === 'loading' && <p role="status">Finding player profiles…</p>}
          {directoryStatus === 'error' && (
            <p role="status">
              Player profiles are temporarily unavailable.{' '}
              <button onClick={retryPlayerDirectory} type="button">Try again</button>
            </p>
          )}
          {directoryStatus === 'partial' && (
            <p role="status">
              Some player sources could not be searched.{' '}
              <button onClick={retryPlayerDirectory} type="button">Retry sources</button>
            </p>
          )}
          {(directoryStatus === 'ready' || directoryStatus === 'partial')
            && matchingPlayers.length === 0 && <p>No matching player profiles found.</p>}
          <p className="search-results-heading">SEARCH CONTENT</p>
          <button onClick={() => runSearch('/news')} type="button">
            <span>News for “{query.trim()}”</span>
            <small>News</small>
          </button>
          <button onClick={() => runSearch('/tournaments')} type="button">
            <span>Games and events for “{query.trim()}”</span>
            <small>Tournaments</small>
          </button>
        </div>
      )}
    </div>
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

function selectFeaturedTournament(tournaments) {
  const priorities = { current: 0, completed: 1, upcoming: 2, unknown: 3 }
  return [...tournaments].sort((first, second) => {
    const priorityDifference = (priorities[first.status] ?? 3) - (priorities[second.status] ?? 3)
    if (priorityDifference !== 0) return priorityDifference
    const firstDate = Date.parse(first.startsAt ?? '')
    const secondDate = Date.parse(second.startsAt ?? '')
    if (!Number.isFinite(firstDate) || !Number.isFinite(secondDate)) return 0
    return first.status === 'completed' ? secondDate - firstDate : firstDate - secondDate
  })[0] ?? null
}

function FeaturedMatch({ tournamentFeed }) {
  const { data, loading, error, retry } = tournamentFeed
  const tournaments = data?.tournaments ?? EMPTY_TOURNAMENTS
  const tournament = useMemo(() => selectFeaturedTournament(tournaments), [tournaments])
  const {
    data: details,
    loading: detailsLoading,
    error: detailsError,
    retry: retryDetails,
  } = useTournamentDetails(tournament?.id)
  const pairings = useMemo(() => (details?.rounds ?? [])
    .slice()
    .reverse()
    .flatMap((round) => (round.pairings ?? []).map((pairing) => ({
      ...pairing,
      roundName: round.name,
    }))), [details])
  const match = pairings.find((pairing) =>
    pairing.white && pairing.black && pairing.gameUrl && (!pairing.result || pairing.result === '*'))
    ?? pairings.find((pairing) => pairing.white && pairing.black && pairing.gameUrl)
    ?? pairings.find((pairing) => pairing.white && pairing.black)

  return (
    <section className="featured-card" aria-labelledby="featured-title">
      <div className="featured-copy">
        <div className="featured-topline">
          <span className="featured-kicker">
            <CircleDot size={13} />
            {tournament?.status === 'current' ? 'LIVE BROADCAST' : 'FEATURED MATCH'}
          </span>
        </div>
        <p className="featured-event">
          {tournament?.name ?? (loading ? 'Loading the broadcast feed' : 'Chess broadcasts')}
          {match?.roundName && <> <span>·</span> {match.roundName}</>}
        </p>
        <h1 id="featured-title">
          {match
            ? `${match.white} vs ${match.black}`
            : tournament?.name ?? 'Follow the game'}
        </h1>
        <p className="featured-description">
          {match
            ? `A published pairing from ${tournament.name}. Open the game or explore the full event.`
            : tournament
              ? 'Explore the event, published rounds, pairings, and available broadcasts.'
              : 'Browse current broadcasts and upcoming chess events.'}
        </p>
        {match && (
          <div className="featured-players">
            {[match.white, match.black].map((player, index) => (
              <div className="featured-player" key={player}>
                <span className={`player-monogram ${index === 1 ? 'monogram-coral' : ''}`}>
                  {player.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()}
                </span>
                <span><strong>{player}</strong><small>{index === 0 ? 'White' : 'Black'}</small></span>
                {index === 0 && <b className="player-score">{match.result || '—'}</b>}
              </div>
            ))}
          </div>
        )}
        {match?.gameUrl ? (
          <a className="featured-cta" href={match.gameUrl} rel="noopener noreferrer" target="_blank">
            Open live game <ExternalLink size={15} />
          </a>
        ) : tournament ? (
          <Link className="featured-cta" to={`/tournaments/${encodeURIComponent(tournament.id)}`}>
            View event details <ArrowUpRight size={16} />
          </Link>
        ) : (
          <Link className="featured-cta" to="/tournaments">
            Browse tournaments <ArrowUpRight size={16} />
          </Link>
        )}
      </div>
      <div className="featured-visual">
        <div className="featured-detail-panel">
          <div className="featured-detail-heading">
            <span><span className="caption-dot" /> MATCH DETAILS</span>
            {tournament?.status && <strong>{tournament.status.replace('_', ' ')}</strong>}
          </div>
          {loading && <p className="featured-detail-message" role="status">Loading tournament broadcasts…</p>}
          {error && (
            <p className="featured-detail-message" role="alert">
              The tournament feed is unavailable. <button onClick={retry} type="button">Try again</button>
            </p>
          )}
          {!loading && !error && !tournament && (
            <p className="featured-detail-message">No tournament broadcasts are available right now.</p>
          )}
          {tournament && (
            <dl className="featured-detail-list">
              <div><dt>Event</dt><dd>{tournament.name}</dd></div>
              <div><dt>Status</dt><dd>{tournament.status.replace('_', ' ')}</dd></div>
              <div>
                <dt>Match</dt>
                <dd>{match ? `${match.white} — ${match.black}${match.result && match.result !== '*' ? ` · ${match.result}` : ''}` : 'No published pairing yet'}</dd>
              </div>
              <div><dt>Source</dt><dd>{tournament.sourceName || 'Public broadcast'}</dd></div>
            </dl>
          )}
          {detailsLoading && <p className="featured-detail-message" role="status">Loading published pairings…</p>}
          {detailsError && (
            <p className="featured-detail-message" role="alert">
              Pairings could not be loaded. <button onClick={retryDetails} type="button">Try again</button>
            </p>
          )}
        </div>
      </div>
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

function EventsSection({ tournamentFeed, onEventClick, onCalendarClick }) {
  const { data, loading, error, retry } = tournamentFeed
  const events = data?.tournaments?.slice(0, 3) ?? EMPTY_TOURNAMENTS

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

function DashboardPage({ navigate }) {
  const tournamentFeed = useTournamentFeed()

  return (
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

      <FeaturedMatch tournamentFeed={tournamentFeed} />

      <div className="briefing-strip">
        <div><span className="strip-icon strip-icon-live"><Radio size={15} /></span><span><strong>On the board</strong><small>Broadcasts & events</small></span></div>
        <div><span className="strip-icon strip-icon-news"><Newspaper size={15} /></span><span><strong>In the headlines</strong><small>Stories from the chess world</small></span></div>
        <div><span className="strip-icon strip-icon-learn"><BookOpen size={15} /></span><span><strong>In your corner</strong><small>Ideas to grow your game</small></span></div>
      </div>

      <NewsSection onArticleClick={() => navigate('/news')} />
      <EventsSection
        tournamentFeed={tournamentFeed}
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
  )
}

function App() {
  const location = useLocation()
  const navigate = useNavigate()
  const [openSidebarKey, setOpenSidebarKey] = useState(null)
  const targetSectionId = location.state?.targetSectionId
  const mobileOpen = openSidebarKey === location.key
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
  const activeItem = location.pathname === '/'
    ? navigation.find((item) => item.id === targetSectionId)?.label ?? 'Home'
    : location.pathname === '/news'
      ? 'News'
      : tournamentRoute
        ? 'Tournaments'
        : rankingRoute || playerProfileRoute
          ? 'Rankings'
          : puzzlesRoute
            ? 'Puzzles'
            : learnRoute
              ? 'Learn'
              : historyRoute
                ? 'History'
                : 'Home'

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

  useEffect(() => {
    if (!mobileOpen) return undefined

    const previousBodyOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    function closeSidebarOnEscape(event) {
      if (event.key === 'Escape') setOpenSidebarKey(null)
    }

    document.addEventListener('keydown', closeSidebarOnEscape)
    return () => {
      document.body.style.overflow = previousBodyOverflow
      document.removeEventListener('keydown', closeSidebarOnEscape)
    }
  }, [mobileOpen])

  function navigateTo(label, id) {
    setOpenSidebarKey(null)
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

  return (
    <div id="top" className="app-shell">
      <Sidebar
        activeItem={activeItem}
        mobileOpen={mobileOpen}
        onNavigate={navigateTo}
        onClose={() => setOpenSidebarKey(null)}
      />
      <main className="main-content">
        <header className="topbar">
          <button
            className="icon-button mobile-menu-button"
            aria-controls="app-sidebar"
            aria-expanded={mobileOpen}
            type="button"
            aria-label="Open navigation"
            onClick={() => setOpenSidebarKey(location.key)}
          >
            <Menu size={20} />
          </button>
          <div className="topbar-breadcrumb">
            <span>SHATRANJAM</span><ChevronRight size={14} />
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
            <GlobalSearch navigate={navigate} />
            <span className="topbar-divider" />
            <span className="edition-label">
              {puzzlesRoute ? 'DAILY CHALLENGE' : learnRoute ? 'LEARNING LIBRARY' : historyRoute ? 'HISTORICAL ARCHIVE' : location.pathname === '/news' || tournamentRoute || rankingRoute || playerProfileRoute ? 'LIVE FEEDS' : 'CURATED BRIEFING'}
            </span>
          </div>
        </header>

        <div className="page-content">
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
            <DashboardPage navigate={navigate} />
          )}
        </div>
      </main>
    </div>
  )
}

export default App
