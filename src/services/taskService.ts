import type { Task } from '../types/task'
import { supabase } from './supabaseClient'

export interface TaskStorageService {
  getTasks(): Promise<Task[]>
  addTask(task: Omit<Task, 'id' | 'createdAt'>): Promise<Task>
  updateTask(id: string, updates: Partial<Task>): Promise<Task>
  deleteTask(id: string): Promise<void>
  toggleTask(id: string): Promise<Task>
}

interface SupabaseTaskRow {
  id: string
  user_id: string
  title: string
  description: string | null
  category: string
  priority: string
  due_date: string | null
  due_time: string | null
  completed: boolean
  created_at: string
}

function mapRowToTask(row: SupabaseTaskRow): Task {
  return {
    id: row.id,
    title: row.title,
    description: row.description || undefined,
    category: row.category as Task['category'],
    priority: row.priority as Task['priority'],
    dueDate: row.due_date || '',
    dueTime: row.due_time || undefined,
    completed: row.completed,
    createdAt: row.created_at,
  }
}

class SupabaseTaskService implements TaskStorageService {
  private async getUserId(): Promise<string> {
    const {
      data: { session },
    } = await supabase.auth.getSession()
    if (!session?.user) {
      // Se getSession não tiver, tenta getUser
      const { data: { user }, error } = await supabase.auth.getUser()
      if (error || !user) {
        throw new Error('Usuário não autenticado. Faça login novamente.')
      }
      return user.id
    }
    return session.user.id
  }

  async getTasks(): Promise<Task[]> {
    const userId = await this.getUserId()
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Erro ao buscar tarefas do Supabase:', error)
      throw error
    }

    return (data as SupabaseTaskRow[]).map(mapRowToTask)
  }

  async addTask(data: Omit<Task, 'id' | 'createdAt'>): Promise<Task> {
    const userId = await this.getUserId()
    const payload = {
      user_id: userId,
      title: data.title,
      description: data.description || null,
      category: data.category,
      priority: data.priority,
      due_date: data.dueDate || null,
      due_time: data.dueTime || null,
      completed: data.completed ?? false,
    }

    console.log('[taskService] Enviando payload para inserção:', payload)

    const { data: inserted, error } = await supabase
      .from('tasks')
      .insert([payload])
      .select()
      .single()

    if (error) {
      console.error('[taskService] Erro ao adicionar tarefa no Supabase:', error)
      throw new Error(`Erro Supabase (${error.code}): ${error.message} - ${error.details || ''}`)
    }

    return mapRowToTask(inserted as SupabaseTaskRow)
  }

  async updateTask(id: string, updates: Partial<Task>): Promise<Task> {
    const userId = await this.getUserId()
    const payload: Partial<SupabaseTaskRow> = {}
    if (updates.title !== undefined) payload.title = updates.title
    if (updates.description !== undefined) payload.description = updates.description || null
    if (updates.category !== undefined) payload.category = updates.category
    if (updates.priority !== undefined) payload.priority = updates.priority
    if (updates.dueDate !== undefined) payload.due_date = updates.dueDate || null
    if (updates.dueTime !== undefined) payload.due_time = updates.dueTime || null
    if (updates.completed !== undefined) payload.completed = updates.completed

    const { data, error } = await supabase
      .from('tasks')
      .update(payload)
      .eq('id', id)
      .eq('user_id', userId)
      .select()
      .single()

    if (error) {
      console.error('Erro ao atualizar tarefa no Supabase:', error)
      throw error
    }

    return mapRowToTask(data as SupabaseTaskRow)
  }

  async deleteTask(id: string): Promise<void> {
    const userId = await this.getUserId()
    const { error } = await supabase
      .from('tasks')
      .delete()
      .eq('id', id)
      .eq('user_id', userId)

    if (error) {
      console.error('Erro ao excluir tarefa do Supabase:', error)
      throw error
    }
  }

  async toggleTask(id: string): Promise<Task> {
    const userId = await this.getUserId()
    const { data: current, error: fetchErr } = await supabase
      .from('tasks')
      .select('completed')
      .eq('id', id)
      .eq('user_id', userId)
      .single()

    if (fetchErr || !current) {
      throw fetchErr || new Error('Tarefa não encontrada')
    }

    return this.updateTask(id, { completed: !current.completed })
  }
}

export const taskService: TaskStorageService = new SupabaseTaskService()
