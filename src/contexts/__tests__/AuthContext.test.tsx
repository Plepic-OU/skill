import { act, render, screen, waitFor } from '@testing-library/react'
import type { User } from 'firebase/auth'
import { AuthProvider, useAuth } from '../AuthContext'
import { DEFAULT_STATE, loadState, saveState } from '../../data/state'

const authListener = vi.hoisted(() => ({
  emit: undefined as undefined | ((user: unknown) => void),
}))

vi.mock('../../data/auth', () => ({
  onAuthChange: (cb: (user: unknown) => void) => {
    authListener.emit = cb
    return () => {}
  },
}))

const PROGRESS = { ...DEFAULT_STATE, autonomy: 4, safetyZone: 'hardcore' as const }

function Loading() {
  return <p>{useAuth().loading ? 'loading' : 'ready'}</p>
}

async function renderProvider() {
  authListener.emit = undefined
  const { unmount } = render(
    <AuthProvider>
      <Loading />
    </AuthProvider>,
  )
  await waitFor(() => expect(authListener.emit).toBeDefined())
  return { emit: (user: unknown) => authListener.emit?.(user), unmount }
}

beforeEach(() => {
  localStorage.clear()
  saveState(PROGRESS)
})

describe('AuthProvider', () => {
  it('clears the previous user levels from localStorage on sign-out', async () => {
    const { emit } = await renderProvider()
    act(() => emit({ uid: 'u1' } as User))
    act(() => emit(null))

    expect(loadState()).toEqual(DEFAULT_STATE)
  })

  it('keeps progress made without an account', async () => {
    const { emit } = await renderProvider()
    act(() => emit(null))

    expect(loadState()).toEqual(PROGRESS)
  })

  it('does not wait for Firebase when the last visit was signed out', async () => {
    await renderProvider()

    expect(screen.getByText('ready')).toBeInTheDocument()
  })

  it('waits for Firebase when the last visit was signed in', async () => {
    const first = await renderProvider()
    act(() => first.emit({ uid: 'u1' } as User))
    first.unmount()

    const second = await renderProvider()
    expect(screen.getByText('loading')).toBeInTheDocument()
    act(() => second.emit({ uid: 'u1' } as User))
    expect(screen.getByText('ready')).toBeInTheDocument()
  })
})
