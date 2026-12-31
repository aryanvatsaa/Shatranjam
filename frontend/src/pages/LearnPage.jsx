import { useMemo, useState } from 'react'
import { Chess } from 'chess.js'
import { Chessboard } from 'react-chessboard'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  Clock3,
  Compass,
  GraduationCap,
  Lightbulb,
  RotateCcw,
  Search,
  Target,
  Swords,
} from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  fundamentals,
  learnSections,
  openings,
  practicePosition,
  skillLevels,
  tactics,
} from '../data/learnData'
import './LearnPage.css'

const sectionIcons = {
  fundamentals: BookOpen,
  openings: Compass,
  tactics: Target,
  interactive: Swords,
}

const startingFen = new Chess().fen()

function moveLabel(move, index) {
  const moveNumber = Math.floor(index / 2) + 1
  return `${moveNumber}${index % 2 === 0 ? '.' : '...'} ${move}`
}

function getLinePositions(line) {
  const game = new Chess()
  const positions = [game.fen()]
  line.moves.forEach((move) => {
    game.move(move)
    positions.push(game.fen())
  })
  return positions
}

function LearnHeading({ level, onLevelChange }) {
  return (
    <header className="learn-heading">
      <div className="learn-heading-copy">
        <p className="learn-eyebrow"><span /> THE LEARNING ROOM</p>
        <h1 id="learn-page-title">Learn chess, <em>one idea at a time.</em></h1>
        <p>
          Build a solid foundation, explore famous openings, and practice seeing
          the board in new ways.
        </p>
      </div>
      <div className="learn-level-picker" aria-label="Choose a learning level">
        <span>YOUR LEVEL</span>
        <div>
          {skillLevels.map((item) => (
            <button
              aria-pressed={level === item}
              className={level === item ? 'is-selected' : ''}
              key={item}
              onClick={() => onLevelChange(item)}
              type="button"
            >
              {item}
            </button>
          ))}
        </div>
      </div>
    </header>
  )
}

function SectionNavigation({ activePath }) {
  return (
    <nav className="learn-section-nav" aria-label="Learn chess sections">
      <Link
        aria-current={activePath === '/learn' ? 'page' : undefined}
        className={activePath === '/learn' ? 'is-active' : ''}
        to="/learn"
      >
        Overview
      </Link>
      {learnSections.map((section) => (
        <Link
          aria-current={activePath.startsWith(section.path) ? 'page' : undefined}
          className={activePath.startsWith(section.path) ? 'is-active' : ''}
          key={section.id}
          to={section.path}
        >
          {section.title}
        </Link>
      ))}
    </nav>
  )
}

function LearnHub({ level }) {
  const recommendation = level === 'Beginner'
    ? { title: 'The rules of chess', copy: 'Start with how a game works and what makes a win.', path: '/learn/fundamentals/rules', label: 'START WITH THE BASICS' }
    : level === 'Intermediate'
      ? { title: 'Spot the pin', copy: 'Turn a line-up of pieces into a concrete advantage.', path: '/learn/tactics/pins', label: 'SHARPEN YOUR VISION' }
      : { title: 'Explore the Sicilian', copy: 'Study an ambitious defense with rich strategic ideas.', path: '/learn/openings/sicilian-defense', label: 'GO A LITTLE DEEPER' }

  return (
    <>
      <section className="learn-featured" aria-label="Recommended lesson">
        <div className="learn-featured-art" aria-hidden="true">
          <span>♞</span><span>♗</span><span>♟</span>
        </div>
        <div className="learn-featured-copy">
          <p className="learn-card-eyebrow"><GraduationCap size={14} /> {recommendation.label}</p>
          <h2>{recommendation.title}</h2>
          <p>{recommendation.copy}</p>
          <Link className="learn-primary-link" to={recommendation.path}>
            Start this lesson <ArrowRight size={15} />
          </Link>
        </div>
      </section>

      <section className="learn-section-block" aria-labelledby="learn-paths-title">
        <div className="learn-section-title">
          <div>
            <p className="learn-eyebrow">CHOOSE YOUR NEXT MOVE</p>
            <h2 id="learn-paths-title">Explore the learning library</h2>
          </div>
          <span>Four ways to grow your game</span>
        </div>
        <div className="learn-category-grid">
          {learnSections.map((section) => {
            const Icon = sectionIcons[section.id]
            return (
              <Link className="learn-category-card" key={section.id} to={section.path}>
                <span className={`learn-category-icon learn-category-icon-${section.id}`}>
                  <Icon size={19} />
                </span>
                <span className="learn-category-meta">
                  <span>{section.eyebrow}</span>
                  <span>{section.count}</span>
                </span>
                <h3>{section.title}</h3>
                <p>{section.description}</p>
                <span className="learn-card-link">Explore section <ArrowRight size={14} /></span>
              </Link>
            )
          })}
        </div>
      </section>
    </>
  )
}

function CategoryHeading({ id, eyebrow, title, description, count }) {
  return (
    <div className="learn-category-heading">
      <div>
        <p className="learn-eyebrow">{eyebrow}</p>
        <h2 id={id}>{title}</h2>
        <p>{description}</p>
      </div>
      {count && <span className="learn-count">{count}</span>}
    </div>
  )
}

function FundamentalsIndex() {
  return (
    <section className="learn-category-page" aria-labelledby="fundamentals-title">
      <CategoryHeading
        count={`${fundamentals.length} lessons`}
        description="Learn the rules in a practical order, then revisit any idea whenever you need it."
        eyebrow="A LITTLE AT A TIME"
        id="fundamentals-title"
        title="Chess fundamentals"
      />
      <div className="learn-topic-list">
        {fundamentals.map((lesson, index) => (
          <Link className="learn-topic-row" key={lesson.id} to={`/learn/fundamentals/${lesson.id}`}>
            <span className="learn-topic-number">{String(index + 1).padStart(2, '0')}</span>
            <span className="learn-topic-copy">
              <strong>{lesson.title}</strong>
              <span>{lesson.summary}</span>
            </span>
            <span className="learn-topic-details">
              <span>{lesson.level}</span>
              <span><Clock3 size={13} /> {lesson.duration}</span>
            </span>
            <ChevronRight className="learn-topic-chevron" size={17} />
          </Link>
        ))}
      </div>
    </section>
  )
}

function OpeningsLibrary({ level }) {
  const [query, setQuery] = useState('')
  const filteredOpenings = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase()
    return openings.filter((opening) => !normalizedQuery || [
        opening.name,
        opening.eco,
        opening.summary,
        ...opening.lines.map((line) => line.label),
      ].some((value) => value.toLocaleLowerCase().includes(normalizedQuery)))
  }, [query])

  return (
    <section className="learn-category-page" aria-labelledby="openings-title">
      <CategoryHeading
        count={`${filteredOpenings.length} openings`}
        description="Search by name or ECO code, then open a line to follow its moves on the board. All openings stay visible; your level highlights a good place to start."
        eyebrow="THE OPENING LIBRARY"
        id="openings-title"
        title="Find a way into the game"
      />
      <label className="learn-search">
        <Search size={17} />
        <span className="sr-only">Search openings</span>
        <input
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search openings, ECO codes, or variations"
          type="search"
          value={query}
        />
      </label>
      {filteredOpenings.length > 0 ? (
        <div className="learn-opening-grid">
          {filteredOpenings.map((opening) => (
            <Link className="learn-opening-card" key={opening.id} to={`/learn/openings/${opening.id}`}>
              <span className="learn-opening-topline">
                <span>{opening.side} to move first</span>
                <span>{opening.eco}</span>
              </span>
              <h3>{opening.name}</h3>
              <p>{opening.summary}</p>
              <span className="learn-opening-tags">
                <span className={`learn-level-tag learn-level-${opening.level.toLowerCase()}`}>{opening.level}</span>
                {opening.level === level && <span className="learn-recommendation-tag">For your level</span>}
              </span>
              <span className="learn-card-link">Open explorer <ArrowRight size={14} /></span>
            </Link>
          ))}
        </div>
      ) : (
        <div className="learn-empty-state" role="status">
          <Search size={20} />
          <strong>No openings match that search.</strong>
          <span>Try an opening name, variation, or ECO code.</span>
        </div>
      )}
    </section>
  )
}

function TacticsIndex() {
  const groups = ['Tactical motifs', 'Strategic play', 'Endgames']
  return (
    <section className="learn-category-page" aria-labelledby="tactics-title">
      <CategoryHeading
        count={`${tactics.length} themes`}
        description="Recognize forcing ideas, improve your pieces, and convert advantages."
        eyebrow="PATTERNS AND PLANS"
        id="tactics-title"
        title="Tactics & strategy"
      />
      {groups.map((group) => {
        const groupTactics = tactics.filter((topic) => topic.group === group)
        return (
          <div className="learn-tactic-group" key={group}>
            <h3>{group}</h3>
            <div className="learn-tactic-grid">
              {groupTactics.map((topic) => (
                <Link className="learn-tactic-card" key={topic.id} to={`/learn/tactics/${topic.id}`}>
                  <span className="learn-tactic-level">{topic.level}</span>
                  <h4>{topic.title}</h4>
                  <p>{topic.summary}</p>
                  <span className="learn-card-link">Study this idea <ArrowRight size={14} /></span>
                </Link>
              ))}
            </div>
          </div>
        )
      })}
    </section>
  )
}

function BoardWorkspace({ initialFen = startingFen, expectedMove, success, label }) {
  const [fen, setFen] = useState(initialFen)
  const [feedback, setFeedback] = useState('Drag a piece to make a legal move.')
  const [solved, setSolved] = useState(false)
  const [boardVersion, setBoardVersion] = useState(0)

  function onPieceDrop({ sourceSquare, targetSquare }) {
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
    } catch {
      setFeedback('That move is not legal. Try another square.')
      setBoardVersion((version) => version + 1)
      return false
    }

    if (!move) {
      setFeedback('That move is not legal. Try another square.')
      setBoardVersion((version) => version + 1)
      return false
    }

    if (expectedMove && (sourceSquare !== expectedMove.from || targetSquare !== expectedMove.to)) {
      setFeedback('That is a legal move, but look for a forcing move against the king.')
      setBoardVersion((version) => version + 1)
      return false
    }

    setFen(game.fen())
    if (expectedMove) {
      setSolved(true)
      setFeedback(success)
    } else if (game.isCheckmate()) {
      setFeedback('Checkmate. The game is over.')
    } else if (game.isCheck()) {
      setFeedback(`${move.san} gives check. Find a safe response for the king.`)
    } else {
      setFeedback(`${move.san} is legal. Keep exploring the position.`)
    }
    return true
  }

  function resetBoard() {
    setFen(initialFen)
    setFeedback('Drag a piece to make a legal move.')
    setSolved(false)
    setBoardVersion((version) => version + 1)
  }

  const options = {
    position: fen,
    boardOrientation: 'white',
    showNotation: true,
    allowDragging: !solved,
    onPieceDrop,
    boardStyle: { width: '100%', borderRadius: '6px', overflow: 'hidden' },
    lightSquareStyle: { backgroundColor: '#e8dfc7' },
    darkSquareStyle: { backgroundColor: '#78916d' },
  }

  return (
    <div className="learn-board-panel">
      <div className="learn-board-topline">
        <span><span className="learn-board-dot" /> {label}</span>
        <button aria-label="Reset board position" onClick={resetBoard} type="button">
          <RotateCcw size={14} /> Reset
        </button>
      </div>
      <div className="learn-board-wrap">
        <Chessboard key={boardVersion} options={options} />
      </div>
      <p className={`learn-board-feedback ${solved ? 'is-solved' : ''}`} aria-live="polite">
        {solved && <Check size={15} />}
        {feedback}
      </p>
    </div>
  )
}

function FundamentalsLesson({ lesson }) {
  const lessonIndex = fundamentals.findIndex((item) => item.id === lesson.id)
  const previous = fundamentals[(lessonIndex - 1 + fundamentals.length) % fundamentals.length]
  const next = fundamentals[(lessonIndex + 1) % fundamentals.length]

  return (
    <section className="learn-detail-page" aria-labelledby="lesson-title">
      <Link className="learn-back-link" to="/learn/fundamentals"><ArrowLeft size={14} /> All fundamentals</Link>
      <div className="learn-detail-heading">
        <p className="learn-eyebrow">{lesson.level.toUpperCase()} · {lesson.duration.toUpperCase()}</p>
        <h2 id="lesson-title">{lesson.title}</h2>
        <p>{lesson.summary}</p>
      </div>
      <div className={`learn-detail-layout ${lesson.positionFen ? 'has-board' : ''}`}>
        <article className="learn-reading-card">
          <h3>The idea</h3>
          <p>{lesson.explanation}</p>
          <h3>Remember</h3>
          <ul className="learn-takeaways">
            {lesson.takeaways.map((item) => <li key={item}><Check size={15} /> <span>{item}</span></li>)}
          </ul>
          {lesson.positionFen && (
            <p className="learn-interaction-tip">
              <Lightbulb size={15} /> Try moving pieces on the board. Illegal moves are rejected.
            </p>
          )}
        </article>
        {lesson.positionFen && (
          <BoardWorkspace initialFen={lesson.positionFen} label="TRY THE POSITION" />
        )}
      </div>
      <div className="learn-lesson-pager">
        <Link to={`/learn/fundamentals/${previous.id}`}><ArrowLeft size={14} /><span><small>PREVIOUS</small>{previous.title}</span></Link>
        <Link to={`/learn/fundamentals/${next.id}`}><span><small>NEXT LESSON</small>{next.title}</span><ArrowRight size={14} /></Link>
      </div>
    </section>
  )
}

function OpeningDetail({ opening }) {
  const [lineId, setLineId] = useState(opening.lines[0].id)
  const [ply, setPly] = useState(0)
  const line = opening.lines.find((item) => item.id === lineId) ?? opening.lines[0]
  const positions = getLinePositions(line)
  const activePly = Math.min(ply, line.moves.length)

  function chooseLine(nextLineId) {
    setLineId(nextLineId)
    setPly(0)
  }

  return (
    <section className="learn-detail-page" aria-labelledby="opening-title">
      <Link className="learn-back-link" to="/learn/openings"><ArrowLeft size={14} /> Opening library</Link>
      <div className="learn-detail-heading">
        <p className="learn-eyebrow">{opening.eco} · {opening.level.toUpperCase()} · {opening.side.toUpperCase()}</p>
        <h2 id="opening-title">{opening.name}</h2>
        <p>{opening.summary}</p>
      </div>
      <div className="learn-opening-layout">
        <div className="learn-explorer">
          <div className="learn-explorer-heading">
            <span><Compass size={16} /> Opening explorer</span>
            <span>{moveLabel(line.moves[Math.max(0, activePly - 1)] ?? 'Start', Math.max(0, activePly - 1))}</span>
          </div>
          <BoardWorkspace
            initialFen={positions[activePly]}
            key={`${line.id}-${activePly}`}
            label="EXPLORE LEGAL MOVES"
          />
          <div className="learn-move-controls">
            <button disabled={activePly === 0} onClick={() => setPly((value) => Math.max(0, value - 1))} type="button">
              <ArrowLeft size={14} /> Previous
            </button>
            <span>{activePly} / {line.moves.length} half-moves</span>
            <button disabled={activePly === line.moves.length} onClick={() => setPly((value) => Math.min(line.moves.length, value + 1))} type="button">
              Next <ArrowRight size={14} />
            </button>
          </div>
        </div>
        <aside className="learn-opening-notes">
          <div className="learn-variation-picker">
            <p className="learn-eyebrow">CHOOSE A VARIATION</p>
            <div>
              {opening.lines.map((item) => (
                <button
                  aria-pressed={line.id === item.id}
                  className={line.id === item.id ? 'is-selected' : ''}
                  key={item.id}
                  onClick={() => chooseLine(item.id)}
                  type="button"
                >
                  {item.label}<ChevronRight size={14} />
                </button>
              ))}
            </div>
          </div>
          <div className="learn-opening-idea">
            <p className="learn-eyebrow">THE BIG IDEA</p>
            <p>{opening.idea}</p>
          </div>
          <div className="learn-move-list" aria-label="Opening move sequence">
            <p className="learn-eyebrow">MOVE-BY-MOVE</p>
            <div className="learn-moves">
              {line.moves.map((move, index) => (
                <button
                  aria-pressed={activePly === index + 1}
                  className={activePly === index + 1 ? 'is-current' : ''}
                  key={`${index}-${move}`}
                  onClick={() => setPly(index + 1)}
                  type="button"
                >
                  {moveLabel(move, index)}
                </button>
              ))}
            </div>
            <p className="learn-current-note">
              {activePly === 0 ? 'Begin from the starting position.' : line.notes[activePly - 1]}
            </p>
          </div>
        </aside>
      </div>
    </section>
  )
}

function TacticDetail({ topic }) {
  return (
    <section className="learn-detail-page" aria-labelledby="tactic-title">
      <Link className="learn-back-link" to="/learn/tactics"><ArrowLeft size={14} /> Tactics & strategy</Link>
      <div className="learn-detail-heading">
        <p className="learn-eyebrow">{topic.group.toUpperCase()} · {topic.level.toUpperCase()}</p>
        <h2 id="tactic-title">{topic.title}</h2>
        <p>{topic.summary}</p>
      </div>
      <div className="learn-tactic-detail-grid">
        <article className="learn-reading-card">
          <h3>How it works</h3>
          <p>{topic.explanation}</p>
          <div className="learn-cue">
            <Lightbulb size={17} />
            <div><strong>Board scan</strong><p>{topic.cue}</p></div>
          </div>
        </article>
        <aside className="learn-practice-invite">
          <span className="learn-category-icon learn-category-icon-tactics"><Target size={19} /></span>
          <p className="learn-eyebrow">PUT IT INTO PRACTICE</p>
          <h3>Ready to test your vision?</h3>
          <p>Try a position with a forcing move and see if you can finish the game.</p>
          <Link className="learn-primary-link" to="/learn/interactive?mode=practice">
            Open practice board <ArrowRight size={15} />
          </Link>
        </aside>
      </div>
    </section>
  )
}

function InteractiveLessons() {
  const location = useLocation()
  const navigate = useNavigate()
  const mode = new URLSearchParams(location.search).get('mode') === 'practice' ? 'practice' : 'guided'
  const [openingId, setOpeningId] = useState('italian-game')
  const [lineId, setLineId] = useState('main')
  const [ply, setPly] = useState(0)
  const [showHint, setShowHint] = useState(false)
  const opening = openings.find((item) => item.id === openingId) ?? openings[0]
  const line = opening.lines.find((item) => item.id === lineId) ?? opening.lines[0]
  const positions = getLinePositions(line)
  const activePly = Math.min(ply, line.moves.length)

  function selectOpening(value) {
    const selected = openings.find((item) => item.id === value)
    setOpeningId(value)
    setLineId(selected?.lines[0].id ?? 'main')
    setPly(0)
  }

  function selectLine(value) {
    setLineId(value)
    setPly(0)
  }

  function selectMode(value) {
    navigate(`/learn/interactive${value === 'practice' ? '?mode=practice' : ''}`, { replace: true })
  }

  return (
    <section className="learn-category-page" aria-labelledby="interactive-title">
      <CategoryHeading
        description="Move through a lesson at your own pace, then try a position yourself."
        eyebrow="ON THE BOARD"
        id="interactive-title"
        title="Interactive learning"
      />
      <div className="learn-mode-tabs" aria-label="Interactive lesson type">
        <button aria-pressed={mode === 'guided'} onClick={() => selectMode('guided')} type="button">
          <BookOpen size={15} /> Guided opening
        </button>
        <button aria-pressed={mode === 'practice'} onClick={() => selectMode('practice')} type="button">
          <Target size={15} /> Practice position
        </button>
      </div>

      {mode === 'guided' ? (
        <div className="learn-interactive-layout">
          <div className="learn-guided-board">
            <div className="learn-guided-controls">
              <label>
                <span>OPENING</span>
                <select onChange={(event) => selectOpening(event.target.value)} value={openingId}>
                  {openings.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                </select>
              </label>
              <label>
                <span>VARIATION</span>
                <select onChange={(event) => selectLine(event.target.value)} value={line.id}>
                  {opening.lines.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
                </select>
              </label>
            </div>
            <BoardWorkspace
              initialFen={positions[activePly]}
              key={`${opening.id}-${line.id}-${activePly}`}
              label="GUIDED BOARD"
            />
            <div className="learn-move-controls">
              <button disabled={activePly === 0} onClick={() => setPly((value) => Math.max(0, value - 1))} type="button">
                <ArrowLeft size={14} /> Previous
              </button>
              <span>Position {activePly} of {line.moves.length}</span>
              <button disabled={activePly === line.moves.length} onClick={() => setPly((value) => Math.min(line.moves.length, value + 1))} type="button">
                Next <ArrowRight size={14} />
              </button>
            </div>
          </div>
          <aside className="learn-guided-notes">
            <p className="learn-eyebrow">GUIDED OPENING LESSON</p>
            <h3>{opening.name}</h3>
            <p>{opening.idea}</p>
            <div className="learn-guided-current">
              <span>{activePly === 0 ? 'Starting position' : moveLabel(line.moves[activePly - 1], activePly - 1)}</span>
              <p>{activePly === 0 ? 'Choose Next to begin the move-by-move lesson.' : line.notes[activePly - 1]}</p>
            </div>
            <div className="learn-moves learn-guided-moves">
              {line.moves.map((move, index) => (
                <button
                  aria-pressed={activePly === index + 1}
                  className={activePly === index + 1 ? 'is-current' : ''}
                  key={`${index}-${move}`}
                  onClick={() => setPly(index + 1)}
                  type="button"
                >
                  {moveLabel(move, index)}
                </button>
              ))}
            </div>
            <Link className="learn-text-link" to={`/learn/openings/${opening.id}`}>
              Open full opening explorer <ArrowRight size={14} />
            </Link>
          </aside>
        </div>
      ) : (
        <div className="learn-practice-layout">
          <div className="learn-practice-copy">
            <p className="learn-eyebrow">WHITE TO MOVE · MATE IN ONE</p>
            <h3>{practicePosition.title}</h3>
            <p>Find a move that ends the game immediately. The board accepts legal moves and checks the solution.</p>
            <button className="learn-hint-button" onClick={() => setShowHint((value) => !value)} type="button">
              <Lightbulb size={15} /> {showHint ? 'Hide hint' : 'Need a hint?'}
            </button>
            {showHint && <p className="learn-hint-copy">{practicePosition.hint}</p>}
            <p className="learn-practice-note">Promotion defaults to a queen. Use Reset to try again.</p>
          </div>
          <BoardWorkspace
            expectedMove={practicePosition.expectedMove}
            initialFen={practicePosition.fen}
            key={practicePosition.id}
            label="PRACTICE POSITION"
            success={practicePosition.success}
          />
        </div>
      )}
    </section>
  )
}

function LearnNotFound() {
  return (
    <div className="learn-empty-state">
      <strong>We couldn’t find that lesson.</strong>
      <span>Choose a section from the Learn navigation to keep exploring.</span>
      <Link className="learn-primary-link" to="/learn">Back to Learn <ArrowRight size={15} /></Link>
    </div>
  )
}

export default function LearnPage() {
  const location = useLocation()
  const pathname = location.pathname.replace(/\/+$/, '') || '/learn'
  const [level, setLevel] = useState('Beginner')
  const fundamentalMatch = pathname.match(/^\/learn\/fundamentals\/([^/]+)$/)
  const openingMatch = pathname.match(/^\/learn\/openings\/([^/]+)$/)
  const tacticMatch = pathname.match(/^\/learn\/tactics\/([^/]+)$/)
  const lesson = fundamentalMatch && fundamentals.find((item) => item.id === decodeURIComponent(fundamentalMatch[1]))
  const opening = openingMatch && openings.find((item) => item.id === decodeURIComponent(openingMatch[1]))
  const tactic = tacticMatch && tactics.find((item) => item.id === decodeURIComponent(tacticMatch[1]))
  const activePath = pathname === '/learn' ? '/learn' : `/${pathname.split('/').slice(1, 3).join('/')}`

  let content
  if (pathname === '/learn') {
    content = <LearnHub level={level} />
  } else if (pathname === '/learn/fundamentals') {
    content = <FundamentalsIndex />
  } else if (pathname === '/learn/openings') {
    content = <OpeningsLibrary level={level} />
  } else if (pathname === '/learn/tactics') {
    content = <TacticsIndex />
  } else if (pathname === '/learn/interactive') {
    content = <InteractiveLessons />
  } else if (lesson) {
    content = <FundamentalsLesson key={lesson.id} lesson={lesson} />
  } else if (opening) {
    content = <OpeningDetail key={opening.id} opening={opening} />
  } else if (tactic) {
    content = <TacticDetail key={tactic.id} topic={tactic} />
  } else {
    content = <LearnNotFound />
  }

  return (
    <section className="learn-experience" aria-labelledby="learn-page-title">
      <LearnHeading level={level} onLevelChange={setLevel} />
      <SectionNavigation activePath={activePath} />
      {content}
      <footer className="learn-footer">
        <span><span className="learn-footer-knight">♞</span> SHATRANJAM LEARN</span>
        <span>Make your next move a smarter one.</span>
      </footer>
    </section>
  )
}
