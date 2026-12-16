import axios from 'axios'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'

export const api = axios.create({ baseURL: '/api', timeout: 90000 })
export const message = (error) =>
  error.response?.data?.message || 'Could not reach CampusMeet. Check your connection and try again.'

api.interceptors.request.use((config) => {
  const session = JSON.parse(sessionStorage.getItem('campusmeet'))
  if (session && !config.url.startsWith('/auth/'))
    config.headers.Authorization = 'Bearer ' + session.token
  return config
})
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && error.config.headers.Authorization) {
      window.dispatchEvent(new Event('session-expired'))
    }
    return Promise.reject(error)
  },
)

export function useData(url) {
  const [version, setVersion] = useState(0)
  const [result, setResult] = useState({})
  const refresh = () => setVersion((n) => n + 1)
  useEffect(() => {
    const controller = new AbortController()
    setResult({})
    api
      .get(url, { signal: controller.signal })
      .then(({ data }) => setResult({ data }))
      .catch((error) => {
        if (!axios.isCancel(error)) setResult({ error: message(error) })
      })
    return () => controller.abort()
  }, [url, version])
  return { ...result, refresh }
}

export function useAction() {
  const [busy, setBusy] = useState(false)
  async function run(action, onError) {
    if (busy) return
    setBusy(true)
    try {
      await action()
    } catch (error) {
      if (onError) onError(message(error))
      else toast.error(message(error))
    } finally {
      setBusy(false)
    }
  }
  return { busy, run }
}
