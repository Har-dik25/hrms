import { useEffect, useState } from 'react'
import api from './axios'
import { errorMessage } from '../utils/format'

export function useData(path) {
  const [state, setState] = useState({})
  const [version, setVersion] = useState(0)
  const key = path + ':' + version
  useEffect(() => {
    if (!path) return
    const controller = new AbortController()
    api.get(path, { signal: controller.signal }).then(({ data }) => {
      if (!controller.signal.aborted) setState({ key, data })
    }).catch(error => {
      if (!controller.signal.aborted) setState({ key, error: errorMessage(error) })
    })
    return () => controller.abort()
  }, [key, path])
  return {
    ...(state.key === key ? state : {}),
    loading: Boolean(path && state.key !== key),
    reload: () => setVersion(n => n + 1),
  }
}
