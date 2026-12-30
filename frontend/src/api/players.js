import axios from 'axios'

export async function fetchPlayerProfile(source, playerId, signal) {
  const response = await axios.get(
    `/api/players/${encodeURIComponent(source)}/${encodeURIComponent(playerId)}`,
    { signal },
  )
  return response.data
}
