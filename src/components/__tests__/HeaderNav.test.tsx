import { render, screen, fireEvent, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import Header from '../Header'

vi.mock('../../contexts/AuthContext', () => ({
  useAuth: () => ({ user: null, loading: false }),
}))

function renderHeader() {
  render(
    <MemoryRouter>
      <Header mode="landing" />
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
    expect(labels).toEqual(['Training', 'Team', 'Jobs', 'Skill Tree', 'EST', 'Talk to Kaido'])
  })

  it('links back to plepic.com in the same tab', () => {
    renderHeader()
    expect(screen.getByRole('link', { name: 'Plepic home' })).toHaveAttribute(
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

  it('opens the booking page in a new tab, as plepic.com does', () => {
    renderHeader()
    expect(screen.getByRole('link', { name: 'Talk to Kaido' })).toHaveAttribute('target', '_blank')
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

  // A dialog opened from the menu must not be left behind it.
  it('closes when a control in it opens a dialog', () => {
    HTMLDialogElement.prototype.showModal = function () {
      this.setAttribute('open', '')
    }
    renderHeader()
    const toggle = screen.getByLabelText('Toggle menu')
    fireEvent.click(toggle)
    fireEvent.click(screen.getByRole('button', { name: 'Sign in to save' }))
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })
})
