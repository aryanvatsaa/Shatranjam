import { apiClient } from './apiClient'

export async function fetchPlayerProfile(source, playerId, signal) {
  const response = await apiClient.get(
    `/api/players/${encodeURIComponent(source)}/${encodeURIComponent(playerId)}`,
    { signal },
  )
  return response.data
}
