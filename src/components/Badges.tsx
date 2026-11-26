import React from 'react'
import type { TaskCategory, TaskPriority } from '../types/task'

interface CategoryBadgeProps {
  category: TaskCategory
}

const categoryStyles: Record<TaskCategory, { bg: string; text: string; border: string }> = {
  Trabalho: {
    bg: 'bg-blue-50 dark:bg-blue-950/50',
    text: 'text-blue-700 dark:text-blue-300',
    border: 'border-blue-200 dark:border-blue-800',
  },
  Pessoal: {
    bg: 'bg-emerald-50 dark:bg-emerald-950/50',
    text: 'text-emerald-700 dark:text-emerald-300',
    border: 'border-emerald-200 dark:border-emerald-800',
  },
  Estudos: {
    bg: 'bg-purple-50 dark:bg-purple-950/50',
    text: 'text-purple-700 dark:text-purple-300',
    border: 'border-purple-200 dark:border-purple-800',
  },
  Outros: {
    bg: 'bg-slate-100 dark:bg-slate-800',
    text: 'text-slate-700 dark:text-slate-300',
    border: 'border-slate-200 dark:border-slate-700',
  },
}

export const CategoryBadge: React.FC<CategoryBadgeProps> = ({ category }) => {
  const style = categoryStyles[category] || categoryStyles.Outros
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider border ${style.bg} ${style.text} ${style.border}`}
    >
      {category}
    </span>
  )
}

interface PriorityBadgeProps {
  priority: TaskPriority
}

const priorityStyles: Record<TaskPriority, { bg: string; text: string; dot: string; border: string }> = {
  Alta: {
    bg: 'bg-rose-50 dark:bg-rose-950/50',
    text: 'text-rose-700 dark:text-rose-300',
    dot: 'bg-rose-500',
    border: 'border-rose-200 dark:border-rose-800',
  },
  Média: {
    bg: 'bg-amber-50 dark:bg-amber-950/50',
    text: 'text-amber-700 dark:text-amber-300',
    dot: 'bg-amber-500',
    border: 'border-amber-200 dark:border-amber-800',
  },
  Baixa: {
    bg: 'bg-slate-100 dark:bg-slate-800',
    text: 'text-slate-600 dark:text-slate-300',
    dot: 'bg-slate-400',
    border: 'border-slate-200 dark:border-slate-700',
  },
}

export const PriorityBadge: React.FC<PriorityBadgeProps> = ({ priority }) => {
  const style = priorityStyles[priority] || priorityStyles.Baixa
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${style.bg} ${style.text} ${style.border}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} aria-hidden="true" />
      {priority.toUpperCase()}
    </span>
  )
}
