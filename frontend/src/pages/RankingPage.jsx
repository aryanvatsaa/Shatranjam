import { useMemo, useState } from 'react'
import { AlertTriangle, ExternalLink, RefreshCw, Trophy } from 'lucide-react'
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useRankingHistory, useRankings } from '../hooks/useRankings'
import './RankingPage.css'

const sources = [
  { id: 'fide', label: 'FIDE' },
  { id: 'lichess', label: 'Lichess' },
  { id: 'chesscom', label: 'Chess.com' },
]

const formatsBySource = {
  fide: [
    { id: 'classical', label: 'Classical' },
    { id: 'rapid', label: 'Rapid' },
    { id: 'blitz', label: 'Blitz' },
  ],
  lichess: [
    { id: 'classical', label: 'Classical' },
    { id: 'rapid', label: 'Rapid' },
    { id: 'blitz', label: 'Blitz' },
    { id: 'bullet', label: 'Bullet' },
  ],
  chesscom: [
    { id: 'rapid', label: 'Rapid' },
    { id: 'blitz', label: 'Blitz' },
    { id: 'bullet', label: 'Bullet' },
    { id: 'daily', label: 'Daily' },
  ],
}

const chartColors = ['#d7ee86', '#81c9c1', '#e3a58c']

function formatUpdatedAt(value) {
  if (!value) return 'Update time unavailable'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Update time unavailable'
  return `Updated ${new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)}`
}

function trendLabel(trend, source) {
  if (trend === null || trend === undefined) return '—'
  if (trend === 0) return '—'
  const direction = trend > 0 ? '↑' : '↓'
  const value = Math.abs(trend)
  if (source === 'lichess') return `${direction} ${value} rating`
  return source === 'fide' ? `${direction} ${value} est.` : `${direction} ${value} rank`
}

function buildChartData(series) {
  const byDate = new Map()
  for (const player of series) {
    for (const point of player.points) {
      const row = byDate.get(point.date) ?? { date: point.date }
      row[player.player] = point.rating
      byDate.set(point.date, row)
    }
  }
  return [...byDate.values()].sort((first, second) => first.date.localeCompare(second.date))
}

function HistoryChart({ series }) {
  const chartData = useMemo(() => buildChartData(series), [series])

  if (!chartData.length) {
    return <p className="ranking-history-empty">No rating history is published for the selected players yet.</p>
  }

  return (
    <div className="ranking-chart">
      <ResponsiveContainer width="100%" height={270}>
        <LineChart data={chartData} margin={{ top: 10, right: 12, bottom: 4, left: -12 }}>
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
            labelFormatter={(value) => new Intl.DateTimeFormat(undefined, {
              dateStyle: 'medium',
              timeZone: 'UTC',
            }).format(new Date(`${value}T00:00:00Z`))}
            contentStyle={{ border: '1px solid #3a403d', borderRadius: 8, background: '#171a1c' }}
            labelStyle={{ color: '#e8e9e2' }}
          />
          {series.map((player, index) => (
            <Line
              key={player.player}
              type="monotone"
              dataKey={player.player}
              name={player.player}
              stroke={chartColors[index % chartColors.length]}
              strokeWidth={2}
              dot={false}
              connectNulls
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

function RankingLoading() {
  return (
    <div className="ranking-loading" role="status" aria-label="Loading rankings">
      <span />
      <span />
      <span />
      <span />
    </div>
  )
}

export default function RankingPage() {
  const [source, setSource] = useState('fide')
  const [format, setFormat] = useState('classical')
  const [limit, setLimit] = useState(50)
  const [selectedPlayers, setSelectedPlayers] = useState([])
  const { ranking, loading, error, retry } = useRankings(source, format, limit)
  const { history, loading: historyLoading, error: historyError, retry: retryHistory } =
    useRankingHistory(source, format, selectedPlayers)
  const formats = formatsBySource[source]
  const supportsHistory = source === 'lichess'

  function chooseSource(nextSource) {
    setSource(nextSource)
    setFormat(nextSource === 'chesscom' ? 'rapid' : 'classical')
    setLimit((current) => (nextSource === 'chesscom' && current > 50 ? 50 : current))
    setSelectedPlayers([])
  }

  function chooseFormat(nextFormat) {
    setFormat(nextFormat)
    setSelectedPlayers([])
  }

  function togglePlayer(username) {
    setSelectedPlayers((current) => current.includes(username)
      ? current.filter((player) => player !== username)
      : current.length < 3 ? [...current, username] : current)
  }

  const visibleSeries = history?.series ?? []

  return (
    <section className="ranking-hub" aria-labelledby="ranking-title">
      <div className="ranking-hub-heading">
        <div>
          <p className="ranking-hub-eyebrow"><span /> THE GLOBAL LEADERBOARD</p>
          <h1 id="ranking-title">Rankings, <em>in focus.</em></h1>
          <p className="ranking-hub-intro">
            Compare official FIDE ratings and online leaderboards, with player rating history where providers publish it.
          </p>
        </div>
        <div className="ranking-hub-mark" aria-hidden="true"><Trophy size={28} /></div>
      </div>

      <div className="ranking-source-tabs" role="tablist" aria-label="Ranking provider">
        {sources.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={source === item.id}
            className={source === item.id ? 'ranking-source-active' : ''}
            onClick={() => chooseSource(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="ranking-toolbar">
        <div className="ranking-format-tabs" role="tablist" aria-label="Rating format">
          {formats.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={format === item.id}
              className={format === item.id ? 'ranking-format-active' : ''}
              onClick={() => chooseFormat(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="ranking-limit-tabs" aria-label="Number of ranked players">
          {[10, 50, 100].map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={limit === value}
              className={limit === value ? 'ranking-limit-active' : ''}
              disabled={source === 'chesscom' && value > 50}
              onClick={() => setLimit(value)}
            >
              Top {value}
            </button>
          ))}
        </div>
      </div>

      <div className="ranking-results-heading">
        <div>
          <h2>{source === 'fide' ? 'FIDE' : source === 'lichess' ? 'Lichess' : 'Chess.com'} {formats.find((item) => item.id === format)?.label} rankings</h2>
          <p>
            {ranking?.rankingPeriod ?? formatUpdatedAt(ranking?.fetchedAt)}
            {ranking && ` · ${ranking.players.length} players shown`}
          </p>
        </div>
        {ranking?.sourceUrl && (
          <a href={ranking.sourceUrl} target="_blank" rel="noopener noreferrer">
            Provider source <ExternalLink size={14} />
          </a>
        )}
      </div>

      {error && (
        <div className="ranking-error" role="alert">
          <AlertTriangle size={17} />
          <span>The selected ranking source could not be refreshed.</span>
          <button type="button" onClick={retry}><RefreshCw size={14} /> Try again</button>
        </div>
      )}

      <div className="ranking-table-wrap">
        <div className="ranking-table-scroll">
          <table className="ranking-data-table">
            <thead>
              <tr>
                <th scope="col">Rank</th>
                {supportsHistory && <th scope="col"><span className="visually-hidden">Compare history</span></th>}
                <th scope="col">Player</th>
                <th scope="col">Federation</th>
                <th scope="col">Title</th>
                <th scope="col">Rating</th>
                <th scope="col">Change</th>
              </tr>
            </thead>
            {!loading && !error && (
              <tbody>
                {(ranking?.players ?? []).map((player) => (
                  <tr key={`${player.rank}-${player.name}`}>
                    <td className="ranking-rank-cell">{String(player.rank).padStart(2, '0')}</td>
                    {supportsHistory && (
                      <td>
                        <input
                          type="checkbox"
                          aria-label={`Compare ${player.name} rating history`}
                          checked={selectedPlayers.includes(player.name)}
                          disabled={!selectedPlayers.includes(player.name) && selectedPlayers.length >= 3}
                          onChange={() => togglePlayer(player.name)}
                        />
                      </td>
                    )}
                    <td>
                      {player.profileUrl ? (
                        <a className="ranking-player-link" href={player.profileUrl} target="_blank" rel="noopener noreferrer">
                          {player.name}<ExternalLink size={12} />
                        </a>
                      ) : <span className="ranking-player-name">{player.name}</span>}
                    </td>
                    <td>{player.federation || '—'}</td>
                    <td>{player.title || '—'}</td>
                    <td className="ranking-rating-cell">{player.rating}</td>
                    <td className={player.trend > 0 ? 'ranking-trend-positive' : player.trend < 0 ? 'ranking-trend-negative' : ''}>
                      {trendLabel(player.trend, source)}
                    </td>
                  </tr>
                ))}
              </tbody>
            )}
          </table>
          {loading && <RankingLoading />}
          {!loading && !error && !ranking?.players?.length && (
            <p className="ranking-empty">No players are available for this ranking.</p>
          )}
        </div>
        <footer className="ranking-table-footer">
          <span>{source === 'fide' ? 'FIDE monthly rating list' : source === 'lichess' ? 'Lichess online rating pool' : 'Chess.com live leaderboard'}</span>
          {ranking && <span>{formatUpdatedAt(ranking.fetchedAt)}</span>}
        </footer>
      </div>

      <section className="ranking-history-panel" aria-labelledby="ranking-history-title">
        <div className="ranking-history-heading">
          <div>
            <p className="ranking-history-eyebrow">RATING COMPARISON</p>
            <h2 id="ranking-history-title">Player ratings over time</h2>
          </div>
          {supportsHistory && <span>Select up to 3 players above</span>}
        </div>
        {!supportsHistory && (
          <p className="ranking-history-empty">
            Historical rating charts are not available from this provider through its public rankings API. Shatranjam does not store ranking snapshots.
          </p>
        )}
        {supportsHistory && selectedPlayers.length === 0 && (
          <p className="ranking-history-empty">
            Select players in the table to compare their Lichess rating histories. Historical rank snapshots are not stored.
          </p>
        )}
        {supportsHistory && historyLoading && <p className="ranking-history-empty">Loading provider rating history…</p>}
        {supportsHistory && historyError && (
          <div className="ranking-error ranking-history-error" role="alert">
            <AlertTriangle size={16} />
            <span>Rating history could not be retrieved.</span>
            <button type="button" onClick={retryHistory}><RefreshCw size={14} /> Try again</button>
          </div>
        )}
        {supportsHistory && !historyLoading && !historyError && visibleSeries.length > 0 && (
          <HistoryChart series={visibleSeries} />
        )}
      </section>

      <p className="ranking-data-note">
        Ratings and positions are specific to their provider and are not directly comparable between pools. FIDE movement is the provider's expected rank, not a stored historical snapshot; missing fields are shown as —.
      </p>
    </section>
  )
}
