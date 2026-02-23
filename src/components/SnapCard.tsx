import { useState } from 'react'
import { Link } from 'react-router-dom'
import { RotateCcw, Edit, Play } from 'lucide-react'

interface Flashcard {
  id: string
  front_content: string
  back_content: string
  subject_id: string
  difficulty: 'easy' | 'medium' | 'hard'
  last_studied: string | null
  created_at: string
}

interface SnapCardProps {
  card: Flashcard
}

export default function SnapCard({ card }: SnapCardProps) {
  const [isFlipped, setIsFlipped] = useState(false)

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy':
        return 'bg-green-100 text-green-800'
      case 'medium':
        return 'bg-yellow-100 text-yellow-800'
      case 'hard':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border p-6 hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(card.difficulty)}`}>
          {card.difficulty === 'easy' ? 'Fácil' : card.difficulty === 'medium' ? 'Médio' : 'Difícil'}
        </span>
        <div className="flex space-x-2">
          <Link
            to={`/study/${card.id}`}
            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
            title="Estudar"
          >
            <Play size={16} />
          </Link>
          <Link
            to={`/cards/${card.id}/edit`}
            className="p-2 text-gray-600 hover:bg-gray-50 rounded-lg transition-colors"
            title="Editar"
          >
            <Edit size={16} />
          </Link>
        </div>
      </div>

      <div className="relative h-32 mb-4">
        <div 
          className={`absolute inset-0 w-full h-full transition-transform duration-500 transform-gpu preserve-3d cursor-pointer ${
            isFlipped ? 'rotate-y-180' : ''
          }`}
          onClick={() => setIsFlipped(!isFlipped)}
          style={{ transformStyle: 'preserve-3d' }}
        >
          {/* Frente do cartão */}
          <div 
            className="absolute inset-0 w-full h-full bg-blue-50 rounded-lg p-4 flex items-center justify-center backface-hidden"
            style={{ backfaceVisibility: 'hidden' }}
          >
            <p className="text-gray-800 text-center font-medium">
              {card.front_content}
            </p>
          </div>
          
          {/* Verso do cartão */}
          <div 
            className="absolute inset-0 w-full h-full bg-green-50 rounded-lg p-4 flex items-center justify-center rotate-y-180 backface-hidden"
            style={{ 
              backfaceVisibility: 'hidden',
              transform: 'rotateY(180deg)'
            }}
          >
            <p className="text-gray-800 text-center font-medium">
              {card.back_content}
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between text-sm text-gray-500">
        <span>
          {card.last_studied 
            ? `Estudado em ${new Date(card.last_studied).toLocaleDateString()}`
            : 'Nunca estudado'
          }
        </span>
        <button
          onClick={() => setIsFlipped(!isFlipped)}
          className="flex items-center space-x-1 text-blue-600 hover:text-blue-700 transition-colors"
        >
          <RotateCcw size={14} />
          <span>Virar</span>
        </button>
      </div>
    </div>
  )
}