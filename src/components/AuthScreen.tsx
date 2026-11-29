import React, { useState } from 'react'
import { Mail, Lock, User, ArrowRight, AlertCircle, CheckCircle, Sun, Moon } from 'lucide-react'
import { supabase } from '../services/supabaseClient'
import { useTheme } from '../contexts/ThemeContext'
import logoImg from '../assets/logo.jpg'

type AuthMode = 'login' | 'signup' | 'forgot'

export const AuthScreen: React.FC = () => {
  const { theme, toggleTheme } = useTheme()
  const [mode, setMode] = useState<AuthMode>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  const resetForm = (newMode: AuthMode) => {
    setMode(newMode)
    setErrorMsg('')
    setSuccessMsg('')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg('')
    setSuccessMsg('')
    setLoading(true)

    try {
      if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        })
        if (error) throw error
      } else if (mode === 'signup') {
        const { error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              full_name: name.trim() || undefined,
            },
          },
        })
        if (error) throw error
        setSuccessMsg('Conta criada com sucesso! Verifique seu e-mail caso seja necessária a confirmação ou faça login.')
      } else if (mode === 'forgot') {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: window.location.origin,
        })
        if (error) throw error
        setSuccessMsg('Instruções de recuperação de senha foram enviadas para seu e-mail!')
      }
    } catch (err: unknown) {
      if (err instanceof Error) {
        if (err.message.includes('Email not confirmed')) {
          setErrorMsg('E-mail ainda não confirmado. Verifique sua caixa de entrada ou spam para confirmar a conta.')
        } else if (err.message.includes('Invalid login credentials')) {
          setErrorMsg('E-mail ou senha incorretos. Verifique suas credenciais e tente novamente.')
        } else if (err.message.includes('email rate limit exceeded') || err.message.includes('rate limit')) {
          setErrorMsg('Limite de envio de e-mails do Supabase atingido (máx. 3 por hora no plano gratuito). Desative a confirmação de e-mail no painel do Supabase ou aguarde alguns minutos.')
        } else if (err.message.includes('User already registered')) {
          setErrorMsg('Este e-mail já está cadastrado. Alterne para a aba de login.')
        } else {
          setErrorMsg(err.message)
        }
      } else {
        setErrorMsg('Ocorreu um erro ao processar sua requisição.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-slate-50 dark:bg-slate-950 transition-colors duration-200">
      {/* Botão de alternância de tema no topo */}
      <button
        onClick={toggleTheme}
        className="fixed top-5 right-5 p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 shadow-xs hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        aria-label="Alternar tema claro/escuro"
        title={theme === 'dark' ? 'Mudar para modo claro' : 'Mudar para modo escuro'}
      >
        {theme === 'dark' ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-slate-700" />}
      </button>

      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-200/80 dark:border-slate-800 transition-colors">
        {/* Cabeçalho do Card */}
        <div className="text-center mb-8">
          <img
            src={logoImg}
            alt="TaskFlow Logo"
            className="w-16 h-16 rounded-2xl shadow-lg shadow-blue-500/25 mx-auto mb-3 object-cover"
          />
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {mode === 'login' && 'Bem-vindo de volta'}
            {mode === 'signup' && 'Criar sua conta'}
            {mode === 'forgot' && 'Recuperar senha'}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {mode === 'login' && 'Acesse suas tarefas sincronizadas no TaskFlow'}
            {mode === 'signup' && 'Comece a organizar sua produtividade pessoal e de equipe'}
            {mode === 'forgot' && 'Enviaremos um link para você redefinir sua senha'}
          </p>
        </div>

        {/* Mensagens de Feedback */}
        {errorMsg && (
          <div className="mb-5 flex items-start gap-2.5 p-3.5 text-sm text-rose-700 bg-rose-50 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-900 border border-rose-200 rounded-2xl animate-in fade-in duration-200">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-5 flex items-start gap-2.5 p-3.5 text-sm text-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-900 border border-emerald-200 rounded-2xl animate-in fade-in duration-200">
            <CheckCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Formulário */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' && (
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Nome Completo
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Seu nome"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:bg-white dark:focus:bg-slate-800 focus:outline-hidden focus:ring-2 focus:ring-blue-500 text-sm transition-all"
                />
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              E-mail
            </label>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="exemplo@email.com"
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:bg-white dark:focus:bg-slate-800 focus:outline-hidden focus:ring-2 focus:ring-blue-500 text-sm transition-all"
              />
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
            </div>
          </div>

          {mode !== 'forgot' && (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                  Senha
                </label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => resetForm('forgot')}
                    className="text-xs text-blue-600 dark:text-blue-400 hover:underline font-semibold cursor-pointer"
                  >
                    Esqueceu a senha?
                  </button>
                )}
              </div>
              <div className="relative">
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:bg-white dark:focus:bg-slate-800 focus:outline-hidden focus:ring-2 focus:ring-blue-500 text-sm transition-all"
                />
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold text-sm shadow-md shadow-blue-500/25 transition-all cursor-pointer"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <span>
                  {mode === 'login' && 'Entrar na conta'}
                  {mode === 'signup' && 'Cadastrar gratuitamente'}
                  {mode === 'forgot' && 'Enviar link de recuperação'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Rodapé do Card com Alternância de Modo */}
        <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800 text-center text-sm text-slate-500 dark:text-slate-400">
          {mode === 'login' && (
            <p>
              Ainda não tem conta?{' '}
              <button
                type="button"
                onClick={() => resetForm('signup')}
                className="text-blue-600 dark:text-blue-400 font-bold hover:underline cursor-pointer"
              >
                Cadastre-se
              </button>
            </p>
          )}

          {mode === 'signup' && (
            <p>
              Já possui uma conta?{' '}
              <button
                type="button"
                onClick={() => resetForm('login')}
                className="text-blue-600 dark:text-blue-400 font-bold hover:underline cursor-pointer"
              >
                Fazer login
              </button>
            </p>
          )}

          {mode === 'forgot' && (
            <p>
              Lembrou sua senha?{' '}
              <button
                type="button"
                onClick={() => resetForm('login')}
                className="text-blue-600 dark:text-blue-400 font-bold hover:underline cursor-pointer"
              >
                Voltar para o login
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
