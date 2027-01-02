import { apiClient } from './apiClient'

export async function fetchRankings(source, format, limit, signal) {
  const response = await apiClient.get('/api/rankings', {
    params: { source, format, limit },
    signal,
  })
  return response.data
}

export async function fetchRankingHistory(source, format, players, signal) {
  const params = new URLSearchParams({ source, format })
  players.forEach((player) => params.append('players', player))
  const response = await apiClient.get(`/api/rankings/history?${params.toString()}`, { signal })
  return response.data
}
