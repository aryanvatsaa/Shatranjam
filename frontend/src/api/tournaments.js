import axios from 'axios'

export async function fetchTournaments(signal) {
  const response = await axios.get('/api/tournaments', { signal })
  return response.data
}

export async function fetchTournament(id, signal) {
  const response = await axios.get(`/api/tournaments/${encodeURIComponent(id)}`, { signal })
  return response.data
}
