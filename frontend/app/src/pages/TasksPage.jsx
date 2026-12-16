import { useEffect, useState } from 'react'

const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:8080'

function TasksPage() {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  // Starea formularului (pentru adaugare si editare)
  const [editingId, setEditingId] = useState(null)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState('Medie')
  const [status, setStatus] = useState('De facut')
  const [dueDate, setDueDate] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // Incarcare lista de task-uri din API
  const fetchTasks = async () => {
    setLoading(true)
    setError('')
    try {
      const response = await fetch(`${API_BASE}/api/tasks`)
      if (!response.ok) {
        throw new Error('Nu s-au putut incarca task-urile de pe server.')
      }
      const data = await response.json()
      setTasks(data)
    } catch (err) {
      setError(err.message || 'Eroare de conexiune la API.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTasks()
  }, [])

  const resetForm = () => {
    setEditingId(null)
    setTitle('')
    setDescription('')
    setPriority('Medie')
    setStatus('De facut')
    setDueDate('')
  }

  // Adaugare (POST) sau Modificare (PUT)
  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccessMsg('')

    if (!title.trim()) {
      setError('Titlul task-ului este obligatoriu.')
      return
    }

    setSubmitting(true)
    const isEditing = editingId !== null
    const url = isEditing ? `${API_BASE}/api/tasks/${editingId}` : `${API_BASE}/api/tasks`
    const method = isEditing ? 'PUT' : 'POST'

    try {
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          priority,
          status,
          dueDate: dueDate || null,
        }),
      })

      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.error || 'Eroare la salvarea task-ului.')
      }

      setSuccessMsg(
        isEditing
          ? 'Task-ul a fost modificat cu succes!'
          : 'Task-ul a fost adaugat cu succes!'
      )
      resetForm()
      await fetchTasks()
    } catch (err) {
      setError(err.message || 'A aparut o eroare la salvare.')
    } finally {
      setSubmitting(false)
    }
  }

  // Pregatire formular pentru editare
  const handleEdit = (task) => {
    setError('')
    setSuccessMsg('')
    setEditingId(task.id)
    setTitle(task.title)
    setDescription(task.description || '')
    setPriority(task.priority)
    setStatus(task.status)
    setDueDate(task.dueDate || '')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // Stergere task (DELETE)
  const handleDelete = async (id) => {
    if (!window.confirm('Sigur doresti sa stergi acest task?')) return

    setError('')
    setSuccessMsg('')
    try {
      const response = await fetch(`${API_BASE}/api/tasks/${id}`, {
        method: 'DELETE',
      })
      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.error || 'Nu s-a putut sterge task-ul.')
      }
      setSuccessMsg('Task-ul a fost sters cu succes!')
      if (editingId === id) {
        resetForm()
      }
      await fetchTasks()
    } catch (err) {
      setError(err.message || 'Eroare la stergere.')
    }
  }

  const badgeStyle = (type, value) => {
    const base = {
      display: 'inline-block',
      padding: '3px 10px',
      borderRadius: '12px',
      fontSize: '0.85rem',
      fontWeight: '600',
      marginRight: '8px',
    }
    if (type === 'priority') {
      if (value === 'Ridicata') return { ...base, backgroundColor: '#fee2e2', color: '#991b1b' }
      if (value === 'Medie') return { ...base, backgroundColor: '#fef3c7', color: '#92400e' }
      return { ...base, backgroundColor: '#e0f2fe', color: '#075985' }
    }
    if (value === 'Finalizat') return { ...base, backgroundColor: '#dcfce7', color: '#166534' }
    if (value === 'In lucru') return { ...base, backgroundColor: '#e0e7ff', color: '#3730a3' }
    return { ...base, backgroundColor: '#f3f4f6', color: '#374151' }
  }

  return (
    <div>
      <h1>Manager de Task-uri</h1>
      <p>Gestioneaza activitatile tale: adauga, editeaza si urmareste progresul task-urilor.</p>

      {/* Mesaje de eroare si confirmare */}
      {error && (
        <div
          style={{
            padding: '12px 16px',
            marginBottom: '16px',
            backgroundColor: '#fee2e2',
            border: '1px solid #ef4444',
            color: '#991b1b',
            borderRadius: '6px',
          }}
        >
          <strong>Eroare:</strong> {error}
        </div>
      )}

      {successMsg && (
        <div
          style={{
            padding: '12px 16px',
            marginBottom: '16px',
            backgroundColor: '#dcfce7',
            border: '1px solid #22c55e',
            color: '#166534',
            borderRadius: '6px',
          }}
        >
          {successMsg}
        </div>
      )}

      {/* Formular Adaugare / Editare */}
      <section
        style={{
          backgroundColor: '#ffffff',
          border: '1px solid #e5e7eb',
          borderRadius: '8px',
          padding: '20px',
          marginBottom: '24px',
        }}
      >
        <h2>{editingId ? `Modifica task-ul #${editingId}` : 'Adauga un task nou'}</h2>
        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '12px' }}>
          <div>
            <label style={{ display: 'block', fontWeight: '600', marginBottom: '4px' }}>
              Titlu *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Finalizare proiect DAW"
              style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontWeight: '600', marginBottom: '4px' }}>
              Descriere
            </label>
            <textarea
              rows="2"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detalii suplimentare despre task..."
              style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
            />
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: '12px',
            }}
          >
            <div>
              <label style={{ display: 'block', fontWeight: '600', marginBottom: '4px' }}>
                Prioritate
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
              >
                <option value="Scazuta">Scazuta</option>
                <option value="Medie">Medie</option>
                <option value="Ridicata">Ridicata</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontWeight: '600', marginBottom: '4px' }}>
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
              >
                <option value="De facut">De facut</option>
                <option value="In lucru">In lucru</option>
                <option value="Finalizat">Finalizat</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontWeight: '600', marginBottom: '4px' }}>
                Termen limita
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
            <button
              type="submit"
              disabled={submitting}
              style={{
                padding: '10px 18px',
                backgroundColor: '#2563eb',
                color: '#ffffff',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: '600',
              }}
            >
              {submitting ? 'Se salveaza...' : editingId ? 'Salveaza modificarile' : 'Adauga task'}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                style={{
                  padding: '10px 18px',
                  backgroundColor: '#6b7280',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                }}
              >
                Anuleaza editarea
              </button>
            )}
          </div>
        </form>
      </section>

      {/* Lista de Task-uri */}
      <section>
        <h2>Lista task-urilor ({tasks.length})</h2>

        {loading ? (
          <p>Se incarca task-urile...</p>
        ) : tasks.length === 0 ? (
          <p>Nu exista niciun task inregistrat. Adauga primul task folosind formularul de mai sus!</p>
        ) : (
          <div style={{ display: 'grid', gap: '12px' }}>
            {tasks.map((task) => (
              <div
                key={task.id}
                style={{
                  backgroundColor: '#ffffff',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  padding: '16px',
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '12px',
                }}
              >
                <div style={{ flex: '1 1 300px' }}>
                  <div style={{ marginBottom: '6px' }}>
                    <span style={badgeStyle('priority', task.priority)}>
                      Prioritate: {task.priority}
                    </span>
                    <span style={badgeStyle('status', task.status)}>
                      Status: {task.status}
                    </span>
                    {task.dueDate && (
                      <span style={{ fontSize: '0.85rem', color: '#4b5563' }}>
                        Termen: <strong>{task.dueDate}</strong>
                      </span>
                    )}
                  </div>
                  <h3 style={{ margin: '4px 0' }}>{task.title}</h3>
                  {task.description && (
                    <p style={{ margin: '4px 0 0', color: '#4b5563' }}>{task.description}</p>
                  )}
                </div>

                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    type="button"
                    onClick={() => handleEdit(task)}
                    style={{
                      padding: '8px 14px',
                      backgroundColor: '#f59e0b',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontWeight: '600',
                    }}
                  >
                    Modifica
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(task.id)}
                    style={{
                      padding: '8px 14px',
                      backgroundColor: '#dc2626',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontWeight: '600',
                    }}
                  >
                    Sterge
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

export default TasksPage