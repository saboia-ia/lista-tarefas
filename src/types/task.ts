export type TaskPriority = 'Baixa' | 'Média' | 'Alta'

export type TaskCategory = 'Trabalho' | 'Pessoal' | 'Estudos' | 'Outros'

export interface Task {
  id: string
  title: string
  description?: string
  category: TaskCategory
  priority: TaskPriority
  dueDate: string // Formato YYYY-MM-DD
  dueTime?: string // Formato HH:MM
  completed: boolean
  createdAt: string
}

export type FilterStatus = 'Todas' | 'Pendentes' | 'Concluídas'

export type ActiveTab = 'Tarefas' | 'Análises' | 'Calendário'
