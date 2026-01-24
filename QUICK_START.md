# 🚀 Quick Start Guide - T3 Task Manager

## Setup Rápido (5 minutos)

### 1. Instalar Dependências
```bash
npm install
```

### 2. Configurar PostgreSQL

**Opção A: PostgreSQL Local**
```bash
# Instalar PostgreSQL (se ainda não tiver)
# Ubuntu/Debian:
sudo apt install postgresql

# macOS (Homebrew):
brew install postgresql

# Criar banco de dados
createdb t3_task_manager
```

**Opção B: PostgreSQL com Docker**
```bash
docker run --name postgres-t3 \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=t3_task_manager \
  -p 5432:5432 \
  -d postgres:15
```

### 3. Configurar Variáveis de Ambiente

O arquivo `.env` já está configurado com valores padrão. Se você usou Docker ou tem credenciais diferentes, edite:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/t3_task_manager"
```

### 4. Executar Migrations

```bash
npm run db:push
```

### 5. Iniciar o Servidor

```bash
npm run dev
```

Acesse: **http://localhost:3000**

## 🎯 Primeiro Acesso

1. Clique em "Sign Up" para criar uma conta
2. Preencha: nome, email e senha (mínimo 8 caracteres)
3. Você será redirecionado automaticamente para o dashboard
4. Explore as funcionalidades:
   - **Dashboard**: Visão geral das suas tasks
   - **Tasks**: CRUD completo de tarefas
   - **Users**: Placeholder para gerenciamento de usuários

## 📦 Scripts Disponíveis

```bash
npm run dev          # Inicia em modo desenvolvimento
npm run build        # Build para produção
npm run start        # Inicia em produção
npm run lint         # Executa linter
npm run db:generate  # Gera migrations
npm run db:push      # Aplica migrations
npm run db:studio    # Abre Drizzle Studio (GUI do banco)
```

## 🐛 Troubleshooting

### Erro: "Cannot connect to database"
- Verifique se o PostgreSQL está rodando: `pg_isready`
- Confira as credenciais no arquivo `.env`
- Teste a conexão: `psql -U postgres -d t3_task_manager`

### Erro: "Port 3000 already in use"
- Mude a porta: `PORT=3001 npm run dev`
- Ou mate o processo: `lsof -ti:3000 | xargs kill`

### Migrations não aplicam
```bash
# Limpar e recriar
npm run db:push
```

## 🎨 Customização

### Mudar cores do tema
Edite `tailwind.config.ts` e `app/globals.css`

### Adicionar campos nas tasks
1. Atualize `src/server/db/schema.ts`
2. Execute `npm run db:push`
3. Atualize os componentes de formulário

### Adicionar novos routers tRPC
1. Crie em `src/server/api/routers/`
2. Importe em `src/server/api/root.ts`
3. Use no frontend: `api.seuRouter.suaProcedure.useQuery()`

## 📚 Recursos Úteis

- [Next.js Docs](https://nextjs.org/docs)
- [tRPC Docs](https://trpc.io/docs)
- [Drizzle ORM Docs](https://orm.drizzle.team/docs/overview)
- [Better Auth Docs](https://www.better-auth.com/docs)
- [shadcn/ui Docs](https://ui.shadcn.com/)
- [Tailwind CSS Docs](https://tailwindcss.com/docs)

## 💡 Próximos Passos

1. Explore o código em `src/`
2. Leia o README.md completo para entender as decisões técnicas
3. Experimente adicionar novos recursos
4. Configure testes (Jest + React Testing Library)
5. Configure CI/CD para deploy automático

---

Desenvolvido para o desafio T3 Stack ⚡
