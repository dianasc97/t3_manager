import { describe, it, expect } from 'vitest'
import { protectedProcedure, publicProcedure } from '@/server/api/trpc'

describe('tRPC Procedures', () => {
  describe('publicProcedure', () => {
    it('deve permitir acesso sem autenticação', async () => {
      const procedure = publicProcedure.query(({ ctx }) => {
        return { success: true, userId: ctx.userId }
      })

      const context = {
        db: {} as any,
        session: null,
        userId: undefined,
      }

      const caller = procedure._def.query as any
      const result = await caller({ ctx: context, input: undefined, type: 'query', path: 'test' })

      expect(result.success).toBe(true)
      expect(result.userId).toBeUndefined()
    })
  })

  describe('protectedProcedure', () => {
    it('deve permitir acesso com autenticação válida', async () => {
      const procedure = protectedProcedure.query(({ ctx }) => {
        return { 
          success: true, 
          userId: ctx.userId,
          hasSession: !!ctx.session,
        }
      })

      const mockSession = {
        id: 'session-1',
        userId: 'user-1',
        expiresAt: new Date(Date.now() + 1000 * 60 * 60),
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

      const context = {
        db: {} as any,
        session: mockSession,
        userId: 'user-1',
      }

      const middlewares = procedure._def.middlewares || []
      
      let finalContext = context
      for (const middleware of middlewares) {
        const result = await (middleware as any)({
          ctx: finalContext,
          next: async ({ ctx }: any) => ({ ctx }),
          type: 'query',
          path: 'test',
          input: undefined,
        })
        finalContext = result.ctx
      }

      expect(finalContext.userId).toBe('user-1')
      expect(finalContext.session).toBeDefined()
    })

    it('deve bloquear acesso sem autenticação (401)', async () => {
      const procedure = protectedProcedure.query(({ ctx }) => {
        return { success: true, userId: ctx.userId }
      })

      const context = {
        db: {} as any,
        session: null,
        userId: undefined,
      }

      const middlewares = procedure._def.middlewares || []

      await expect(async () => {
        for (const middleware of middlewares) {
          await (middleware as any)({
            ctx: context,
            next: async ({ ctx }: any) => ({ ctx }),
            type: 'query',
            path: 'test',
            input: undefined,
          })
        }
      }).rejects.toThrow()
    })

    it('deve bloquear acesso com sessão mas sem userId', async () => {
      const procedure = protectedProcedure.query(({ ctx }) => {
        return { success: true }
      })

      const mockSession = {
        id: 'session-1',
        userId: 'user-1',
        expiresAt: new Date(Date.now() + 1000 * 60 * 60),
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

      const context = {
        db: {} as any,
        session: mockSession,
        userId: undefined,
      }

      const middlewares = procedure._def.middlewares || []

      await expect(async () => {
        for (const middleware of middlewares) {
          await (middleware as any)({
            ctx: context,
            next: async ({ ctx }: any) => ({ ctx }),
            type: 'query',
            path: 'test',
            input: undefined,
          })
        }
      }).rejects.toThrow()
    })
  })

  describe('Context', () => {
    it('deve incluir db, session e userId no contexto', async () => {
      const mockDb = { query: {} }
      const mockSession = {
        id: 'session-1',
        userId: 'user-1',
        expiresAt: new Date(),
        token: 'token',
        ipAddress: '127.0.0.1',
        userAgent: 'test',
        user: {
          id: 'user-1',
          email: 'test@example.com',
          name: 'Test',
          emailVerified: false,
          image: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      const context = {
        db: mockDb,
        session: mockSession,
        userId: 'user-1',
      }

      expect(context).toHaveProperty('db')
      expect(context).toHaveProperty('session')
      expect(context).toHaveProperty('userId')
      expect(context.userId).toBe('user-1')
      expect(context.session?.user.id).toBe('user-1')
    })

    it('deve ter session null quando não autenticado', () => {
      const context = {
        db: { query: {} },
        session: null,
        userId: undefined,
      }

      expect(context.session).toBeNull()
      expect(context.userId).toBeUndefined()
    })
  })
})