
import { useEffect, useState } from 'react'
import {
  GraduationCap, LayoutDashboard, Users, Search, Plus,
  Pencil, Trash2, LogOut, X, BookOpen, RefreshCw
} from 'lucide-react'
import Auth from './Auth'
import { supabase } from './supabase'
import {
  getStudents,
  createStudent,
  updateStudent,
  deleteStudent
} from './api'

const emptyForm = {
  id: '',
  name: '',
  email: '',
  level: '100 Level'
}

const buttonStyle = {
  border: 'none',
  borderRadius: 9,
  padding: '11px 16px',
  cursor: 'pointer',
  fontWeight: 600
}

export default function App() {
  const [user, setUser] = useState(null)
  const [checkingAuth, setCheckingAuth] = useState(true)
  const [passwordRecovery, setPasswordRecovery] = useState(
  () => window.location.hash.includes('type=recovery') ||
    new URLSearchParams(window.location.search).get('type') === 'recovery'
)
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(false)
  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null)
      setCheckingAuth(false)
    })

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((event, session) => {
  if (event === 'PASSWORD_RECOVERY') {
    setPasswordRecovery(true)
  }

  setUser(session?.user ?? null)
})

    return () => subscription.unsubscribe()
  }, [])

  async function loadStudents() {
    setLoading(true)
    setError('')

    try {
      const data = await getStudents()
      setStudents(data || [])
    } catch (err) {
      setError(err.message || 'Could not load students.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (user) loadStudents()
    else setStudents([])
  }, [user])

  function openAddModal() {
    setEditingId(null)
    setForm(emptyForm)
    setError('')
    setSuccess('')
    setModalOpen(true)
  }

  function openEditModal(student) {
    setEditingId(student.id)
    setForm({
      id: student.id,
      name: student.name,
      email: student.email || '',
      level: student.level || '100 Level'
    })
    setError('')
    setSuccess('')
    setModalOpen(true)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    setSuccess('')

    try {
      if (!form.id.trim() || !form.name.trim()) {
        throw new Error('Matric number and full name are required.')
      }

      if (editingId) {
        await updateStudent(editingId, form)
        setSuccess('Student updated successfully.')
      } else {
        await createStudent(form)
        setSuccess('Student added successfully.')
      }

      setModalOpen(false)
      setForm(emptyForm)
      await loadStudents()
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(student) {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${student.name}?`
    )

    if (!confirmed) return

    setError('')
    setSuccess('')

    try {
      await deleteStudent(student.id)
      setSuccess('Student deleted successfully.')
      await loadStudents()
    } catch (err) {
      setError(err.message || 'Could not delete student.')
    }
  }

  async function handleLogout() {
    const { error } = await supabase.auth.signOut()

    if (error) setError(error.message)
  }

  const filteredStudents = students.filter(student => {
    const searchText = search.toLowerCase()

    return (
      student.name?.toLowerCase().includes(searchText) ||
      student.id?.toLowerCase().includes(searchText) ||
      student.email?.toLowerCase().includes(searchText)
    )
  })

  if (checkingAuth) {
    return (
      <div style={centerStyle}>
        Checking your account...
      </div>
    )
  }

  if (!user || passwordRecovery) {
  return (
  <Auth
    key={passwordRecovery ? 'recovery' : 'login'}
    initialMode={passwordRecovery ? 'update' : 'login'}
  />
)

  return (
    <div style={pageStyle}>
      <aside style={sidebarStyle}>
        <div style={brandStyle}>
          <GraduationCap size={30} />
          <span>CampusHub</span>
        </div>

        <div style={navActiveStyle}>
          <LayoutDashboard size={19} />
          Dashboard
        </div>

        <div style={navStyle}>
          <Users size={19} />
          Students
        </div>

        <div style={navStyle}>
          <BookOpen size={19} />
          Results
        </div>

        <div style={{ flex: 1 }} />

        <button
          onClick={handleLogout}
          style={{
            ...buttonStyle,
            background: '#29243f',
            color: 'white',
            display: 'flex',
            gap: 10,
            alignItems: 'center',
            width: '100%'
          }}
        >
          <LogOut size={18} />
          Sign out
        </button>
      </aside>

      <main style={mainStyle}>
        <header style={headerStyle}>
          <div>
            <h1 style={{ margin: 0, fontSize: 25 }}>
              Dashboard
            </h1>
            <p style={{ color: '#777', marginBottom: 0 }}>
              Computer Science Department
            </p>
          </div>

          <div style={userStyle}>
            <div style={avatarStyle}>
              {user.email?.charAt(0).toUpperCase()}
            </div>
            <span>{user.email}</span>
          </div>
        </header>

        {error && (
          <div style={errorStyle}>
            {error}
            <button onClick={() => setError('')} style={closeMessageStyle}>
              <X size={17} />
            </button>
          </div>
        )}

        {success && (
          <div style={successStyle}>
            {success}
            <button onClick={() => setSuccess('')} style={closeMessageStyle}>
              <X size={17} />
            </button>
          </div>
        )}

        <section style={statsGridStyle}>
          <div style={statCardStyle}>
            <div style={statIconStyle}>
              <Users size={23} />
            </div>
            <p style={statLabelStyle}>Total Students</p>
            <h2 style={statNumberStyle}>{students.length}</h2>
          </div>

          <div style={statCardStyle}>
            <div style={statIconStyle}>
              <GraduationCap size={23} />
            </div>
            <p style={statLabelStyle}>Department</p>
            <h2 style={{ ...statNumberStyle, fontSize: 19 }}>
              Computer Science
            </h2>
          </div>

          <div style={statCardStyle}>
            <div style={statIconStyle}>
              <BookOpen size={23} />
            </div>
            <p style={statLabelStyle}>Portal Status</p>
            <h2 style={{ ...statNumberStyle, fontSize: 19 }}>
              Active
            </h2>
          </div>
        </section>

        <section style={tableCardStyle}>
          <div style={tableHeaderStyle}>
            <div>
              <h2 style={{ margin: 0 }}>Student Records</h2>
              <p style={{ color: '#888', margin: '6px 0 0' }}>
                Manage department student information
              </p>
            </div>

            <button
              onClick={openAddModal}
              style={{
                ...buttonStyle,
                background: '#6547d8',
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                gap: 8
              }}
            >
              <Plus size={18} />
              Add Student
            </button>
          </div>

          <div style={searchStyle}>
            <Search size={19} color="#888" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by name, matric number or email..."
              style={searchInputStyle}
            />
            <button
              onClick={loadStudents}
              title="Refresh students"
              style={refreshButtonStyle}
            >
              <RefreshCw size={18} />
            </button>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={tableStyle}>
              <thead>
                <tr>
                  <th style={thStyle}>Matric Number</th>
                  <th style={thStyle}>Full Name</th>
                  <th style={thStyle}>Email</th>
                  <th style={thStyle}>Level</th>
                  <th style={thStyle}>Status</th>
                  <th style={thStyle}>Actions</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="6" style={emptyStyle}>
                      Loading students...
                    </td>
                  </tr>
                ) : filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={emptyStyle}>
                      No students found. Tap Add Student to create a record.
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map(student => (
                    <tr key={student.id}>
                      <td style={tdStyle}>{student.id}</td>
                      <td style={tdStyle}>{student.name}</td>
                      <td style={tdStyle}>{student.email || '—'}</td>
                      <td style={tdStyle}>{student.level}</td>
                      <td style={tdStyle}>
                        <span style={statusStyle}>Active</span>
                      </td>
                      <td style={tdStyle}>
                        <div style={{ display: 'flex', gap: 8 }}>
                          <button
                            onClick={() => openEditModal(student)}
                            title="Edit student"
                            style={editButtonStyle}
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            onClick={() => handleDelete(student)}
                            title="Delete student"
                            style={deleteButtonStyle}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        {modalOpen && (
          <div style={overlayStyle}>
            <div style={modalStyle}>
              <div style={modalHeaderStyle}>
                <div>
                  <h2 style={{ margin: 0 }}>
                    {editingId ? 'Edit Student' : 'Add New Student'}
                  </h2>
                  <p style={{ color: '#888', marginBottom: 0 }}>
                    Enter the student's information below.
                  </p>
                </div>

                <button
                  onClick={() => setModalOpen(false)}
                  style={modalCloseStyle}
                >
                  <X size={21} />
                </button>
              </div>

              <form onSubmit={handleSubmit}>
                <label style={labelStyle}>Matric Number</label>
                <input
                  required
                  disabled={Boolean(editingId)}
                  value={form.id}
                  onChange={e =>
                    setForm({ ...form, id: e.target.value })
                  }
                  placeholder="e.g. U24CP2010"
                  style={fieldStyle}
                />

                <label style={labelStyle}>Full Name</label>
                <input
                  required
                  value={form.name}
                  onChange={e =>
                    setForm({ ...form, name: e.target.value })
                  }
                  placeholder="Enter student's full name"
                  style={fieldStyle}
                />

                <label style={labelStyle}>Email Address</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={e =>
                    setForm({ ...form, email: e.target.value })
                  }
                  placeholder="student@example.com"
                  style={fieldStyle}
                />

                <label style={labelStyle}>Academic Level</label>
                <select
                  value={form.level}
                  onChange={e =>
                    setForm({ ...form, level: e.target.value })
                  }
                  style={fieldStyle}
                >
                  <option>100 Level</option>
                  <option>200 Level</option>
                  <option>300 Level</option>
                  <option>400 Level</option>
                  <option>500 Level</option>
                </select>

                <div style={modalActionsStyle}>
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    style={{
                      ...buttonStyle,
                      background: '#eee',
                      color: '#333'
                    }}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    style={{
                      ...buttonStyle,
                      background: '#6547d8',
                      color: 'white',
                      opacity: saving ? 0.7 : 1
                    }}
                  >
                    {saving
                      ? 'Saving...'
                      : editingId
                        ? 'Update Student'
                        : 'Save Student'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

const centerStyle = {
  minHeight: '100vh',
  display: 'grid',
  placeItems: 'center',
  fontFamily: 'Arial, sans-serif'
}

const pageStyle = {
  minHeight: '100vh',
  display: 'flex',
  background: '#f5f6fb',
  color: '#24213a',
  fontFamily: 'Inter, Arial, sans-serif'
}

const sidebarStyle = {
  width: 230,
  background: '#17142b',
  color: 'white',
  padding: 20,
  display: 'flex',
  flexDirection: 'column',
  gap: 16,
  boxSizing: 'border-box'
}

const brandStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: 10,
  fontSize: 21,
  fontWeight: 800,
  marginBottom: 30,
  color: 'white'
}

const navActiveStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: 12,
  padding: 13,
  borderRadius: 9,
  background: '#6547d8',
  fontWeight: 700
}

const navStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: 12,
  padding: 13,
  color: '#c5c1d5'
}

const mainStyle = {
  flex: 1,
  minWidth: 0,
  padding: 28
}

const headerStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  gap: 15,
  marginBottom: 28,
  flexWrap: 'wrap'
}

const userStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: 10,
  fontSize: 13,
  color: '#666'
}

const avatarStyle = {
  width: 36,
  height: 36,
  borderRadius: '50%',
  background: '#6547d8',
  color: 'white',
  display: 'grid',
  placeItems: 'center',
  fontWeight: 700
}

const statsGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
  gap: 18,
  marginBottom: 25
}

const statCardStyle = {
  background: 'white',
  borderRadius: 14,
  padding: 20,
  boxShadow: '0 2px 12px #17142b0a'
}

const statIconStyle = {
  width: 42,
  height: 42,
  borderRadius: 11,
  background: '#f0edff',
  color: '#6547d8',
  display: 'grid',
  placeItems: 'center'
}

const statLabelStyle = {
  color: '#888',
  marginBottom: 5
}

const statNumberStyle = {
  fontSize: 27,
  margin: 0
}

const tableCardStyle = {
  background: 'white',
  borderRadius: 14,
  padding: 20,
  boxShadow: '0 2px 12px #17142b0a'
}

const tableHeaderStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  gap: 15,
  flexWrap: 'wrap',
  marginBottom: 22
}

const searchStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: 10,
  border: '1px solid #e5e5ed',
  borderRadius: 9,
  padding: '0 12px',
  marginBottom: 18
}

const searchInputStyle = {
  flex: 1,
  minWidth: 0,
  padding: 13,
  border: 0,
  outline: 0,
  fontSize: 14
}

const refreshButtonStyle = {
  border: 0,
  background: 'transparent',
  color: '#6547d8',
  padding: 8,
  cursor: 'pointer'
}

const tableStyle = {
  width: '100%',
  borderCollapse: 'collapse',
  textAlign: 'left',
  minWidth: 700
}

const thStyle = {
  padding: 13,
  background: '#f8f7fc',
  color: '#777',
  fontSize: 12,
  textTransform: 'uppercase'
}

const tdStyle = {
  padding: 14,
  borderBottom: '1px solid #eee',
  fontSize: 13
}

const emptyStyle = {
  padding: 35,
  textAlign: 'center',
  color: '#888'
}

const statusStyle = {
  background: '#e8f7ee',
  color: '#16834a',
  padding: '5px 10px',
  borderRadius: 20,
  fontSize: 12
}

const editButtonStyle = {
  border: 0,
  background: '#f0edff',
  color: '#6547d8',
  padding: 8,
  borderRadius: 7,
  cursor: 'pointer'
}

const deleteButtonStyle = {
  border: 0,
  background: '#fff0f0',
  color: '#d33',
  padding: 8,
  borderRadius: 7,
  cursor: 'pointer'
}

const overlayStyle = {
  position: 'fixed',
  inset: 0,
  background: '#0008',
  display: 'grid',
  placeItems: 'center',
  padding: 15,
  zIndex: 10
}

const modalStyle = {
  background: 'white',
  width: '100%',
  maxWidth: 470,
  maxHeight: '90vh',
  overflowY: 'auto',
  borderRadius: 15,
  padding: 24,
  boxSizing: 'border-box'
}

const modalHeaderStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  gap: 10,
  marginBottom: 22
}

const modalCloseStyle = {
  border: 0,
  background: 'transparent',
  cursor: 'pointer',
  height: 30
}

const labelStyle = {
  display: 'block',
  fontWeight: 600,
  fontSize: 13,
  marginBottom: 7,
  marginTop: 14
}

const fieldStyle = {
  width: '100%',
  padding: 12,
  border: '1px solid #ddd',
  borderRadius: 8,
  boxSizing: 'border-box',
  outlineColor: '#6547d8',
  background: 'white'
}

const modalActionsStyle = {
  display: 'flex',
  justifyContent: 'flex-end',
  gap: 10,
  marginTop: 25
}

const errorStyle = {
  background: '#fff0f0',
  color: '#b42318',
  padding: 13,
  borderRadius: 8,
  marginBottom: 15,
  display: 'flex',
  justifyContent: 'space-between',
  gap: 10
}

const successStyle = {
  background: '#e8f7ee',
  color: '#16834a',
  padding: 13,
  borderRadius: 8,
  marginBottom: 15,
  display: 'flex',
  justifyContent: 'space-between',
  gap: 10
}

const closeMessageStyle = {
  border: 0,
  background: 'transparent',
  cursor: 'pointer',
  color: 'inherit'
}
