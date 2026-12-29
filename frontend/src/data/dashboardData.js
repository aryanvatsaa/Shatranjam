const piece = (symbol, color) => ({ symbol, color })

export const dashboardSnapshot = {
  featuredMatch: {
    event: 'CANDIDATES TOURNAMENT',
    round: 'ROUND 08',
    move: '34. Qh7+',
    timeControl: '90 min + 30 sec',
    players: [
      { name: 'Arjun Erigaisi', initials: 'AE', rating: '2778', country: 'IND', score: '½' },
      { name: 'Fabiano Caruana', initials: 'FC', rating: '2804', country: 'USA', score: '½' },
    ],
    position: [
      [null, null, null, null, null, null, null, null],
      [null, null, null, null, null, null, piece('♚', 'dark'), null],
      [null, null, null, null, null, piece('♙', 'light'), null, piece('♟', 'dark')],
      [null, null, null, null, null, null, piece('♙', 'light'), null],
      [null, null, null, null, piece('♙', 'light'), null, null, null],
      [null, null, null, null, null, piece('♘', 'light'), null, null],
      [null, null, null, null, null, null, null, piece('♙', 'light')],
      [null, null, null, null, null, null, null, piece('♔', 'light')],
    ],
  },
  lessons: [
    {
      type: 'OPENING IDEAS',
      title: 'The Italian, beyond the opening moves',
      description: 'Understand the plans that make this classic opening tick.',
      duration: '12 min',
      color: 'sand',
      icon: 'book',
    },
    {
      type: 'TACTICAL VISION',
      title: 'Spot the tactic before it spots you',
      description: 'A short set of patterns to sharpen your board vision.',
      duration: '8 min',
      color: 'mint',
      icon: 'flame',
    },
  ],
  history: {
    year: '1851',
    description: 'The first international chess tournament brought players together in London — and changed the game forever.',
  },
}
