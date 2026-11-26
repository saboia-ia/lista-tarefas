import React, { useState, useMemo } from 'react'
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, CheckCircle2, Clock } from 'lucide-react'
import type { Task } from '../types/task'
import { TaskCard } from './TaskCard'

interface CalendarViewProps {
  tasks: Task[]
  onToggle: (id: string) => void
  onDelete: (id: string) => void
  onEdit: (task: Task) => void
}

export const CalendarView: React.FC<CalendarViewProps> = ({ tasks, onToggle, onDelete, onEdit }) => {
  const [currentDate, setCurrentDate] = useState(() => new Date())
  const [selectedDate, setSelectedDate] = useState<string>(() => {
    return new Date().toISOString().split('T')[0]
  })

  // Dias da semana
  const weekDays = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']

  // Mês e Ano atual
  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()

  // Navegação de mês
  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1))
  }

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1))
  }

  const handleToday = () => {
    const today = new Date()
    setCurrentDate(today)
    setSelectedDate(today.toISOString().split('T')[0])
  }

  // Nome do mês formatado
  const monthName = currentDate.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })

  // Mapear tarefas por data YYYY-MM-DD
  const tasksByDate = useMemo(() => {
    return tasks.reduce<Record<string, Task[]>>((acc, task) => {
      if (!task.dueDate) return acc
      if (!acc[task.dueDate]) acc[task.dueDate] = []
      acc[task.dueDate].push(task)
      return acc
    }, {})
  }, [tasks])

  // Gerar grade de dias do mês
  const calendarDays = useMemo(() => {
    const firstDayIndex = new Date(year, month, 1).getDay()
    const lastDate = new Date(year, month + 1, 0).getDate()
    const prevMonthLastDate = new Date(year, month, 0).getDate()

    const days = []

    // Dias do mês anterior para preencher início da semana
    for (let i = firstDayIndex - 1; i >= 0; i--) {
      const dayNum = prevMonthLastDate - i
      const d = new Date(year, month - 1, dayNum)
      const dateStr = d.toISOString().split('T')[0]
      days.push({
        dayNumber: dayNum,
        dateString: dateStr,
        isCurrentMonth: false,
      })
    }

    // Dias do mês corrente
    for (let i = 1; i <= lastDate; i++) {
      // Ajuste de fuso para string YYYY-MM-DD segura
      const monthStr = String(month + 1).padStart(2, '0')
      const dayStr = String(i).padStart(2, '0')
      const dateStr = `${year}-${monthStr}-${dayStr}`
      days.push({
        dayNumber: i,
        dateString: dateStr,
        isCurrentMonth: true,
      })
    }

    // Dias do próximo mês para completar 35 ou 42 células
    const remaining = (7 - (days.length % 7)) % 7
    for (let i = 1; i <= remaining; i++) {
      const monthStr = String(month + 2 > 12 ? 1 : month + 2).padStart(2, '0')
      const nextYear = month + 2 > 12 ? year + 1 : year
      const dayStr = String(i).padStart(2, '0')
      const dateStr = `${nextYear}-${monthStr}-${dayStr}`
      days.push({
        dayNumber: i,
        dateString: dateStr,
        isCurrentMonth: false,
      })
    }

    return days
  }, [year, month])

  const todayStr = new Date().toISOString().split('T')[0]
  const tasksForSelected = tasksByDate[selectedDate] || []

  const formattedSelectedDate = useMemo(() => {
    try {
      const [y, m, d] = selectedDate.split('-').map(Number)
      const date = new Date(y, m - 1, d)
      return date.toLocaleDateString('pt-BR', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    } catch {
      return selectedDate
    }
  }, [selectedDate])

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Cabeçalho do Calendário */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white capitalize flex items-center gap-2">
            <CalendarIcon className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            <span>Calendário Mensal</span>
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Planeje suas entregas e veja as tarefas distribuídas ao longo dos dias.
          </p>
        </div>

        {/* Controles de Navegação */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleToday}
            className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors shadow-xs cursor-pointer"
          >
            Hoje
          </button>

          <div className="flex items-center gap-1 bg-white dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
            <button
              onClick={handlePrevMonth}
              className="p-1.5 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              title="Mês anterior"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <span className="px-3 text-sm font-bold text-slate-800 dark:text-slate-200 capitalize min-w-[140px] text-center">
              {monthName}
            </span>
            <button
              onClick={handleNextMonth}
              className="p-1.5 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              title="Próximo mês"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Grade do Calendário Mensal */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden transition-colors">
        {/* Cabeçalho dos dias da semana */}
        <div className="grid grid-cols-7 border-b border-slate-200 dark:border-slate-800 bg-slate-50/75 dark:bg-slate-800/50 text-center py-2.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {weekDays.map((wd) => (
            <div key={wd}>{wd}</div>
          ))}
        </div>

        {/* Células de Dias */}
        <div className="grid grid-cols-7 auto-rows-fr divide-x divide-y divide-slate-100 dark:divide-slate-800/80">
          {calendarDays.map((dayItem, idx) => {
            const isSelected = selectedDate === dayItem.dateString
            const isToday = todayStr === dayItem.dateString
            const dayTasks = tasksByDate[dayItem.dateString] || []
            const pendingDayTasks = dayTasks.filter((t) => !t.completed)
            const completedDayTasks = dayTasks.filter((t) => t.completed)

            return (
              <button
                key={idx}
                type="button"
                onClick={() => setSelectedDate(dayItem.dateString)}
                className={`min-h-[85px] sm:min-h-[105px] p-2 text-left flex flex-col justify-between transition-all cursor-pointer relative group ${
                  !dayItem.isCurrentMonth
                    ? 'bg-slate-50/40 dark:bg-slate-950/40 text-slate-300 dark:text-slate-600'
                    : 'hover:bg-blue-50/40 dark:hover:bg-slate-800/50 text-slate-700 dark:text-slate-300'
                } ${
                  isSelected
                    ? 'ring-2 ring-blue-600 dark:ring-blue-500 bg-blue-50/30 dark:bg-blue-950/20 z-10'
                    : ''
                }`}
              >
                {/* Número do Dia */}
                <div className="flex items-center justify-between w-full">
                  <span
                    className={`inline-flex items-center justify-center w-6 h-6 text-xs font-bold rounded-full transition-colors ${
                      isToday
                        ? 'bg-blue-600 text-white'
                        : isSelected
                        ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                        : ''
                    }`}
                  >
                    {dayItem.dayNumber}
                  </span>

                  {dayTasks.length > 0 && (
                    <span className="hidden sm:inline-block text-[10px] font-semibold text-slate-400 dark:text-slate-500">
                      {dayTasks.length} {dayTasks.length === 1 ? 'tarefa' : 'tarefas'}
                    </span>
                  )}
                </div>

                {/* Marcadores / Badges no Dia */}
                <div className="space-y-1 w-full my-1">
                  {/* Prévia da 1ª tarefa em desktop */}
                  {dayTasks.slice(0, 2).map((task) => (
                    <div
                      key={task.id}
                      className={`hidden sm:flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium truncate ${
                        task.completed
                          ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 line-through'
                          : task.priority === 'Alta'
                          ? 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-900'
                          : 'bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-900'
                      }`}
                    >
                      <span className="truncate">{task.title}</span>
                    </div>
                  ))}

                  {/* Indicador resumido para mobile ou overflow */}
                  <div className="sm:hidden flex items-center gap-1 mt-1">
                    {pendingDayTasks.length > 0 && (
                      <span className="w-2 h-2 rounded-full bg-blue-600" title={`${pendingDayTasks.length} pendentes`} />
                    )}
                    {completedDayTasks.length > 0 && (
                      <span className="w-2 h-2 rounded-full bg-emerald-500" title={`${completedDayTasks.length} concluídas`} />
                    )}
                  </div>

                  {dayTasks.length > 2 && (
                    <div className="hidden sm:block text-[9px] font-bold text-slate-400 dark:text-slate-500 pl-1">
                      +{dayTasks.length - 2} mais
                    </div>
                  )}
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Painel do Dia Selecionado */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4 transition-colors">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-3 border-b border-slate-100 dark:border-slate-800 gap-2">
          <div>
            <span className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider block">
              Dia Selecionado
            </span>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white capitalize">
              {formattedSelectedDate}
            </h3>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-semibold bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-100 dark:border-blue-900">
              <Clock className="w-3.5 h-3.5" />
              {tasksForSelected.filter((t) => !t.completed).length} pendente(s)
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-100 dark:border-emerald-900">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {tasksForSelected.filter((t) => t.completed).length} concluída(s)
            </span>
          </div>
        </div>

        {tasksForSelected.length === 0 ? (
          <div className="text-center py-8 text-slate-400 dark:text-slate-500 text-sm">
            Nenhuma tarefa cadastrada com vencimento nesta data.
          </div>
        ) : (
          <div className="space-y-3">
            {tasksForSelected.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onToggle={onToggle}
                onDelete={onDelete}
                onEdit={onEdit}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
