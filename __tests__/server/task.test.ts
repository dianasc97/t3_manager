import { describe, it, expect, beforeEach, vi } from 'vitest'
import { taskRouter } from '@/server/api/routers/task'
import { createCallerFactory } from '@/server/api/trpc'
import type { Session } from 'better-auth/types'

vi.mock('nanoid', () => ({
  nanoid: () => 'test-id-' + Math.random().toString(36).substring(7),
}))

const createCaller = createCallerFactory(taskRouter)

const mockSession: Session = {
  id: 'session-1',
  userId: 'user-1',
  expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24), // 24h
  token: 'mock-token',
  ipAddress: '127.0.0.1',
  userAgent: 'test',
  user: {
    id: 'user-1',
    email: 'test@example.com',
    name: 'Test User',
    emailVerified: false,
    image: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  createdAt: new Date(),
  updatedAt: new Date(),
}

const mockDb = {
  query: {
    tasks: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
    },
  },
  insert: vi.fn(() => ({
    values: vi.fn(() => ({
      returning: vi.fn(),
    })),
  })),
  update: vi.fn(() => ({
    set: vi.fn(() => ({
      where: vi.fn(() => ({
        returning: vi.fn(),
      })),
    })),
  })),
  delete: vi.fn(() => ({
    where: vi.fn(),
  })),
}

describe('Task Router', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('getAll', () => {
    it('deve retornar apenas tasks do usuário autenticado', async () => {
      const mockTasks = [
        {
          id: 'task-1',
          title: 'Task 1',
          description: 'Description 1',
          completed: false,
          userId: 'user-1',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: 'task-2',
          title: 'Task 2',
          description: 'Description 2',
          completed: true,
          userId: 'user-1',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ]

      mockDb.query.tasks.findMany.mockResolvedValue(mockTasks)

      const caller = createCaller({
        db: mockDb as any,
        session: mockSession,
        userId: 'user-1',
      })

      const result = await caller.getAll()

      expect(result).toEqual(mockTasks)
      expect(mockDb.query.tasks.findMany).toHaveBeenCalledTimes(1)
    })

    it('deve retornar array vazio quando usuário não tem tasks', async () => {
      mockDb.query.tasks.findMany.mockResolvedValue([])

      const caller = createCaller({
        db: mockDb as any,
        session: mockSession,
        userId: 'user-1',
      })

      const result = await caller.getAll()

      expect(result).toEqual([])
      expect(result).toHaveLength(0)
    })
  })

  describe('create', () => {
    it('deve criar uma task com sucesso', async () => {
      const input = {
        title: 'Nova Task',
        description: 'Descrição da task',
      }

      const mockCreatedTask = {
        id: 'task-new',
        title: input.title,
        description: input.description,
        completed: false,
        userId: 'user-1',
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      const mockInsert = vi.fn(() => ({
        values: vi.fn(() => ({
          returning: vi.fn().mockResolvedValue([mockCreatedTask]),
        })),
      }))

      mockDb.insert = mockInsert

      const caller = createCaller({
        db: mockDb as any,
        session: mockSession,
        userId: 'user-1',
      })

      const result = await caller.create(input)

      expect(result).toEqual(mockCreatedTask)
      expect(mockInsert).toHaveBeenCalled()
    })

    it('deve criar task sem descrição (opcional)', async () => {
      const input = {
        title: 'Task sem descrição',
      }

      const mockCreatedTask = {
        id: 'task-new',
        title: input.title,
        description: undefined,
        completed: false,
        userId: 'user-1',
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      const mockInsert = vi.fn(() => ({
        values: vi.fn(() => ({
          returning: vi.fn().mockResolvedValue([mockCreatedTask]),
        })),
      }))

      mockDb.insert = mockInsert

      const caller = createCaller({
        db: mockDb as any,
        session: mockSession,
        userId: 'user-1',
      })

      const result = await caller.create(input)

      expect(result.title).toBe(input.title)
      expect(result.userId).toBe('user-1')
    })

    it('deve falhar ao criar task sem título', async () => {
      const input = {
        title: '',
        description: 'Descrição',
      }

      const caller = createCaller({
        db: mockDb as any,
        session: mockSession,
        userId: 'user-1',
      })

      await expect(caller.create(input as any)).rejects.toThrow()
    })
  })

  describe('update', () => {
    it('deve atualizar task do próprio usuário', async () => {
      const input = {
        id: 'task-1',
        title: 'Task Atualizada',
        description: 'Nova descrição',
      }

      const mockExistingTask = {
        id: 'task-1',
        title: 'Task Original',
        description: 'Descrição original',
        completed: false,
        userId: 'user-1',
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      const mockUpdatedTask = {
        ...mockExistingTask,
        title: input.title,
        description: input.description,
        updatedAt: new Date(),
      }

      mockDb.query.tasks.findFirst.mockResolvedValue(mockExistingTask)

      const mockUpdate = vi.fn(() => ({
        set: vi.fn(() => ({
          where: vi.fn(() => ({
            returning: vi.fn().mockResolvedValue([mockUpdatedTask]),
          })),
        })),
      }))

      mockDb.update = mockUpdate

      const caller = createCaller({
        db: mockDb as any,
        session: mockSession,
        userId: 'user-1',
      })

      const result = await caller.update(input)

      expect(result.title).toBe(input.title)
      expect(result.description).toBe(input.description)
      expect(mockDb.query.tasks.findFirst).toHaveBeenCalled()
    })

    it('deve falhar ao tentar atualizar task de outro usuário', async () => {
      const input = {
        id: 'task-1',
        title: 'Task Atualizada',
      }

      mockDb.query.tasks.findFirst.mockResolvedValue(null)

      const caller = createCaller({
        db: mockDb as any,
        session: mockSession,
        userId: 'user-1',
      })

      await expect(caller.update(input)).rejects.toThrow('Task not found')
    })
  })

  describe('delete', () => {
    it('deve deletar task do próprio usuário', async () => {
      const input = { id: 'task-1' }

      const mockExistingTask = {
        id: 'task-1',
        title: 'Task para deletar',
        description: null,
        completed: false,
        userId: 'user-1',
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      mockDb.query.tasks.findFirst.mockResolvedValue(mockExistingTask)

      const mockDelete = vi.fn(() => ({
        where: vi.fn().mockResolvedValue(undefined),
      }))

      mockDb.delete = mockDelete

      const caller = createCaller({
        db: mockDb as any,
        session: mockSession,
        userId: 'user-1',
      })

      const result = await caller.delete(input)

      expect(result).toEqual({ success: true })
      expect(mockDb.query.tasks.findFirst).toHaveBeenCalled()
      expect(mockDelete).toHaveBeenCalled()
    })

    it('deve falhar ao tentar deletar task de outro usuário', async () => {
      const input = { id: 'task-1' }

      mockDb.query.tasks.findFirst.mockResolvedValue(null)

      const caller = createCaller({
        db: mockDb as any,
        session: mockSession,
        userId: 'user-1',
      })

      await expect(caller.delete(input)).rejects.toThrow()
    })
  })

  describe('toggleComplete', () => {
    it('deve alternar status de completo para não completo', async () => {
      const input = { id: 'task-1' }

      const mockTask = {
        id: 'task-1',
        title: 'Task',
        description: null,
        completed: false,
        userId: 'user-1',
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      const mockUpdatedTask = {
        ...mockTask,
        completed: true,
        updatedAt: new Date(),
      }

      mockDb.query.tasks.findFirst.mockResolvedValue(mockTask)

      const mockUpdate = vi.fn(() => ({
        set: vi.fn(() => ({
          where: vi.fn(() => ({
            returning: vi.fn().mockResolvedValue([mockUpdatedTask]),
          })),
        })),
      }))

      mockDb.update = mockUpdate

      const caller = createCaller({
        db: mockDb as any,
        session: mockSession,
        userId: 'user-1',
      })

      const result = await caller.toggleComplete(input)

      expect(result.completed).toBe(true)
    })

    it('deve alternar status de não completo para completo', async () => {
      const input = { id: 'task-1' }

      const mockTask = {
        id: 'task-1',
        title: 'Task',
        description: null,
        completed: true,
        userId: 'user-1',
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      const mockUpdatedTask = {
        ...mockTask,
        completed: false,
        updatedAt: new Date(),
      }

      mockDb.query.tasks.findFirst.mockResolvedValue(mockTask)

      const mockUpdate = vi.fn(() => ({
        set: vi.fn(() => ({
          where: vi.fn(() => ({
            returning: vi.fn().mockResolvedValue([mockUpdatedTask]),
          })),
        })),
      }))

      mockDb.update = mockUpdate

      const caller = createCaller({
        db: mockDb as any,
        session: mockSession,
        userId: 'user-1',
      })

      const result = await caller.toggleComplete(input)

      expect(result.completed).toBe(false)
    })

    it('deve falhar ao tentar toggle em task de outro usuário', async () => {
      const input = { id: 'task-1' }

      mockDb.query.tasks.findFirst.mockResolvedValue(null)

      const caller = createCaller({
        db: mockDb as any,
        session: mockSession,
        userId: 'user-1',
      })

      await expect(caller.toggleComplete(input)).rejects.toThrow()
    })
  })

  describe('getById', () => {
    it('deve retornar task específica do usuário', async () => {
      const input = { id: 'task-1' }

      const mockTask = {
        id: 'task-1',
        title: 'Task específica',
        description: 'Descrição',
        completed: false,
        userId: 'user-1',
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      mockDb.query.tasks.findFirst.mockResolvedValue(mockTask)

      const caller = createCaller({
        db: mockDb as any,
        session: mockSession,
        userId: 'user-1',
      })

      const result = await caller.getById(input)

      expect(result).toEqual(mockTask)
      expect(result.id).toBe('task-1')
    })

    it('deve falhar ao buscar task de outro usuário', async () => {
      const input = { id: 'task-1' }

      mockDb.query.tasks.findFirst.mockResolvedValue(null)

      const caller = createCaller({
        db: mockDb as any,
        session: mockSession,
        userId: 'user-1',
      })

      await expect(caller.getById(input)).rejects.toThrow('Task not found')
    })
  })
})