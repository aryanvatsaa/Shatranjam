import { useEffect, useMemo, useState } from 'react'
import { Chess } from 'chess.js'
import { Chessboard } from 'react-chessboard'
import {
  ArrowDownWideNarrow,
  ArrowLeft,
  Check,
  ChevronRight,
  Clock3,
  Eye,
  RotateCcw,
  Sparkles,
  Target,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import {
  getISTDateKey,
  getPuzzleMoveCount,
  getPuzzleOfTheDay,
  puzzleDifficulties,
  puzzles,
  puzzleThemes,
} from '../data/puzzles'
import './PuzzlesPage.css'

function PuzzleBoard({ puzzle, isDaily, dateLabel, onReturnToDaily }) {
  const [fen, setFen] = useState(puzzle.fen)
  const [solutionIndex, setSolutionIndex] = useState(0)
  const [status, setStatus] = useState('active')
  const [feedback, setFeedback] = useState('Find the best move for the side to move.')
  const [boardVersion, setBoardVersion] = useState(0)

  function onPieceDrop({ sourceSquare, targetSquare }) {
    if (!targetSquare || status !== 'active') return false
    const game = new Chess(fen)
    const piece = game.get(sourceSquare)
    if (!piece) {
      setFeedback('Choose one of your pieces to move.')
      setBoardVersion((version) => version + 1)
      return false
    }

    let move
    try {
      move = game.move({
        from: sourceSquare,
        to: targetSquare,
        ...(piece.type === 'p' && (targetSquare[1] === '8' || targetSquare[1] === '1')
          ? { promotion: 'q' }
          : {}),
      })
    } catch (error) {
      if (!(error instanceof Error)) throw error
      move = null
    }

    if (!move) {
      setFeedback('That move is not legal. Try another square.')
      setBoardVersion((version) => version + 1)
      return false
    }

    const expectedMove = puzzle.solution[solutionIndex]
    if (move.san !== expectedMove) {
      setFeedback('Not quite. Try again, or reveal the solution when you are ready.')
      setBoardVersion((version) => version + 1)
      return false
    }

    let nextIndex = solutionIndex + 1
    if (nextIndex < puzzle.solution.length) {
      try {
        const reply = game.move(puzzle.solution[nextIndex])
        if (!reply) {
          setStatus('error')
          setFeedback('This puzzle line could not be played. Reset the position and try again.')
          return false
        }
        setFeedback(`Good move. ${reply.san} is played automatically; find the next move.`)
        nextIndex += 1
      } catch (error) {
        if (!(error instanceof Error)) throw error
        setStatus('error')
        setFeedback('This puzzle line could not be played. Reset the position and try again.')
        return false
      }
    }

    setFen(game.fen())
    setSolutionIndex(nextIndex)
    if (nextIndex >= puzzle.solution.length) {
      setStatus('solved')
      setFeedback('Puzzle solved. Here is the idea behind the tactic.')
    }
    return true
  }

  function revealSolution() {
    const game = new Chess(fen)
    try {
      for (let index = solutionIndex; index < puzzle.solution.length; index += 1) {
        const move = game.move(puzzle.solution[index])
        if (!move) {
          setStatus('error')
          setFeedback('The remaining solution could not be played. Reset the position and try again.')
          return
        }
      }
    } catch (error) {
      if (!(error instanceof Error)) throw error
      setStatus('error')
      setFeedback('The remaining solution could not be played. Reset the position and try again.')
      return
    }
    setFen(game.fen())
    setStatus('revealed')
    setFeedback(`Solution: ${puzzle.solution.join(' ')}`)
  }

  function resetPuzzle() {
    setFen(puzzle.fen)
    setSolutionIndex(0)
    setStatus('active')
    setFeedback('Find the best move for the side to move.')
    setBoardVersion((version) => version + 1)
  }

  const finished = status === 'solved' || status === 'revealed' || status === 'error'
  const boardOrientation = new Chess(puzzle.fen).turn() === 'w' ? 'white' : 'black'
  const options = {
    position: fen,
    boardOrientation,
    showNotation: true,
    allowDragging: !finished,
    onPieceDrop,
    boardStyle: { width: '100%', borderRadius: '7px', overflow: 'hidden' },
    lightSquareStyle: { backgroundColor: '#e8dfc7' },
    darkSquareStyle: { backgroundColor: '#78916d' },
  }
  const theme = puzzleThemes.find((item) => item.id === puzzle.theme)

  return (
    <section className="puzzle-feature" aria-labelledby="puzzle-feature-title">
      <div className="puzzle-feature-copy">
        <div className="puzzle-feature-label">
          {isDaily ? <Sparkles size={14} /> : <Target size={14} />}
          <span>{isDaily ? 'PUZZLE OF THE DAY' : 'SELECTED CHALLENGE'}</span>
        </div>
        <div className="puzzle-feature-heading">
          <div>
            <h2 id="puzzle-feature-title">{isDaily ? 'Today’s tactical test' : puzzle.title}</h2>
            <p>{isDaily ? `A fresh position for ${dateLabel}.` : 'Solve the line, then explore another puzzle from the collection.'}</p>
          </div>
          {!isDaily && (
            <button className="puzzle-back-to-daily" onClick={onReturnToDaily} type="button">
              <ArrowLeft size={14} /> Daily puzzle
            </button>
          )}
        </div>

        <div className="puzzle-meta-row">
          <span className={`puzzle-difficulty difficulty-${puzzle.difficulty.toLowerCase()}`}>{puzzle.difficulty}</span>
          <span><Target size={13} /> {theme?.label ?? puzzle.theme}</span>
          <span>{puzzle.rating} rating</span>
          <span><Clock3 size={13} /> {getPuzzleMoveCount(puzzle)} {getPuzzleMoveCount(puzzle) === 1 ? 'move' : 'moves'}</span>
        </div>

        <p className="puzzle-side-to-move">
          {new Chess(puzzle.fen).turn() === 'w' ? 'White' : 'Black'} to move
          <span>Drag a piece to make your move.</span>
        </p>

        <div className="puzzle-action-row">
          <button type="button" onClick={resetPuzzle}>
            <RotateCcw size={14} /> Reset
          </button>
          {status === 'active' && (
            <button type="button" onClick={revealSolution}>
              <Eye size={14} /> Reveal solution
            </button>
          )}
        </div>

        <p className={`puzzle-feedback ${status === 'solved' ? 'is-solved' : ''} ${status === 'error' ? 'is-error' : ''}`} aria-live="polite">
          {status === 'solved' && <Check size={15} />}
          {feedback}
        </p>
        {(status === 'solved' || status === 'revealed') && (
          <div className="puzzle-explanation">
            <span>{status === 'solved' ? 'THE TACTIC' : 'SOLUTION'}</span>
            <p>{puzzle.explanation}</p>
          </div>
        )}
      </div>
      <div className="puzzle-board-column">
        <div className="puzzle-board-frame">
          <Chessboard key={boardVersion} options={options} />
        </div>
        <p className="puzzle-board-caption">
          {status === 'solved' ? 'Well played.' : status === 'revealed' ? 'Study the key line, then reset to try it yourself.' : 'Find the tactic before making your move.'}
        </p>
      </div>
    </section>
  )
}

function PuzzleLibrary({ activePuzzleId, onSelect }) {
  const [themeFilter, setThemeFilter] = useState('all')
  const [difficultyFilter, setDifficultyFilter] = useState('all')
  const [minimumRating, setMinimumRating] = useState('')
  const [maximumRating, setMaximumRating] = useState('')
  const [moveFilter, setMoveFilter] = useState('all')
  const [sortOrder, setSortOrder] = useState('recent')

  const filteredPuzzles = useMemo(() => {
    const minimum = minimumRating === '' ? -Infinity : Number(minimumRating)
    const maximum = maximumRating === '' ? Infinity : Number(maximumRating)
    const list = puzzles.filter((puzzle) => {
      const moveCount = getPuzzleMoveCount(puzzle)
      return (themeFilter === 'all' || puzzle.theme === themeFilter)
        && (difficultyFilter === 'all' || puzzle.difficulty === difficultyFilter)
        && puzzle.rating >= minimum
        && puzzle.rating <= maximum
        && (moveFilter === 'all'
          || (moveFilter === '3+' ? moveCount >= 3 : moveCount === Number(moveFilter)))
    })

    return list.sort((first, second) => {
      if (sortOrder === 'rating-ascending') return first.rating - second.rating
      if (sortOrder === 'rating-descending') return second.rating - first.rating
      return second.addedAt.localeCompare(first.addedAt)
    })
  }, [difficultyFilter, maximumRating, minimumRating, moveFilter, sortOrder, themeFilter])

  return (
    <section className="puzzle-library" aria-labelledby="puzzle-library-title">
      <div className="puzzle-library-heading">
        <div>
          <p className="puzzle-section-eyebrow">BUILD YOUR TACTICAL EYE</p>
          <h2 id="puzzle-library-title">Puzzle collection</h2>
          <p>Pick a theme, set your level, and find your next position.</p>
        </div>
        <span className="puzzle-library-count">{filteredPuzzles.length} {filteredPuzzles.length === 1 ? 'puzzle' : 'puzzles'}</span>
      </div>

      <div className="puzzle-filters" aria-label="Filter puzzles">
        <label>
          <span>THEME</span>
          <select value={themeFilter} onChange={(event) => setThemeFilter(event.target.value)}>
            <option value="all">All themes</option>
            {puzzleThemes.map((theme) => <option key={theme.id} value={theme.id}>{theme.label}</option>)}
          </select>
        </label>
        <label>
          <span>DIFFICULTY</span>
          <select value={difficultyFilter} onChange={(event) => setDifficultyFilter(event.target.value)}>
            <option value="all">All levels</option>
            {puzzleDifficulties.map((difficulty) => <option key={difficulty} value={difficulty}>{difficulty}</option>)}
          </select>
        </label>
        <label>
          <span>RATING FROM</span>
          <input aria-label="Minimum puzzle rating" min="0" max="3000" onChange={(event) => setMinimumRating(event.target.value)} placeholder="Any" type="number" value={minimumRating} />
        </label>
        <label>
          <span>RATING TO</span>
          <input aria-label="Maximum puzzle rating" min="0" max="3000" onChange={(event) => setMaximumRating(event.target.value)} placeholder="Any" type="number" value={maximumRating} />
        </label>
        <label>
          <span>MOVES TO SOLVE</span>
          <select value={moveFilter} onChange={(event) => setMoveFilter(event.target.value)}>
            <option value="all">Any length</option>
            <option value="1">1 move</option>
            <option value="2">2 moves</option>
            <option value="3+">3+ moves</option>
          </select>
        </label>
        <label>
          <span>SORT BY</span>
          <select value={sortOrder} onChange={(event) => setSortOrder(event.target.value)}>
            <option value="recent">Recently added</option>
            <option value="rating-ascending">Rating: low to high</option>
            <option value="rating-descending">Rating: high to low</option>
          </select>
        </label>
      </div>

      {filteredPuzzles.length ? (
        <div className="puzzle-card-grid">
          {filteredPuzzles.map((puzzle) => {
            const theme = puzzleThemes.find((item) => item.id === puzzle.theme)
            const selected = puzzle.id === activePuzzleId
            return (
              <button
                aria-pressed={selected}
                className={`puzzle-library-card ${selected ? 'is-active' : ''}`}
                key={puzzle.id}
                onClick={() => onSelect(puzzle)}
                type="button"
              >
                <span className="puzzle-library-card-top">
                  <span>{theme?.label ?? puzzle.theme}</span>
                  <strong className={`puzzle-difficulty difficulty-${puzzle.difficulty.toLowerCase()}`}>{puzzle.difficulty}</strong>
                </span>
                <strong className="puzzle-library-card-title">{puzzle.title}</strong>
                <span className="puzzle-library-card-meta">
                  <span>{puzzle.rating} rating</span>
                  <span>{getPuzzleMoveCount(puzzle)} {getPuzzleMoveCount(puzzle) === 1 ? 'move' : 'moves'}</span>
                </span>
                <span className="puzzle-card-open">Solve puzzle <ChevronRight size={14} /></span>
              </button>
            )
          })}
        </div>
      ) : (
        <div className="puzzle-empty-state" role="status">
          <ArrowDownWideNarrow size={20} />
          <strong>No puzzles match those filters.</strong>
          <span>Try a wider rating range or a different theme.</span>
        </div>
      )}
    </section>
  )
}

export default function PuzzlesPage({ puzzleId }) {
  const navigate = useNavigate()
  const [todayKey, setTodayKey] = useState(() => getISTDateKey())
  const dailyPuzzle = getPuzzleOfTheDay(new Date(`${todayKey}T12:00:00+05:30`))
  const requestedPuzzle = puzzles.find((puzzle) => puzzle.id === puzzleId)
  const activePuzzle = requestedPuzzle ?? dailyPuzzle
  const isDaily = !requestedPuzzle
  const dateLabel = useMemo(
    () => new Intl.DateTimeFormat(undefined, { dateStyle: 'long', timeZone: 'Asia/Kolkata' })
      .format(new Date(`${todayKey}T00:00:00+05:30`)),
    [todayKey],
  )

  useEffect(() => {
    const timer = window.setInterval(() => {
      setTodayKey(getISTDateKey())
    }, 60_000)
    return () => window.clearInterval(timer)
  }, [])

  function selectPuzzle(puzzle) {
    navigate(`/puzzles/${encodeURIComponent(puzzle.id)}`)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <section className="puzzles-page" aria-labelledby="puzzles-page-title">
      <header className="puzzles-page-heading">
        <div>
          <p className="puzzle-section-eyebrow"><span /> PLAY A MOVE A DAY</p>
          <h1 id="puzzles-page-title">Sharpen your <em>tactics.</em></h1>
          <p>Find the idea, play the line, and build the habit of seeing one move further.</p>
        </div>
        <button className="puzzle-daily-date" type="button" onClick={() => navigate('/puzzles')}>
          <Sparkles size={15} />
          <span><strong>DAILY CHALLENGE</strong>{dateLabel} · IST</span>
        </button>
      </header>

      <PuzzleBoard
        dateLabel={dateLabel}
        isDaily={isDaily}
        key={`${activePuzzle.id}:${todayKey}`}
        onReturnToDaily={() => navigate('/puzzles')}
        puzzle={activePuzzle}
      />

      <PuzzleLibrary
        activePuzzleId={activePuzzle.id}
        onSelect={selectPuzzle}
      />
      <p className="puzzle-source-note">Puzzles are bundled with the app and rotate by the IST calendar date. No account or database is needed.</p>
    </section>
  )
}
