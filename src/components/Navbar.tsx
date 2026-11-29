import React, { useState } from 'react'
import { BarChart3, Calendar, LogOut, Menu, X, Sun, Moon, User } from 'lucide-react'
import type { ActiveTab } from '../types/task'
import { useAuth } from '../contexts/AuthContext'
import { useTheme } from '../contexts/ThemeContext'
import logoImg from '../assets/logo.jpg'

interface NavbarProps {
  activeTab: ActiveTab
  onTabChange: (tab: ActiveTab) => void
  taskCount: { total: number; pending: number }
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, onTabChange, taskCount }) => {
  const { user, signOut } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [showExitModal, setShowExitModal] = useState(false)

  const navItems: { label: ActiveTab; icon: React.ReactNode; badge?: number }[] = [
    { label: 'Tarefas', icon: <span className="w-5 h-5 flex items-center justify-center font-bold text-base">✓</span>, badge: taskCount.pending },
    { label: 'Análises', icon: <BarChart3 className="w-5 h-5" /> },
    { label: 'Calendário', icon: <Calendar className="w-5 h-5" /> },
  ]

  const handleLogout = async () => {
    setShowExitModal(false)
    await signOut()
  }

  // Nome ou email do usuário para o perfil
  const displayName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Usuário'

  return (
    <>
      <header className="sticky top-0 z-30 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 shadow-xs transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo / Brand */}
            <div className="flex items-center gap-3">
              <img
                src={logoImg}
                alt="TaskFlow Logo"
                className="w-10 h-10 rounded-xl shadow-md object-cover"
              />
              <div>
                <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-white block leading-tight">
                  TaskFlow
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400 hidden sm:block">
                  Produtividade Inteligente
                </span>
              </div>
            </div>

            {/* Desktop Navigation em formato de pílula única */}
            <nav className="hidden md:flex items-center p-1 bg-slate-100 dark:bg-slate-800/80 rounded-2xl gap-1 border border-slate-200/50 dark:border-slate-700/50" aria-label="Navegação principal">
              {navItems.map((item) => {
                const isActive = activeTab === item.label
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => onTabChange(item.label)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer outline-none border-none select-none transition-colors duration-100 ${
                      isActive
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/50 dark:hover:bg-slate-700/50'
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                    {typeof item.badge === 'number' && item.badge > 0 && (
                      <span
                        className={`ml-1 px-1.5 py-0.5 text-xs rounded-full font-bold ${
                          isActive
                            ? 'bg-white/20 text-white'
                            : 'bg-blue-100 dark:bg-blue-900/80 text-blue-700 dark:text-blue-300'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                )
              })}
            </nav>

            {/* Right actions: Theme toggle, Perfil, Logout & Mobile Menu Toggle */}
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Botão de Modo Escuro / Claro */}
              <button
                onClick={toggleTheme}
                className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                title={theme === 'dark' ? 'Mudar para modo claro' : 'Mudar para modo escuro'}
                aria-label="Alternar tema"
              >
                {theme === 'dark' ? (
                  <Sun className="w-5 h-5 text-amber-400" />
                ) : (
                  <Moon className="w-5 h-5 text-slate-600" />
                )}
              </button>

              {/* Perfil do Usuário */}
              <div className="hidden lg:flex items-center gap-2 pl-2 border-l border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
                <div className="w-7 h-7 rounded-full bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 flex items-center justify-center font-bold">
                  {displayName[0].toUpperCase()}
                </div>
                <div className="max-w-[120px] truncate font-medium text-slate-800 dark:text-slate-200">
                  {displayName}
                </div>
              </div>

              {/* Botão de Sair */}
              <button
                onClick={() => setShowExitModal(true)}
                className="hidden sm:inline-flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors cursor-pointer"
                aria-label="Sair da aplicação"
              >
                <LogOut className="w-4 h-4" />
                <span>Sair</span>
              </button>

              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-2 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg focus:outline-hidden"
                aria-label="Abrir menu móvel"
                aria-expanded={mobileMenuOpen}
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 pt-2 pb-4 space-y-1">
            <div className="flex items-center gap-2 px-3 py-2 text-xs text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-slate-800 mb-2">
              <User className="w-4 h-4 text-blue-600" />
              <span>Conectado como: <strong className="text-slate-800 dark:text-slate-200">{user?.email}</strong></span>
            </div>

            {navItems.map((item) => {
              const isActive = activeTab === item.label
              return (
                <button
                  key={item.label}
                  onClick={() => {
                    onTabChange(item.label)
                    setMobileMenuOpen(false)
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-base font-medium transition-colors ${
                    isActive
                      ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 font-semibold'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {item.icon}
                    <span>{item.label}</span>
                  </div>
                  {typeof item.badge === 'number' && item.badge > 0 && (
                    <span className="px-2 py-0.5 text-xs rounded-full bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 font-bold">
                      {item.badge} pendente{item.badge > 1 ? 's' : ''}
                    </span>
                  )}
                </button>
              )
            })}
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={() => {
                  setMobileMenuOpen(false)
                  setShowExitModal(true)
                }}
                className="w-full flex items-center gap-3 px-3 py-2.5 text-base font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors cursor-pointer"
              >
                <LogOut className="w-5 h-5" />
                <span>Sair da conta</span>
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Modal de Confirmação de Saída */}
      {showExitModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-sm w-full p-6 shadow-xl border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="w-12 h-12 rounded-full bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto">
              <LogOut className="w-6 h-6" />
            </div>
            <div className="text-center">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Deseja realmente sair?</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Sua sessão do Supabase será finalizada e você precisará entrar novamente para acessar suas tarefas.
              </p>
            </div>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setShowExitModal(false)}
                className="flex-1 px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={handleLogout}
                className="flex-1 px-4 py-2 text-sm font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                Sim, sair
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
