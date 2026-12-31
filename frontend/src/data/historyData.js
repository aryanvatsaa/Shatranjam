const championshipHistory = {
  label: 'World Chess Championship history',
  url: 'https://en.wikipedia.org/wiki/World_Chess_Championships',
}

export const championshipMatches = [
  {
    year: 2024,
    titleHolder: 'Ding Liren',
    challenger: 'Gukesh Dommaraju',
    matchup: 'Ding Liren vs Gukesh Dommaraju',
    score: '6½–7½',
    winner: 'Gukesh Dommaraju',
    gamesPlayed: 14,
    result: 'Gukesh won the match 7½–6½.',
    detail: 'Gukesh became the youngest undisputed open-category champion.',
    sources: [
      { label: '2024 championship match', url: 'https://en.wikipedia.org/wiki/World_Chess_Championship_2024' },
      { label: 'FIDE World Championship', url: 'https://worldchampionship.fide.com/' },
    ],
  },
  {
    year: 2023,
    titleHolder: null,
    challenger: null,
    matchup: 'Ding Liren vs Ian Nepomniachtchi',
    score: '7–7; 2½–1½ rapid',
    winner: 'Ding Liren',
    gamesPlayed: 18,
    result: 'Ding won the rapid playoff after the classical match was tied.',
    detail: 'The title was decided in a rapid-play tiebreak.',
    sources: [
      { label: '2023 championship match', url: 'https://en.wikipedia.org/wiki/World_Chess_Championship_2023' },
      championshipHistory,
    ],
  },
  {
    year: 2021,
    titleHolder: 'Magnus Carlsen',
    challenger: 'Ian Nepomniachtchi',
    score: '7½–3½',
    winner: 'Magnus Carlsen',
    gamesPlayed: 11,
    result: 'Carlsen won the match 7½–3½.',
    detail: 'The match ended after Game 11.',
    sources: [
      { label: '2021 championship match', url: 'https://en.wikipedia.org/wiki/World_Chess_Championship_2021' },
      championshipHistory,
    ],
  },
  {
    year: 2018,
    titleHolder: 'Magnus Carlsen',
    challenger: 'Fabiano Caruana',
    score: '6–6; 3–0 rapid',
    winner: 'Magnus Carlsen',
    gamesPlayed: 15,
    result: 'Carlsen retained the title in the rapid playoff.',
    detail: 'All 12 classical games were drawn before the playoff.',
    sources: [
      { label: '2018 championship match', url: 'https://en.wikipedia.org/wiki/World_Chess_Championship_2018' },
      championshipHistory,
    ],
  },
  {
    year: 2016,
    titleHolder: 'Magnus Carlsen',
    challenger: 'Sergey Karjakin',
    score: '6–6; 3–1 rapid',
    winner: 'Magnus Carlsen',
    gamesPlayed: 16,
    result: 'Carlsen retained the title in the rapid playoff.',
    detail: 'The 12-game classical match was tied.',
    sources: [
      { label: '2016 championship match', url: 'https://en.wikipedia.org/wiki/World_Chess_Championship_2016' },
      championshipHistory,
    ],
  },
  {
    year: 2014,
    titleHolder: 'Magnus Carlsen',
    challenger: 'Viswanathan Anand',
    score: '6½–4½',
    winner: 'Magnus Carlsen',
    gamesPlayed: 11,
    result: 'Carlsen retained the title 6½–4½.',
    detail: 'The match ended in Game 11.',
    sources: [
      { label: '2014 championship match', url: 'https://en.wikipedia.org/wiki/World_Chess_Championship_2014' },
      championshipHistory,
    ],
  },
  {
    year: 2013,
    titleHolder: 'Viswanathan Anand',
    challenger: 'Magnus Carlsen',
    matchup: 'Viswanathan Anand vs Magnus Carlsen',
    score: '3½–6½',
    winner: 'Magnus Carlsen',
    gamesPlayed: 10,
    result: 'Carlsen won his first world title 6½–3½.',
    detail: 'The match ended in Game 10.',
    sources: [
      { label: '2013 championship match', url: 'https://en.wikipedia.org/wiki/World_Chess_Championship_2013' },
      championshipHistory,
    ],
  },
  {
    year: 2008,
    titleHolder: 'Vladimir Kramnik',
    challenger: 'Viswanathan Anand',
    matchup: 'Vladimir Kramnik vs Viswanathan Anand',
    score: '4½–6½',
    winner: 'Viswanathan Anand',
    gamesPlayed: 11,
    result: 'Anand won the match 6½–4½.',
    detail: 'Anand successfully defended the title.',
    sources: [
      { label: '2008 championship match', url: 'https://en.wikipedia.org/wiki/World_Chess_Championship_2008' },
      championshipHistory,
    ],
  },
  {
    year: 2000,
    titleHolder: 'Garry Kasparov',
    challenger: 'Vladimir Kramnik',
    matchup: 'Garry Kasparov vs Vladimir Kramnik',
    score: '6½–8½',
    winner: 'Vladimir Kramnik',
    gamesPlayed: 15,
    result: 'Kramnik won the match 8½–6½.',
    detail: 'Kramnik became champion by defeating the defending champion.',
    sources: [
      { label: '2000 championship match', url: 'https://en.wikipedia.org/wiki/Classical_World_Chess_Championship_2000' },
      championshipHistory,
    ],
  },
  {
    year: 1972,
    titleHolder: 'Boris Spassky',
    challenger: 'Bobby Fischer',
    matchup: 'Boris Spassky vs Bobby Fischer',
    score: '8½–12½',
    winner: 'Bobby Fischer',
    gamesPlayed: 21,
    result: 'Fischer won the match 12½–8½.',
    detail: 'Fischer became the first American to win the undisputed title.',
    sources: [
      { label: '1972 championship match', url: 'https://en.wikipedia.org/wiki/World_Chess_Championship_1972' },
      championshipHistory,
    ],
  },
  {
    year: 1921,
    titleHolder: 'Emanuel Lasker',
    challenger: 'José Raúl Capablanca',
    matchup: 'Emanuel Lasker vs José Raúl Capablanca',
    score: '5–9',
    winner: 'José Raúl Capablanca',
    gamesPlayed: 14,
    result: 'Capablanca won the match 9–5.',
    detail: 'Capablanca took the title from Lasker.',
    sources: [
      { label: '1921 championship match', url: 'https://en.wikipedia.org/wiki/World_Chess_Championship_1921' },
      championshipHistory,
    ],
  },
  {
    year: 1894,
    titleHolder: 'Wilhelm Steinitz',
    challenger: 'Emanuel Lasker',
    matchup: 'Wilhelm Steinitz vs Emanuel Lasker',
    score: '5–10',
    winner: 'Emanuel Lasker',
    gamesPlayed: 19,
    result: 'Lasker won the match 10–5.',
    detail: 'Lasker succeeded Steinitz as champion.',
    sources: [
      { label: '1894 championship match', url: 'https://en.wikipedia.org/wiki/World_Chess_Championship_1894' },
      championshipHistory,
    ],
  },
  {
    year: 1886,
    titleHolder: null,
    challenger: 'Johannes Zukertort',
    matchup: 'Wilhelm Steinitz vs Johannes Zukertort',
    score: '10–5',
    winner: 'Wilhelm Steinitz',
    gamesPlayed: 20,
    result: 'Steinitz won the match 10–5.',
    detail: 'This match is generally recognized as the first official world championship.',
    sources: [
      { label: '1886 championship match', url: 'https://en.wikipedia.org/wiki/World_Chess_Championship_1886' },
      championshipHistory,
    ],
  },
]

export const historicalGames = [
  {
    id: 'gukesh-ding-2024-game-14',
    title: 'The title-clinching final game',
    white: 'Ding Liren',
    black: 'Gukesh Dommaraju',
    year: 2024,
    event: 'World Championship Match · Game 14',
    result: '0–1',
    category: 'World Championship',
    summary: 'Gukesh won with Black in the final game to become world champion.',
    source: { label: '2024 championship match', url: 'https://en.wikipedia.org/wiki/World_Chess_Championship_2024' },
    pgnSource: { label: 'PGN Mentor · 2024 World Championship PGN', url: 'https://www.pgnmentor.com/events/WorldChamp2024.pgn' },
    pgn: `[Event "World Chess Championship"]
[Site "Singapore"]
[Date "2024.12.12"]
[Round "14"]
[White "Ding Liren"]
[Black "Gukesh Dommaraju"]
[Result "0-1"]

1. Nf3 d5 2. g3 c5 3. Bg2 Nc6 4. d4 e6 5. O-O cxd4 6. Nxd4 Nge7 7. c4 Nxd4
8. Qxd4 Nc6 9. Qd1 d4 10. e3 Bc5 11. exd4 Bxd4 12. Nc3 O-O 13. Nb5 Bb6
14. b3 a6 15. Nc3 Bd4 16. Bb2 e5 17. Qd2 Be6 18. Nd5 b5 19. cxb5 axb5
20. Nf4 exf4 21. Bxc6 Bxb2 22. Qxb2 Rb8 23. Rfd1 Qb6 24. Bf3 fxg3
25. hxg3 b4 26. a4 bxa3 27. Rxa3 g6 28. Qd4 Qb5 29. b4 Qxb4 30. Qxb4 Rxb4
31. Ra8 Rxa8 32. Bxa8 g5 33. Bd5 Bf5 34. Rc1 Kg7 35. Rc7 Bg6 36. Rc4 Rb1+
37. Kg2 Re1 38. Rb4 h5 39. Ra4 Re5 40. Bf3 Kh6 41. Kg1 Re6 42. Rc4 g4
43. Bd5 Rd6 44. Bb7 Kg5 45. f3 f5 46. fxg4 hxg4 47. Rb4 Bf7 48. Kf2 Rd2+
49. Kg1 Kf6 50. Rb6+ Kg5 51. Rb4 Be6 52. Ra4 Rb2 53. Ba8 Kf6 54. Rf4 Ke5
55. Rf2 Rxf2 56. Kxf2 Bd5 57. Bxd5 Kxd5 58. Ke3 Ke5 0-1`,
  },
  {
    id: 'fischer-spassky-1972-game-6',
    title: 'Fischer–Spassky, Game 6',
    white: 'Bobby Fischer',
    black: 'Boris Spassky',
    year: 1972,
    event: 'World Championship Match · Game 6',
    result: '1–0',
    category: 'World Championship',
    summary: 'Fischer’s celebrated win in the Reykjavik match.',
    source: { label: '1972 championship match', url: 'https://en.wikipedia.org/wiki/World_Chess_Championship_1972' },
    pgnSource: { label: 'PGN Mentor · 1972 World Championship PGN', url: 'https://www.pgnmentor.com/events/WorldChamp1972.pgn' },
    pgn: `[Event "World Championship Match"]
[Site "Reykjavik"]
[Date "1972.07.23"]
[Round "6"]
[White "Bobby Fischer"]
[Black "Boris Spassky"]
[Result "1-0"]

1. c4 e6 2. Nf3 d5 3. d4 Nf6 4. Nc3 Be7 5. Bg5 O-O 6. e3 h6 7. Bh4 b6
8. cxd5 Nxd5 9. Bxe7 Qxe7 10. Nxd5 exd5 11. Rc1 Be6 12. Qa4 c5 13. Qa3 Rc8
14. Bb5 a6 15. dxc5 bxc5 16. O-O Ra7 17. Be2 Nd7 18. Nd4 Qf8 19. Nxe6 fxe6
20. e4 d4 21. f4 Qe7 22. e5 Rb8 23. Bc4 Kh8 24. Qh3 Nf8 25. b3 a5 26. f5 exf5
27. Rxf5 Nh7 28. Rcf1 Qd8 29. Qg3 Re7 30. h4 Rbb7 31. e6 Rbc7 32. Qe5 Qe8
33. a4 Qd8 34. R1f2 Qe8 35. R2f3 Qd8 36. Bd3 Qe8 37. Qe4 Nf6 38. Rxf6 gxf6
39. Rxf6 Kg8 40. Bc4 Kh8 41. Qf4 1-0`,
  },
  {
    id: 'morphy-opera-game',
    title: 'The Opera Game',
    white: 'Paul Morphy',
    black: 'Duke Karl / Count Isouard',
    year: 1858,
    event: 'Paris · informal consultation game',
    result: '1–0',
    category: 'Famous classic',
    summary: 'A famous short game played at the Paris Opera House.',
    source: { label: 'Opera Game', url: 'https://en.wikipedia.org/wiki/Opera_Game' },
    pgnSource: { label: 'PGN Mentor · Paul Morphy games', url: 'https://www.pgnmentor.com/players/Morphy/' },
    pgn: `[Event "Opera Game"]
[Site "Paris"]
[Date "1858.??.??"]
[Round "?"]
[White "Paul Morphy"]
[Black "Duke Karl / Count Isouard"]
[Result "1-0"]

1. e4 e5 2. Nf3 d6 3. d4 Bg4 4. dxe5 Bxf3 5. Qxf3 dxe5 6. Bc4 Nf6
7. Qb3 Qe7 8. Nc3 c6 9. Bg5 b5 10. Nxb5 cxb5 11. Bxb5+ Nbd7 12. O-O-O Rd8
13. Rxd7 Rxd7 14. Rd1 Qe6 15. Bxd7+ Nxd7 16. Qb8+ Nxb8 17. Rd8# 1-0`,
  },
  {
    id: 'anderssen-immortal-game',
    title: 'The Immortal Game',
    white: 'Adolf Anderssen',
    black: 'Lionel Kieseritzky',
    year: 1851,
    event: 'London · informal game',
    result: '1–0',
    category: 'Famous classic',
    summary: 'Anderssen’s celebrated attacking game from the 1851 London tournament.',
    source: { label: 'Immortal Game', url: 'https://en.wikipedia.org/wiki/Immortal_Game' },
    pgnSource: { label: 'PGN Mentor · Adolf Anderssen games', url: 'https://www.pgnmentor.com/players/Anderssen/' },
    pgn: `[Event "The Immortal Game"]
[Site "London"]
[Date "1851.??.??"]
[Round "?"]
[White "Adolf Anderssen"]
[Black "Lionel Kieseritzky"]
[Result "1-0"]

1. e4 e5 2. f4 exf4 3. Bc4 Qh4+ 4. Kf1 b5 5. Bxb5 Nf6 6. Nf3 Qh6
7. d3 Nh5 8. Nh4 Qg5 9. Nf5 c6 10. g4 Nf6 11. Rg1 cxb5 12. h4 Qg6
13. h5 Qg5 14. Qf3 Ng8 15. Bxf4 Qf6 16. Nc3 Bc5 17. Nd5 Qxb2
18. Bd6 Bxg1 19. e5 Qxa1+ 20. Ke2 Na6 21. Nxg7+ Kd8 22. Qf6+ Nxf6
23. Be7# 1-0`,
  },
]

export const chessRecords = [
  {
    category: 'Youngest champion',
    title: 'Youngest undisputed open champion',
    subject: 'Gukesh Dommaraju',
    value: '18 years old',
    detail: 'Won the 2024 match against Ding Liren.',
    sources: [
      { label: '2024 championship match', url: 'https://en.wikipedia.org/wiki/World_Chess_Championship_2024' },
      { label: 'FIDE World Championship', url: 'https://worldchampionship.fide.com/' },
    ],
  },
  {
    category: 'Championship reign',
    title: 'Longest reign as world champion',
    subject: 'Emanuel Lasker',
    value: '27 years · 1894–1921',
    detail: 'Lasker held the title from his 1894 match win until Capablanca took it in 1921.',
    sources: [
      { label: 'World Chess Championship history', url: 'https://en.wikipedia.org/wiki/World_Chess_Championships' },
      { label: '1921 championship match', url: 'https://en.wikipedia.org/wiki/World_Chess_Championship_1921' },
    ],
  },
  {
    category: 'Major achievement',
    title: 'First recognized world champion',
    subject: 'Wilhelm Steinitz',
    value: '1886',
    detail: 'Defeated Johannes Zukertort in the match generally recognized as the first official world championship.',
    sources: [
      { label: '1886 championship match', url: 'https://en.wikipedia.org/wiki/World_Chess_Championship_1886' },
      { label: 'World Chess Championship history', url: 'https://en.wikipedia.org/wiki/World_Chess_Championships' },
    ],
  },
  {
    category: 'Rating record',
    title: 'Highest published FIDE rating',
    subject: 'Magnus Carlsen',
    value: '2882 · May 2014',
    detail: 'FIDE rating profile and historical chart.',
    sources: [
      { label: 'FIDE rating profile and chart', url: 'https://ratings.fide.com/profile/1503014/chart' },
    ],
  },
  {
    category: 'Winning streak',
    title: 'Consecutive wins in top-level competition',
    subject: 'Bobby Fischer',
    value: '20 consecutive wins · 1970–1971',
    detail: 'A widely cited winning streak across the 1970–71 Interzonal and Candidates cycle.',
    sources: [
      { label: 'Bobby Fischer biography', url: 'https://en.wikipedia.org/wiki/Bobby_Fischer' },
      { label: 'World Chess Championship history', url: 'https://en.wikipedia.org/wiki/World_Chess_Championships' },
    ],
  },
  {
    category: 'Famous rivalry',
    title: 'Five world-title matches',
    subject: 'Anatoly Karpov · Garry Kasparov',
    value: '1984–1990',
    detail: 'Their championship rivalry spanned five matches, including the unfinished 1984–85 contest.',
    sources: [
      { label: 'Kasparov–Karpov rivalry', url: 'https://en.wikipedia.org/wiki/Kasparov%E2%80%93Karpov_rivalry' },
    ],
  },
]
