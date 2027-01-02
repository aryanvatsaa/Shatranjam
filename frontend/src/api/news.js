import { apiClient } from './apiClient'

export async function fetchNews(signal) {
  const response = await apiClient.get('/api/news', { signal })
  return response.data
}
