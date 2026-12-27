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
  events: [
    {
      month: 'JAN',
      day: '11',
      type: 'SUPERTOURNAMENT',
      name: 'Tata Steel Chess',
      location: 'Wijk aan Zee, Netherlands',
      color: 'gold',
    },
    {
      month: 'FEB',
      day: '06',
      type: 'TEAM CHAMPIONSHIP',
      name: 'FIDE World Team',
      location: 'London, England',
      color: 'blue',
    },
    {
      month: 'MAR',
      day: '18',
      type: 'GRAND PRIX',
      name: 'Women’s Grand Prix',
      location: 'Tbilisi, Georgia',
      color: 'rose',
    },
  ],
  players: [
    { rank: 1, name: 'Magnus Carlsen', title: 'Grandmaster', country: 'NOR', rating: '2831', trend: '+2', initials: 'MC', color: 'gold' },
    { rank: 2, name: 'Fabiano Caruana', title: 'Grandmaster', country: 'USA', rating: '2804', trend: '+1', initials: 'FC', color: 'blue' },
    { rank: 3, name: 'Hikaru Nakamura', title: 'Grandmaster', country: 'USA', rating: '2802', trend: '—', initials: 'HN', color: 'rose' },
    { rank: 4, name: 'Arjun Erigaisi', title: 'Grandmaster', country: 'IND', rating: '2778', trend: '+3', initials: 'AE', color: 'green' },
    { rank: 5, name: 'Alireza Firouzja', title: 'Grandmaster', country: 'FRA', rating: '2777', trend: '−1', initials: 'AF', color: 'purple' },
  ],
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
