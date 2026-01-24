import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { TaskCard } from '@/components/tasks/task-card'
import type { Task } from '@/server/db/schema'

const mockInvalidate = vi.fn()
const mockToggleMutate = vi.fn()
const mockDeleteMutate = vi.fn()

let toggleIsPending = false
let deleteIsPending = false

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
      toggleComplete: {
        useMutation: () => ({
          mutate: mockToggleMutate,
          isPending: toggleIsPending,
        }),
      },
      delete: {
        useMutation: () => ({
          mutate: mockDeleteMutate,
          isPending: deleteIsPending,
        }),
      },
    },
  },
}))

global.confirm = vi.fn(() => true)

const mockTask: Task = {
  id: 'task-1',
  title: 'Test Task',
  description: 'Test Description',
  completed: false,
  userId: 'user-1',
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01'),
}

describe('TaskCard', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    toggleIsPending = false
    deleteIsPending = false
  })

  describe('Renderização', () => {
    it('renderiza título, descrição e data', () => {
      render(<TaskCard task={mockTask} />)

      expect(screen.getByText('Test Task')).toBeInTheDocument()
      expect(screen.getByText('Test Description')).toBeInTheDocument()
      expect(screen.getByText(/Created:/)).toBeInTheDocument()
      expect(screen.getByText(/1\/1\/2024/)).toBeInTheDocument()
    })

    it('não renderiza descrição quando ausente', () => {
      render(<TaskCard task={{ ...mockTask, description: null }} />)
      expect(screen.queryByText('Test Description')).not.toBeInTheDocument()
    })
  })

  describe('Checkbox', () => {
    it('reflete estado completed', () => {
      render(<TaskCard task={mockTask} />)
      expect(screen.getByRole('checkbox')).not.toBeChecked()

      render(<TaskCard task={{ ...mockTask, completed: true }} />)
      expect(screen.getByRole('checkbox')).toBeChecked()
    })

    it('chama toggleComplete ao clicar', async () => {
      const user = userEvent.setup()
      render(<TaskCard task={mockTask} />)

      await user.click(screen.getByRole('checkbox'))
      expect(mockToggleMutate).toHaveBeenCalledWith({ id: 'task-1' })
    })
  })

  describe('Estilos visuais', () => {
    it('aplica estilos quando completa', () => {
      render(<TaskCard task={{ ...mockTask, completed: true }} />)

      expect(screen.getByText('Test Task')).toHaveClass('line-through')
    })
  })

  describe('Editar', () => {
    it('abre dialog ao clicar em editar', async () => {
      const user = userEvent.setup()
      render(<TaskCard task={mockTask} />)

      await user.click(screen.getAllByRole('button')[0])

      await waitFor(() => {
        expect(screen.getByText('Edit Task')).toBeInTheDocument()
      })
    })
  })

  describe('Deletar', () => {
    it('pede confirmação antes de deletar', async () => {
      const user = userEvent.setup()
      render(<TaskCard task={mockTask} />)

      await user.click(screen.getAllByRole('button')[1])

      expect(global.confirm).toHaveBeenCalled()
    })

    it('deleta quando confirmado', async () => {
      const user = userEvent.setup()
      render(<TaskCard task={mockTask} />)

      await user.click(screen.getAllByRole('button')[1])
      expect(mockDeleteMutate).toHaveBeenCalledWith({ id: 'task-1' })
    })

    it('não deleta quando cancelado', async () => {
      global.confirm = vi.fn(() => false)

      const user = userEvent.setup()
      render(<TaskCard task={mockTask} />)

      await user.click(screen.getAllByRole('button')[1])
      expect(mockDeleteMutate).not.toHaveBeenCalled()
    })
  })

  describe('Estados de loading', () => {
    it('desabilita checkbox durante toggle', () => {
      toggleIsPending = true

      render(<TaskCard task={mockTask} />)
      expect(screen.getByRole('checkbox')).toBeDisabled()
    })

    it('desabilita botão delete durante deleção', () => {
      deleteIsPending = true

      render(<TaskCard task={mockTask} />)
      expect(screen.getAllByRole('button')[1]).toBeDisabled()
    })
  })
})
