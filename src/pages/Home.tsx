import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { BookOpen, Calendar, Plus, Play } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
 
import { demoCards, demoSubjects, demoStudySessions } from '../lib/demoData'
import SubjectCard from '../components/SubjectCard'

interface Flashcard {
  id: string
  front_content: string
  back_content: string
  subject_id: string
  difficulty: 'easy' | 'medium' | 'hard'
  last_studied: string | null
  created_at: string
}

interface Subject {
  id: string
  name: string
  color: string
  card_count: number
}

interface StudySession {
  id: string
  subject_id: string
  scheduled_date: string
  start_time: string
  duration_minutes: number
  completed: boolean
  subject?: Subject
}

export default function Home() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [recentCards, setRecentCards] = useState<Flashcard[]>([])
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [loading, setLoading] = useState(true)
  const [studySessions, setStudySessions] = useState<StudySession[]>([])

  const USE_HOSTINGER_SQL = import.meta.env.VITE_USE_HOSTINGER_SQL === 'true'

  useEffect(() => {
    fetchData()
  }, [user])

  const fetchData = async () => {
    try {
      if (user && USE_HOSTINGER_SQL) {
        // Fetch subjects
        const sRes = await fetch(`/api/subjects.php?user_id=${user.id}`)
        const subjectsData = sRes.ok ? await sRes.json() : []
        
        // Fetch sessions (mocking "today" for dashboard)
        const today = new Date().toISOString().split('T')[0]
        const sessRes = await fetch(`/api/study_sessions.php?user_id=${user.id}&start=${today}&end=${today}`)
        const sessionsData = sessRes.ok ? await sessRes.json() : []

        // Fetch cards count (rough estimate or fetch all)
        // For dashboard stats, we might just use subjects card counts
        let totalCards = 0
        if (Array.isArray(subjectsData)) {
          totalCards = subjectsData.reduce((acc: number, curr: any) => acc + (curr.card_count || 0), 0)
          setSubjects(subjectsData)
        }
        
        // We don't have a "recent cards" endpoint yet, so maybe just empty or fetch some
        setRecentCards(Array(totalCards).fill({})) 
        setStudySessions(Array.isArray(sessionsData) ? sessionsData : [])
      } else {
        // Use demo data for demonstration
        setRecentCards(demoCards)
        setSubjects(demoSubjects)
        setStudySessions(demoStudySessions as unknown as StudySession[])
      }
      setLoading(false)
    } catch (error) {
      console.error('Error fetching data:', error)
      // Fallback to demo
      setRecentCards(demoCards)
      setSubjects(demoSubjects)
      setStudySessions(demoStudySessions as unknown as StudySession[])
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-8 text-white">
        <h1 className="text-3xl font-bold mb-2">
          {user ? `Olá, ${user.email?.split('@')[0]}!` : 'Bem-vindo ao SnapCard123!'}
        </h1>
        <p className="text-blue-100 max-w-2xl">
          {user 
            ? 'Continue seus estudos de onde parou. Você tem sessões agendadas para hoje.'
            : 'Organize seus estudos com cartões interativos. Faça login para salvar seu progresso.'}
        </p>
      </div>

      {/* Quick Stats */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total de Cartões</p>
              <p className="text-2xl font-bold text-gray-900">
                {recentCards.length}
              </p>
            </div>
            <div className="p-3 bg-blue-100 rounded-lg">
              <BookOpen className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Disciplinas</p>
              <p className="text-2xl font-bold text-gray-900">
                {subjects.length}
              </p>
            </div>
            <div className="p-3 bg-green-100 rounded-lg">
              <Calendar className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Sessões Hoje</p>
              <p className="text-2xl font-bold text-gray-900">0</p>
            </div>
            <div className="p-3 bg-purple-100 rounded-lg">
              <Play className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Subjects (Lists) */}
        <section className="lg:col-span-1">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Minhas Listas</h2>
          <div className="grid gap-4">
            {subjects.length > 0 ? (
              subjects.map((subject) => (
                <SubjectCard
                  key={subject.id}
                  subject={subject}
                  viewMode="list"
                  onClick={() => navigate('/library')}
                  onPlaySequential={() => navigate(`/study/${subject.id}?mode=sequential`)}
                  onPlayRandom={() => navigate(`/study/${subject.id}?mode=random`)}
                  onDelete={() => navigate('/library')}
                />
              ))
            ) : (
              <div className="bg-white p-8 rounded-xl shadow-sm border text-center">
                <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 mb-4">Nenhuma lista criada ainda</p>
                <Link
                  to="/cards/new"
                  className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Criar Primeira Lista
                </Link>
              </div>
            )}
          </div>
        </section>

        {/* Weekly Schedule Preview */}
        <section className="lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Cronograma Semanal</h2>
            <Link
              to="/schedule"
              className="text-blue-600 hover:text-blue-700 hover:underline"
            >
              Ver cronograma completo
            </Link>
          </div>

          <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
            <div className="overflow-x-auto">
              <div className="min-w-[800px]">
                <div className="grid grid-cols-7 border-b">
                  {Array.from({ length: 7 }).map((_, i) => {
                const day = new Date()
                day.setDate(day.getDate() - day.getDay() + i) // semana atual (domingo a sábado)
                const daySessions = studySessions.filter(s => {
                  const d = new Date(s.scheduled_date)
                  return d.toDateString() === day.toDateString()
                })
                return (
                  <div
                    key={i}
                    className="p-5 border-r last:border-r-0 cursor-pointer hover:bg-gray-50"
                    onClick={() => navigate(`/schedule?date=${day.toISOString().split('T')[0]}`)}
                  >
                    <div className="text-center">
                      <div className="text-sm font-medium text-gray-600">
                        {day.toLocaleDateString('pt-BR', { weekday: 'short' }).toUpperCase()}
                      </div>
                      <div className={`text-lg font-semibold ${
                        day.toDateString() === new Date().toDateString() ? 'text-blue-600' : 'text-gray-900'
                      }`}>
                        {day.getDate()}
                      </div>
                      {day.toDateString() === new Date().toDateString() && (
                        <span className="inline-block mt-1 px-2 py-0.5 text-xs rounded-full bg-blue-100 text-blue-700">Hoje</span>
                      )}
                      <div className="text-xs text-gray-500 mt-1">
                        {daySessions.length} sessões
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="grid grid-cols-7">
              {Array.from({ length: 7 }).map((_, i) => {
                const day = new Date()
                day.setDate(day.getDate() - day.getDay() + i)
                const daySessions = studySessions.filter(s => {
                  const d = new Date(s.scheduled_date)
                  return d.toDateString() === day.toDateString()
                })
                return (
                  <div
                    key={i}
                    className="p-5 border-r last:border-r-0 min-h-[220px] cursor-pointer hover:bg-gray-50"
                    onClick={() => navigate(`/schedule?date=${day.toISOString().split('T')[0]}`)}
                  >
                    {daySessions.length > 0 ? (
                      <div className="space-y-2">
                        {daySessions.slice(0, 4).map((s) => (
                          <div key={s.id} className="flex items-center justify-between bg-gray-50 rounded-lg p-3 border">
                            <div className="flex items-center space-x-2 min-w-0">
                              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: s.subject?.color || '#3B82F6' }} />
                              <span className="text-sm font-medium text-gray-900 truncate" title={s.subject?.name || 'Disciplina'}>
                                {s.subject?.name || 'Disciplina'}
                              </span>
                            </div>
                            <span className="text-xs text-gray-600">{s.start_time}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-6 text-gray-500">
                        <Calendar size={18} className="mx-auto mb-2 opacity-50" />
                        <p className="text-xs">Sem sessões</p>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}