import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Sidebar } from '@/components/layout/sidebar'

let mockPathname = '/dashboard'

vi.mock('next/navigation', () => ({
  usePathname: () => mockPathname,
  useRouter: () => ({
    push: vi.fn(),
  }),
}))

const mockSignOut = vi.fn()

vi.mock('@/lib/auth-client', () => ({
  signOut: mockSignOut,
}))

delete (window as any).location
window.location = { href: '' } as any

describe('Sidebar', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockPathname = '/dashboard'
    window.location.href = ''
  })

  describe('Renderização', () => {
    it('renderiza o título "T3 Task Manager"', () => {
      render(<Sidebar />)
      expect(screen.getByText('T3 Task Manager')).toBeInTheDocument()
    })

    it('renderiza todos os links de navegação', () => {
      render(<Sidebar />)

      expect(screen.getByText('Dashboard')).toBeInTheDocument()
      expect(screen.getByText('Users')).toBeInTheDocument()
      expect(screen.getByText('Tasks')).toBeInTheDocument()
    })

    it('renderiza o botão de Logout', () => {
      render(<Sidebar />)
      expect(screen.getByText('Logout')).toBeInTheDocument()
    })
  })

  describe('Links de Navegação', () => {
    it('Dashboard aponta para /dashboard', () => {
      render(<Sidebar />)
      expect(screen.getByText('Dashboard').closest('a')).toHaveAttribute(
        'href',
        '/dashboard',
      )
    })

    it('Users aponta para /dashboard/users', () => {
      render(<Sidebar />)
      expect(screen.getByText('Users').closest('a')).toHaveAttribute(
        'href',
        '/dashboard/users',
      )
    })

    it('Tasks aponta para /dashboard/tasks', () => {
      render(<Sidebar />)
      expect(screen.getByText('Tasks').closest('a')).toHaveAttribute(
        'href',
        '/dashboard/tasks',
      )
    })
  })

  describe('Destaque do Link Ativo', () => {
    it('destaca Dashboard quando pathname é /dashboard', () => {
      mockPathname = '/dashboard'
      render(<Sidebar />)

      const link = screen.getByText('Dashboard').closest('a')
      expect(link).toHaveClass('bg-accent')
      expect(link).toHaveClass('text-accent-foreground')
    })

    it('destaca Users quando pathname é /dashboard/users', () => {
      mockPathname = '/dashboard/users'
      render(<Sidebar />)

      const link = screen.getByText('Users').closest('a')
      expect(link).toHaveClass('bg-accent')
      expect(link).toHaveClass('text-accent-foreground')
    })

    it('destaca Tasks quando pathname é /dashboard/tasks', () => {
      mockPathname = '/dashboard/tasks'
      render(<Sidebar />)

      const link = screen.getByText('Tasks').closest('a')
      expect(link).toHaveClass('bg-accent')
      expect(link).toHaveClass('text-accent-foreground')
    })

    it('não destaca links inativos', () => {
      mockPathname = '/dashboard'
      render(<Sidebar />)

      expect(screen.getByText('Users').closest('a')).not.toHaveClass('bg-accent')
      expect(screen.getByText('Tasks').closest('a')).not.toHaveClass('bg-accent')
    })
  })

  describe('Logout', () => {
    it('chama signOut ao clicar', async () => {
      const user = userEvent.setup()

      render(<Sidebar />)
      await user.click(screen.getByText('Logout'))

      expect(mockSignOut).toHaveBeenCalledTimes(1)
    })

    it('redireciona para /signin após logout', async () => {
      const user = userEvent.setup()

      render(<Sidebar />)
      await user.click(screen.getByText('Logout'))

      expect(window.location.href).toBe('/signin')
    })
  })
})
