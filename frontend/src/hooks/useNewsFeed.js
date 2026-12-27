import { useEffect, useState } from 'react'
import axios from 'axios'
import { fetchNews } from '../api/news'

export function useNewsFeed() {
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState({ attempt: 0, status: 'loading', feed: null })

  useEffect(() => {
    const controller = new AbortController()

    fetchNews(controller.signal)
      .then((feed) => setResult({ attempt, status: 'success', feed }))
      .catch((requestError) => {
        if (!controller.signal.aborted && !axios.isCancel(requestError)) {
          setResult({ attempt, status: 'error', feed: null })
        }
      })

    return () => controller.abort()
  }, [attempt])

  return {
    feed: result.feed,
    loading: result.attempt !== attempt || result.status === 'loading',
    error: result.attempt === attempt && result.status === 'error',
    retry: () => setAttempt((current) => current + 1),
  }
}
