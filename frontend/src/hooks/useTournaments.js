import { useEffect, useState } from 'react'
import axios from 'axios'
import { fetchTournament, fetchTournaments } from '../api/tournaments'

function useTournamentRequest(id) {
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState({
    attempt: 0,
    status: 'loading',
    data: null,
    errorStatus: null,
  })

  useEffect(() => {
    const controller = new AbortController()
    const request = id
      ? fetchTournament(id, controller.signal)
      : fetchTournaments(controller.signal)

    request
      .then((data) => setResult({ attempt, status: 'success', data, errorStatus: null }))
      .catch((requestError) => {
        if (!controller.signal.aborted && !axios.isCancel(requestError)) {
          setResult({
            attempt,
            status: 'error',
            data: null,
            errorStatus: requestError.response?.status ?? null,
          })
        }
      })

    return () => controller.abort()
  }, [attempt, id])

  return {
    data: result.data,
    notFound: result.attempt === attempt && result.errorStatus === 404,
    loading: result.attempt !== attempt || result.status === 'loading',
    error: result.attempt === attempt && result.status === 'error',
    retry: () => setAttempt((current) => current + 1),
  }
}

export function useTournamentFeed() {
  return useTournamentRequest(null)
}

export function useTournamentDetails(id) {
  return useTournamentRequest(id)
}
