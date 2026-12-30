import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle, ArrowLeft, ExternalLink, RefreshCw, ShieldCheck, UserRound } from 'lucide-react'
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { usePlayerProfile } from '../hooks/usePlayerProfile'
import './PlayerPages.css'

const chartColors = ['#d8fa76', '#81c9c1', '#e3a58c']

function providerLabel(source) {
  return source === 'fide' ? 'FIDE' : source === 'lichess' ? 'Lichess' : 'Chess.com'
}

function displayValue(value) {
  return value === null || value === undefined || value === '' ? 'Not listed by provider' : value
}

function formatDate(value) {
  if (!value) return 'Date unavailable'
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? 'Date unavailable'
    : new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeZone: 'UTC' }).format(date)
}

function RatingHistory({ series }) {
  const formats = useMemo(() => series.filter((item) => item.points.length), [series])
  const [selectedFormat, setSelectedFormat] = useState('')
  const activeFormat = formats.find((item) => item.format === selectedFormat) ?? formats[0]
  const points = (activeFormat?.points ?? []).map((point) => ({
    date: point.date,
    rating: point.rating,
  }))

  if (!formats.length) {
    return <p className="player-empty-note">No historical rating series is published for this account.</p>
  }

  return (
    <div className="player-history">
      {formats.length > 1 && (
        <label className="player-format-select">
          <span>Rating type</span>
          <select value={activeFormat.format} onChange={(event) => setSelectedFormat(event.target.value)}>
            {formats.map((item) => <option key={item.format} value={item.format}>{item.format}</option>)}
          </select>
        </label>
      )}
      <div className="player-history-chart">
        <ResponsiveContainer width="100%" height={230}>
          <LineChart data={points} margin={{ top: 10, right: 12, bottom: 4, left: -12 }}>
            <CartesianGrid stroke="#292f2d" vertical={false} />
            <XAxis
              dataKey="date"
              tickFormatter={(value) => new Intl.DateTimeFormat(undefined, {
                month: 'short',
                year: '2-digit',
                timeZone: 'UTC',
              }).format(new Date(`${value}T00:00:00Z`))}
              tick={{ fill: '#858c85', fontSize: 10 }}
              tickLine={false}
              axisLine={{ stroke: '#3a403d' }}
              minTickGap={34}
            />
            <YAxis
              domain={['dataMin - 50', 'dataMax + 50']}
              tick={{ fill: '#858c85', fontSize: 10 }}
              tickLine={false}
              axisLine={false}
              width={42}
            />
            <Tooltip
              labelFormatter={(value) => formatDate(`${value}T00:00:00Z`)}
              contentStyle={{ border: '1px solid #3a403d', borderRadius: 8, background: '#171a1c' }}
              labelStyle={{ color: '#e8e9e2' }}
            />
            <Line
              type="monotone"
              dataKey="rating"
              name={activeFormat.format}
              stroke={chartColors[0]}
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

function PlayerLoading() {
  return (
    <section className="player-profile-loading" role="status" aria-label="Loading player profile">
      <span />
      <span />
      <span />
    </section>
  )
}

export default function PlayerProfilePage({ source, playerId }) {
  const { profile, loading, error, retry } = usePlayerProfile(source, playerId)
  const errorMessage = error?.response?.data?.detail || 'The selected provider could not return this player profile.'

  if (loading) {
    return <PlayerLoading />
  }

  if (error || !profile) {
    return (
      <section className="player-page player-profile-error-page" aria-labelledby="player-error-title">
        <Link className="player-back-link" to="/rankings"><ArrowLeft size={15} /> Back to rankings</Link>
        <div className="player-page-error" role="alert">
          <AlertTriangle size={18} />
          <div>
            <h1 id="player-error-title">Profile unavailable</h1>
            <p>{errorMessage}</p>
          </div>
          <button type="button" onClick={retry}><RefreshCw size={14} /> Try again</button>
        </div>
      </section>
    )
  }

  const name = profile.fullName || profile.username || profile.providerId
  const sourceName = providerLabel(profile.source)

  return (
    <article className="player-page player-profile" aria-labelledby="player-name">
      <Link className="player-back-link" to="/rankings"><ArrowLeft size={15} /> Back to rankings</Link>

      <header className="player-profile-hero">
        {profile.profilePhotoUrl
          ? <img className="player-avatar" src={profile.profilePhotoUrl} alt={`${name} profile`} />
          : <div className="player-avatar player-avatar-placeholder" aria-hidden="true"><UserRound size={36} /></div>}
        <div className="player-profile-identity">
          <p className="player-page-eyebrow"><span /> PLAYER PROFILE · {sourceName.toUpperCase()}</p>
          <h1 id="player-name">{name}{profile.title && <span className="player-title-badge">{profile.title}</span>}</h1>
          {profile.username && profile.fullName && <p className="player-profile-username">@{profile.username}</p>}
          <div className="player-profile-meta">
            {profile.country && <span>{profile.country}</span>}
            {profile.federation && <span>Federation: {profile.federation}</span>}
            {profile.fideId && <span>FIDE ID: {profile.fideId}</span>}
          </div>
          <a className="player-provider-link" href={profile.sourceUrl} target="_blank" rel="noopener noreferrer">
            View source profile <ExternalLink size={13} />
          </a>
        </div>
      </header>

      <div className="player-profile-grid">
        <section className="player-profile-card player-profile-overview" aria-labelledby="player-overview-title">
          <div className="player-section-heading">
            <div><p>THE PLAYER</p><h2 id="player-overview-title">Biography & details</h2></div>
          </div>
          <p className="player-biography">{displayValue(profile.biography)}</p>
          <dl className="player-facts">
            <div><dt>Country</dt><dd>{displayValue(profile.country)}</dd></div>
            <div><dt>Federation</dt><dd>{displayValue(profile.federation)}</dd></div>
            <div><dt>FIDE ID</dt><dd>{displayValue(profile.fideId)}</dd></div>
            <div><dt>Chess title</dt><dd>{displayValue(profile.title)}</dd></div>
            <div><dt>Born</dt><dd>{displayValue(profile.birthYear)}</dd></div>
          </dl>
        </section>

        <section className="player-profile-card" aria-labelledby="player-ratings-title">
          <div className="player-section-heading">
            <div><p>RIGHT NOW</p><h2 id="player-ratings-title">Current ratings</h2></div>
            {profile.rank && <span className="player-rank-badge">{profile.rankFormat} rank #{profile.rank}</span>}
          </div>
          {profile.currentRatings.length ? (
            <div className="player-rating-grid">
              {profile.currentRatings.map((rating) => (
                <div className="player-rating-card" key={rating.format}>
                  <span>{rating.format}</span>
                  <strong>{displayValue(rating.rating)}</strong>
                  {rating.bestRating && <small>Best {rating.bestRating}</small>}
                </div>
              ))}
            </div>
          ) : <p className="player-empty-note">Current ratings are not listed by this provider.</p>}
        </section>

        <section className="player-profile-card player-profile-wide" aria-labelledby="player-history-title">
          <div className="player-section-heading">
            <div><p>OVER TIME</p><h2 id="player-history-title">Rating history</h2></div>
          </div>
          <RatingHistory series={profile.ratingHistory} />
        </section>

        <section className="player-profile-card" aria-labelledby="player-stats-title">
          <div className="player-section-heading">
            <div><p>THE NUMBERS</p><h2 id="player-stats-title">Career statistics</h2></div>
          </div>
          {Object.keys(profile.careerStatistics).length ? (
            <dl className="player-stats-list">
              {Object.entries(profile.careerStatistics).map(([label, value]) => (
                <div key={label}><dt>{label}</dt><dd>{value.toLocaleString()}</dd></div>
              ))}
            </dl>
          ) : <p className="player-empty-note">Career statistics are not provided for this profile.</p>}
        </section>

        <section className="player-profile-card" aria-labelledby="player-achievements-title">
          <div className="player-section-heading">
            <div><p>HONORS</p><h2 id="player-achievements-title">Titles & achievements</h2></div>
          </div>
          {profile.title
            ? <div className="player-honor"><ShieldCheck size={18} /><span>{profile.title} title listed by {sourceName}</span></div>
            : <p className="player-empty-note">No title or achievement details are published by this provider.</p>}
        </section>

        <section className="player-profile-card player-profile-wide" aria-labelledby="player-tournaments-title">
          <div className="player-section-heading">
            <div><p>ON THE CIRCUIT</p><h2 id="player-tournaments-title">Tournament participation</h2></div>
          </div>
          {profile.tournaments.length ? (
            <ul className="player-tournament-list">
              {profile.tournaments.map((tournament, index) => (
                <li key={`${tournament.url ?? tournament.name}:${index}`}>
                  <div>
                    <strong>{tournament.name}</strong>
                    <span>{tournament.status}{tournament.placement ? ` · Place ${tournament.placement}` : ''}</span>
                  </div>
                  {tournament.url && <a href={tournament.url} target="_blank" rel="noopener noreferrer" aria-label={`Open ${tournament.name}`}><ExternalLink size={14} /></a>}
                </li>
              ))}
            </ul>
          ) : <p className="player-empty-note">Tournament history is not available from this provider.</p>}
        </section>

        <section className="player-profile-card player-profile-wide" aria-labelledby="player-games-title">
          <div className="player-section-heading">
            <div><p>AT THE BOARD</p><h2 id="player-games-title">Recent games</h2></div>
          </div>
          {profile.historicalGames.length ? (
            <ul className="player-game-list">
              {profile.historicalGames.map((game, index) => (
                <li key={`${game.id}:${index}`}>
                  <div>
                    <strong>vs {game.opponent}</strong>
                    <span>{formatDate(game.playedAt)} · {game.result || 'Result unavailable'}</span>
                  </div>
                  <span className="player-game-ratings">
                    {game.playerRating ?? '—'} <small>vs</small> {game.opponentRating ?? '—'}
                  </span>
                  {game.url && <a href={game.url} target="_blank" rel="noopener noreferrer" aria-label="Open game"><ExternalLink size={14} /></a>}
                </li>
              ))}
            </ul>
          ) : <p className="player-empty-note">Recent public games are not available from this provider.</p>}
        </section>
      </div>

      <footer className="player-profile-footer">
        <span>Source: {sourceName}</span>
        <span>Fetched {formatDate(profile.fetchedAt)}</span>
        <span>Missing fields are not supplied by the selected provider.</span>
      </footer>
    </article>
  )
}
