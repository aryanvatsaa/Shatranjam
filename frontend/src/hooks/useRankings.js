import { useEffect, useState } from 'react'
import axios from 'axios'
import { fetchRankingHistory, fetchRankings } from '../api/rankings'

export function useRankings(source, format, limit) {
  const [attempt, setAttempt] = useState(0)
  const key = `${source}:${format}:${limit}:${attempt}`
  const [result, setResult] = useState({ key: null, status: 'loading', data: null })

  useEffect(() => {
    const controller = new AbortController()

    fetchRankings(source, format, limit, controller.signal)
      .then((data) => setResult({ key, status: 'success', data }))
      .catch((requestError) => {
        if (!controller.signal.aborted && !axios.isCancel(requestError)) {
          setResult({ key, status: 'error', data: null })
        }
      })

    return () => controller.abort()
  }, [attempt, format, key, limit, source])

  return {
    ranking: result.key === key ? result.data : null,
    loading: result.key !== key || result.status === 'loading',
    error: result.key === key && result.status === 'error',
    retry: () => setAttempt((current) => current + 1),
  }
}

export function useRankingHistory(source, format, players) {
  const [attempt, setAttempt] = useState(0)
  const playerKey = players.join(',')
  const key = `${source}:${format}:${playerKey}:${attempt}`
  const [result, setResult] = useState({ key: null, status: 'idle', data: null })

  useEffect(() => {
    if (!players.length || source !== 'lichess') {
      return undefined
    }

    const controller = new AbortController()

    fetchRankingHistory(source, format, players, controller.signal)
      .then((data) => setResult({ key, status: 'success', data }))
      .catch((requestError) => {
        if (!controller.signal.aborted && !axios.isCancel(requestError)) {
          setResult({ key, status: 'error', data: null })
        }
      })

    return () => controller.abort()
  }, [attempt, format, key, playerKey, players, source])

  return {
    history: result.key === key ? result.data : null,
    loading: source === 'lichess'
      && players.length > 0
      && (result.key !== key || result.status === 'loading'),
    error: result.key === key && result.status === 'error',
    retry: () => setAttempt((current) => current + 1),
  }
}
