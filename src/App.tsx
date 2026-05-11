import { useEffect, useState } from 'react'
import {
  createTodo,
  deleteTodo,
  fetchTodos,
  TODOS_API_BASE,
  updateTodo,
  type Todo,
} from './api/todos'
import './App.css'

function App() {
  const [todos, setTodos] = useState<Todo[]>([])
  const [newTitle, setNewTitle] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editDraft, setEditDraft] = useState('')
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    async function loadInitial() {
      try {
        const list = await fetchTodos()
        if (!cancelled) {
          setTodos(list)
          setError(null)
        }
      } catch (e) {
        if (!cancelled) {
          setError(
            e instanceof Error ? e.message : '목록을 불러오지 못했습니다.',
          )
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    void loadInitial()
    return () => {
      cancelled = true
    }
  }, [])

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    const title = newTitle.trim()
    if (!title) return
    setError(null)
    try {
      const created = await createTodo(title)
      setTodos((prev) => [created, ...prev])
      setNewTitle('')
    } catch (err) {
      setError(err instanceof Error ? err.message : '추가하지 못했습니다.')
    }
  }

  function startEdit(todo: Todo) {
    setEditingId(todo._id)
    setEditDraft(todo.title)
  }

  function cancelEdit() {
    setEditingId(null)
    setEditDraft('')
  }

  async function saveEdit(id: string) {
    const title = editDraft.trim()
    if (!title) return
    setBusyId(id)
    setError(null)
    try {
      const updated = await updateTodo(id, title)
      setTodos((prev) =>
        prev.map((t) => (t._id === updated._id ? updated : t)),
      )
      cancelEdit()
    } catch (err) {
      setError(err instanceof Error ? err.message : '수정하지 못했습니다.')
    } finally {
      setBusyId(null)
    }
  }

  async function handleDelete(id: string) {
    setBusyId(id)
    setError(null)
    try {
      await deleteTodo(id)
      setTodos((prev) => prev.filter((t) => t._id !== id))
      if (editingId === id) cancelEdit()
    } catch (err) {
      setError(err instanceof Error ? err.message : '삭제하지 못했습니다.')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>할 일</h1>
        <p className="hint">
          REST API: {TODOS_API_BASE} — Atlas·Mongo는 백엔드 .env의 MONGODB_URI만 사용합니다.
          포트 기본 5001은 todo-backend와 동일합니다(macOS에서 5000은 AirPlay과 충돌 가능).
        </p>
      </header>

      {error ? (
        <div className="banner banner-error" role="alert">
          {error}
        </div>
      ) : null}

      <form className="add-form" onSubmit={handleAdd}>
        <label htmlFor="new-todo" className="sr-only">
          새 할 일
        </label>
        <input
          id="new-todo"
          type="text"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="할 일을 입력하세요"
          autoComplete="off"
        />
        <button type="submit">추가</button>
      </form>

      {loading ? (
        <p className="muted">불러오는 중…</p>
      ) : todos.length === 0 ? (
        <p className="muted">등록된 할 일이 없습니다.</p>
      ) : (
        <ul className="todo-list">
          {todos.map((todo) => {
            const isEditing = editingId === todo._id
            const busy = busyId === todo._id
            return (
              <li key={todo._id} className="todo-item">
                {isEditing ? (
                  <>
                    <label htmlFor={`edit-${todo._id}`} className="sr-only">
                      할 일 수정
                    </label>
                    <input
                      id={`edit-${todo._id}`}
                      type="text"
                      value={editDraft}
                      onChange={(e) => setEditDraft(e.target.value)}
                      disabled={busy}
                    />
                    <div className="todo-actions">
                      <button
                        type="button"
                        onClick={() => void saveEdit(todo._id)}
                        disabled={busy || !editDraft.trim()}
                      >
                        저장
                      </button>
                      <button
                        type="button"
                        className="secondary"
                        onClick={cancelEdit}
                        disabled={busy}
                      >
                        취소
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <span className="todo-title">{todo.title}</span>
                    <div className="todo-actions">
                      <button
                        type="button"
                        onClick={() => startEdit(todo)}
                        disabled={busyId !== null}
                      >
                        수정
                      </button>
                      <button
                        type="button"
                        className="danger"
                        onClick={() => void handleDelete(todo._id)}
                        disabled={busyId !== null}
                      >
                        삭제
                      </button>
                    </div>
                  </>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

export default App
