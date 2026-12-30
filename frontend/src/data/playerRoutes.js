export function playerProfilePath(source, profileUrl) {
  if (!profileUrl) return null
  const patterns = {
    fide: /\/profile\/(\d+)(?:\/|$)/,
    lichess: /\/@\/([^/?#]+)/,
    chesscom: /\/member\/([^/?#]+)/,
  }
  const match = patterns[source] && profileUrl.match(patterns[source])
  if (!match) return null

  try {
    return `/players/${source}/${encodeURIComponent(decodeURIComponent(match[1]))}`
  } catch (error) {
    if (error instanceof URIError) return null
    throw error
  }
}
