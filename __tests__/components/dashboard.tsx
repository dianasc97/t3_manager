import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import DashboardPage from '@/app/(dashboard)/dashboard/page'

let mockSession: any
let mockTasks: any[] | undefined
let mockIsLoading = false

vi.mock('@/lib/auth-client', () => ({
  useSession: () => ({
    data: mockSession,
    isPending: false,
  }),
}))

vi.mock('@/lib/trpc-client', () => ({
  api: {
    task: {
      getAll: {
        useQuery: () => ({
          data: mockTasks,
          isLoading: mockIsLoading,
        }),
      },
    },
  },
}))

const baseSession = {
  user: {
    id: 'user-1',
    name: 'John Doe',
    email: 'john@example.com',
    emailVerified: false,
    image: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
}

const baseTasks = [
  {
    id: 'task-1',
    title: 'Task 1',
    description: 'Description 1',
    completed: false,
  },
  {
    id: 'task-2',
    title: 'Task 2',
    description: 'Description 2',
    completed: true,
  },
  {
    id: 'task-3',
    title: 'Task 3',
    description: 'Description 3',
    completed: true,
  },
]

describe('Dashboard Page', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockSession = baseSession
    mockTasks = baseTasks
    mockIsLoading = false
  })

  describe('Cabeçalho', () => {
    it('renderiza título "Dashboard"', () => {
      render(<DashboardPage />)
      expect(screen.getByText('Dashboard')).toBeInTheDocument()
    })

    it('exibe mensagem de boas-vindas com nome do usuário', () => {
      render(<DashboardPage />)
      expect(
        screen.getByText(/Welcome back, John Doe!/),
      ).toBeInTheDocument()
    })

    it('usa "User" quando nome não disponível', () => {
      mockSession = {
        ...baseSession,
        user: { ...baseSession.user, name: null },
      }

      render(<DashboardPage />)
      expect(
        screen.getByText(/Welcome back, User!/),
      ).toBeInTheDocument()
    })
  })

  describe('Cards de Estatísticas', () => {
    it('exibe total de tasks corretamente', () => {
      render(<DashboardPage />)
      expect(screen.getByText('3')).toBeInTheDocument()
    })

    it('exibe tasks pendentes corretamente', () => {
      render(<DashboardPage />)
      expect(screen.getByText('1')).toBeInTheDocument()
    })

    it('exibe tasks completas corretamente', () => {
      render(<DashboardPage />)
      expect(screen.getByText('2')).toBeInTheDocument()
    })
  })

  describe('Estados de Carregamento', () => {
    it('mostra 0 quando está carregando', () => {
      mockIsLoading = true
      mockTasks = undefined

      render(<DashboardPage />)

      expect(screen.getAllByText('0').length).toBeGreaterThanOrEqual(3)
    })
  })

  describe('Casos Especiais', () => {
    it('mostra 0 quando não há tasks', () => {
      mockTasks = []

      render(<DashboardPage />)

      expect(screen.getAllByText('0').length).toBeGreaterThanOrEqual(3)
    })

    it('calcula corretamente quando todas estão completas', () => {
      mockTasks = baseTasks.map(t => ({ ...t, completed: true }))

      render(<DashboardPage />)

      expect(screen.getByText('3')).toBeInTheDocument()
    })

    it('calcula corretamente quando nenhuma está completa', () => {
      mockTasks = baseTasks.map(t => ({ ...t, completed: false }))

      render(<DashboardPage />)

      expect(screen.getByText('3')).toBeInTheDocument()
    })
  })
})
