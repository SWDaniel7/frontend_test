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
  const [adding, setAdding] = useState(false)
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
        // Strict Mode 첫 마운트 해제 시 cancelled=true 가 되어 여기를 건너뛰면 "불러오는 중"에 멈출 수 있음
        setLoading(false)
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
    setAdding(true)
    try {
      const created = await createTodo(title)
      setTodos((prev) => [created, ...prev])
      setNewTitle('')
    } catch (err) {
      setError(err instanceof Error ? err.message : '추가하지 못했습니다.')
    } finally {
      setAdding(false)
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
          REST API: {TODOS_API_BASE}
          {import.meta.env.VITE_API_BASE_URL?.trim()
            ? ' — `.env`의 `VITE_API_BASE_URL`로 요청합니다.'
            : import.meta.env.DEV
              ? ' — 개발 기본: `/api/todos` → Vite 프록시 → `localhost:5001`. 배포 주소를 쓰려면 `.env`에 `VITE_API_BASE_URL`을 넣으세요.'
              : ' — 프로덕션에서 `.env`의 `VITE_API_BASE_URL`이 없으면 코드 기본값을 씁니다.'}
        </p>
      </header>

      {error ? (
        <div className="banner banner-error" role="alert">
          {error}
        </div>
      ) : null}

      {error && !loading ? (
        <p className="muted form-hint-after-error">
          목록 조회만 실패한 경우입니다. 아래에 입력한 뒤 추가 버튼을 누르면 같은 서버로 다시 요청됩니다.
        </p>
      ) : null}

      <form
        className="add-form"
        onSubmit={handleAdd}
        aria-busy={adding}
      >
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
          disabled={adding}
        />
        <button type="submit" disabled={adding}>
          {adding ? '추가 중…' : '추가'}
        </button>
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
