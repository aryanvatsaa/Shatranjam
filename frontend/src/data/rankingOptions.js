export const rankingSources = [
  { id: 'fide', label: 'FIDE' },
  { id: 'lichess', label: 'Lichess' },
  { id: 'chesscom', label: 'Chess.com' },
]

export const rankingFormatsBySource = {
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

export function defaultRankingFormat(source) {
  return source === 'chesscom' ? 'rapid' : 'classical'
}
