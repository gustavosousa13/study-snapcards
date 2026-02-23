import { useState, useEffect } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { Calendar, Clock, BookOpen, Plus, Trash2, Check, X } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
 
import { demoSubjects } from '../lib/demoData'

interface StudySession {
  id: string
  subject_id: string
  scheduled_date: string
  start_time: string
  duration_minutes: number
  completed: boolean
  subject?: {
    name: string
    color: string
  }
}

type SessionRow = {
  id: string | number
  subject_id: string | number
  scheduled_date: string
  start_time: string
  duration_minutes: number
  completed?: number | boolean
}

type SubjectRow = {
  id: string | number
  name: string
  color: string
}

export default function Schedule() {
  const { user } = useAuth()
  const [searchParams] = useSearchParams()
  const [sessions, setSessions] = useState<StudySession[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedWeek, setSelectedWeek] = useState(new Date())
  const [showAddModal, setShowAddModal] = useState(false)
  const [subjects, setSubjects] = useState(demoSubjects)
  const [newSession, setNewSession] = useState({
    subject_id: '',
    scheduled_date: '',
    start_time: '',
    duration_minutes: 30
  })
  const [showAddSubject, setShowAddSubject] = useState(false)
  const [newSubject, setNewSubject] = useState({ name: '', color: '#3B82F6' })
  const [showLoginPrompt, setShowLoginPrompt] = useState(false)
  const USE_HOSTINGER_SQL = import.meta.env.VITE_USE_HOSTINGER_SQL === 'true'

  useEffect(() => {
    fetchSessions()
  }, [user, selectedWeek])

  useEffect(() => {
    const dateParam = searchParams.get('date')
    if (dateParam) {
      const d = new Date(dateParam)
      if (!isNaN(d.getTime())) {
        setSelectedWeek(d)
      }
    }
  }, [searchParams])

  const fetchSessions = async () => {
    try {
      if (user) {
        const startOfWeek = getStartOfWeek(selectedWeek)
        const endOfWeek = getEndOfWeek(selectedWeek)
        const res = await fetch(`/api/study_sessions.php?user_id=${user?.id}&start=${startOfWeek.toISOString().split('T')[0]}&end=${endOfWeek.toISOString().split('T')[0]}`)
        if (res.ok) {
          const data = await res.json()
          const sRes = await fetch(`/api/subjects.php?user_id=${user?.id}`)
          const sData: SubjectRow[] = sRes.ok ? await sRes.json() : []
          const subjectList: SubjectRow[] = Array.isArray(sData) ? sData : (demoSubjects as unknown as SubjectRow[])
          const withSubject = Array.isArray(data) ? (data as SessionRow[]).map((d: SessionRow) => ({
            id: String(d.id),
            subject_id: String(d.subject_id),
            scheduled_date: d.scheduled_date,
            start_time: d.start_time,
            duration_minutes: d.duration_minutes,
            completed: !!d.completed,
            subject: subjectList.find((s) => String(s.id) === String(d.subject_id))
          })) : []
          setSessions(withSubject)
        } else {
          setSessions([])
        }
      } else {
        setSessions([])
      }
    } catch (error) {
      console.error('Error fetching sessions:', error)
    } finally {
      setLoading(false)
    }
  }

  const getStartOfWeek = (date: Date) => {
    const start = new Date(date)
    const day = start.getDay()
    const diff = start.getDate() - day
    start.setDate(diff)
    start.setHours(0, 0, 0, 0)
    return start
  }

  const getEndOfWeek = (date: Date) => {
    const end = new Date(date)
    const day = end.getDay()
    const diff = end.getDate() - day + 6
    end.setDate(diff)
    end.setHours(23, 59, 59, 999)
    return end
  }

  const getWeekDays = () => {
    const start = getStartOfWeek(selectedWeek)
    const days = []
    
    for (let i = 0; i < 7; i++) {
      const day = new Date(start)
      day.setDate(start.getDate() + i)
      days.push(day)
    }
    
    return days
  }

  const toggleSessionComplete = async (id: string, completed: boolean) => {
    if (!user) {
      setShowLoginPrompt(true)
      return
    }
    try {
      const res = await fetch('/api/study_sessions.php', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, user_id: user?.id, completed }) })
      if (!res.ok) throw new Error('failed')

      setSessions(sessions.map(session => 
        session.id === id ? { ...session, completed } : session
      ))
    } catch (error) {
      console.error('Error updating session:', error)
    }
  }

  const deleteSession = async (id: string) => {
    if (!user) {
      setShowLoginPrompt(true)
      return
    }
    try {
      const res = await fetch('/api/study_sessions.php', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, user_id: user?.id }) })
      if (!res.ok) throw new Error('failed')

      setSessions(sessions.filter(session => session.id !== id))
    } catch (error) {
      console.error('Error deleting session:', error)
    }
  }

  const createSession = async () => {
    if (!user) {
      setShowLoginPrompt(true)
      return
    }

    if (!newSession.subject_id || !newSession.scheduled_date || !newSession.start_time) {
      alert('Por favor, preencha todos os campos')
      return
    }

    try {
      const res = await fetch('/api/study_sessions.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject_id: newSession.subject_id,
          scheduled_date: newSession.scheduled_date,
          start_time: newSession.start_time,
          duration_minutes: newSession.duration_minutes,
          user_id: user?.id,
          completed: false
        })
      })
      if (!res.ok) throw new Error('failed')
      const created = await res.json()
      const selectedSubject = subjects.find(s => String(s.id) === String(newSession.subject_id))
      setSessions([...sessions, { id: String(created.id), subject_id: String(newSession.subject_id), scheduled_date: newSession.scheduled_date, start_time: newSession.start_time, duration_minutes: newSession.duration_minutes, completed: false, subject: selectedSubject }])
      
      // Reset form
      setNewSession({
        subject_id: '',
        scheduled_date: '',
        start_time: '',
        duration_minutes: 30
      })
      setShowAddModal(false)

    } catch (error) {
      console.error('Error creating session:', error)
      alert('Erro ao criar sessão')
    }
  }

  const handleCreateSubject = async () => {
    if (!newSubject.name.trim()) return
    try {
      if (USE_HOSTINGER_SQL) {
        const res = await fetch('/api/subjects.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: newSubject.name.trim(), color: newSubject.color, user_id: user?.id }) })
        if (!res.ok) throw new Error('failed')
        const created = await res.json()
        const updated = [...subjects, created]
        setSubjects(updated)
        setNewSession({ ...newSession, subject_id: created.id })
        setShowAddSubject(false)
        setNewSubject({ name: '', color: '#3B82F6' })
        return
      }
    } catch (e) { console.error(e) }
    const created = { id: `demo-subject-${Date.now()}`, name: newSubject.name.trim(), color: newSubject.color, card_count: 0, created_at: new Date().toISOString() }
    const updated = [...subjects, created]
    setSubjects(updated)
    setNewSession({ ...newSession, subject_id: created.id })
    setShowAddSubject(false)
    setNewSubject({ name: '', color: '#3B82F6' })
  }

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':')
    return `${hours}:${minutes}`
  }

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('pt-BR', { 
      day: 'numeric', 
      month: 'short',
      weekday: 'short'
    })
  }

  const weekDays = getWeekDays()

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Cronograma Semanal</h1>
          <p className="text-gray-600 mt-2">
            Organize suas sessões de estudo
          </p>
        </div>
        
        <div className="flex items-center space-x-4">
          <button
            onClick={() => {
              if (!user) {
                setShowLoginPrompt(true)
                return
              }
              setShowAddModal(true)
            }}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus size={20} className="mr-2" />
            Adicionar Disciplina
          </button>
          
          <button
            onClick={() => {
              const prevWeek = new Date(selectedWeek)
              prevWeek.setDate(prevWeek.getDate() - 7)
              setSelectedWeek(prevWeek)
            }}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            ← Semana Anterior
          </button>
          
          <span className="text-lg font-medium text-gray-900">
            {formatDate(weekDays[0])} - {formatDate(weekDays[6])}
          </span>
          
          <button
            onClick={() => {
              const nextWeek = new Date(selectedWeek)
              nextWeek.setDate(nextWeek.getDate() + 7)
              setSelectedWeek(nextWeek)
            }}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Próxima Semana →
          </button>
        </div>
      </div>

      {/* Weekly Calendar */}
      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <div className="overflow-x-auto">
          <div className="min-w-[800px]">
            <div className="grid grid-cols-7 border-b">
          {weekDays.map((day, index) => {
            const daySessions = sessions.filter(session => {
              const sessionDate = new Date(session.scheduled_date)
              return sessionDate.toDateString() === day.toDateString()
            })
            
            return (
              <div key={index} className="p-4 border-r last:border-r-0">
                <div className="text-center">
                  <div className="text-sm font-medium text-gray-600">
                    {day.toLocaleDateString('pt-BR', { weekday: 'short' }).toUpperCase()}
                  </div>
                  <div className={`text-lg font-semibold ${
                    day.toDateString() === new Date().toDateString() 
                      ? 'text-blue-600' 
                      : 'text-gray-900'
                  }`}>
                    {day.getDate()}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    {daySessions.length} sessões
                  </div>
                </div>
              </div>
            )
          })}
        </div>
        
        <div className="grid grid-cols-7 min-h-[400px]">
            {weekDays.map((day, dayIndex) => {
              const daySessions = sessions.filter(session => {
                const sessionDate = new Date(session.scheduled_date)
                return sessionDate.toDateString() === day.toDateString()
              })
              
              return (
                <div key={dayIndex} className="p-4 border-r last:border-r-0 bg-gray-50">
                  <div className="space-y-3">
                    {daySessions.length > 0 ? (
                      daySessions.map((session) => (
                        <div
                          key={session.id}
                          className={`p-3 rounded-lg border ${
                            session.completed 
                              ? 'bg-green-50 border-green-200' 
                              : 'bg-white border-gray-200'
                          }`}
                        >
                          <div className="flex items-start justify-between mb-2">
                            <div 
                              className="w-3 h-3 rounded-full mt-1"
                              style={{ backgroundColor: session.subject?.color || '#3B82F6' }}
                            />
                            <div className="flex space-x-1">
                              <button
                                onClick={() => toggleSessionComplete(session.id, !session.completed)}
                                className={`p-1 rounded transition-colors ${
                                  session.completed
                                    ? 'text-green-600 hover:bg-green-100'
                                    : 'text-gray-400 hover:bg-gray-100'
                                }`}
                                title={session.completed ? 'Marcar como pendente' : 'Marcar como concluída'}
                              >
                                <Check size={14} />
                              </button>
                              <button
                                onClick={() => deleteSession(session.id)}
                                className="p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
                                title="Excluir sessão"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </div>
                          
                          <div className="text-sm">
                            <div className="font-medium text-gray-900 truncate">
                              {session.subject?.name || 'Disciplina'}
                            </div>
                            <div className="flex items-center text-gray-500 mt-1 text-xs">
                              <Clock size={12} className="mr-1 shrink-0" />
                              <span>{formatTime(session.start_time)}</span>
                              <span className="mx-1">•</span>
                              <span>{session.duration_minutes}m</span>
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-8 text-gray-500">
                        <Calendar size={20} className="mx-auto mb-2 opacity-50" />
                        <p className="text-sm">Sem sessões</p>
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Sessões Esta Semana</p>
              <p className="text-2xl font-bold text-gray-900">{sessions.length}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-lg">
              <Calendar className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Concluídas</p>
              <p className="text-2xl font-bold text-green-600">
                {sessions.filter(s => s.completed).length}
              </p>
            </div>
            <div className="p-3 bg-green-100 rounded-lg">
              <Check className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Pendentes</p>
              <p className="text-2xl font-bold text-yellow-600">
                {sessions.filter(s => !s.completed).length}
              </p>
            </div>
            <div className="p-3 bg-yellow-100 rounded-lg">
              <Clock className="w-6 h-6 text-yellow-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total de Horas</p>
              <p className="text-2xl font-bold text-gray-900">
                {Math.round(sessions.reduce((acc, s) => acc + s.duration_minutes, 0) / 60)}
              </p>
            </div>
            <div className="p-3 bg-purple-100 rounded-lg">
              <BookOpen className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Add Session Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900">Adicionar Sessão de Estudo</h2>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Disciplina
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowAddSubject(true)}
                    className="inline-flex items-center px-3 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Adicionar disciplina
                  </button>
                </div>
                <select
                  value={newSession.subject_id}
                  onChange={(e) => setNewSession({...newSession, subject_id: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Selecione uma disciplina</option>
                  {subjects.map((subject) => (
                    <option key={subject.id} value={subject.id}>
                      {subject.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Data
                </label>
                <input
                  type="date"
                  value={newSession.scheduled_date}
                  onChange={(e) => setNewSession({...newSession, scheduled_date: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Horário
                </label>
                <input
                  type="time"
                  value={newSession.start_time}
                  onChange={(e) => setNewSession({...newSession, start_time: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Duração (minutos)
                </label>
                <select
                  value={newSession.duration_minutes}
                  onChange={(e) => setNewSession({...newSession, duration_minutes: parseInt(e.target.value)})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value={15}>15 minutos</option>
                  <option value={30}>30 minutos</option>
                  <option value={45}>45 minutos</option>
                  <option value={60}>1 hora</option>
                  <option value={90}>1 hora e 30 minutos</option>
                  <option value={120}>2 horas</option>
                </select>
              </div>
            </div>

            <div className="flex space-x-3 mt-6">
              <button
                onClick={() => setShowAddModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={createSession}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Adicionar Sessão
              </button>
            </div>
          </div>
        </div>
      )}

      {showLoginPrompt && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4">
            <h3 className="text-xl font-bold text-gray-900 mb-2">Login Necessário</h3>
            <p className="text-gray-700 mb-6">
              Para criar sessões de estudo ou salvar alterações, você precisa estar logado.
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setShowLoginPrompt(false)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancelar
              </button>
              <Link
                to="/login"
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-center"
              >
                Fazer Login
              </Link>
            </div>
          </div>
        </div>
      )}

      {showAddSubject && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900">Nova Disciplina</h2>
              <button
                onClick={() => setShowAddSubject(false)}
                className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Nome</label>
                <input
                  type="text"
                  value={newSubject.name}
                  onChange={(e) => setNewSubject({ ...newSubject, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Ex.: Matemática"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Cor</label>
                <input
                  type="color"
                  value={newSubject.color}
                  onChange={(e) => setNewSubject({ ...newSubject, color: e.target.value })}
                  className="w-16 h-10 p-1 border border-gray-300 rounded"
                />
              </div>
            </div>
            <div className="flex space-x-3 mt-6">
              <button
                onClick={() => setShowAddSubject(false)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleCreateSubject}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Adicionar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}