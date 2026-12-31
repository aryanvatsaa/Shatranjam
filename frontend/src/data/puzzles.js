export const puzzleThemes = [
  { id: 'fork', label: 'Fork', description: 'Attack two or more pieces simultaneously.' },
  { id: 'pin', label: 'Pin', description: 'Restrict a piece from moving to protect something behind it.' },
  { id: 'skewer', label: 'Skewer', description: 'Attack a valuable piece through another piece.' },
  { id: 'discovered-attack', label: 'Discovered Attack', description: 'Move one piece to uncover an attack.' },
  { id: 'checkmate', label: 'Checkmate', description: 'Find the forced mating sequence.' },
  { id: 'sacrifice', label: 'Sacrifice', description: 'Give up material for a stronger advantage.' },
]

export const puzzleDifficulties = ['Easy', 'Medium', 'Hard']

export const puzzles = [
  {
    id: 'mate-on-g7',
    title: 'The protected queen',
    theme: 'checkmate',
    difficulty: 'Easy',
    rating: 780,
    addedAt: '2026-12-18',
    fen: '7k/8/5KQ1/8/8/8/8/8 w - - 0 1',
    solution: ['Qg7#'],
    explanation: 'The queen checks along the eighth rank. The king protects g7, while the queen covers every escape square.',
  },
  {
    id: 'mate-on-g7-quiet',
    title: 'Close the escape squares',
    theme: 'checkmate',
    difficulty: 'Medium',
    rating: 1180,
    addedAt: '2026-12-29',
    fen: '7k/8/5K2/6Q1/8/8/8/8 w - - 0 1',
    solution: ['Qg7#'],
    explanation: 'The queen lands on g7 with mate. White’s king protects the queen, and the queen controls the king’s remaining flight squares.',
  },
  {
    id: 'knight-fork-queen-king',
    title: 'A knight checks with tempo',
    theme: 'fork',
    difficulty: 'Easy',
    rating: 920,
    addedAt: '2026-12-12',
    fen: '8/5q2/6k1/8/8/3N4/8/K7 w - - 0 1',
    solution: ['Ne5+', 'Kh6', 'Nxf7+'],
    explanation: 'The knight checks the king on g6 and attacks the queen on f7 at the same time. The king must answer the check, leaving the queen exposed.',
  },
  {
    id: 'knight-fork-queen-king-two',
    title: 'Check and attack the queen',
    theme: 'fork',
    difficulty: 'Hard',
    rating: 1760,
    addedAt: '2026-12-26',
    fen: '8/3k4/4q3/8/8/1N6/8/K7 w - - 0 1',
    solution: ['Nc5+', 'Ke8', 'Nxe6'],
    explanation: 'The knight checks the king on d7 while forking the queen on e6. The check gives the queen no time to escape.',
  },
  {
    id: 'pin-rook-wins-queen',
    title: 'The pinned knight cannot move',
    theme: 'pin',
    difficulty: 'Medium',
    rating: 1320,
    addedAt: '2026-12-22',
    fen: '3qk3/5N2/5n2/6B1/8/8/8/3R3K w - - 0 1',
    solution: ['Rxd8+', 'Ke7', 'Bxf6+'],
    explanation: 'The bishop pins the knight to the queen. The rook takes the queen, and the knight cannot leave the diagonal to help defend it.',
  },
  {
    id: 'pin-capture-knight',
    title: 'Take the pinned defender',
    theme: 'pin',
    difficulty: 'Easy',
    rating: 1040,
    addedAt: '2026-12-09',
    fen: '4k3/8/2n5/1B6/8/8/8/K7 w - - 0 1',
    solution: ['Bxc6+'],
    explanation: 'The knight on c6 is pinned to the king. Capturing it removes the pinned defender with check.',
  },
  {
    id: 'discovered-double-attack',
    title: 'Move the knight with check',
    theme: 'discovered-attack',
    difficulty: 'Medium',
    rating: 1450,
    addedAt: '2026-12-24',
    fen: '4q2k/8/8/4N3/8/8/1B6/4R2K w - - 0 1',
    solution: ['Nf7+', 'Kg8', 'Rxe8+'],
    explanation: 'The knight checks the king on h8 and vacates the e-file. The rook is now aimed at the queen on e8, so Black must deal with both threats.',
  },
  {
    id: 'discovered-bishop-check',
    title: 'Uncover the bishop',
    theme: 'discovered-attack',
    difficulty: 'Hard',
    rating: 1830,
    addedAt: '2026-12-30',
    fen: 'k3q3/8/8/8/4N3/8/8/K3R2B w - - 0 1',
    solution: ['Nc5+', 'Kb8', 'Rxe8+'],
    explanation: 'Moving the knight uncovers the bishop’s diagonal check on a8 and opens the rook’s attack on the queen at e8.',
  },
  {
    id: 'skewer-queen-behind-king',
    title: 'The king shields the queen',
    theme: 'skewer',
    difficulty: 'Medium',
    rating: 1510,
    addedAt: '2026-12-21',
    fen: '3q4/8/3k4/8/8/3N4/8/3R3K w - - 0 1',
    solution: ['Nf4+', 'Kc6', 'Rxd8'],
    explanation: 'The knight moves off the rook’s file with check. Once the king steps aside, the rook reaches the queen behind it.',
  },
  {
    id: 'skewer-queen-after-check',
    title: 'Open the file with check',
    theme: 'skewer',
    difficulty: 'Hard',
    rating: 1940,
    addedAt: '2026-12-27',
    fen: '8/4q3/8/4k3/8/4N3/8/K3R3 w - - 0 1',
    solution: ['Nc4+', 'Kf4', 'Rxe7'],
    explanation: 'The knight uncovers a rook check against the king, with the queen lined up behind it. After the king moves, the rook wins the queen.',
  },
  {
    id: 'greek-gift-sacrifice',
    title: 'The bishop sacrifice',
    theme: 'sacrifice',
    difficulty: 'Hard',
    rating: 1880,
    addedAt: '2026-12-31',
    fen: '6k1/7p/8/8/8/2BB4/8/K2Q1R2 w - - 0 1',
    solution: ['Bxh7+', 'Kxh7', 'Qh5+', 'Kg8', 'Qf7#'],
    explanation: 'The bishop sacrifice draws the king away from safety. The queen joins with check, then finishes on f7; the rook protects the mating queen and the bishop controls h8.',
  },
  {
    id: 'rook-sacrifice-check',
    title: 'Sacrifice to keep the king exposed',
    theme: 'sacrifice',
    difficulty: 'Medium',
    rating: 1390,
    addedAt: '2026-12-15',
    fen: '4k3/4p3/8/8/8/8/8/K1Q1R3 w - - 0 1',
    solution: ['Rxe7+', 'Kxe7', 'Qe3+'],
    explanation: 'The rook gives itself up to draw the king onto e7. The queen follows with check, keeping the exposed king under attack.',
  },
]

export function getISTDateKey(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date)
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]))
  return `${values.year}-${values.month}-${values.day}`
}

export function getPuzzleOfTheDay(date = new Date(), collection = puzzles) {
  if (!collection.length) return null
  const dateKey = getISTDateKey(date)
  const [year, month, day] = dateKey.split('-').map(Number)
  const daysSinceEpoch = Math.floor(Date.UTC(year, month - 1, day) / 86_400_000)
  const index = ((daysSinceEpoch % collection.length) + collection.length) % collection.length
  return collection[index]
}

export function getPuzzleMoveCount(puzzle) {
  return Math.ceil(puzzle.solution.length / 2)
}
