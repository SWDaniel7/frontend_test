// Express Todo REST API와 통신하는 fetch 래퍼

export type Todo = {
  _id: string
  title: string
  createdAt?: string
  updatedAt?: string
}

function resolveApiBase(): string {
  const fromEnv = import.meta.env.VITE_API_BASE_URL
  if (fromEnv) return fromEnv.replace(/\/$/, '')

  // 로컬에서는 Vite 프록시(/todos → localhost:5000)로 동일 출처 요청 → 403/CORS 완화
  if (import.meta.env.DEV) return '/todos'
  if (typeof window !== 'undefined') {
    const { hostname } = window.location
    if (hostname === 'localhost' || hostname === '127.0.0.1') return '/todos'
  }

  return 'http://localhost:5000/todos'
}

const baseUrl = resolveApiBase()

async function parseResponse<T>(res: Response): Promise<T> {
  const data: unknown = await res.json().catch(() => ({}))
  if (!res.ok) {
    const message =
      typeof data === 'object' &&
      data !== null &&
      'message' in data &&
      typeof (data as { message: unknown }).message === 'string'
        ? (data as { message: string }).message
        : '요청에 실패했습니다.'
    throw new Error(message)
  }
  return data as T
}

export async function fetchTodos(): Promise<Todo[]> {
  const res = await fetch(baseUrl)
  return parseResponse<Todo[]>(res)
}

export async function createTodo(title: string): Promise<Todo> {
  const res = await fetch(baseUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title }),
  })
  return parseResponse<Todo>(res)
}

export async function updateTodo(id: string, title: string): Promise<Todo> {
  const res = await fetch(`${baseUrl}/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title }),
  })
  return parseResponse<Todo>(res)
}

export async function deleteTodo(id: string): Promise<void> {
  const res = await fetch(`${baseUrl}/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  })
  await parseResponse<Todo>(res)
}
