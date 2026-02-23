import { useState, useEffect } from 'react'
import { useNavigate, useParams, useSearchParams, Link } from 'react-router-dom'
import { ArrowLeft, Save, Eye, Plus, X, Check } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
 
import { demoCards, demoSubjects } from '../lib/demoData'

interface Subject {
  id: string
  name: string
  color: string
}

type CardRow = {
  id: string
  front_content: string
  back_content: string
  subject_id: string
  difficulty: 'easy' | 'medium' | 'hard'
  last_studied?: string | null
  created_at?: string
  updated_at?: string
}
type SubjectRow = { id: string; name: string; color: string; card_count?: number }

export default function CreateCard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const USE_HOSTINGER_SQL = import.meta.env.VITE_USE_HOSTINGER_SQL === 'true'
  
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [formData, setFormData] = useState({
    front_content: '',
    back_content: '',
    subject_id: searchParams.get('subject') || '',
    difficulty: 'medium' as 'easy' | 'medium' | 'hard'
  })
  const [loading, setLoading] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [showAddSubject, setShowAddSubject] = useState(false)
  const [newSubject, setNewSubject] = useState({ name: '', color: '#3B82F6' })
  const [currentSubjectCount, setCurrentSubjectCount] = useState(0)
  const [justSaved, setJustSaved] = useState(false)
  const [showLoginPrompt, setShowLoginPrompt] = useState(false)

  useEffect(() => {
    fetchSubjects()
    if (id) {
      fetchCard()
      setIsEditing(true)
    }
  }, [user, id])

  useEffect(() => {
    setJustSaved(false)
    refreshSubjectCount(formData.subject_id)
  }, [formData.subject_id])

  const fetchSubjects = async () => {
    try {
      if (user && USE_HOSTINGER_SQL) {
        const res = await fetch(`/api/subjects.php?user_id=${user?.id}`)
        if (res.ok) {
          const data = await res.json()
          setSubjects(Array.isArray(data) ? data : [])
          return
        }
      }
      throw new Error('Load demo')
    } catch (error) {
      console.error('Error fetching subjects:', error)
      const stored = localStorage.getItem('demo_subjects')
      const localSubjects: Subject[] = stored ? JSON.parse(stored) : demoSubjects
      setSubjects(localSubjects)
    }
  }

  const refreshSubjectCount = async (subjectId: string) => {
    if (!subjectId) { setCurrentSubjectCount(0); return }
    try {
      let count = 0
      if (USE_HOSTINGER_SQL) {
        const res = await fetch(`/api/flashcards.php?subject_id=${subjectId}&user_id=${user?.id}`)
        if (res.ok) {
          const data = await res.json()
          count = Array.isArray(data) ? data.length : 0
        }
      }
      const storedCards = localStorage.getItem('demo_cards')
      const localCards: CardRow[] = storedCards ? JSON.parse(storedCards) : []
      const fallbackCount = localCards.filter(c => c.subject_id === subjectId).length
      setCurrentSubjectCount(count || fallbackCount)
    } catch (e) {
      console.error(e)
      const storedCards = localStorage.getItem('demo_cards')
      const localCards: CardRow[] = storedCards ? JSON.parse(storedCards) : []
      setCurrentSubjectCount(localCards.filter(c => c.subject_id === subjectId).length)
    }
  }

  const fetchCard = async () => {
    try {
      if (USE_HOSTINGER_SQL) {
        const res = await fetch(`/api/flashcards.php?id=${id}&user_id=${user?.id}`)
        if (res.ok) {
          const data = await res.json()
          if (data) {
            setFormData({ front_content: data.front_content, back_content: data.back_content, subject_id: data.subject_id, difficulty: data.difficulty })
          }
        }
      }
    } catch (error) {
      console.error('Error fetching card:', error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!user) {
      setShowLoginPrompt(true)
      return
    }

    if (!formData.front_content.trim() || !formData.back_content.trim() || !formData.subject_id) {
      alert('Por favor, preencha todos os campos')
      return
    }

    if (currentSubjectCount >= 100 && !isEditing) {
      alert('Limite de 100 cartões por lista atingido')
      return
    }

    setLoading(true)

    try {
      if (isEditing) {
        if (USE_HOSTINGER_SQL) {
          const res = await fetch('/api/flashcards.php', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id, user_id: user?.id, front_content: formData.front_content.trim(), back_content: formData.back_content.trim(), difficulty: formData.difficulty })
          })
          if (!res.ok) throw new Error('failed')
        }
      } else {
        if (USE_HOSTINGER_SQL) {
          const res = await fetch('/api/flashcards.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ front_content: formData.front_content.trim(), back_content: formData.back_content.trim(), subject_id: formData.subject_id, difficulty: formData.difficulty, user_id: user?.id })
          })
          if (!res.ok) throw new Error('failed')
        }
      }

      setJustSaved(true)
      setFormData({ ...formData, front_content: '', back_content: '' })
      await refreshSubjectCount(formData.subject_id)
    } catch (e) {
      console.error(e)
      try {
        const storedCards = localStorage.getItem('demo_cards')
        const cards = storedCards ? JSON.parse(storedCards) : demoCards
        if (isEditing && id) {
          const updatedCards = (cards as CardRow[]).map((c: CardRow) => c.id === id ? {
            ...c,
            front_content: formData.front_content.trim(),
            back_content: formData.back_content.trim(),
            subject_id: formData.subject_id,
            difficulty: formData.difficulty,
            updated_at: new Date().toISOString()
          } : c)
          localStorage.setItem('demo_cards', JSON.stringify(updatedCards))
        } else {
          const newCard = {
            id: `demo-card-${Date.now()}`,
            front_content: formData.front_content.trim(),
            back_content: formData.back_content.trim(),
            subject_id: formData.subject_id,
            difficulty: formData.difficulty,
            last_studied: null,
            created_at: new Date().toISOString()
          }
          localStorage.setItem('demo_cards', JSON.stringify([...cards, newCard]))
          const storedSubjects = localStorage.getItem('demo_subjects')
          const subjectsData: SubjectRow[] = storedSubjects ? JSON.parse(storedSubjects) : (demoSubjects as unknown as SubjectRow[])
          const updatedSubjects = subjectsData.map((s: SubjectRow) => s.id === formData.subject_id ? { ...s, card_count: (s.card_count || 0) + 1 } : s)
          localStorage.setItem('demo_subjects', JSON.stringify(updatedSubjects))
        }
        setJustSaved(true)
        setFormData({ ...formData, front_content: '', back_content: '' })
        await refreshSubjectCount(formData.subject_id)
      } catch (e2) {
        console.error(e2)
        alert('Erro ao salvar cartão')
      }
    } finally {
      setLoading(false)
    }
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy':
        return 'bg-green-100 text-green-800 border-green-200'
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'hard':
        return 'bg-red-100 text-red-800 border-red-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const handleCreateSubject = async () => {
    if (!newSubject.name.trim()) return
    try {
      if (USE_HOSTINGER_SQL) {
        const res = await fetch('/api/subjects.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: newSubject.name.trim(), color: newSubject.color, user_id: user?.id })
        })
        if (!res.ok) throw new Error('failed')
        const created = await res.json()
        const updated = [...subjects, created]
        setSubjects(updated)
        setFormData({ ...formData, subject_id: created.id })
        setShowAddSubject(false)
        setNewSubject({ name: '', color: '#3B82F6' })
        return
      }
      const created = { id: `demo-subject-${Date.now()}`, name: newSubject.name.trim(), color: newSubject.color }
      const updated = [...subjects, created]
      setSubjects(updated)
      try {
        const stored = localStorage.getItem('demo_subjects')
        const localSubjects: SubjectRow[] = stored ? JSON.parse(stored) : []
        localStorage.setItem('demo_subjects', JSON.stringify([...localSubjects, created]))
      } catch (err) { console.error(err) }
      setFormData({ ...formData, subject_id: created.id })
      setShowAddSubject(false)
      setNewSubject({ name: '', color: '#3B82F6' })
      } catch {
        const created = { id: `demo-subject-${Date.now()}`, name: newSubject.name.trim(), color: newSubject.color }
        const updated = [...subjects, created]
        setSubjects(updated)
        try {
          const stored = localStorage.getItem('demo_subjects')
          const localSubjects: SubjectRow[] = stored ? JSON.parse(stored) : []
          localStorage.setItem('demo_subjects', JSON.stringify([...localSubjects, created]))
        } catch (err) { console.error(err) }
        setFormData({ ...formData, subject_id: created.id })
        setShowAddSubject(false)
        setNewSubject({ name: '', color: '#3B82F6' })
      }
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate('/library')}
            className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {isEditing ? 'Editar Cartão' : 'Criar Nova Lista de Cartões'}
            </h1>
            <p className="text-gray-600">
              {isEditing ? 'Atualize as informações do seu cartão' : 'Crie um novo cartão de estudo'}
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Subject Selection */}
        <div className="bg-white p-6 rounded-xl shadow-sm border">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Disciplina</h2>
            <button
              type="button"
              onClick={() => {
                if (!user) {
                  setShowLoginPrompt(true)
                  return
                }
                setShowAddSubject(true)
              }}
              className="inline-flex items-center justify-center px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="w-4 h-4 mr-2" />
              Adicionar disciplina
            </button>
          </div>
          <select
            value={formData.subject_id}
            onChange={(e) => setFormData({ ...formData, subject_id: e.target.value })}
            required
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">Selecione uma disciplina</option>
            {subjects.map(subject => (
              <option key={subject.id} value={subject.id}>
                {subject.name}
              </option>
            ))}
          </select>
          <div className="mt-3 text-sm text-gray-600">
            {formData.subject_id ? `Cartões nesta lista: ${currentSubjectCount} / 100` : 'Selecione uma disciplina para ver o limite'}
          </div>
        </div>

        {/* Difficulty */}
        <div className="bg-white p-6 rounded-xl shadow-sm border">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Dificuldade</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {(['easy', 'medium', 'hard'] as const).map((difficulty) => (
              <button
                key={difficulty}
                type="button"
                onClick={() => setFormData({ ...formData, difficulty })}
                className={`p-4 rounded-lg border-2 transition-all ${
                  formData.difficulty === difficulty
                    ? getDifficultyColor(difficulty) + ' ring-2 ring-offset-2'
                    : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                }`}
              >
                <div className="text-center">
                  <div className="text-lg font-medium mb-1">
                    {difficulty === 'easy' ? 'Fácil' : difficulty === 'medium' ? 'Médio' : 'Difícil'}
                  </div>
                  <div className="text-sm opacity-75">
                    {difficulty === 'easy' ? 'Conceitos básicos' : 
                     difficulty === 'medium' ? 'Conceitos intermediários' : 'Conceitos avançados'}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Card Content */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Front */}
          <div className="bg-white p-6 rounded-xl shadow-sm border">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Frente do Cartão</h2>
            <textarea
              value={formData.front_content}
              onChange={(e) => setFormData({ ...formData, front_content: e.target.value })}
              placeholder="Digite a pergunta ou conceito..."
              rows={8}
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            />
          </div>

          {/* Back */}
          <div className="bg-white p-6 rounded-xl shadow-sm border">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Verso do Cartão</h2>
            <textarea
              value={formData.back_content}
              onChange={(e) => setFormData({ ...formData, back_content: e.target.value })}
              placeholder="Digite a resposta ou explicação..."
              rows={8}
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            />
          </div>
        </div>

        {/* Preview */}
        <div className="bg-white p-6 rounded-xl shadow-sm border">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <Eye className="w-5 h-5 mr-2" />
            Pré-visualização
          </h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-blue-50 p-6 rounded-lg border border-blue-200">
              <h3 className="font-medium text-blue-900 mb-3">Frente</h3>
              <p className="text-blue-800 min-h-[120px]">
                {formData.front_content || 'A frente do cartão aparecerá aqui...'}
              </p>
            </div>
            <div className="bg-green-50 p-6 rounded-lg border border-green-200">
              <h3 className="font-medium text-green-900 mb-3">Verso</h3>
              <p className="text-green-800 min-h-[120px]">
                {formData.back_content || 'O verso do cartão aparecerá aqui...'}
              </p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end space-x-4">
          <button
            type="button"
            onClick={() => navigate('/library')}
            className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={loading || (!isEditing && currentSubjectCount >= 100)}
            className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            <Save className="w-4 h-4 mr-2" />
            {loading ? 'Salvando...' : (isEditing ? 'Atualizar Cartão' : 'Criar Cartão')}
          </button>
        </div>
      </form>

      {justSaved && (
        <div className="mt-6 bg-green-50 border border-green-200 rounded-xl p-6">
          <div className="flex items-center mb-4">
            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center mr-3">
              <Check className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <div className="text-lg font-semibold text-green-800">Cartão criado com sucesso</div>
              <div className="text-sm text-green-700">Continue adicionando cartões a esta lista.</div>
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => { setJustSaved(false) }}
              className="inline-flex items-center justify-center px-6 py-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold"
            >
              <Plus className="w-5 h-5 mr-2" />
              Adicionar outro cartão nesta lista
            </button>
            <button
              type="button"
              onClick={() => navigate('/library')}
              className="inline-flex items-center justify-center px-6 py-4 bg-gray-100 text-gray-800 rounded-lg hover:bg-gray-200 transition-colors font-semibold"
            >
              Voltar à Biblioteca
            </button>
          </div>
        </div>
      )}

      {justSaved && (
        <button
          type="button"
          onClick={() => { setJustSaved(false) }}
          className="fixed bottom-6 right-6 shadow-lg inline-flex items-center px-5 py-3 bg-blue-600 text-white rounded-full hover:bg-blue-700 focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          aria-label="Adicionar outro cartão"
          title="Adicionar outro cartão nesta lista"
        >
          <Plus className="w-5 h-5 mr-2" />
          Novo cartão
        </button>
      )}

      {showLoginPrompt && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4">
            <h3 className="text-xl font-bold text-gray-900 mb-2">Login Necessário</h3>
            <p className="text-gray-700 mb-6">
              Para salvar cartões e listas, você precisa estar logado.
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
                type="button"
                onClick={() => setShowAddSubject(false)}
                className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Nome</label>
                <input
                  type="text"
                  value={newSubject.name}
                  onChange={(e) => setNewSubject({ ...newSubject, name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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