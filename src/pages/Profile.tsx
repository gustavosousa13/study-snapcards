import { useState, useEffect } from 'react'
import { User, Mail, Calendar, BookOpen, LogOut } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'

interface UserStats {
  total_cards: number
  total_subjects: number
  total_sessions: number
  completed_sessions: number
}

export default function Profile() {
  const { user, signOut } = useAuth()
  const USE_HOSTINGER_SQL = import.meta.env.VITE_USE_HOSTINGER_SQL === 'true'
  const [stats, setStats] = useState<UserStats>({
    total_cards: 0,
    total_subjects: 0,
    total_sessions: 0,
    completed_sessions: 0
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user) {
      fetchUserStats()
    }
  }, [user])

  const fetchUserStats = async () => {
    try {
      if (USE_HOSTINGER_SQL) {
        const res = await fetch(`/api/subjects.php?user_id=${user?.id}`)
        let totalSubjects = 0
        let totalCards = 0
        if (res.ok) {
          const data = await res.json()
          if (Array.isArray(data)) {
            totalSubjects = data.length
            totalCards = data.reduce((acc: number, s: { card_count?: number }) => acc + (s.card_count || 0), 0)
          }
        }
        setStats({ total_cards: totalCards, total_subjects: totalSubjects, total_sessions: 0, completed_sessions: 0 })
      } else {
        setStats({ total_cards: 0, total_subjects: 0, total_sessions: 0, completed_sessions: 0 })
      }
    } catch (error) {
      console.error('Error fetching user stats:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSignOut = async () => {
    try {
      await signOut()
    } catch (error) {
      console.error('Error signing out:', error)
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
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Profile Header */}
      <div className="bg-white rounded-xl shadow-sm border p-8">
        <div className="flex items-center space-x-6">
          <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center">
            <User className="w-10 h-10 text-blue-600" />
          </div>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-gray-900">
              {user?.email?.split('@')[0] || 'Usuário'}
            </h1>
            <div className="flex items-center text-gray-600 mt-2">
              <Mail className="w-4 h-4 mr-2" />
              <span>{user?.email}</span>
            </div>
            <div className="flex items-center text-gray-600 mt-1">
              <Calendar className="w-4 h-4 mr-2" />
              <span>Membro desde {user ? new Date().toLocaleDateString('pt-BR') : '—'}</span>
            </div>
          </div>
          <button
            onClick={handleSignOut}
            className="inline-flex items-center px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Sair
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total de Cartões</p>
              <p className="text-2xl font-bold text-gray-900">{stats.total_cards}</p>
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
              <p className="text-2xl font-bold text-gray-900">{stats.total_subjects}</p>
            </div>
            <div className="p-3 bg-green-100 rounded-lg">
              <BookOpen className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Sessões Totais</p>
              <p className="text-2xl font-bold text-gray-900">{stats.total_sessions}</p>
            </div>
            <div className="p-3 bg-yellow-100 rounded-lg">
              <Calendar className="w-6 h-6 text-yellow-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Sessões Concluídas</p>
              <p className="text-2xl font-bold text-gray-900">{stats.completed_sessions}</p>
            </div>
            <div className="p-3 bg-purple-100 rounded-lg">
              <Calendar className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Progress Section */}
      <div className="bg-white rounded-xl shadow-sm border p-8">
        <h2 className="text-xl font-bold text-gray-900 mb-6">Seu Progresso</h2>
        
        <div className="space-y-6">
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium text-gray-700">Taxa de Conclusão</span>
              <span className="text-sm font-medium text-gray-900">
                {stats.total_sessions > 0 
                  ? Math.round((stats.completed_sessions / stats.total_sessions) * 100) 
                  : 0}%
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div 
                className="bg-blue-600 h-3 rounded-full transition-all duration-300"
                style={{ 
                  width: `${stats.total_sessions > 0 
                    ? (stats.completed_sessions / stats.total_sessions) * 100 
                    : 0}%` 
                }}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6 pt-4">
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-2xl font-bold text-gray-900 mb-1">
                {stats.total_cards}
              </div>
              <div className="text-sm text-gray-600">Cartões Criados</div>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-2xl font-bold text-gray-900 mb-1">
                {stats.total_subjects}
              </div>
              <div className="text-sm text-gray-600">Disciplinas Organizadas</div>
            </div>
          </div>
        </div>
      </div>

      {/* Account Settings */}
      <div className="bg-white rounded-xl shadow-sm border p-8">
        <h2 className="text-xl font-bold text-gray-900 mb-6">Configurações da Conta</h2>
        
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between py-3 border-b border-gray-100 gap-2">
            <div>
              <div className="font-medium text-gray-900">Email</div>
              <div className="text-sm text-gray-600 break-all">{user?.email}</div>
            </div>
            <button className="text-blue-600 hover:text-blue-700 text-sm font-medium self-start sm:self-center">
              Alterar
            </button>
          </div>
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between py-3 border-b border-gray-100 gap-2">
            <div>
              <div className="font-medium text-gray-900">Senha</div>
              <div className="text-sm text-gray-600">••••••••</div>
            </div>
            <button className="text-blue-600 hover:text-blue-700 text-sm font-medium self-start sm:self-center">
              Alterar
            </button>
          </div>
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between py-3 gap-2">
            <div>
              <div className="font-medium text-gray-900">Excluir Conta</div>
              <div className="text-sm text-gray-600">Esta ação é irreversível</div>
            </div>
            <button className="text-red-600 hover:text-red-700 text-sm font-medium self-start sm:self-center">
              Excluir
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}