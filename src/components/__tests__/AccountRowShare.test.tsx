import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import AccountRow from '../AccountRow'
import Toast from '../Toast'
import type { SkillState } from '../../types/skill-tree'

vi.mock('../../contexts/AuthContext', () => ({
  useAuth: () => ({ user: null, loading: false }),
}))

const STATE: SkillState = { autonomy: 2, parallelExecution: 1, skillUsage: 3, safetyZone: 'normal' }

describe('landing Share', () => {
  it('copies a levels-only result link instead of asking to sign in', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } })
    render(
      <MemoryRouter>
        <AccountRow mode="landing" state={STATE} />
        <Toast />
      </MemoryRouter>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Share result link' }))

    await waitFor(() => expect(screen.getByText('Link copied!')).toBeInTheDocument())
    expect(writeText).toHaveBeenCalledWith(`${window.location.origin}/shared/2-1-3-normal`)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    vi.unstubAllGlobals()
  })

  // One ember accent per viewport: once the CTA below the crest exists, sign-in
  // steps down to an ink outline.
  it('hands the accent to the CTA once a level is claimed', () => {
    const { rerender } = render(
      <MemoryRouter>
        <AccountRow
          mode="landing"
          state={{ ...STATE, autonomy: 1, parallelExecution: 1, skillUsage: 1 }}
        />
      </MemoryRouter>,
    )
    const pristine = screen.getByRole('button', { name: /sign in/i })
    expect(pristine.className).toContain('btnLogin')

    rerender(
      <MemoryRouter>
        <AccountRow mode="landing" state={STATE} />
      </MemoryRouter>,
    )
    const progressed = screen.getByRole('button', { name: /sign in/i })
    expect(progressed.className).toContain('btnOutline')
    expect(progressed.className).not.toContain('btnLogin')
  })
})

describe('landing sign-in', () => {
  it('opens the sign-in dialog', () => {
    HTMLDialogElement.prototype.showModal = function () {
      this.setAttribute('open', '')
    }
    render(
      <MemoryRouter>
        <AccountRow mode="landing" />
      </MemoryRouter>,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Sign in to save' }))
    expect(screen.getByRole('dialog', { name: 'Sign in' })).toBeInTheDocument()
  })
})
