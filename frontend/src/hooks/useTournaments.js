import { useEffect, useState } from 'react'
import axios from 'axios'
import { fetchTournament, fetchTournaments } from '../api/tournaments'

function useTournamentRequest(id, enabled = true) {
  const [attempt, setAttempt] = useState(0)
  const key = `${id ?? 'feed'}:${attempt}`
  const [result, setResult] = useState({
    key: null,
    status: 'loading',
    data: null,
    errorStatus: null,
  })

  useEffect(() => {
    if (!enabled) return undefined

    const controller = new AbortController()
    const request = id
      ? fetchTournament(id, controller.signal)
      : fetchTournaments(controller.signal)

    request
      .then((data) => setResult({ key, status: 'success', data, errorStatus: null }))
      .catch((requestError) => {
        if (!controller.signal.aborted && !axios.isCancel(requestError)) {
          setResult({
            key,
            status: 'error',
            data: null,
            errorStatus: requestError.response?.status ?? null,
          })
        }
      })

    return () => controller.abort()
  }, [attempt, enabled, id, key])

  return {
    data: enabled && result.key === key ? result.data : null,
    notFound: enabled && result.key === key && result.errorStatus === 404,
    loading: enabled && (result.key !== key || result.status === 'loading'),
    error: enabled && result.key === key && result.status === 'error',
    retry: () => setAttempt((current) => current + 1),
  }
}

export function useTournamentFeed() {
  return useTournamentRequest(null)
}

export function useTournamentDetails(id) {
  return useTournamentRequest(id, Boolean(id))
}
