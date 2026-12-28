import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  ExternalLink,
  Globe2,
  MapPin,
  RefreshCw,
  Search,
  Trophy,
  UsersRound,
  X,
} from 'lucide-react'
import { useTournamentDetails, useTournamentFeed } from '../hooks/useTournaments'
import './TournamentPage.css'

const statusFilters = [
  { id: 'all', label: 'All tournaments' },
  { id: 'current', label: 'Current' },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'completed', label: 'Completed' },
  { id: 'unknown', label: 'Dates unavailable' },
]
const EMPTY_TOURNAMENTS = []

const speedFilters = [
  { id: 'all', label: 'All time controls' },
  { id: 'classical', label: 'Classical' },
  { id: 'rapid', label: 'Rapid' },
  { id: 'blitz', label: 'Blitz' },
  { id: 'unknown', label: 'Unspecified' },
]

const categoryFilters = [
  { id: 'all', label: 'All event types' },
  { id: 'world_championship', label: 'World championships' },
  { id: 'candidates', label: 'Candidates' },
  { id: 'olympiad', label: 'Olympiads' },
  { id: 'national', label: 'National championships' },
  { id: 'online', label: 'Online' },
  { id: 'super_tournament', label: 'Super tournaments' },
  { id: 'league', label: 'Team leagues' },
  { id: 'other', label: 'Other broadcasts' },
]

const categoryLabels = {
  world_championship: 'World championship',
  candidates: 'Candidates',
  olympiad: 'Olympiad',
  national: 'National championship',
  online: 'Online',
  super_tournament: 'Super tournament',
  league: 'Team league',
  other: 'Chess tournament',
}

const statusLabels = {
  current: 'In progress',
  upcoming: 'Upcoming',
  completed: 'Completed',
  unknown: 'Dates unavailable',
}

const speedLabels = {
  classical: 'Classical',
  rapid: 'Rapid',
  blitz: 'Blitz',
  unknown: 'Time control unavailable',
}

const ROADMAP_WINDOW_MS = 365 * 24 * 60 * 60 * 1000
const MAJOR_CATEGORIES = new Set([
  'world_championship',
  'candidates',
  'olympiad',
  'national',
  'super_tournament',
  'league',
])
const MAJOR_EVENT_NAME = /\b(?:world(?:\s+chess)?\s+(?:championship|cup|rapid|blitz|junior|youth)|candidates|olympiad|grand swiss|grand prix|tata steel|norway chess|sinquefield cup|global chess league|grand chess tour|continental championship|european championship|asian championship)\b/i

function formatDate(value, options = { dateStyle: 'medium' }) {
  if (!value) return 'Date unavailable'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Date unavailable'
  return new Intl.DateTimeFormat(undefined, { ...options, timeZone: 'UTC' }).format(date)
}

function formatDateRange(start, end) {
  if (!start) return 'Dates unavailable'
  if (!end || new Date(start).toISOString().slice(0, 10) === new Date(end).toISOString().slice(0, 10)) {
    return formatDate(start)
  }
  return `${formatDate(start)} - ${formatDate(end)}`
}

function labelFor(mapping, value) {
  return mapping[value] ?? value ?? 'Not provided'
}

function roadmapCategoryLabel(tournament) {
  const name = tournament.name ?? ''
  if (/world cup/i.test(name)) return 'World Cup'
  if (/global chess league/i.test(name)) return 'Team league'
  if (/tata steel|norway chess|sinquefield cup|grand chess tour/i.test(name)) return 'Super tournament'
  if (tournament.category === 'other') return 'Major event'
  return labelFor(categoryLabels, tournament.category)
}

function LoadingState() {
  return (
    <div className="tournament-loading" role="status">
      <span className="tournament-spinner" />
      Loading tournaments...
    </div>
  )
}

function ErrorState({ onRetry, detail = false, notFound = false }) {
  return (
    <div className="tournament-state-card" role="alert">
      <div className="tournament-state-icon"><AlertTriangle size={19} /></div>
      <h2>
        {notFound
          ? 'Tournament not found'
          : detail
            ? 'Tournament details are unavailable'
            : 'Tournament feed is unavailable'}
      </h2>
      <p>
        {notFound
          ? 'This event is no longer available from the broadcast provider.'
          : 'We could not reach the Lichess broadcast feed. Try again in a moment.'}
      </p>
      <button type="button" onClick={onRetry}><RefreshCw size={14} /> Try again</button>
    </div>
  )
}

function TournamentCard({ tournament }) {
  const category = labelFor(categoryLabels, tournament.category)
  const speed = labelFor(speedLabels, tournament.speed)

  return (
    <Link
      className="tournament-card"
      to={`/tournaments/${encodeURIComponent(tournament.id)}`}
    >
      <div className="tournament-card-date" aria-hidden="true">
        <CalendarDays size={17} />
        <span>{formatDate(tournament.startsAt, { month: 'short' })}</span>
        <strong>{tournament.startsAt ? formatDate(tournament.startsAt, { day: '2-digit' }) : '--'}</strong>
      </div>
      <div className="tournament-card-body">
        <div className="tournament-card-meta">
          <span>{category}</span>
          <span className={`tournament-status tournament-status-${tournament.status}`}>
            {labelFor(statusLabels, tournament.status)}
          </span>
        </div>
        <h2>{tournament.name}</h2>
        <p className="tournament-card-location">
          <MapPin size={13} />
          {tournament.location || 'Location not provided'}
        </p>
        {tournament.resultSummary && (
          <p className="tournament-card-result">{tournament.resultSummary}</p>
        )}
        <div className="tournament-card-facts">
          <span>{speed}</span>
          {tournament.format && <span>{tournament.format}</span>}
          {tournament.sourceName && <span>{tournament.sourceName}</span>}
          <span>{formatDateRange(tournament.startsAt, tournament.endsAt)}</span>
        </div>
      </div>
      <ArrowUpRight className="tournament-card-arrow" size={18} />
    </Link>
  )
}

function TournamentRoadmap({ tournaments, fetchedAt, loading, error }) {
  const rangeStart = fetchedAt ? Date.parse(fetchedAt) : Number.NaN
  const roadmapEvents = useMemo(() => {
    if (!Number.isFinite(rangeStart)) return []
    const horizon = rangeStart + ROADMAP_WINDOW_MS

    return tournaments
      .filter((tournament) => {
        const start = tournament.startsAt ? Date.parse(tournament.startsAt) : Number.NaN
        const isMajor = MAJOR_CATEGORIES.has(tournament.category)
          || MAJOR_EVENT_NAME.test(tournament.name ?? '')
        return isMajor && Number.isFinite(start) && start >= rangeStart && start <= horizon
      })
      .sort((first, second) => Date.parse(first.startsAt) - Date.parse(second.startsAt))
  }, [rangeStart, tournaments])

  const rangeEnd = rangeStart + ROADMAP_WINDOW_MS

  return (
    <section className="tournament-roadmap" aria-labelledby="tournament-roadmap-title">
      <div className="tournament-roadmap-heading">
        <div>
          <p className="tournament-eyebrow"><span /> THE ROAD AHEAD</p>
          <h2 id="tournament-roadmap-title">Major tournaments <em>next 12 months.</em></h2>
          <p>Milestones with dates published in the tournament feed.</p>
        </div>
        {!loading && !error && (
          <span className="tournament-roadmap-count">
            {roadmapEvents.length} {roadmapEvents.length === 1 ? 'milestone' : 'milestones'}
          </span>
        )}
      </div>

      {loading ? (
        <p className="tournament-roadmap-empty" role="status">Loading upcoming milestones…</p>
      ) : error ? (
        <p className="tournament-roadmap-empty" role="status">The tournament feed is unavailable, so the roadmap could not be refreshed.</p>
      ) : roadmapEvents.length > 0 ? (
        <ol className="tournament-roadmap-track">
          {roadmapEvents.map((tournament) => (
            <li className="tournament-roadmap-stop" key={tournament.id}>
              <span className="tournament-roadmap-marker" aria-hidden="true" />
              <time className="tournament-roadmap-date" dateTime={tournament.startsAt}>
                <span>{formatDate(tournament.startsAt, { month: 'short' })}</span>
                <strong>{formatDate(tournament.startsAt, { day: '2-digit' })}</strong>
                <span>{formatDate(tournament.startsAt, { year: 'numeric' })}</span>
              </time>
              <Link
                className="tournament-roadmap-card"
                to={`/tournaments/${encodeURIComponent(tournament.id)}`}
              >
                <span>{roadmapCategoryLabel(tournament)}</span>
                <h3>{tournament.name}</h3>
                <p><MapPin size={12} /> {tournament.location || 'Location to be announced'}</p>
                <small>{formatDateRange(tournament.startsAt, tournament.endsAt)}</small>
              </Link>
            </li>
          ))}
        </ol>
      ) : (
        <p className="tournament-roadmap-empty">
          No major events with confirmed dates are listed in the feed yet. The roadmap updates as organizers publish broadcasts.
        </p>
      )}

      {Number.isFinite(rangeStart) && (
        <p className="tournament-roadmap-range">
          {formatDate(rangeStart, { month: 'short', year: 'numeric' })} — {formatDate(rangeEnd, { month: 'short', year: 'numeric' })}
          <span> · Highlights only, not a complete global schedule</span>
        </p>
      )}
    </section>
  )
}

function TournamentDiscovery() {
  const { data, loading, error, retry } = useTournamentFeed()
  const [searchParams] = useSearchParams()
  const [query, setQuery] = useState(searchParams.get('q') ?? '')
  const [status, setStatus] = useState('all')
  const [speed, setSpeed] = useState('all')
  const [category, setCategory] = useState('all')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')

  const tournaments = data?.tournaments ?? EMPTY_TOURNAMENTS
  const visibleTournaments = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase()
    const startBoundary = dateFrom ? Date.parse(`${dateFrom}T00:00:00Z`) : null
    const endBoundary = dateTo ? Date.parse(`${dateTo}T23:59:59Z`) : null

    return tournaments.filter((tournament) => {
      if (status !== 'all' && tournament.status !== status) return false
      if (speed !== 'all' && tournament.speed !== speed) return false
      if (category !== 'all' && tournament.category !== category) return false

      const timestamp = tournament.startsAt ? Date.parse(tournament.startsAt) : Number.NaN
      if (startBoundary !== null && (Number.isNaN(timestamp) || timestamp < startBoundary)) return false
      if (endBoundary !== null && (Number.isNaN(timestamp) || timestamp > endBoundary)) return false
      if (!normalizedQuery) return true

      return [
        tournament.name,
        tournament.location,
        tournament.format,
        tournament.timeControl,
        tournament.category,
        tournament.speed,
        tournament.sourceName,
        tournament.resultSummary,
      ].some((value) => value?.toLocaleLowerCase().includes(normalizedQuery))
    })
  }, [category, dateFrom, dateTo, query, speed, status, tournaments])

  function clearFilters() {
    setQuery('')
    setStatus('all')
    setSpeed('all')
    setCategory('all')
    setDateFrom('')
    setDateTo('')
  }

  return (
    <section className="tournament-hub" aria-labelledby="tournament-title">
      <div className="tournament-hub-heading">
        <div>
          <p className="tournament-eyebrow"><span /> THE TOURNAMENT DESK</p>
          <h1 id="tournament-title">The chess calendar, <em>in motion.</em></h1>
          <p className="tournament-intro">
            Follow live broadcasts and explore notable events completed in the past year.
          </p>
        </div>
        <div className="tournament-hub-stamp">
          <span>LIVE + HISTORICAL</span>
          <strong>CHESS EVENTS</strong>
        </div>
      </div>

      <TournamentRoadmap tournaments={tournaments} fetchedAt={data?.fetchedAt} loading={loading} error={error} />

      <div className="tournament-status-tabs" role="tablist" aria-label="Tournament status">
        {statusFilters.map((filter) => (
          <button
            className={status === filter.id ? 'tournament-tab-active' : ''}
            key={filter.id}
            type="button"
            role="tab"
            aria-selected={status === filter.id}
            onClick={() => setStatus(filter.id)}
          >
            {filter.label}
            {filter.id !== 'all' && (
              <span>
                {tournaments.filter((tournament) => tournament.status === filter.id).length}
              </span>
            )}
          </button>
        ))}
      </div>

      <div className="tournament-filter-panel">
        <label className="tournament-search">
          <Search size={16} />
          <input
            type="search"
            aria-label="Search tournaments"
            placeholder="Search events, locations, formats..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          {query && (
            <button type="button" aria-label="Clear search" onClick={() => setQuery('')}>
              <X size={14} />
            </button>
          )}
        </label>
        <label className="tournament-select">
          <span>Time control</span>
          <select value={speed} onChange={(event) => setSpeed(event.target.value)}>
            {speedFilters.map((filter) => <option key={filter.id} value={filter.id}>{filter.label}</option>)}
          </select>
        </label>
        <label className="tournament-select">
          <span>Event type</span>
          <select value={category} onChange={(event) => setCategory(event.target.value)}>
            {categoryFilters.map((filter) => <option key={filter.id} value={filter.id}>{filter.label}</option>)}
          </select>
        </label>
        <label className="tournament-date-filter">
          <span>From</span>
          <input type="date" value={dateFrom} onChange={(event) => setDateFrom(event.target.value)} />
        </label>
        <label className="tournament-date-filter">
          <span>To</span>
          <input type="date" value={dateTo} onChange={(event) => setDateTo(event.target.value)} />
        </label>
      </div>

      <div className="tournament-results-heading">
        <h2>{labelFor(statusLabels, status) === status ? 'All tournament broadcasts' : labelFor(statusLabels, status)}</h2>
        {!loading && !error && (
          <span>{visibleTournaments.length} {visibleTournaments.length === 1 ? 'event' : 'events'}</span>
        )}
      </div>

      {loading && <LoadingState />}
      {!loading && error && <ErrorState onRetry={retry} />}
      {!loading && !error && visibleTournaments.length > 0 && (
        <div className="tournament-list">
          {visibleTournaments.map((tournament) => (
            <TournamentCard key={tournament.id} tournament={tournament} />
          ))}
        </div>
      )}
      {!loading && !error && visibleTournaments.length === 0 && (
        <div className="tournament-state-card">
          <div className="tournament-state-icon"><Search size={19} /></div>
          <h2>No tournaments match</h2>
          <p>Try another status or clear a filter to see more events.</p>
          <button type="button" onClick={clearFilters}>Clear filters</button>
        </div>
      )}

      {data?.sources?.some((source) => source.status === 'unavailable') && (
        <p className="tournament-source-warning" role="status">
          {data.sources.filter((source) => source.status === 'unavailable').map((source) => source.message).join(' ')}
        </p>
      )}
      {data?.fetchedAt && (
        <p className="tournament-feed-updated">
          <RefreshCw size={12} /> Feed checked {formatDate(data.fetchedAt, { dateStyle: 'medium', timeStyle: 'short' })}
        </p>
      )}
      <p className="tournament-provider-note">
        <Globe2 size={13} /> Live events come from public Lichess broadcasts; recent completed-event summaries link to organizer sources and published results where available.
      </p>
    </section>
  )
}

function DetailMetadata({ tournament }) {
  const info = [
    { icon: CalendarDays, label: 'Dates', value: formatDateRange(tournament.startsAt, tournament.endsAt) },
    { icon: MapPin, label: 'Location', value: tournament.location || 'Not provided' },
    { icon: Trophy, label: 'Format', value: tournament.format || 'Not provided' },
    { icon: CalendarDays, label: 'Time control', value: tournament.timeControl || labelFor(speedLabels, tournament.speed) },
  ]

  return (
    <div className="tournament-detail-facts">
      {info.map(({ icon: Icon, label, value }) => (
        <div className="tournament-detail-fact" key={label}>
          <span><Icon size={15} /> {label}</span>
          <strong>{value}</strong>
        </div>
      ))}
    </div>
  )
}

function TournamentDetail({ id }) {
  const { data, loading, error, notFound, retry } = useTournamentDetails(id)

  if (loading) return <LoadingState />
  if (error) {
    return (
      <section className="tournament-hub">
        <Link className="tournament-back-link" to="/tournaments"><ArrowLeft size={15} /> All tournaments</Link>
        <ErrorState detail notFound={notFound} onRetry={retry} />
      </section>
    )
  }

  const {
    tournament,
    participants,
    standings,
    rounds,
    archiveUrl,
    archiveAvailable,
    fetchedAt,
  } = data
  const hasStandings = standings.length > 0
  const isHistoricalReference = tournament.sourceName !== 'Lichess Broadcast'

  return (
    <section className="tournament-hub tournament-detail" aria-labelledby="tournament-detail-title">
      <Link className="tournament-back-link" to="/tournaments"><ArrowLeft size={15} /> Tournament calendar</Link>
      <div className="tournament-detail-heading">
        <div>
          <p className="tournament-eyebrow"><span /> {labelFor(categoryLabels, tournament.category)}</p>
          <h1 id="tournament-detail-title">{tournament.name}</h1>
          <p className="tournament-detail-subtitle">
            <span className={`tournament-status tournament-status-${tournament.status}`}>
              {labelFor(statusLabels, tournament.status)}
            </span>
            <span>{labelFor(speedLabels, tournament.speed)}</span>
          </p>
        </div>
        <div className="tournament-detail-actions">
          {tournament.website && tournament.website !== tournament.sourceUrl && (
            <a href={tournament.website} target="_blank" rel="noopener noreferrer">
              Official event site <ExternalLink size={14} />
            </a>
          )}
          {tournament.sourceUrl && (
            <a href={tournament.sourceUrl} target="_blank" rel="noopener noreferrer">
              {isHistoricalReference ? 'Event source' : 'Open broadcast'} <ExternalLink size={14} />
            </a>
          )}
          {archiveAvailable && archiveUrl && (
            <a href={archiveUrl} target="_blank" rel="noopener noreferrer">
              Game archive (PGN) <ArrowUpRight size={14} />
            </a>
          )}
        </div>
      </div>

      <DetailMetadata tournament={tournament} />
      {tournament.resultSummary && (
        <p className="tournament-result-summary"><Trophy size={15} /> {tournament.resultSummary}</p>
      )}
      {!archiveAvailable && (
        <p className="tournament-archive-note">
          A downloadable game archive is not available from this event source.
        </p>
      )}

      {tournament.standingsUrl && (
        <a className="tournament-official-standings" href={tournament.standingsUrl} target="_blank" rel="noopener noreferrer">
          Published results and standings <ExternalLink size={14} />
        </a>
      )}

      <div className="tournament-detail-grid">
        <section className="tournament-detail-panel">
          <div className="tournament-panel-heading">
            <div><UsersRound size={16} /><h2>Participants</h2></div>
            <span>{participants.length}</span>
          </div>
          {participants.length > 0 ? (
            <ul className="tournament-participant-list">
              {participants.map((participant) => <li key={participant}>{participant}</li>)}
            </ul>
          ) : (
            <p className="tournament-empty-note">
              {isHistoricalReference
                ? 'A complete participant list is not included in this event reference.'
                : 'Player names have not been published in the available game archive.'}
            </p>
          )}
        </section>

        <section className="tournament-detail-panel">
          <div className="tournament-panel-heading">
            <div><Trophy size={16} /><h2>{hasStandings ? 'Provisional standings' : 'Standings'}</h2></div>
          </div>
          {hasStandings ? (
            <>
              <div className="tournament-standings-head"><span>RANK</span><span>PLAYER</span><span>POINTS</span></div>
              <ol className="tournament-standings-list">
                {standings.map((standing) => (
                  <li key={standing.player}>
                    <span>{String(standing.rank).padStart(2, '0')}</span>
                    <strong>{standing.player}</strong>
                    <span>{standing.points}</span>
                  </li>
                ))}
              </ol>
              <p className="tournament-empty-note">Points are calculated from published game results; official tie-breaks may not be available.</p>
            </>
          ) : (
            <p className="tournament-empty-note">
              {isHistoricalReference
                ? 'Detailed standings are not included in this event reference.'
                : 'No completed game results are available to calculate standings yet.'}
            </p>
          )}
        </section>
      </div>

      <section className="tournament-detail-panel tournament-rounds-panel">
        <div className="tournament-panel-heading">
          <div><CalendarDays size={16} /><h2>Rounds and pairings</h2></div>
          <span>{rounds.length} {rounds.length === 1 ? 'round' : 'rounds'}</span>
        </div>
        {rounds.length > 0 ? (
          <div className="tournament-round-list">
            {rounds.map((round, index) => (
              <details className="tournament-round" key={round.id} open={index === 0}>
                <summary>
                  <span>{round.name}</span>
                  <span>{formatDate(round.startsAt)}</span>
                  <span>{round.pairings.length} games</span>
                </summary>
                {round.pairings.length > 0 ? (
                  <div className="tournament-pairings">
                    {round.pairings.map((pairing, pairingIndex) => (
                      <div className="tournament-pairing" key={`${round.id}-${pairingIndex}`}>
                        <span>{pairing.white || 'White player unavailable'}</span>
                        <strong>{pairing.result && pairing.result !== '*' ? pairing.result : 'vs'}</strong>
                        <span>{pairing.black || 'Black player unavailable'}</span>
                        {pairing.gameUrl && (
                          <a href={pairing.gameUrl} target="_blank" rel="noopener noreferrer" aria-label="Open game">
                            <ExternalLink size={13} />
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="tournament-empty-note">Pairings are not available in the published broadcast yet.</p>
                )}
              </details>
            ))}
          </div>
        ) : (
          <p className="tournament-empty-note">
            {isHistoricalReference
              ? 'Round-by-round pairings are not included in this event reference.'
              : 'Round information has not been published for this event.'}
          </p>
        )}
      </section>

      <p className="tournament-feed-updated">
        <RefreshCw size={12} /> Details checked {formatDate(fetchedAt, { dateStyle: 'medium', timeStyle: 'short' })}
      </p>
    </section>
  )
}

export default function TournamentPage({ tournamentId }) {
  return tournamentId ? <TournamentDetail id={tournamentId} /> : <TournamentDiscovery />
}
