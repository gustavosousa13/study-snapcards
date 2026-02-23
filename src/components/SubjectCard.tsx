import { BookOpen, Play, Shuffle, Trash2 } from 'lucide-react'

interface Subject {
  id: string
  name: string
  color: string
  card_count: number
}

interface SubjectCardProps {
  subject: Subject
  onClick: () => void
  viewMode: 'grid' | 'list'
  onPlaySequential: () => void
  onPlayRandom: () => void
  onDelete: () => void
}

export default function SubjectCard({ subject, onClick, viewMode, onPlaySequential, onPlayRandom, onDelete }: SubjectCardProps) {
  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-xl shadow-sm border hover:shadow-md transition-all cursor-pointer group ${
        viewMode === 'list' ? 'flex items-center p-4' : 'p-6'
      }`}
    >
      <div className={`${viewMode === 'list' ? 'flex items-center flex-1' : ''}`}>
        <div className={`${
          viewMode === 'list' 
            ? 'w-12 h-12 rounded-lg flex items-center justify-center mr-4' 
            : 'w-16 h-16 rounded-xl flex items-center justify-center mb-4'
        } bg-gradient-to-br`} style={{ 
          backgroundColor: subject.color + '20',
          backgroundImage: `linear-gradient(135deg, ${subject.color}20, ${subject.color}40)`
        }}>
          <BookOpen 
            className={`${viewMode === 'list' ? 'w-6 h-6' : 'w-8 h-8'}`}
            style={{ color: subject.color }}
          />
        </div>
        
        <div className={`${viewMode === 'list' ? 'flex-1' : ''}`}>
          <h3 className={`font-semibold text-gray-900 group-hover:text-blue-600 transition-colors ${
            viewMode === 'list' ? 'text-lg' : 'text-xl mb-2'
          }`}>
            {subject.name}
          </h3>
          
          {viewMode === 'grid' && (
            <p className="text-gray-600 mb-4">
              {subject.card_count} {subject.card_count === 1 ? 'cartão' : 'cartões'}
            </p>
          )}
        </div>
      </div>
      
      <div className={`flex items-center justify-between ${
        viewMode === 'list' ? 'ml-4' : ''
      }`}>
        {viewMode === 'list' && (
          <span className="text-gray-600 mr-4">
            {subject.card_count} {subject.card_count === 1 ? 'cartão' : 'cartões'}
          </span>
        )}
        
        <div className="flex items-center space-x-2">
          <button
            onClick={(e) => { e.stopPropagation(); onPlaySequential() }}
            title="Executar (Sequencial)"
            aria-label="Executar (Sequencial)"
            className="w-9 h-9 p-2 rounded-full bg-green-100 text-green-700 hover:bg-green-200 inline-flex items-center justify-center"
          >
            <Play className="w-4 h-4" />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onPlayRandom() }}
            title="Executar (Aleatório)"
            aria-label="Executar (Aleatório)"
            className="w-9 h-9 p-2 rounded-full bg-yellow-100 text-yellow-800 hover:bg-yellow-200 inline-flex items-center justify-center"
          >
            <Shuffle className="w-4 h-4" />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onDelete() }}
            title="Excluir Lista"
            aria-label="Excluir Lista"
            className="w-9 h-9 p-2 rounded-full bg-red-100 text-red-700 hover:bg-red-200 inline-flex items-center justify-center"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  )
}