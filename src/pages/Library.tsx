import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Plus, BookOpen, Search, Grid, List, Shuffle, ListOrdered, Play } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
 
import { demoSubjects, demoCards } from '../lib/demoData'
import SubjectCard from '../components/SubjectCard'

interface Subject {
  id: string
  name: string
  color: string
  card_count: number
  created_at: string
}

interface Flashcard {
  id: string
  front_content: string
  back_content: string
  difficulty: 'easy' | 'medium' | 'hard'
  subject_id: string
}

export default function Library() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const USE_HOSTINGER_SQL = import.meta.env.VITE_USE_HOSTINGER_SQL === 'true'
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null)
  const [cards, setCards] = useState<Flashcard[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [loading, setLoading] = useState(true)
  const [orderMode, setOrderMode] = useState<'sequential' | 'random'>('sequential')
  const [deleteModalOpen, setDeleteModalOpen] = useState(false)
  const [deleteSubject, setDeleteSubject] = useState<Subject | null>(null)
  const [deleteCount, setDeleteCount] = useState(0)
  const [showAddSubject, setShowAddSubject] = useState(false)
  const [newSubject, setNewSubject] = useState({ name: '', color: '#3B82F6' })
  const [showLoginPrompt, setShowLoginPrompt] = useState(false)

  useEffect(() => {
    fetchSubjects()
  }, [user])

  const fetchSubjects = async () => {
    try {
      if (user && USE_HOSTINGER_SQL) {
        const res = await fetch(`/api/subjects.php?user_id=${user?.id}`)
        if (res.ok) {
          const data = await res.json()
          if (Array.isArray(data) && data.length > 0) {
            setSubjects(data as Subject[])
            return
          }
        }
      }
      {
        const stored = localStorage.getItem('demo_subjects')
        const localSubjects: Subject[] = stored ? JSON.parse(stored) : []
        setSubjects(localSubjects.length > 0 ? localSubjects : demoSubjects)
      }
    } catch (error) {
      console.error('Error fetching subjects:', error)
      const stored = localStorage.getItem('demo_subjects')
      const localSubjects: Subject[] = stored ? JSON.parse(stored) : []
      setSubjects(localSubjects.length > 0 ? localSubjects : demoSubjects)
    } finally {
      setLoading(false)
    }
  }

  const fetchCards = async (subjectId: string) => {
    try {
      if (USE_HOSTINGER_SQL) {
        const res = await fetch(`/api/flashcards.php?subject_id=${subjectId}&user_id=${user?.id}`)
        if (res.ok) {
          const data = await res.json()
          if (Array.isArray(data) && data.length > 0) {
            setCards(data as Flashcard[])
            return
          }
        }
      }
      {
        const storedCards = localStorage.getItem('demo_cards')
        const localCards: Flashcard[] = storedCards ? JSON.parse(storedCards) : []
        const fallback = localCards.length > 0 ? localCards : demoCards
        setCards(fallback.filter(c => c.subject_id === subjectId))
      }
    } catch (error) {
      console.error('Error fetching cards:', error)
      const storedCards = localStorage.getItem('demo_cards')
      const localCards: Flashcard[] = storedCards ? JSON.parse(storedCards) : []
      const fallback = localCards.length > 0 ? localCards : demoCards
      setCards(fallback.filter(c => c.subject_id === subjectId))
    }
  }

  const handleDeleteSubject = async (subjectId: string) => {
    if (!subjectId) return
    try {
      if (USE_HOSTINGER_SQL) {
        await fetch('/api/subjects.php', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: subjectId, user_id: user?.id })
        })
      }
    } catch (e) { console.error(e) }
    finally {
      const storedSubjects = localStorage.getItem('demo_subjects')
      const localSubjects: Subject[] = storedSubjects ? JSON.parse(storedSubjects) : subjects
      const updatedSubjects = localSubjects.filter(s => s.id !== subjectId)
      localStorage.setItem('demo_subjects', JSON.stringify(updatedSubjects))

      const storedCards = localStorage.getItem('demo_cards')
      const localCards: Flashcard[] = storedCards ? JSON.parse(storedCards) : cards
      const updatedCards = localCards.filter(c => c.subject_id !== subjectId)
      localStorage.setItem('demo_cards', JSON.stringify(updatedCards))

      setSubjects(prev => prev.filter(s => s.id !== subjectId))
      if (selectedSubject?.id === subjectId) {
        setSelectedSubject(null)
        setCards([])
      }
      setDeleteModalOpen(false)
      setDeleteSubject(null)
      setDeleteCount(0)
    }
  }

  const openDeleteModal = async (subject: Subject) => {
    if (!user) {
      setShowLoginPrompt(true)
      return
    }
    setDeleteSubject(subject)
    setDeleteModalOpen(true)
    try {
      if (USE_HOSTINGER_SQL) {
        const res = await fetch(`/api/flashcards.php?subject_id=${subject.id}&user_id=${user?.id}`)
        if (res.ok) {
          const data = await res.json()
          if (Array.isArray(data)) { setDeleteCount(data.length); return }
        }
      }
    } catch (e) { console.error(e) }
    const storedCards = localStorage.getItem('demo_cards')
    const localCards: Flashcard[] = storedCards ? JSON.parse(storedCards) : []
    setDeleteCount(localCards.filter(c => c.subject_id === subject.id).length)
  }

  const handleSubjectClick = (subject: Subject) => {
    setSelectedSubject(subject)
    fetchCards(subject.id)
  }

  const filteredSubjects = subjects.filter(subject =>
    subject.name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const filteredCards = cards.filter(card =>
    card.front_content.toLowerCase().includes(searchTerm.toLowerCase()) ||
    card.back_content.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const shuffleCards = (arr: Flashcard[]) => {
    const a = [...arr]
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      const tmp = a[i]
      a[i] = a[j]
      a[j] = tmp
    }
    return a
  }

  const displayCards = orderMode === 'sequential' ? filteredCards : shuffleCards(filteredCards)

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
          <h1 className="text-3xl font-bold text-gray-900">Biblioteca</h1>
          <p className="text-gray-600 mt-2">
            Organize suas disciplinas e cartões de estudo
          </p>
        </div>
        
        <button
          type="button"
          onClick={() => {
            if (!user) {
              setShowLoginPrompt(true)
              return
            }
            setShowAddSubject(true)
          }}
          className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-4 h-4 mr-2" />
          Nova Lista de Cartões
        </button>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Buscar disciplinas ou cartões..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setViewMode('grid')}
            className={`p-2 rounded-lg transition-colors ${
              viewMode === 'grid' 
                ? 'bg-blue-100 text-blue-600' 
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <Grid size={20} />
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`p-2 rounded-lg transition-colors ${
              viewMode === 'list' 
                ? 'bg-blue-100 text-blue-600' 
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <List size={20} />
          </button>
        </div>
      </div>

      {!selectedSubject ? (
        /* Subjects Grid */
        <div>
          <h2 className="text-xl font-semibold text-gray-900 mb-6">
            Suas Disciplinas ({filteredSubjects.length})
          </h2>
          
          {filteredSubjects.length > 0 ? (
            <div className={`grid gap-6 ${
              viewMode === 'grid' 
                ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' 
                : 'grid-cols-1'
            }`}>
              {filteredSubjects.map((subject) => (
                <SubjectCard
                  key={subject.id}
                  subject={subject}
                  onClick={() => handleSubjectClick(subject)}
                  viewMode={viewMode}
                  onPlaySequential={() => navigate(`/study/${subject.id}?mode=sequential`)}
                  onPlayRandom={() => navigate(`/study/${subject.id}?mode=random`)}
                  onDelete={() => openDeleteModal(subject)}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Nenhuma disciplina encontrada
              </h3>
              <p className="text-gray-600 mb-6">
                Crie sua primeira disciplina para começar a organizar seus estudos
              </p>
              <button
                type="button"
                onClick={() => {
                  if (!user) {
                    setShowLoginPrompt(true)
                    return
                  }
                  setShowAddSubject(true)
                }}
                className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Plus className="w-4 h-4 mr-2" />
                Criar Disciplina
              </button>
            </div>
          )}
        </div>
      ) : (
        /* Cards in Subject */
        <div>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <button
                onClick={() => setSelectedSubject(null)}
                className="text-blue-600 hover:text-blue-700 mb-2 transition-colors"
              >
                ← Voltar para disciplinas
              </button>
              <h2 className="text-2xl font-bold text-gray-900">
                {selectedSubject.name}
              </h2>
              <div className="flex flex-wrap items-center gap-4 mt-2">
                <p className="text-gray-600">
                  {displayCards.length} cartões
                </p>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setOrderMode('sequential')}
                    className={`px-3 py-1.5 text-sm rounded-lg transition-colors flex items-center space-x-1 ${orderMode === 'sequential' ? 'bg-gray-200 text-gray-900' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                  >
                    <ListOrdered size={16} />
                    <span>Sequencial</span>
                  </button>
                  <button
                    onClick={() => setOrderMode('random')}
                    className={`px-3 py-1.5 text-sm rounded-lg transition-colors flex items-center space-x-1 ${orderMode === 'random' ? 'bg-gray-200 text-gray-900' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                  >
                    <Shuffle size={16} />
                    <span>Aleatório</span>
                  </button>
                </div>
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <Link
                to={`/study/${selectedSubject.id}?mode=${orderMode}`}
                className="inline-flex items-center justify-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                title={orderMode === 'random' ? 'Executar (Aleatório)' : 'Executar (Sequencial)'}
              >
                <Play className="w-4 h-4 mr-2" />
                Executar Lista
              </Link>
              <Link
                to={`/cards/new?subject=${selectedSubject.id}`}
                className="inline-flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Plus className="w-4 h-4 mr-2" />
                Adicionar Cartão
              </Link>
            </div>
          </div>

          {displayCards.length > 0 ? (
            <div className="grid gap-4">
              {displayCards.map((card) => (
                <div
                  key={card.id}
                  className="bg-white p-6 rounded-xl shadow-sm border hover:shadow-md transition-shadow"
                >
                  <div className="flex justify-between items-start mb-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      card.difficulty === 'easy' ? 'bg-green-100 text-green-800' :
                      card.difficulty === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {card.difficulty === 'easy' ? 'Fácil' : 
                       card.difficulty === 'medium' ? 'Médio' : 'Difícil'}
                    </span>
                    
                    <div className="flex space-x-2">
                      <Link
                        to={`/study/${card.id}`}
                        className="px-3 py-1 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 transition-colors"
                      >
                        Estudar
                      </Link>
                      <Link
                        to={`/cards/${card.id}/edit`}
                        className="px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded-md hover:bg-gray-200 transition-colors"
                      >
                        Editar
                      </Link>
                    </div>
                  </div>
                  
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Frente</h4>
                      <p className="text-gray-700 bg-blue-50 p-3 rounded-lg">
                        {card.front_content}
                      </p>
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Verso</h4>
                      <p className="text-gray-700 bg-green-50 p-3 rounded-lg">
                        {card.back_content}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Nenhum cartão nesta disciplina
              </h3>
              <p className="text-gray-600 mb-6">
                Adicione cartões para começar a estudar {selectedSubject.name}
              </p>
              <Link
                to={`/cards/new?subject=${selectedSubject.id}`}
                className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Plus className="w-4 h-4 mr-2" />
                Criar Primeiro Cartão
              </Link>
            </div>
          )}
        </div>
      )}

      {showLoginPrompt && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4">
            <h3 className="text-xl font-bold text-gray-900 mb-2">Login Necessário</h3>
            <p className="text-gray-700 mb-6">
              Para criar listas ou salvar alterações, você precisa estar logado.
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

      {deleteModalOpen && deleteSubject && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4">
            <h3 className="text-xl font-bold text-gray-900 mb-2">Excluir lista</h3>
            <p className="text-gray-700 mb-4">
              Você está prestes a excluir "{deleteSubject.name}".
            </p>
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <p className="text-red-800">
                Esta ação removerá {deleteCount} {deleteCount === 1 ? 'cartão' : 'cartões'} desta lista.
              </p>
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => { setDeleteModalOpen(false); setDeleteSubject(null); setDeleteCount(0) }}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => handleDeleteSubject(deleteSubject.id)}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Excluir lista
              </button>
            </div>
          </div>
        </div>
      )}

      {showAddSubject && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900">Nova Lista de Cartões</h2>
              <button
                type="button"
                onClick={() => setShowAddSubject(false)}
                className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
              >
                ×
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
                type="button"
                onClick={() => setShowAddSubject(false)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (!newSubject.name.trim()) return
                  const createdAt = new Date().toISOString()
                  try {
                    if (USE_HOSTINGER_SQL) {
                      const res = await fetch('/api/subjects.php', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ name: newSubject.name.trim(), color: newSubject.color, user_id: user?.id })
                      })
                      if (!res.ok) throw new Error('failed')
                      const created = await res.json()
                      setSubjects(prev => [...prev, created as Subject])
                    }
                  } catch (e) {
                    console.error(e)
                    const created: Subject = { id: `demo-subject-${Date.now()}`, name: newSubject.name.trim(), color: newSubject.color, card_count: 0, created_at: createdAt }
                    setSubjects(prev => [...prev, created])
                    try {
                      const stored = localStorage.getItem('demo_subjects')
                      const localSubjects: Subject[] = stored ? JSON.parse(stored) : []
                      localStorage.setItem('demo_subjects', JSON.stringify([...localSubjects, created]))
                    } catch (err) { console.error(err) }
                  }
                  setShowAddSubject(false)
                  setNewSubject({ name: '', color: '#3B82F6' })
                }}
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