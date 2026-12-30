import { useEffect, useState } from 'react'
import axios from 'axios'
import { fetchPlayerProfile } from '../api/players'

export function usePlayerProfile(source, playerId) {
  const [attempt, setAttempt] = useState(0)
  const key = `${source}:${playerId}:${attempt}`
  const [result, setResult] = useState({ key: null, status: 'loading', data: null, error: null })

  useEffect(() => {
    const controller = new AbortController()

    fetchPlayerProfile(source, playerId, controller.signal)
      .then((data) => setResult({ key, status: 'success', data, error: null }))
      .catch((requestError) => {
        if (!controller.signal.aborted && !axios.isCancel(requestError)) {
          setResult({ key, status: 'error', data: null, error: requestError })
        }
      })

    return () => controller.abort()
  }, [attempt, key, playerId, source])

  return {
    profile: result.key === key ? result.data : null,
    loading: result.key !== key || result.status === 'loading',
    error: result.key === key && result.status === 'error' ? result.error : null,
    retry: () => setAttempt((current) => current + 1),
  }
}
