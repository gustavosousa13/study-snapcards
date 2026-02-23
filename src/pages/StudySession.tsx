import { useState, useEffect } from 'react'
import { useParams, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft, RotateCcw, Check } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
 
import { demoCards, demoSubjects } from '../lib/demoData'

interface Flashcard {
  id: string
  front_content: string
  back_content: string
  subject_id: string
  difficulty: 'easy' | 'medium' | 'hard'
  last_studied: string | null
}

interface Subject {
  id: string
  name: string
  color: string
}

export default function StudySession() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [searchParams] = useSearchParams()
  const mode = (searchParams.get('mode') as 'random' | 'sequential') || 'sequential'
  const USE_HOSTINGER_SQL = import.meta.env.VITE_USE_HOSTINGER_SQL === 'true'
  
  const [cards, setCards] = useState<Flashcard[]>([])
  const [subject, setSubject] = useState<Subject | null>(null)
  const [currentCardIndex, setCurrentCardIndex] = useState(0)
  const [isFlipped, setIsFlipped] = useState(false)
  const [sessionStats, setSessionStats] = useState({
    total: 0,
    studied: 0,
    easy: 0,
    medium: 0,
    hard: 0
  })
  const [answers, setAnswers] = useState<{ cardId: string, difficulty: 'easy' | 'medium' | 'hard' }[]>([])
  
  const [loading, setLoading] = useState(true)
  const [sessionComplete, setSessionComplete] = useState(false)

  useEffect(() => {
    if (id) {
      fetchSessionData()
    }
  }, [user, id])

  const fetchSessionData = async () => {
    try {
      let resolvedSubject: Subject | null = null
      let cardsData: Flashcard[] = []
      if (user && USE_HOSTINGER_SQL) {
        const sRes = await fetch(`/api/subjects.php?id=${id}&user_id=${user?.id}`)
        if (sRes.ok) {
          const sData = await sRes.json()
          resolvedSubject = sData ? { id: String(sData.id), name: sData.name, color: sData.color } : null
        }
        const cRes = await fetch(`/api/flashcards.php?subject_id=${id}&user_id=${user?.id}`)
        if (cRes.ok) {
          const cData = await cRes.json()
          cardsData = Array.isArray(cData) ? cData : []
        }
      }
      if (!resolvedSubject) {
        const stored = localStorage.getItem('demo_subjects')
        const localSubjects: Subject[] = stored ? JSON.parse(stored) : (demoSubjects as unknown as Subject[])
        resolvedSubject = localSubjects.find(s => s.id === id) || null
      }
      setSubject(resolvedSubject)

      let list = cardsData || []
      if (!list || list.length === 0) {
        const storedCards = localStorage.getItem('demo_cards')
        const localCards: Flashcard[] = storedCards ? JSON.parse(storedCards) : (demoCards as unknown as Flashcard[])
        list = localCards.filter(c => c.subject_id === id)
      }
      const shuffled = () => {
        const a = [...list]
        for (let i = a.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1))
          const t = a[i]
          a[i] = a[j]
          a[j] = t
        }
        return a
      }
      setCards(mode === 'random' ? shuffled() : list)
      setSessionStats(prev => ({ ...prev, total: list.length }))
    } catch (error) {
      console.error('Error fetching session data:', error)
      const stored = localStorage.getItem('demo_subjects')
      const localSubjects: Subject[] = stored ? JSON.parse(stored) : (demoSubjects as unknown as Subject[])
      const resolvedSubject = localSubjects.find(s => s.id === id) || null
      setSubject(resolvedSubject)
      const storedCards = localStorage.getItem('demo_cards')
      const localCards: Flashcard[] = storedCards ? JSON.parse(storedCards) : (demoCards as unknown as Flashcard[])
      const list = localCards.filter(c => c.subject_id === id)
      const shuffled = () => {
        const a = [...list]
        for (let i = a.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1))
          const t = a[i]
          a[i] = a[j]
          a[j] = t
        }
        return a
      }
      setCards(mode === 'random' ? shuffled() : list)
      setSessionStats(prev => ({ ...prev, total: list.length }))
    } finally {
      setLoading(false)
    }
  }

  const handleCardFlip = () => {
    setIsFlipped(!isFlipped)
  }

  const handleNextCard = async (difficulty: 'easy' | 'medium' | 'hard') => {
    // Update card's last studied time
    const currentCard = cards[currentCardIndex]
    if (currentCard) {
      if (user && USE_HOSTINGER_SQL) {
        await fetch('/api/flashcards.php', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: currentCard.id, user_id: user?.id, difficulty, last_studied: new Date().toISOString() })
        })
      }
    }

    // Update session stats
    setSessionStats(prev => ({
      ...prev,
      studied: prev.studied + 1,
      [difficulty]: prev[difficulty] + 1
    }))
    setAnswers(prev => ([...prev, { cardId: currentCard.id, difficulty }]))

    // Move to next card or complete session
    if (currentCardIndex < cards.length - 1) {
      setCurrentCardIndex(currentCardIndex + 1)
      setIsFlipped(false)
    } else {
      setSessionComplete(true)
    }
  }

  const resetSession = () => {
    setCurrentCardIndex(0)
    setIsFlipped(false)
    setSessionComplete(false)
    setAnswers([])
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (!subject || cards.length === 0) {
    return (
      <div className="text-center py-20">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">
          Nenhum cartão disponível
        </h1>
        <p className="text-gray-600 mb-8">
          Esta disciplina não tem cartões para estudar ainda.
        </p>
        <button
          onClick={() => navigate('/library')}
          className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          Voltar à Biblioteca
        </button>
      </div>
    )
  }

  const currentCard = cards[currentCardIndex]

  if (sessionComplete) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
          <div className="mb-6">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Check className="w-10 h-10 text-green-600" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              Sessão Concluída!
            </h1>
            <p className="text-gray-600">
              Parabéns! Você completou todos os cartões.
            </p>
          </div>

          <div className="space-y-4 mb-8">
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-600">Cartões Estudados:</span>
                <span className="font-semibold">{sessionStats.studied}/{sessionStats.total}</span>
              </div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-blue-600">Taxa de Acerto:</span>
                <span className="font-semibold text-blue-600">{Math.round((((sessionStats.easy + sessionStats.medium)) / Math.max(sessionStats.total, 1)) * 100)}%</span>
              </div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-green-700">Acertos (Fácil + Médio):</span>
                <span className="font-semibold text-green-700">{sessionStats.easy + sessionStats.medium}</span>
              </div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-red-700">Erros (Difícil):</span>
                <span className="font-semibold text-red-700">{sessionStats.hard}</span>
              </div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-green-600">Fáceis:</span>
                <span className="font-semibold text-green-600">{sessionStats.easy}</span>
              </div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-yellow-600">Médios:</span>
                <span className="font-semibold text-yellow-600">{sessionStats.medium}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-red-600">Difíceis:</span>
                <span className="font-semibold text-red-600">{sessionStats.hard}</span>
              </div>
            </div>

            <div className="bg-blue-50 rounded-lg p-4 text-left">
              <h3 className="text-blue-900 font-semibold mb-2">Resumo de Desempenho</h3>
              <p className="text-blue-800 mb-1">Precisão: {Math.round((((sessionStats.easy + sessionStats.medium)) / Math.max(sessionStats.total, 1)) * 100)}%</p>
              <p className="text-blue-800 mb-1">Revisões sugeridas: {sessionStats.hard} cartões difíceis</p>
              <p className="text-blue-800">Priorize reforçar os cartões marcados como "Difícil" e revise os "Médio" para consolidar.</p>
              <div className="mt-4">
                <div className="text-sm text-blue-900 font-semibold mb-2">Acertos vs Erros</div>
                <div className="w-full h-6 bg-white border border-blue-200 rounded overflow-hidden flex">
                  <div
                    className="h-6 bg-green-500"
                    style={{ width: `${Math.round((((sessionStats.easy + sessionStats.medium)) / Math.max(sessionStats.total, 1)) * 100)}%` }}
                    aria-label="Acertos"
                    title="Acertos"
                  />
                  <div
                    className="h-6 bg-red-500"
                    style={{ width: `${Math.max(0, 100 - Math.round((((sessionStats.easy + sessionStats.medium)) / Math.max(sessionStats.total, 1)) * 100))}%` }}
                    aria-label="Erros"
                    title="Erros"
                  />
                </div>
                <div className="flex justify-between text-xs text-blue-800 mt-1">
                  <span>Acertos: {sessionStats.easy + sessionStats.medium}</span>
                  <span>Erros: {sessionStats.hard}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <button
              onClick={resetSession}
              className="w-full inline-flex items-center justify-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <RotateCcw className="w-5 h-5 mr-2" />
              Estudar Novamente
            </button>
            <button
              onClick={() => navigate('/library')}
              className="w-full inline-flex items-center justify-center px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
            >
              <ArrowLeft className="w-5 h-5 mr-2" />
              Voltar à Biblioteca
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate('/library')}
                className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ArrowLeft size={20} />
              </button>
              <div>
                <h1 className="text-xl font-bold text-gray-900">
                  Estudando: {subject.name}
                </h1>
                <p className="text-sm text-gray-600">
                  Cartão {currentCardIndex + 1} de {cards.length}
                </p>
              </div>
            </div>
            
            <button
              onClick={() => navigate('/library')}
              className="w-full md:w-auto px-4 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors text-center"
            >
              Sair da Sessão
            </button>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-2">
          <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
            <span>Progresso</span>
            <span>{Math.round((sessionStats.studied / sessionStats.total) * 100)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${(sessionStats.studied / sessionStats.total) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          {/* Card */}
          <div className="mb-8">
            <div className="relative h-80 mb-4">
              <div 
                className="absolute inset-0 w-full h-full transition-transform duration-500 transform-gpu preserve-3d cursor-pointer"
                onClick={handleCardFlip}
                style={{ transformStyle: 'preserve-3d', transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)' }}
              >
                {/* Front */}
                <div 
                  className="absolute inset-0 w-full h-full bg-white rounded-2xl shadow-xl p-8 flex items-center justify-center backface-hidden border"
                  style={{ backfaceVisibility: 'hidden' }}
                >
                  <div className="text-center">
                    <div className="mb-4">
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                        currentCard.difficulty === 'easy' ? 'bg-green-100 text-green-800' :
                        currentCard.difficulty === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {currentCard.difficulty === 'easy' ? 'Fácil' :
                         currentCard.difficulty === 'medium' ? 'Médio' : 'Difícil'}
                      </span>
                    </div>
                    <p className="text-2xl text-gray-800 font-medium leading-relaxed">
                      {currentCard.front_content}
                    </p>
                    <p className="text-sm text-gray-500 mt-6">
                      Clique para revelar a resposta
                    </p>
                  </div>
                </div>
                
                {/* Back */}
                <div 
                  className="absolute inset-0 w-full h-full bg-blue-50 rounded-2xl shadow-xl p-8 flex items-center justify-center rotate-y-180 backface-hidden border border-blue-200"
                  style={{ 
                    backfaceVisibility: 'hidden',
                    transform: 'rotateY(180deg)'
                  }}
                >
                  <div className="text-center">
                    <p className="text-2xl text-gray-800 font-medium leading-relaxed">
                      {currentCard.back_content}
                    </p>
                    <p className="text-sm text-gray-500 mt-6">
                      Clique para ver a pergunta novamente
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="text-center">
              <button
                onClick={handleCardFlip}
                className="inline-flex items-center px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              >
                <RotateCcw className="w-5 h-5 mr-2" />
                Virar Cartão
              </button>
            </div>
          </div>

          {/* Action Buttons */}
          {isFlipped && (
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 text-center">
                Como foi sua resposta?
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <button
                  onClick={() => handleNextCard('easy')}
                  className="flex flex-col items-center p-4 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors border border-green-200"
                >
                  <div className="text-2xl mb-2">😊</div>
                  <div className="font-medium">Fácil</div>
                  <div className="text-sm opacity-75">Lembrei facilmente</div>
                </button>
                
                <button
                  onClick={() => handleNextCard('medium')}
                  className="flex flex-col items-center p-4 bg-yellow-50 text-yellow-700 rounded-lg hover:bg-yellow-100 transition-colors border border-yellow-200"
                >
                  <div className="text-2xl mb-2">😐</div>
                  <div className="font-medium">Médio</div>
                  <div className="text-sm opacity-75">Demorei um pouco</div>
                </button>
                
                <button
                  onClick={() => handleNextCard('hard')}
                  className="flex flex-col items-center p-4 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition-colors border border-red-200"
                >
                  <div className="text-2xl mb-2">😅</div>
                  <div className="font-medium">Difícil</div>
                  <div className="text-sm opacity-75">Não lembrei</div>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}