import axios from 'axios'

export async function fetchNews(signal) {
  const response = await axios.get('/api/news', { signal })
  return response.data
}
