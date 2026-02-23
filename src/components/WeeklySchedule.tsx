import { useState, useEffect } from 'react'
import { DndContext, DragEndEvent, DragOverlay, DragStartEvent } from '@dnd-kit/core'
import { SortableContext, arrayMove } from '@dnd-kit/sortable'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { BookOpen, Clock, Plus } from 'lucide-react'
 
import { useAuth } from '../contexts/AuthContext'
import { demoStudySessions, demoSubjects } from '../lib/demoData'

interface Subject {
  id: string
  name: string
  color: string
}

interface ScheduleItem {
  id: string
  subject_id: string
  day_of_week: number
  start_time: string
  duration_minutes: number
  subject?: Subject
}

type SessionRow = {
  id: string | number
  subject_id: string | number
  scheduled_date: string
  start_time: string
  duration_minutes: number
}

interface SortableItemProps {
  id: string
  item: ScheduleItem
  onDelete: (id: string) => void
}

function SortableScheduleItem({ id, item, onDelete }: SortableItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':')
    return `${hours}:${minutes}`
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="bg-white p-3 rounded-lg border shadow-sm cursor-move hover:shadow-md transition-shadow"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div 
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: item.subject?.color || '#3B82F6' }}
          />
          <div>
            <p className="font-medium text-sm text-gray-900">
              {item.subject?.name || 'Disciplina'}
            </p>
            <div className="flex items-center space-x-1 text-xs text-gray-500">
              <Clock size={12} />
              <span>{formatTime(item.start_time)} • {item.duration_minutes}min</span>
            </div>
          </div>
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation()
            onDelete(id)
          }}
          className="text-gray-400 hover:text-red-500 transition-colors"
        >
          ×
        </button>
      </div>
    </div>
  )
}

export default function WeeklySchedule() {
  const { user } = useAuth()
  const USE_HOSTINGER_SQL = import.meta.env.VITE_USE_HOSTINGER_SQL === 'true'
  const [scheduleItems, setScheduleItems] = useState<ScheduleItem[]>([])
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [activeId, setActiveId] = useState<string | null>(null)
  const [selectedTime, setSelectedTime] = useState<string>('09:00')
  const [selectedSubject, setSelectedSubject] = useState<string>('')
  const [selectedDuration, setSelectedDuration] = useState<number>(30)

  const daysOfWeek = [
    'Domingo',
    'Segunda',
    'Terça',
    'Quarta',
    'Quinta',
    'Sexta',
    'Sábado'
  ]

  const timeSlots = [
    '08:00', '09:00', '10:00', '11:00', '14:00', '15:00', '16:00', '17:00', '19:00', '20:00', '21:00'
  ]

  useEffect(() => {
    if (user) {
      fetchData()
    }
  }, [user])

  const fetchData = async () => {
    try {
      if (USE_HOSTINGER_SQL) {
        let subjectsData: Subject[] = []
        const sRes = await fetch(`/api/subjects.php?user_id=${user?.id}`)
        if (sRes.ok) {
          const sData = await sRes.json()
          subjectsData = Array.isArray(sData) ? sData : []
          setSubjects(subjectsData)
        } else {
          subjectsData = demoSubjects
          setSubjects(demoSubjects)
        }
        const today = new Date().toISOString().split('T')[0]
        const ssRes = await fetch(`/api/study_sessions.php?user_id=${user?.id}&start=${today}`)
        if (ssRes.ok) {
          const ssData: SessionRow[] = await ssRes.json()
          const converted = Array.isArray(ssData) ? ssData.map((session: SessionRow) => ({
            id: String(session.id),
            subject_id: String(session.subject_id),
            day_of_week: new Date(session.scheduled_date).getDay(),
            start_time: session.start_time,
            duration_minutes: session.duration_minutes,
            subject: subjectsData.find((s) => String(s.id) === String(session.subject_id))
          })) : []
          setScheduleItems(converted)
          return
        }
      }
      setSubjects(demoSubjects)
      const convertedItems = demoStudySessions.map(session => ({
        id: session.id,
        subject_id: session.subject_id,
        day_of_week: new Date(session.scheduled_date).getDay(),
        start_time: session.start_time,
        duration_minutes: session.duration_minutes,
        subject: session.subject
      }))
      setScheduleItems(convertedItems)
    } catch (error) {
      console.error('Error fetching schedule data:', error)
    }
  }

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string)
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    
    if (over && active.id !== over.id) {
      setScheduleItems((items) => {
        const oldIndex = items.findIndex(item => item.id === active.id)
        const newIndex = items.findIndex(item => item.id === over.id)
        return arrayMove(items, oldIndex, newIndex)
      })
    }
    
    setActiveId(null)
  }

  const addScheduleItem = async () => {
    if (!selectedSubject || !selectedTime) return

    try {
      if (USE_HOSTINGER_SQL) {
        const res = await fetch('/api/study_sessions.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            user_id: user?.id,
            subject_id: selectedSubject,
            scheduled_date: new Date().toISOString().split('T')[0],
            start_time: selectedTime,
            duration_minutes: selectedDuration,
            completed: false
          })
        })
        if (!res.ok) throw new Error('failed')
        const created = await res.json()
        const subject = subjects.find(s => String(s.id) === String(selectedSubject))
        setScheduleItems([...scheduleItems, { id: String(created.id), subject_id: String(selectedSubject), day_of_week: new Date(created.scheduled_date || new Date()).getDay(), start_time: selectedTime, duration_minutes: selectedDuration, subject }])
      }
      
      // Reset form
      setSelectedSubject('')
      setSelectedTime('09:00')
      setSelectedDuration(30)
    } catch (error) {
      console.error('Error adding schedule item:', error)
    }
  }

  const deleteScheduleItem = async (id: string) => {
    try {
      if (USE_HOSTINGER_SQL) {
        const res = await fetch('/api/study_sessions.php', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id, user_id: user?.id })
        })
        if (!res.ok) throw new Error('failed')
      }

      setScheduleItems(scheduleItems.filter(item => item.id !== id))
    } catch (error) {
      console.error('Error deleting schedule item:', error)
    }
  }

  const getTodayItems = () => {
    const today = new Date().getDay()
    return scheduleItems.filter(item => item.day_of_week === today)
  }

  const todayItems = getTodayItems()

  return (
    <div className="space-y-6">
      {/* Add New Schedule Item */}
      <div className="bg-white p-6 rounded-xl shadow-sm border">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Adicionar Sessão de Estudo</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Disciplina
            </label>
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Selecione uma disciplina</option>
              {subjects.map(subject => (
                <option key={subject.id} value={subject.id}>
                  {subject.name}
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Horário
            </label>
            <select
              value={selectedTime}
              onChange={(e) => setSelectedTime(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {timeSlots.map(time => (
                <option key={time} value={time}>
                  {time}
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Duração (min)
            </label>
            <select
              value={selectedDuration}
              onChange={(e) => setSelectedDuration(Number(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value={30}>30 min</option>
              <option value={45}>45 min</option>
              <option value={60}>1 hora</option>
              <option value={90}>1.5 horas</option>
              <option value={120}>2 horas</option>
            </select>
          </div>
          
          <div className="flex items-end">
            <button
              onClick={addScheduleItem}
              disabled={!selectedSubject}
              className="w-full inline-flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
            >
              <Plus className="w-4 h-4 mr-2" />
              Adicionar
            </button>
          </div>
        </div>
      </div>

      {/* Today's Schedule */}
      <div className="bg-white rounded-xl shadow-sm border">
        <div className="p-6 border-b">
          <h3 className="text-lg font-semibold text-gray-900">
            Hoje - {daysOfWeek[new Date().getDay()]}
          </h3>
          <p className="text-sm text-gray-600 mt-1">
            Arraste os itens para reordenar
          </p>
        </div>
        
        <div className="p-6">
          <DndContext onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
            <SortableContext items={todayItems.map(item => item.id)}>
              {todayItems.length > 0 ? (
                <div className="space-y-3">
                  {todayItems.map((item) => (
                    <SortableScheduleItem
                      key={item.id}
                      id={item.id}
                      item={item}
                      onDelete={deleteScheduleItem}
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">Nenhuma sessão agendada para hoje</p>
                  <p className="text-sm text-gray-500 mt-2">
                    Adicione uma sessão de estudo acima
                  </p>
                </div>
              )}
            </SortableContext>
            
            <DragOverlay>
              {activeId ? (
                <div className="bg-white p-3 rounded-lg border shadow-lg opacity-80">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 rounded-full bg-blue-500" />
                    <span className="font-medium text-sm text-gray-900">
                      Movendo item...
                    </span>
                  </div>
                </div>
              ) : null}
            </DragOverlay>
          </DndContext>
        </div>
      </div>
    </div>
  )
}