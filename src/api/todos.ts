// Express Todo REST API와 통신하는 fetch 래퍼

export type Todo = {
  _id: string
  title: string
  createdAt?: string
  updatedAt?: string
}

// macOS는 5000이 AirPlay에 점유되는 경우가 많아, todo-backend 기본 포트(5001)와 맞춤
// MongoDB(27017, Atlas 등)는 백엔드만 연결 — 프론트는 이 HTTP 주소만 사용
// 개발(vite dev): 같은 출처 `/api/todos` → vite.config 프록시 → localhost:5001/todos
// 배포 시에는 VITE_API_BASE_URL 또는 아래 절대 URL 사용
export const TODOS_API_BASE =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '') ||
  (import.meta.env.DEV ? '/api/todos' : 'http://localhost:5001/todos')

const baseUrl = TODOS_API_BASE

async function parseResponse<T>(res: Response): Promise<T> {
  const data: unknown = await res.json().catch(() => ({}))
  if (!res.ok) {
    let message = '요청에 실패했습니다.'
    if (typeof data === 'object' && data !== null) {
      const o = data as Record<string, unknown>
      const parts: string[] = []
      if (typeof o.message === 'string' && o.message.trim()) {
        parts.push(o.message.trim())
      }
      if (typeof o.detail === 'string' && o.detail.trim()) {
        parts.push(o.detail.trim())
      }
      if (typeof o.cause === 'string' && o.cause.trim()) {
        parts.push(o.cause.trim())
      }
      if (typeof o.atlasHint === 'string' && o.atlasHint.trim()) {
        parts.push(o.atlasHint.trim())
      }
      if (typeof o.errorName === 'string') {
        parts.push(`(${o.errorName})`)
      }
      if (o.errorCode != null && o.errorCode !== '') {
        parts.push(`code:${String(o.errorCode)}`)
      }
      if (parts.length) message = parts.join(' ')
    }
    throw new Error(message)
  }
  return data as T
}

/** Atlas 첫 연결·DNS·프록시까지 합치면 15초를 넘기는 경우가 있어 여유 있게 둠 */
const FETCH_TIMEOUT_MS = 90_000

function fetchWithOptionalTimeout(
  input: string,
  init?: RequestInit,
): Promise<Response> {
  const signal =
    typeof AbortSignal !== 'undefined' && 'timeout' in AbortSignal
      ? AbortSignal.timeout(FETCH_TIMEOUT_MS)
      : undefined
  return fetch(input, signal ? { ...init, signal } : init)
}

export async function fetchTodos(): Promise<Todo[]> {
  const res = await fetchWithOptionalTimeout(baseUrl)
  return parseResponse<Todo[]>(res)
}

export async function createTodo(title: string): Promise<Todo> {
  const res = await fetchWithOptionalTimeout(baseUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title }),
  })
  return parseResponse<Todo>(res)
}

export async function updateTodo(id: string, title: string): Promise<Todo> {
  const res = await fetchWithOptionalTimeout(
    `${baseUrl}/${encodeURIComponent(id)}`,
    {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title }),
    },
  )
  return parseResponse<Todo>(res)
}

export async function deleteTodo(id: string): Promise<void> {
  const res = await fetchWithOptionalTimeout(
    `${baseUrl}/${encodeURIComponent(id)}`,
    {
      method: 'DELETE',
    },
  )
  await parseResponse<Todo>(res)
}
