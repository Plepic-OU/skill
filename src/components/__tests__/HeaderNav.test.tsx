import { render, screen, fireEvent, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import Header from '../Header'
import SkillTreeLayout from '../SkillTreeLayout'
import { DEFAULT_STATE } from '../../data/state'
import { mockUser } from './helpers'

const auth = vi.hoisted(() => ({ user: null as unknown, loading: false }))
vi.mock('../../contexts/AuthContext', () => ({
  useAuth: () => auth,
}))

function renderHeader() {
  render(
    <MemoryRouter>
      <Header />
    </MemoryRouter>,
  )
  return screen.getByRole('navigation')
}

// The header is plepic.com's: the same nav, in the same order, with the Skill
// Tree as the current page.
describe('shared header nav', () => {
  it("carries plepic.com's nav in its order, the CTA last", () => {
    const nav = renderHeader()
    const labels = within(nav)
      .getAllByRole('link')
      .map((a) => a.textContent)
    expect(labels).toEqual(['Training', 'Team', 'Jobs', 'Skill Tree', 'EST', 'See if we fit'])
  })

  it('links back to plepic.com in the same tab', () => {
    renderHeader()
    expect(screen.getByRole('link', { name: /^Plepic/ })).toHaveAttribute(
      'href',
      'https://plepic.com/',
    )
    expect(screen.getByRole('link', { name: 'Team' })).toHaveAttribute(
      'href',
      'https://plepic.com/#team',
    )
    expect(screen.getByRole('link', { name: 'Jobs' })).toHaveAttribute(
      'href',
      'https://plepic.com/jobs/',
    )
    expect(screen.getByRole('link', { name: 'EST' })).toHaveAttribute(
      'href',
      'https://plepic.com/et/',
    )
    for (const link of screen.getAllByRole('link')) {
      if (link.getAttribute('href')?.startsWith('https://plepic.com')) {
        expect(link).not.toHaveAttribute('target')
      }
    }
  })

  it('marks the Skill Tree as the current page, routed in the app', () => {
    renderHeader()
    const link = screen.getByRole('link', { name: 'Skill Tree' })
    expect(link).toHaveAttribute('href', '/')
    expect(link).toHaveAttribute('aria-current', 'page')
  })

  it("leads to plepic.com's contact form", () => {
    renderHeader()
    expect(screen.getByRole('link', { name: 'See if we fit' })).toHaveAttribute(
      'href',
      'https://plepic.com/#call',
    )
  })
})

describe('menu toggle', () => {
  it('opens and closes the menu, and Escape hands focus back to the toggle', () => {
    renderHeader()
    const toggle = screen.getByLabelText('Toggle menu')
    expect(toggle).toHaveAttribute('aria-expanded', 'false')

    fireEvent.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(toggle).toHaveTextContent('✕')

    fireEvent.keyDown(document, { key: 'Escape' })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(toggle).toHaveTextContent('☰')
    expect(toggle).toHaveFocus()
  })

  it('closes when one of its links is followed', () => {
    renderHeader()
    const toggle = screen.getByLabelText('Toggle menu')
    fireEvent.click(toggle)
    fireEvent.click(screen.getByRole('link', { name: 'Skill Tree' }))
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
  })
})

// The app's controls live in the account row, so the header is plepic.com's in
// every state: the same links and the menu toggle as its only button.
describe('header in every state', () => {
  const CLAIMED = { ...DEFAULT_STATE, autonomy: 3 }
  afterEach(() => {
    auth.user = null
  })
  it.each([
    ['anonymous on the landing page', null, 'landing', false],
    ['the signed-in owner', mockUser(), 'owner', false],
    ['an anonymous visitor', null, 'visitor', true],
    ['a signed-in visitor', mockUser(), 'visitor', true],
  ] as const)('holds only the shared items for %s', (_, user, mode, readOnly) => {
    auth.user = user
    render(
      <MemoryRouter>
        <SkillTreeLayout headerMode={mode} state={CLAIMED} readOnly={readOnly} />
      </MemoryRouter>,
    )
    const banner = screen.getByRole('banner')
    // jsdom applies the stylesheet, so the toggle counts as hidden at its default width.
    const links = within(banner).getAllByRole('link', { hidden: true })
    expect(links.map((a) => a.getAttribute('aria-label') ?? a.textContent)).toEqual([
      'PlepicCurious play. Epic growth.',
      'Training',
      'Team',
      'Jobs',
      'Skill Tree',
      'EST',
      'See if we fit',
    ])
    expect(
      within(banner)
        .getAllByRole('button', { hidden: true })
        .map((b) => b.getAttribute('aria-label')),
    ).toEqual(['Toggle menu'])
  })
})
