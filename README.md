# T3 Task Manager 🚀

Uma aplicação full stack de gerenciamento de tarefas construída com o T3 Stack, implementando autenticação, dashboard e CRUD completo de tasks com tipagem forte ponta a ponta.

## 📋 Índice

- [Stack Tecnológica](#-stack-tecnológica)
- [Funcionalidades](#-funcionalidades)
- [Arquitetura](#-arquitetura)
- [Instalação](#-instalação)
- [Configuração](#-configuração)
- [Executando o Projeto](#-executando-o-projeto)
- [Estrutura do Projeto](#-estrutura-do-projeto)
- [Decisões Técnicas](#-decisões-técnicas)

## 🛠️ Stack Tecnológica

### Core
- **[Next.js 15](https://nextjs.org/)** - Framework React com App Router para renderização server-side e client-side
- **[TypeScript](https://www.typescriptlang.org/)** - Tipagem estática para JavaScript
- **[tRPC](https://trpc.io/)** - Type-safe API sem necessidade de schemas ou code generation
- **[Drizzle ORM](https://orm.drizzle.team/)** - ORM TypeScript-first para SQL databases
- **[Better Auth](https://www.better-auth.com/)** - Sistema de autenticação moderno e flexível
- **[Zod](https://zod.dev/)** - Schema validation com inferência de tipos TypeScript

### UI/Styling
- **[Tailwind CSS](https://tailwindcss.com/)** - Framework CSS utility-first
- **[shadcn/ui](https://ui.shadcn.com/)** - Componentes React reutilizáveis e acessíveis
- **[Radix UI](https://www.radix-ui.com/)** - Primitivos de UI acessíveis
- **[Lucide React](https://lucide.dev/)** - Ícones modernos

### Database
- **[PostgreSQL](https://www.postgresql.org/)** - Banco de dados relacional (configurável via DATABASE_URL)

## ✨ Funcionalidades

### Autenticação
- ✅ Cadastro de usuários (Sign Up) com validação Zod
- ✅ Login com email e senha (Sign In)
- ✅ Proteção de rotas autenticadas
- ✅ Logout seguro
- ✅ Sessões gerenciadas com Better Auth

### Dashboard
- ✅ Layout responsivo com sidebar
- ✅ Exibição de métricas de tasks (total, pendentes, completas)
- ✅ Informações do usuário autenticado
- ✅ Navegação intuitiva

### CRUD de Tasks
- ✅ **Criar** tarefas com título e descrição
- ✅ **Listar** todas as tarefas do usuário
- ✅ **Editar** tarefas existentes
- ✅ **Excluir** tarefas
- ✅ **Marcar como completa/incompleta**
- ✅ Associação automática de tasks ao usuário autenticado
- ✅ Validação completa com Zod (frontend e backend)
- ✅ Proteção: apenas o dono pode ver/editar/excluir suas tasks

## 🏗️ Arquitetura

### Camadas da Aplicação

```
┌─────────────────────────────────────────┐
│          Frontend (Next.js)             │
│  ┌───────────────────────────────────┐  │
│  │   React Components (shadcn/ui)    │  │
│  └───────────────────────────────────┘  │
│  ┌───────────────────────────────────┐  │
│  │    tRPC Client (React Query)      │  │
│  └───────────────────────────────────┘  │
└─────────────────────────────────────────┘
                    ↕
┌─────────────────────────────────────────┐
│          API Layer (tRPC)               │
│  ┌───────────────────────────────────┐  │
│  │  Type-safe Procedures + Zod       │  │
│  │  ├─ Public Procedures              │  │
│  │  └─ Protected Procedures           │  │
│  └───────────────────────────────────┘  │
└─────────────────────────────────────────┘
                    ↕
┌─────────────────────────────────────────┐
│       Database Layer (Drizzle)          │
│  ┌───────────────────────────────────┐  │
│  │     Schema & Migrations            │  │
│  └───────────────────────────────────┘  │
└─────────────────────────────────────────┘
                    ↕
┌─────────────────────────────────────────┐
│           PostgreSQL Database           │
└─────────────────────────────────────────┘
```

### Fluxo de Dados

1. **Usuário interage** com componentes React
2. **tRPC Client** envia requisição tipada
3. **tRPC Server** valida com Zod e verifica autenticação
4. **Drizzle ORM** executa queries SQL type-safe
5. **PostgreSQL** processa e retorna dados
6. Dados retornam pela mesma cadeia com **tipos preservados**

## 🚀 Instalação

### Pré-requisitos

- Node.js 18+ 
- npm ou yarn
- PostgreSQL instalado e rodando

### Passo a Passo

1. **Clone o repositório**
```bash
git clone <seu-repositorio>
cd t3-task-manager
```

2. **Instale as dependências**
```bash
npm install
```

3. **Configure as variáveis de ambiente**
```bash
cp .env.example .env
```

Edite o arquivo `.env` com suas configurações:

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/t3_task_manager"

# Better Auth
BETTER_AUTH_SECRET="sua-secret-key-super-segura-aqui"
BETTER_AUTH_URL="http://localhost:3000"

# Next.js
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

⚠️ **Importante**: Gere um secret seguro para produção:
```bash
openssl rand -base64 32
```

4. **Configure o banco de dados**

Crie o banco de dados PostgreSQL:
```bash
createdb t3_task_manager
```

Gere e execute as migrations:
```bash
npm run db:generate
npm run db:push
```

## 🏃 Executando o Projeto

### Modo Desenvolvimento
```bash
npm run dev
```

Acesse: [http://localhost:3000](http://localhost:3000)

### Modo Produção
```bash
npm run build
npm start
```

### Comandos Úteis

```bash
npm run db:generate

npm run db:push

npm run db:studio

# Linting
npm run lint
```

## 📁 Estrutura do Projeto

```
tt3-task-manager/
├── app/                          # Next.js App Router
│   ├── api/
│   │   ├── auth/[...all]/        # Better Auth API routes
│   │   └── trpc/[trpc]/          # tRPC API endpoint
│   ├── dashboard/
│   │   ├── tasks/
│   │   ├── users/
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── signin/
│   ├── signup/
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
│
├── src/
│   ├── components/
│   │   ├── layout/
│   │   │   ├── dashboard-layout.tsx
│   │   │   └── sidebar.tsx
│   │   ├── tasks/
│   │   │   ├── task-card.tsx
│   │   │   └── task-dialog.tsx
│   │   └── ui/
│   │       ├── button.tsx
│   │       ├── card.tsx
│   │       ├── checkbox.tsx
│   │       ├── dialog.tsx
│   │       ├── input.tsx
│   │       ├── label.tsx
│   │       └── textarea.tsx
│   │
│   ├── lib/
│   │   ├── auth.ts
│   │   ├── auth-client.ts
│   │   ├── trpc-client.tsx
│   │   └── utils.ts
│   │
│   └── server/
│       ├── api/
│       │   ├── routers/
│       │   │   └── task.ts
│       │   ├── root.ts
│       │   └── trpc.ts
│       └── db/
│           ├── index.ts
│           └── schema.ts
│
├── __tests__/                    # 🔴 TODOS os testes aqui
│   ├── components/
│   │   ├── task-card.test.tsx
│   │   ├── task-dialog.test.tsx
│   │   └── sidebar.test.tsx
│   │
│   ├── server/
│   │   ├── task.test.ts
│   │   └── auth-protection.test.ts
│   │
│   └── e2e/
│       ├── auth.spec.ts
│       ├── task.spec.ts
│       └── isolation.spec.ts
│
├── vitest.setup.ts               # 🔥 setup GLOBAL (mock único)
├── vitest.config.ts              # config Vitest
├── playwright.config.ts          # config Playwright
│
├── drizzle.config.ts
├── next.config.mjs
├── tailwind.config.ts
├── tsconfig.json
├── package.json
└── README.md
```

## 🎯 Decisões Técnicas

### 1. Arquitetura

**App Router do Next.js 15**
- Escolhido pela melhor performance com Server Components
- Roteamento baseado em arquivos mais intuitivo
- Suporte nativo a layouts aninhados

**Organização de Código**
- Separação clara entre client e server
- Componentes reutilizáveis em `/components`
- Lógica de negócio isolada em `/server`

### 2. tRPC para API

**Por que tRPC?**
- Type safety end-to-end automático
- Elimina necessidade de gerar tipos ou schemas
- Melhor DX com autocomplete e type checking
- Performance superior com queries otimizadas

**Implementação**
- Procedures públicas para endpoints não autenticados
- Procedures protegidas com middleware de autenticação
- Validação centralizada com Zod
- React Query para cache e refetch automático

### 3. Better Auth

**Vantagens sobre NextAuth**
- Setup mais simples e direto
- Melhor integração com Drizzle ORM
- API mais moderna e flexível
- Menos boilerplate

**Segurança**
- Passwords hasheados automaticamente
- Sessions com tokens seguros
- CSRF protection nativo
- Rate limiting configurável

### 4. Drizzle ORM

**Por que Drizzle?**
- Type safety completo no SQL
- Performance próxima ao SQL puro
- Migrations automáticas
- Drizzle Studio para visualização de dados
- Integração perfeita com Zod

**Schema Design**
```typescript
export const createTaskSchema = createInsertSchema(tasks, {
  title: z.string().min(1).max(255),
  description: z.string().max(1000).optional(),
})
```

### 5. Validação com Zod

**Estratégia de Validação**
1. Schema definido no banco (Drizzle)
2. Zod schemas derivados do schema Drizzle
3. Validação client-side nos formulários
4. Validação server-side nas procedures tRPC
5. Tipos TypeScript inferidos automaticamente

**Benefícios**
- Single source of truth
- Mensagens de erro customizadas
- Validação consistente em toda aplicação
- Type safety garantido

### 6. shadcn/ui

**Por que shadcn/ui?**
- Componentes copiáveis (não biblioteca)
- Customização total via Tailwind
- Acessibilidade com Radix UI
- Sem dependências extras em runtime

**Componentes Implementados**
- Button, Input, Card, Label, Textarea
- Dialog para modais
- Checkbox para tasks
- Tudo responsivo e acessível

### 7. Proteção de Rotas e Dados

**Estratégia de Segurança**
- Middleware de autenticação no tRPC
- Verificação de ownership nas mutations
- Server components para data fetching seguro
- Redirecionamento client-side para UX

```typescript
const existingTask = await ctx.db.query.tasks.findFirst({
  where: and(
    eq(tasks.id, input.id),
    eq(tasks.userId, ctx.userId)
  ),
})
```

### 8. Performance

**Otimizações Implementadas**
- React Query para cache inteligente
- Server Components onde possível
- Lazy loading de componentes
- Imagens otimizadas com Next.js Image
- CSS-in-JS evitado (Tailwind puro)

### 9. Developer Experience

**Ferramentas e Padrões**
- TypeScript strict mode
- ESLint configurado
- Prettier (recomendado)
- Commits convencionais (recomendado)
- Hot reload rápido

## 🔐 Segurança

- ✅ Passwords hasheados com bcrypt
- ✅ CSRF protection
- ✅ SQL injection prevenido (Drizzle ORM)
- ✅ XSS protection (React escapa automaticamente)
- ✅ Validação server-side obrigatória
- ✅ Sessions com tokens seguros
- ✅ Environment variables para secrets

## 🧪 Teste

O projeto utiliza Vitest, Testing Library e Playwright para garantir qualidade em diferentes níveis (unitário, integração e E2E).

🔹 Stack de Testes

Vitest – runner rápido e moderno

@testing-library/react – testes focados no comportamento do usuário

@testing-library/user-event – simulação realista de interações

Playwright – testes E2E

jsdom – ambiente DOM para testes de componentes

## 📈 Melhorias Futuras

- [ ] Paginação de tasks
- [ ] Filtros e busca
- [ ] Tags e categorias
- [ ] Prioridades de tasks
- [ ] Notificações
- [ ] Testes unitários e E2E
- [ ] CI/CD pipeline
- [ ] Deploy em Vercel/Railway
- [ ] Dark mode
- [ ] Internacionalização (i18n)

## 📝 Licença

Este projeto foi desenvolvido como um desafio técnico.

## 👨‍💻 Desenvolvimento

Para contribuir ou reportar bugs, por favor abra uma issue ou pull request.

---

Desenvolvido com ❤️ usando o T3 Stack
