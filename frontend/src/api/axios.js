import axios from 'axios'
import { supabase } from './supabase'

const api = axios.create({ baseURL: '/api', timeout: 30000 })

api.interceptors.request.use(async config => {
  // The first session request can wake a sleeping Render instance.
  if (config.url === '/session') config.timeout = 90000
  const result = await supabase?.auth.getSession()
  const token = result?.data.session?.access_token
  if (!token) throw new Error('Sign in required')
  config.headers.Authorization = 'Bearer ' + token
  return config
})

api.interceptors.response.use(response => response, async error => {
  if (error.response?.status === 401) await supabase.auth.signOut({ scope: 'local' })
  throw error
})

export default api
