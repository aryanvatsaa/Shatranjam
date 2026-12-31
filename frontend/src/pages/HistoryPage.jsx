import { useMemo, useState } from 'react'
import { Chess } from 'chess.js'
import { Chessboard } from 'react-chessboard'
import {
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Crown,
  ExternalLink,
  History,
  Search,
  SkipBack,
  SkipForward,
  Swords,
  Trophy,
} from 'lucide-react'
import { championshipMatches, chessRecords, historicalGames } from '../data/historyData'
import './HistoryPage.css'

const gameCategories = ['All games', 'World Championship', 'Famous classic']

function SourceLinks({ sources, className = '' }) {
  return (
    <div className={`history-sources ${className}`}>
      {sources.map((source) => (
        <a
          href={source.url}
          key={source.url}
          rel="noopener noreferrer"
          target="_blank"
        >
          {source.label}
          <ExternalLink size={12} aria-hidden="true" />
        </a>
      ))}
    </div>
  )
}

function SectionHeading({ id, eyebrow, title, description, icon: Icon }) {
  return (
    <div className="history-section-heading">
      <span className="history-section-icon"><Icon size={18} /></span>
      <div>
        <p>{eyebrow}</p>
        <h2 id={id}>{title}</h2>
        <span>{description}</span>
      </div>
    </div>
  )
}

function ChampionshipArchive() {
  const [query, setQuery] = useState('')
  const visibleMatches = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase()
    if (!normalizedQuery) return championshipMatches
    return championshipMatches.filter((match) =>
      [
        match.year,
        match.titleHolder,
        match.challenger,
        match.winner,
        match.matchup,
        match.score,
      ].join(' ').toLocaleLowerCase().includes(normalizedQuery),
    )
  }, [query])

  return (
    <section className="history-section" id="world-championship" aria-labelledby="history-championship-title">
      <SectionHeading
        eyebrow="THE TITLE MATCHES"
        id="history-championship-title"
        title="World Championship archive"
        description="A curated timeline of defining matches, champions, and results."
        icon={Crown}
      />
      <label className="history-search history-match-search">
        <Search size={16} aria-hidden="true" />
        <span className="visually-hidden">Search championships</span>
        <input
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search year or player"
          type="search"
          value={query}
        />
      </label>

      {visibleMatches.length > 0 ? (
        <div className="history-match-list">
          {visibleMatches.map((match) => (
            <article className="history-match-card" key={match.year}>
              <div className="history-match-year">
                <span>{match.year}</span>
                <span><CalendarDays size={13} /> {match.gamesPlayed} games</span>
              </div>
              <div className="history-match-main">
                <div className="history-match-players">
                  {match.titleHolder && match.challenger ? (
                    <>
                      <div>
                        <span>Defending champion</span>
                        <strong>{match.titleHolder}</strong>
                      </div>
                      <span className="history-match-versus">vs</span>
                      <div>
                        <span>Challenger</span>
                        <strong>{match.challenger}</strong>
                      </div>
                    </>
                  ) : (
                    <div>
                      <span>Match players</span>
                      <strong>{match.matchup}</strong>
                    </div>
                  )}
                </div>
                <p className="history-match-score">{match.score}</p>
                <p className="history-match-result">{match.result}</p>
                <details className="history-match-details">
                  <summary>Match notes and sources</summary>
                  <p>{match.detail}</p>
                  <SourceLinks sources={match.sources} />
                </details>
              </div>
              <div className="history-match-winner">
                <span>Match winner</span>
                <strong>{match.winner}</strong>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <p className="history-empty">No championship matches match that search.</p>
      )}
      <p className="history-curation-note">
        This is a sourced selection, not a complete list of every title match.
      </p>
    </section>
  )
}

function createReplay(pgn) {
  const game = new Chess()
  game.loadPgn(pgn)
  const moves = game.history({ verbose: true })
  return {
    moves,
    positions: [moves[0]?.before ?? new Chess().fen(), ...moves.map((move) => move.after)],
  }
}

function GameReplay({ game }) {
  const [ply, setPly] = useState(0)
  const replay = useMemo(() => createReplay(game.pgn), [game])
  const currentMove = replay.moves[ply - 1]
  const boardOptions = {
    position: replay.positions[ply],
    boardOrientation: 'white',
    showNotation: true,
    allowDragging: false,
    boardStyle: { width: '100%', borderRadius: '6px', overflow: 'hidden' },
    lightSquareStyle: { backgroundColor: '#e8dfc7' },
    darkSquareStyle: { backgroundColor: '#78916d' },
  }
  const annotations = game.annotations ?? []

  function selectPly(nextPly) {
    setPly(Math.max(0, Math.min(nextPly, replay.moves.length)))
  }

  return (
    <div className="history-replay">
      <div className="history-replay-board">
        <div className="history-board-heading">
          <span><span className="history-live-dot" /> GAME REPLAY</span>
          <strong>
            {ply === replay.moves.length
              ? `Final position · ${game.result}`
              : currentMove
              ? `${currentMove.color === 'w' ? 'Black' : 'White'} to move`
              : 'White to move'}
          </strong>
        </div>
        <div className="history-board">
          <Chessboard options={boardOptions} />
        </div>
        <div className="history-replay-controls" aria-label="Game replay controls">
          <button aria-label="Go to beginning" disabled={ply === 0} onClick={() => selectPly(0)} type="button">
            <SkipBack size={16} />
          </button>
          <button aria-label="Previous move" disabled={ply === 0} onClick={() => selectPly(ply - 1)} type="button">
            <ChevronLeft size={18} />
          </button>
          <span>{ply} / {replay.moves.length} half-moves</span>
          <button aria-label="Next move" disabled={ply === replay.moves.length} onClick={() => selectPly(ply + 1)} type="button">
            <ChevronRight size={18} />
          </button>
          <button aria-label="Go to final position" disabled={ply === replay.moves.length} onClick={() => selectPly(replay.moves.length)} type="button">
            <SkipForward size={16} />
          </button>
        </div>
      </div>

      <div className="history-game-info">
        <div className="history-game-title">
          <span>{game.category} · {game.year}</span>
          <h3>{game.title}</h3>
          <p>{game.event}</p>
        </div>
        <div className="history-game-players">
          <p><span>White</span><strong>{game.white}</strong></p>
          <p><span>Black</span><strong>{game.black}</strong></p>
          <p><span>Result</span><strong>{game.result}</strong></p>
        </div>
        <p className="history-game-summary">{game.summary}</p>
        <div className="history-annotation">
          <span>ANNOTATIONS</span>
          {annotations.length > 0 ? (
            <ol>
              {annotations.map((annotation) => <li key={`${annotation.move}-${annotation.text}`}>{annotation.text}</li>)}
            </ol>
          ) : (
            <p>No source annotations are available for this game.</p>
          )}
        </div>
        <SourceLinks sources={[game.source, game.pgnSource]} />
      </div>

      <div className="history-move-list">
        <div className="history-move-list-heading">
          <h4>Moves</h4>
          <span>{replay.moves.length} half-moves</span>
        </div>
        <ol>
          {Array.from({ length: Math.ceil(replay.moves.length / 2) }, (_, index) => {
            const whitePly = index * 2 + 1
            const blackPly = whitePly + 1
            const whiteMove = replay.moves[whitePly - 1]
            const blackMove = replay.moves[blackPly - 1]
            return (
              <li key={whitePly}>
                <span>{index + 1}.</span>
                <button
                  aria-current={ply === whitePly ? 'step' : undefined}
                  onClick={() => selectPly(whitePly)}
                  type="button"
                >{whiteMove.san}</button>
                {blackMove && (
                  <button
                    aria-current={ply === blackPly ? 'step' : undefined}
                    onClick={() => selectPly(blackPly)}
                    type="button"
                  >{blackMove.san}</button>
                )}
              </li>
            )
          })}
        </ol>
      </div>
    </div>
  )
}

function HistoricalGames() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState(gameCategories[0])
  const [selectedGameId, setSelectedGameId] = useState(historicalGames[0].id)
  const visibleGames = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase()
    return historicalGames.filter((game) => {
      const matchesCategory = category === 'All games' || game.category === category
      const matchesQuery = !normalizedQuery || [
        game.title,
        game.white,
        game.black,
        game.year,
        game.event,
      ].join(' ').toLocaleLowerCase().includes(normalizedQuery)
      return matchesCategory && matchesQuery
    })
  }, [category, query])
  const selectedGame = visibleGames.find((game) => game.id === selectedGameId) ?? visibleGames[0]

  function chooseGame(gameId) {
    setSelectedGameId(gameId)
  }

  return (
    <section className="history-section" id="historical-games" aria-labelledby="history-games-title">
      <SectionHeading
        eyebrow="GAMES THAT LEFT A MARK"
        id="history-games-title"
        title="Historical games"
        description="Explore famous classics and championship games on the board."
        icon={Swords}
      />

      <div className="history-game-tools">
        <label className="history-search">
          <Search size={16} aria-hidden="true" />
          <span className="visually-hidden">Search historical games</span>
          <input
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search a player, game, or year"
            type="search"
            value={query}
          />
        </label>
        <div className="history-game-filters" aria-label="Filter games by type">
          {gameCategories.map((item) => (
            <button
              aria-pressed={category === item}
              key={item}
              onClick={() => setCategory(item)}
              type="button"
            >{item}</button>
          ))}
        </div>
      </div>

      <div className="history-game-layout">
        <div className="history-game-picker" aria-label="Historical games">
          {visibleGames.length > 0 ? visibleGames.map((game) => (
            <button
              aria-pressed={selectedGame?.id === game.id}
              className="history-game-option"
              key={game.id}
              onClick={() => chooseGame(game.id)}
              type="button"
            >
              <span>{game.category} <span>·</span> {game.year}</span>
              <strong>{game.title}</strong>
              <span>{game.white} — {game.black}</span>
              <span className="history-game-option-result">{game.result} <ArrowUpRight size={13} /></span>
            </button>
          )) : (
            <p className="history-empty">No games match those filters.</p>
          )}
        </div>
        {selectedGame && <GameReplay game={selectedGame} key={selectedGame.id} />}
      </div>
    </section>
  )
}

function ChessRecords() {
  return (
    <section className="history-section" id="chess-records" aria-labelledby="history-records-title">
      <SectionHeading
        eyebrow="MILESTONES & FEATS"
        id="history-records-title"
        title="Chess records"
        description="Notable achievements and records, with a source attached to each entry."
        icon={Trophy}
      />
      <div className="history-record-grid">
        {chessRecords.map((record) => (
          <article className="history-record-card" key={record.title}>
            <span className="history-record-category">{record.category}</span>
            <h3>{record.title}</h3>
            <p className="history-record-value">{record.value}</p>
            <strong>{record.subject}</strong>
            <p className="history-record-detail">{record.detail}</p>
            <SourceLinks sources={record.sources} />
          </article>
        ))}
      </div>
      <p className="history-curation-note">
        Records can depend on definitions and the historical data available; source links are provided for context.
      </p>
    </section>
  )
}

export default function HistoryPage() {
  return (
    <div className="history-page" aria-labelledby="history-page-title">
      <header className="history-page-hero">
        <div className="history-hero-copy">
          <p className="history-page-eyebrow"><span /> THE CHESS ARCHIVE</p>
          <h1 id="history-page-title">The game has <em>a past.</em></h1>
          <p>
            Championship battles, immortal games, and records that changed how
            chess is remembered.
          </p>
        </div>
        <div className="history-hero-mark" aria-hidden="true"><History size={44} /></div>
        <div className="history-hero-stats">
          <span><strong>{championshipMatches.length}</strong> title matches</span>
          <span><strong>{historicalGames.length}</strong> replayable games</span>
          <span><strong>{chessRecords.length}</strong> records</span>
        </div>
      </header>

      <nav className="history-section-nav" aria-label="Chess history sections">
        <a href="#world-championship"><Crown size={15} /> World Championship</a>
        <a href="#historical-games"><BookOpen size={15} /> Historical Games</a>
        <a href="#chess-records"><Trophy size={15} /> Chess Records</a>
      </nav>

      <ChampionshipArchive />
      <HistoricalGames />
      <ChessRecords />

      <footer className="history-page-footer">
        <span><BookOpen size={14} /> A curated, source-linked archive</span>
        <span>No database or live feed required</span>
      </footer>
    </div>
  )
}
