import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { TaskDialog } from '@/components/tasks/task-dialog'
import type { Task } from '@/server/db/schema'

const mockInvalidate = vi.fn()
const mockCreateMutate = vi.fn()
const mockUpdateMutate = vi.fn()

let createIsPending = false
let updateIsPending = false

vi.mock('@/lib/trpc-client', () => ({
  api: {
    useUtils: () => ({
      task: {
        getAll: {
          invalidate: mockInvalidate,
        },
      },
    }),
    task: {
      create: {
        useMutation: (opts?: any) => ({
          mutate: mockCreateMutate,
          isPending: createIsPending,
          ...opts,
        }),
      },
      update: {
        useMutation: (opts?: any) => ({
          mutate: mockUpdateMutate,
          isPending: updateIsPending,
          ...opts,
        }),
      },
    },
  },
}))

const mockTask: Task = {
  id: 'task-1',
  title: 'Existing Task',
  description: 'Existing Description',
  completed: false,
  userId: 'user-1',
  createdAt: new Date(),
  updatedAt: new Date(),
}

const mockOnOpenChange = vi.fn()

describe('TaskDialog', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    createIsPending = false
    updateIsPending = false
  })

  describe('Modo CREATE', () => {
    it('renderiza título e campos vazios', () => {
      render(<TaskDialog open onOpenChange={mockOnOpenChange} />)

      expect(screen.getByText('Create New Task')).toBeInTheDocument()
      expect(screen.getByLabelText(/Title/i)).toHaveValue('')
      expect(screen.getByLabelText(/Description/i)).toHaveValue('')
    })
  })

  describe('Modo EDIT', () => {
    it('preenche campos com dados da task', () => {
      render(
        <TaskDialog open onOpenChange={mockOnOpenChange} task={mockTask} />,
      )

      expect(screen.getByLabelText(/Title/i)).toHaveValue('Existing Task')
      expect(screen.getByLabelText(/Description/i)).toHaveValue(
        'Existing Description',
      )
    })
  })

  describe('Criar Task', () => {
    it('chama createMutation e fecha dialog', async () => {
      const user = userEvent.setup()
      mockCreateMutate.mockImplementation((_data, opts) => {
        opts?.onSuccess?.()
      })

      render(<TaskDialog open onOpenChange={mockOnOpenChange} />)

      await user.type(screen.getByLabelText(/Title/i), 'Nova Task')
      await user.click(screen.getByText('Create Task'))

      expect(mockCreateMutate).toHaveBeenCalledWith({
        title: 'Nova Task',
        description: '',
      })

      await waitFor(() => {
        expect(mockInvalidate).toHaveBeenCalled()
        expect(mockOnOpenChange).toHaveBeenCalledWith(false)
      })
    })
  })

  describe('Editar Task', () => {
    it('chama updateMutation e fecha dialog', async () => {
      const user = userEvent.setup()
      mockUpdateMutate.mockImplementation((_data, opts) => {
        opts?.onSuccess?.()
      })

      render(
        <TaskDialog open onOpenChange={mockOnOpenChange} task={mockTask} />,
      )

      await user.clear(screen.getByLabelText(/Title/i))
      await user.type(screen.getByLabelText(/Title/i), 'Task Editada')
      await user.click(screen.getByText('Update Task'))

      expect(mockUpdateMutate).toHaveBeenCalledWith({
        id: 'task-1',
        title: 'Task Editada',
        description: 'Existing Description',
      })

      await waitFor(() => {
        expect(mockInvalidate).toHaveBeenCalled()
        expect(mockOnOpenChange).toHaveBeenCalledWith(false)
      })
    })
  })

  describe('Estados de loading', () => {
    it('mostra "Saving..." durante criação', () => {
      createIsPending = true

      render(<TaskDialog open onOpenChange={mockOnOpenChange} />)

      expect(screen.getByText('Saving...')).toBeInTheDocument()
    })

    it('desabilita botões durante loading', () => {
      createIsPending = true

      render(<TaskDialog open onOpenChange={mockOnOpenChange} />)

      expect(screen.getByText('Saving...')).toBeDisabled()
      expect(screen.getByText('Cancel')).toBeDisabled()
    })
  })

  describe('Cancel', () => {
    it('fecha dialog sem salvar', async () => {
      const user = userEvent.setup()

      render(<TaskDialog open onOpenChange={mockOnOpenChange} />)

      await user.click(screen.getByText('Cancel'))

      expect(mockCreateMutate).not.toHaveBeenCalled()
      expect(mockOnOpenChange).toHaveBeenCalledWith(false)
    })
  })

  describe('Visibilidade', () => {
    it('não renderiza quando open=false', () => {
      render(<TaskDialog open={false} onOpenChange={mockOnOpenChange} />)

      expect(
        screen.queryByText('Create New Task'),
      ).not.toBeInTheDocument()
    })
  })
})
