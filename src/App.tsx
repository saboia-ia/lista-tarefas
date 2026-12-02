import { useState, useEffect, useMemo, useCallback } from 'react'
import { Plus, Search, CheckCircle2, ListFilter, AlertCircle, Flag } from 'lucide-react'
import type { Task, FilterStatus, ActiveTab, TaskCategory, TaskPriority } from './types/task'
import { taskService } from './services/taskService'
import { useAuth } from './contexts/AuthContext'
import { Navbar } from './components/Navbar'
import { TaskCard } from './components/TaskCard'
import { TaskModal } from './components/TaskModal'
import { AnalyticsView } from './components/AnalyticsView'
import { CalendarView } from './components/CalendarView'
import { AuthScreen } from './components/AuthScreen'

export function App() {
  const { user, loading: authLoading } = useAuth()
  const [tasks, setTasks] = useState<Task[]>([])
  const [activeTab, setActiveTab] = useState<ActiveTab>('Tarefas')
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('Todas')
  const [categoryFilter, setCategoryFilter] = useState<TaskCategory | 'Todas'>('Todas')
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | 'Todas'>('Todas')
  const [searchTerm, setSearchTerm] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [taskToEdit, setTaskToEdit] = useState<Task | null>(null)
  const [loading, setLoading] = useState(true)

  // Carregar tarefas do usuário autenticado no Supabase
  const loadTasks = useCallback(async () => {
    if (!user) return
    setLoading(true)
    try {
      const data = await taskService.getTasks()
      setTasks(data)
    } catch (err) {
      console.error('Falha ao carregar tarefas:', err)
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    if (user) {
      loadTasks()
    } else {
      setTasks([])
      setLoading(false)
    }
  }, [user, loadTasks])

  // Ações CRUD
  const handleToggle = async (id: string) => {
    try {
      const updated = await taskService.toggleTask(id)
      setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)))
    } catch (err) {
      console.error('Erro ao atualizar status da tarefa:', err)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await taskService.deleteTask(id)
      setTasks((prev) => prev.filter((t) => t.id !== id))
    } catch (err) {
      console.error('Erro ao excluir tarefa:', err)
    }
  }

  const handleSaveTask = async (data: Omit<Task, 'id' | 'createdAt' | 'completed'>) => {
    try {
      if (taskToEdit) {
        const updated = await taskService.updateTask(taskToEdit.id, data)
        setTasks((prev) => prev.map((t) => (t.id === taskToEdit.id ? updated : t)))
      } else {
        const created = await taskService.addTask({
          ...data,
          completed: false,
        })
        setTasks((prev) => [created, ...prev])
      }
      setIsModalOpen(false)
      setTaskToEdit(null)
    } catch (err: unknown) {
      console.error('Erro ao salvar tarefa:', err)
      alert(err instanceof Error ? err.message : 'Erro ao salvar tarefa no Supabase')
    }
  }

  const handleOpenEdit = (task: Task) => {
    setTaskToEdit(task)
    setIsModalOpen(true)
  }

  // Filtragem de tarefas
  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      if (filterStatus === 'Pendentes' && task.completed) return false
      if (filterStatus === 'Concluídas' && !task.completed) return false

      if (categoryFilter !== 'Todas' && task.category !== categoryFilter) return false
      if (priorityFilter !== 'Todas' && task.priority !== priorityFilter) return false

      if (searchTerm.trim()) {
        const search = searchTerm.toLowerCase()
        const matchesTitle = task.title.toLowerCase().includes(search)
        const matchesDesc = task.description?.toLowerCase().includes(search) || false
        if (!matchesTitle && !matchesDesc) return false
      }

      return true
    })
  }, [tasks, filterStatus, categoryFilter, priorityFilter, searchTerm])

  // Se a verificação de autenticação estiver ocorrendo
  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Verificando sessão...</span>
        </div>
      </div>
    )
  }

  // Se não estiver autenticado, exibe a tela de login / cadastro / recuperação
  if (!user) {
    return <AuthScreen />
  }

  const pendingCount = tasks.filter((t) => !t.completed).length
  const completedCount = tasks.filter((t) => t.completed).length
  const totalCount = tasks.length

  const filterButtons: { status: FilterStatus; count: number }[] = [
    { status: 'Todas', count: totalCount },
    { status: 'Pendentes', count: pendingCount },
    { status: 'Concluídas', count: completedCount },
  ]

  const hasActiveFilters =
    filterStatus !== 'Todas' ||
    categoryFilter !== 'Todas' ||
    priorityFilter !== 'Todas' ||
    searchTerm.trim().length > 0

  const clearFilters = () => {
    setFilterStatus('Todas')
    setCategoryFilter('Todas')
    setPriorityFilter('Todas')
    setSearchTerm('')
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col font-sans text-slate-900 dark:text-slate-100 transition-colors duration-200">
      {/* Cabeçalho / Navbar */}
      <Navbar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        taskCount={{ total: tasks.length, pending: pendingCount }}
      />

      {/* Conteúdo Principal */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {loading ? (
          <div className="flex items-center justify-center py-20 text-slate-500 dark:text-slate-400">
            <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mr-3" />
            <span className="text-sm font-medium">Carregando suas tarefas sincronizadas...</span>
          </div>
        ) : (
          <>
            {/* Aba de Tarefas */}
            {activeTab === 'Tarefas' && (
              <div className="space-y-6">
                {/* Top Banner de Boas-vindas e Ação Principal */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2">
                  <div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                      Minhas Tarefas
                    </h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                      Você tem <span className="font-semibold text-blue-600 dark:text-blue-400">{pendingCount}</span>{' '}
                      tarefa{pendingCount !== 1 ? 's' : ''} pendente{pendingCount !== 1 ? 's' : ''}.
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      setTaskToEdit(null)
                      setIsModalOpen(true)
                    }}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-md shadow-blue-500/20 hover:shadow-lg transition-all cursor-pointer"
                  >
                    <Plus className="w-5 h-5 stroke-[2.5]" />
                    <span>Nova Tarefa</span>
                  </button>
                </div>

                {/* Barra de Filtros e Busca */}
                <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-3 transition-colors">
                  <div className="space-y-3 sm:space-y-0 sm:flex sm:items-center sm:justify-between sm:gap-4">
                    {/* Abas de Status: Todas, Pendentes, Concluídas com contadores */}
                    <div className="flex items-center p-1 bg-slate-100 dark:bg-slate-800 rounded-xl gap-1">
                      {filterButtons.map(({ status, count }) => {
                        const isActive = filterStatus === status
                        return (
                          <button
                            key={status}
                            type="button"
                            onClick={() => setFilterStatus(status)}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold cursor-pointer outline-none focus:outline-none focus:ring-0 select-none ${
                              isActive
                                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                            }`}
                          >
                            <span>{status}</span>
                            <span
                              className={`px-1.5 py-0.2 rounded-full text-[11px] font-bold ${
                                isActive
                                  ? 'bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300'
                                  : 'bg-slate-200/80 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                              }`}
                            >
                              {count}
                            </span>
                          </button>
                        )
                      })}
                    </div>

                    {/* Campo de Busca & Filtro de Categoria */}
                    <div className="flex flex-wrap items-center gap-2.5">
                      <div className="relative flex-1 sm:w-60">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
                        <input
                          type="text"
                          placeholder="Buscar tarefas..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          aria-label="Buscar tarefas"
                          className="w-full pl-9 pr-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm placeholder:text-slate-400 dark:placeholder:text-slate-500 text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-800 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                        />
                      </div>

                      <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-1.5">
                        <ListFilter className="w-4 h-4 text-slate-400" />
                        <select
                          value={categoryFilter}
                          onChange={(e) => setCategoryFilter(e.target.value as TaskCategory | 'Todas')}
                          aria-label="Filtrar por categoria"
                          className="bg-transparent text-xs font-semibold text-slate-700 dark:text-slate-300 focus:outline-hidden cursor-pointer"
                        >
                          <option value="Todas" className="bg-white dark:bg-slate-900">Todas Categorias</option>
                          <option value="Trabalho" className="bg-white dark:bg-slate-900">Trabalho</option>
                          <option value="Pessoal" className="bg-white dark:bg-slate-900">Pessoal</option>
                          <option value="Estudos" className="bg-white dark:bg-slate-900">Estudos</option>
                          <option value="Outros" className="bg-white dark:bg-slate-900">Outros</option>
                        </select>
                      </div>

                      <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-1.5">
                        <Flag className="w-4 h-4 text-slate-400" />
                        <select
                          value={priorityFilter}
                          onChange={(e) => setPriorityFilter(e.target.value as TaskPriority | 'Todas')}
                          aria-label="Filtrar por prioridade"
                          className="bg-transparent text-xs font-semibold text-slate-700 dark:text-slate-300 focus:outline-hidden cursor-pointer"
                        >
                          <option value="Todas" className="bg-white dark:bg-slate-900">Todas Prioridades</option>
                          <option value="Alta" className="bg-white dark:bg-slate-900">Alta</option>
                          <option value="Média" className="bg-white dark:bg-slate-900">Média</option>
                          <option value="Baixa" className="bg-white dark:bg-slate-900">Baixa</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Lista de Tarefas Renderizada */}
                {filteredTasks.length === 0 ? (
                  <div className="text-center py-16 px-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs transition-colors">
                    <div className="w-14 h-14 bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 rounded-full flex items-center justify-center mx-auto mb-3">
                      <CheckCircle2 className="w-7 h-7" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">Nenhuma tarefa encontrada</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
                      {hasActiveFilters && tasks.length > 0
                        ? 'Nenhuma tarefa corresponde aos filtros selecionados no momento.'
                        : 'Você ainda não possui nenhuma tarefa criada neste perfil.'}
                    </p>
                    {tasks.length === 0 ? (
                      <button
                        onClick={() => {
                          setTaskToEdit(null)
                          setIsModalOpen(true)
                        }}
                        className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        Criar primeira tarefa
                      </button>
                    ) : (
                      hasActiveFilters && (
                        <button
                          type="button"
                          onClick={clearFilters}
                          className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl text-sm font-semibold hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                        >
                          Limpar filtros
                        </button>
                      )
                    )}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredTasks.map((task) => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        onToggle={handleToggle}
                        onDelete={handleDelete}
                        onEdit={handleOpenEdit}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Aba de Análises */}
            {activeTab === 'Análises' && <AnalyticsView tasks={tasks} />}

            {/* Aba de Calendário */}
            {activeTab === 'Calendário' && (
              <CalendarView
                tasks={tasks}
                onToggle={handleToggle}
                onDelete={handleDelete}
                onEdit={handleOpenEdit}
              />
            )}
          </>
        )}
      </main>

      {/* Modal de Criação / Edição */}
      <TaskModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false)
          setTaskToEdit(null)
        }}
        onSave={handleSaveTask}
        taskToEdit={taskToEdit}
      />

      {/* Rodapé Moderno */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-4 mt-auto transition-colors">
        <div className="max-w-5xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 dark:text-slate-400 gap-2">
          <span>TaskFlow • Perfil: {user.email}</span>
          <span className="flex items-center gap-1">
            <AlertCircle className="w-3.5 h-3.5 text-blue-500" />
            Isolamento de tarefas ativo com Supabase Auth & RLS
          </span>
        </div>
      </footer>
    </div>
  )
}

export default App
