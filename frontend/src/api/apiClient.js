import axios from 'axios'

const configuredApiBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim()
const apiBaseUrl = configuredApiBaseUrl?.replace(/\/+$/, '')

if (import.meta.env.PROD && !apiBaseUrl) {
  throw new Error('VITE_API_BASE_URL must be set for production builds.')
}

export const apiClient = axios.create({
  baseURL: apiBaseUrl || undefined,
})
