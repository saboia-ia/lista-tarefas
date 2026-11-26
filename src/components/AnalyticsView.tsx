import React from 'react'
import { CheckCircle2, Clock, AlertTriangle, PieChart } from 'lucide-react'
import type { Task } from '../types/task'

interface AnalyticsViewProps {
  tasks: Task[]
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({ tasks }) => {
  const total = tasks.length
  const completed = tasks.filter((t) => t.completed).length
  const pending = total - completed
  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0

  const categories = ['Trabalho', 'Pessoal', 'Estudos', 'Outros'] as const
  const categoryStats = categories.map((cat) => ({
    name: cat,
    total: tasks.filter((t) => t.category === cat).length,
    completed: tasks.filter((t) => t.category === cat && t.completed).length,
  }))

  const priorities = ['Alta', 'Média', 'Baixa'] as const
  const priorityStats = priorities.map((prio) => ({
    name: prio,
    count: tasks.filter((t) => t.priority === prio && !t.completed).length,
  }))

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Visão Geral de Produtividade</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Acompanhe seu desempenho e métricas de tarefas concluídas.</p>
      </div>

      {/* Cards de Resumo */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs transition-colors">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Total de Tarefas</span>
            <PieChart className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="text-3xl font-extrabold text-slate-900 dark:text-white">{total}</div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Cadastradas no seu perfil</p>
        </div>

        <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs transition-colors">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Concluídas</span>
            <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">{completed}</div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Taxa de sucesso: {completionRate}%</p>
        </div>

        <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs transition-colors">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Pendentes</span>
            <Clock className="w-5 h-5 text-amber-600 dark:text-amber-400" />
          </div>
          <div className="text-3xl font-extrabold text-amber-600 dark:text-amber-400">{pending}</div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Aguardando resolução</p>
        </div>

        <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs transition-colors">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Alta Prioridade</span>
            <AlertTriangle className="w-5 h-5 text-rose-600 dark:text-rose-400" />
          </div>
          <div className="text-3xl font-extrabold text-rose-600 dark:text-rose-400">
            {tasks.filter((t) => t.priority === 'Alta' && !t.completed).length}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Pendências urgentes</p>
        </div>
      </div>

      {/* Barra de Progresso Geral */}
      <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3 transition-colors">
        <div className="flex justify-between items-center text-sm font-semibold text-slate-700 dark:text-slate-300">
          <span>Progresso de Conclusão</span>
          <span className="text-blue-600 dark:text-blue-400 font-bold">{completionRate}%</span>
        </div>
        <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-3 overflow-hidden">
          <div
            className="bg-blue-600 dark:bg-blue-500 h-3 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${completionRate}%` }}
          />
        </div>
      </div>

      {/* Distribuição por Categorias & Prioridades */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4 transition-colors">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Progresso por Categoria</h3>
          <div className="space-y-3">
            {categoryStats.map((item) => {
              const pct = item.total > 0 ? Math.round((item.completed / item.total) * 100) : 0
              return (
                <div key={item.name} className="space-y-1.5">
                  <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                    <span>{item.name} ({item.completed}/{item.total})</span>
                    <span>{pct}%</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-slate-700 dark:bg-slate-400 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4 transition-colors">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Pendências por Prioridade</h3>
          <div className="grid grid-cols-3 gap-3 text-center">
            {priorityStats.map((prio) => (
              <div key={prio.name} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-750">
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">{prio.name}</div>
                <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">{prio.count}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
