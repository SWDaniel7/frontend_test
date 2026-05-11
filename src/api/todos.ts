// Express Todo REST API와 통신하는 fetch 래퍼

export type Todo = {
  _id: string
  title: string
  createdAt?: string
  updatedAt?: string
}

// macOS는 5000이 AirPlay에 점유되는 경우가 많아, todo-backend 기본 포트(5001)와 맞춤
// MongoDB(27017, Atlas 등)는 백엔드만 연결 — 프론트는 이 HTTP 주소만 사용
export const TODOS_API_BASE =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '') ||
  'http://localhost:5001/todos'

const baseUrl = TODOS_API_BASE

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
