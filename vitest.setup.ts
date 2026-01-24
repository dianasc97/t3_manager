import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

afterEach(() => {
  cleanup()
})

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
    back: vi.fn(),
    refresh: vi.fn(),
  }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
}))

vi.mock('@/lib/auth-client', () => ({
  useSession: () => ({
    data: null,
    isPending: false,
  }),
  signIn: {
    email: vi.fn(),
  },
  signUp: {
    email: vi.fn(),
  },
  signOut: vi.fn(),
}))

const mockCreateMutate = vi.fn()
const mockUpdateMutate = vi.fn()
const mockDeleteMutate = vi.fn()
const mockToggleMutate = vi.fn()

vi.mock('@/lib/trpc-client', () => ({
  api: {
    useUtils: () => ({
      task: {
        getAll: {
          invalidate: vi.fn(),
        },
      },
    }),
    task: {
      getAll: {
        useQuery: vi.fn(() => ({
          data: [],
          isLoading: false,
        })),
      },
      create: {
        useMutation: vi.fn(() => ({
          mutate: mockCreateMutate,
          isPending: false,
        })),
      },
      update: {
        useMutation: vi.fn(() => ({
          mutate: mockUpdateMutate,
          isPending: false,
        })),
      },
      delete: {
        useMutation: vi.fn(() => ({
          mutate: mockDeleteMutate,
          isPending: false,
        })),
      },
      toggleComplete: {
        useMutation: vi.fn(() => ({
          mutate: mockToggleMutate,
          isPending: false,
        })),
      },
    },
  },
}))



class MockMutationObserver {
  observe() {}
  disconnect() {}
  takeRecords() {
    return []
  }
}

globalThis.MutationObserver = MockMutationObserver as any

if (!HTMLElement.prototype.insertAdjacentElement) {
  HTMLElement.prototype.insertAdjacentElement = function (
    _position: InsertPosition,
    element: Element,
  ) {
    this.appendChild(element)
    return element
  }
}

process.env.DATABASE_URL = 'postgresql://test:test@localhost:5432/test'
process.env.BETTER_AUTH_SECRET = 'test-secret-key-for-testing'
process.env.BETTER_AUTH_URL = 'http://localhost:3000'
process.env.NEXT_PUBLIC_APP_URL = 'http://localhost:3000'
