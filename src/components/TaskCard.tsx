import React from 'react'
import { Calendar, Clock, Trash2, Edit3, Check } from 'lucide-react'
import type { Task } from '../types/task'
import { CategoryBadge, PriorityBadge } from './Badges'

interface TaskCardProps {
  task: Task
  onToggle: (id: string) => void
  onDelete: (id: string) => void
  onEdit: (task: Task) => void
}

export const TaskCard: React.FC<TaskCardProps> = ({ task, onToggle, onDelete, onEdit }) => {
  const formatDueDate = (dateString: string) => {
    if (!dateString) return 'Sem data'
    try {
      const [year, month, day] = dateString.split('-')
      if (year && month && day) {
        return `${day}/${month}/${year}`
      }
      return dateString
    } catch {
      return dateString
    }
  }

  const isOverdue = () => {
    if (task.completed || !task.dueDate) return false
    const today = new Date().toISOString().split('T')[0]
    return task.dueDate < today
  }

  return (
    <div
      className={`group relative flex items-start gap-3.5 p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border transition-all duration-200 hover:shadow-md ${
        task.completed
          ? 'bg-slate-50/70 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800'
          : 'border-slate-200/90 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 shadow-xs'
      }`}
    >
      {/* Checkbox customizado do lado esquerdo */}
      <div className="pt-0.5 shrink-0">
        <button
          type="button"
          role="checkbox"
          aria-checked={task.completed}
          aria-label={`Marcar "${task.title}" como ${task.completed ? 'pendente' : 'concluída'}`}
          onClick={() => onToggle(task.id)}
          className={`w-6 h-6 rounded-lg border flex items-center justify-center transition-all cursor-pointer focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900 ${
            task.completed
              ? 'bg-emerald-500 border-emerald-500 text-white shadow-xs'
              : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-blue-500 hover:bg-blue-50/50 dark:hover:bg-slate-700'
          }`}
        >
          {task.completed && <Check className="w-4 h-4 stroke-[3]" />}
        </button>
      </div>

      {/* Conteúdo central da Tarefa */}
      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2 mb-1.5">
          <CategoryBadge category={task.category} />
          <PriorityBadge priority={task.priority} />

          {/* Data e Horário de Vencimento com Ícone */}
          <div
            className={`inline-flex items-center gap-1.5 text-xs font-medium px-2 py-0.5 rounded-md ${
              isOverdue()
                ? 'text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900'
                : 'text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700'
            }`}
            title={isOverdue() ? 'Tarefa em atraso!' : 'Data de vencimento'}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>{formatDueDate(task.dueDate)}</span>
            {task.dueTime && (
              <>
                <span className="opacity-40">•</span>
                <Clock className="w-3.5 h-3.5" />
                <span>{task.dueTime}</span>
              </>
            )}
          </div>
        </div>

        {/* Título da Tarefa em destaque */}
        <h3
          className={`text-base font-semibold text-slate-900 dark:text-slate-100 break-words transition-all ${
            task.completed ? 'line-through text-slate-400 dark:text-slate-500 opacity-60' : ''
          }`}
        >
          {task.title}
        </h3>

        {/* Descrição opcional */}
        {task.description && (
          <p
            className={`text-sm mt-1 text-slate-600 dark:text-slate-400 line-clamp-2 transition-all ${
              task.completed ? 'line-through text-slate-400 dark:text-slate-500 opacity-50' : ''
            }`}
          >
            {task.description}
          </p>
        )}
      </div>

      {/* Ações do lado direito: Editar e Lixeira */}
      <div className="flex items-center gap-1 shrink-0 pt-0.5">
        <button
          type="button"
          onClick={() => onEdit(task)}
          className="p-1.5 text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
          title="Editar tarefa"
          aria-label={`Editar ${task.title}`}
        >
          <Edit3 className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => onDelete(task.id)}
          className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
          title="Excluir tarefa"
          aria-label={`Excluir ${task.title}`}
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}
