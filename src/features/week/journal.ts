import { API_BASE_URL } from '../../shared/api/config'
import { change, seed, type State, type Change } from './model'

const key = 'staymotivation.week.demo.v1'
export class SessionExpired extends Error {}

async function api<T>(token: string, body?: object): Promise<T> {
  const response = await fetch(API_BASE_URL + '/weekly', {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
    cache: 'no-store',
  })
  if (response.status === 401) throw new SessionExpired('Сессия истекла. Войди снова.')
  if (!response.ok) throw new Error((await response.json()).message || 'Ошибка сервера')
  return response.json()
}
export async function read(token: string | null): Promise<State> {
  if (token) return api<State>(token)
  try {
    const json = localStorage.getItem(key)
    if (json) return JSON.parse(json)
  } catch {
    /* The example can still be viewed without browser storage. */
  }
  return seed()
}
export async function write(state: State, c: Change, day: number, token: string | null) {
  let id = Date.now()
  if (token) {
    const result = await api<{ id?: number }>(token, { ...c, day })
    id = result.id ?? 0
  }
  const next = change(state, c, day, id)
  if (!token) localStorage.setItem(key, JSON.stringify(next))
  return { next, id }
}
