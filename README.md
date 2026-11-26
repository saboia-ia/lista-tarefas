# 📋 TaskFlow - Aplicativo de Gestão de Tarefas & Produtividade

<p align="center">
  <img src="public/logo.jpg" alt="TaskFlow Logo" width="120" style="border-radius: 24px;" />
</p>

![React](https://img.shields.io/badge/React-19-blue?style=for-the-badge&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=for-the-badge&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=for-the-badge&logo=tailwind-css)
![Supabase](https://img.shields.io/badge/Supabase-Auth_%26_Database-3ECF8E?style=for-the-badge&logo=supabase)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite)

O **TaskFlow** é um aplicativo web moderno, responsivo e seguro para gestão de tarefas individuais e produtividade diária. Desenvolvido com foco em experiência do usuário (UX), conta com suporte nativo a temas Claro e Escuro (*Dark Mode*), autenticação completa e sincronização em tempo real no banco PostgreSQL do Supabase com isolamento de dados por usuário via Row Level Security (RLS).

---

## ✨ Funcionalidades Principais

- **CRUD Completo de Tarefas**:
  - Criação, leitura, edição rápida e exclusão com feedback imediato.
  - Checkbox customizado com animação e efeito tachado ao concluir.
- **Categorização & Priorização Visual**:
  - Tags de Categoria coloridas: `Trabalho` (Azul), `Pessoal` (Esmeralda), `Estudos` (Roxo) e `Outros`.
  - Tags de Prioridade com indicador visual: `Alta` (Vermelho), `Média` (Âmbar) e `Baixa` (Neutro).
  - Data de vencimento com indicador visual de atraso (*overdue*).
- **Filtros Inteligentes & Busca**:
  - Abas com contadores numéricos em tempo real: **Todas**, **Pendentes** e **Concluídas**.
  - Dropdown de filtro por categoria.
  - Campo de busca instantânea por título e descrição.
- **Visualização de Calendário Mensal**:
  - Grade mensal interativa (Domingo a Sábado) com prévias de tarefas nos dias correspondentes.
  - Seleção de datas com painel de tarefas do dia e navegação rápida entre meses e botão "Hoje".
- **Painel de Análises & Métricas**:
  - Resumo de tarefas totais, taxa de conclusão, pendências por prioridade e progresso por categoria.
- **Autenticação Segura & Multi-usuário**:
  - Sistema de Login, Cadastro de conta e Recuperação de senha via Supabase Auth.
  - Perfis isolados: cada usuário acessa e gerencia exclusivamente as suas próprias tarefas.
- **Modo Escuro (Dark Mode)**:
  - Alternância de tema com persistência local e detecção automática da preferência do sistema operacional.

---

## 🛠️ Stack Tecnológica

- **Frontend**: [React 19](https://react.dev/), [TypeScript](https://www.typescriptlang.org/)
- **Estilização**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Ícones**: [Lucide React](https://lucide.dev/)
- **Build Tool**: [Vite](https://vitejs.dev/)
- **Backend as a Service (BaaS)**: [Supabase](https://supabase.com/) (PostgreSQL, Auth & Row Level Security)

---

## 🚀 Como Executar o Projeto Localmente

### 1. Pré-requisitos
- Node.js versão 18 ou superior instalado.
- Conta e projeto ativo no [Supabase](https://supabase.com/).

### 2. Clonar o repositório
```bash
git clone https://github.com/saboia-ia/lista-tarefas.git
cd lista-tarefas
```

### 3. Configurar variáveis de ambiente
Copie o arquivo de exemplo para `.env`:
```bash
cp .env.example .env
```
Edite o arquivo `.env` e preencha com as credenciais do seu projeto Supabase:
```env
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua-anon-public-key
```

### 4. Instalar as dependências
```bash
npm install
```

### 5. Executar em ambiente de desenvolvimento
```bash
npm run dev
```
Abra no navegador em `http://localhost:5173`.

### 6. Gerar build de produção
```bash
npm run build
```

---

## 🗄️ Estrutura do Banco de Dados (PostgreSQL)

Execute o seguinte script no SQL Editor do Supabase para provisionar a tabela:

```sql
CREATE TABLE IF NOT EXISTS public.tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    category TEXT NOT NULL CHECK (category IN ('Trabalho', 'Pessoal', 'Estudos', 'Outros')),
    priority TEXT NOT NULL CHECK (priority IN ('Alta', 'Média', 'Baixa')),
    due_date DATE,
    completed BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Permissões para as roles da API Supabase
GRANT ALL ON TABLE public.tasks TO authenticated;
GRANT ALL ON TABLE public.tasks TO anon;
GRANT USAGE ON SCHEMA public TO authenticated, anon;
```

---

## 📂 Estrutura de Diretórios

```
lista-tarefas/
├── public/              # Arquivos estáticos
├── src/
│   ├── components/      # Componentes de interface (TaskCard, Navbar, Modal, etc.)
│   ├── contexts/        # Contextos globais (AuthContext, ThemeContext)
│   ├── services/        # Serviços e adapters de persistência (supabaseClient, taskService)
│   ├── types/           # Tipagens TypeScript (Task, FilterStatus, etc.)
│   ├── App.tsx          # Componente raiz da aplicação
│   ├── index.css        # Configurações globais de estilo e Tailwind
│   └── main.tsx         # Ponto de entrada do React
├── .env.example         # Template seguro de variáveis de ambiente
├── .gitignore           # Regras de exclusão de arquivos sensíveis/temporários
├── package.json         # Dependências e scripts do projeto
├── tsconfig.json        # Configuração do TypeScript
└── vite.config.ts       # Configuração do Vite e plugins
```

---

## 👤 Autor

Desenvolvido por **[saboia-ia](https://github.com/saboia-ia)**.
