import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import App from './App'
import { skillTreeData } from './data/skill-trees'

// Mock CelebrationEffect to avoid imperative DOM manipulation in jsdom
vi.mock('./components/CelebrationEffect', () => ({
  celebrate: vi.fn(),
}))

// Mock auth as resolved unauthenticated — LandingPage renders null while loading
vi.mock('./contexts/AuthContext', () => ({
  AuthProvider: ({ children }: { children: React.ReactNode }) => children,
  useAuth: () => ({ user: null, loading: false }),
}))

const readPublicProfile = vi.hoisted(() => vi.fn())
vi.mock('./data/profile', () => ({ readPublicProfile }))

beforeEach(() => {
  localStorage.clear()
})

describe('App', () => {
  it('renders the app heading', () => {
    render(
      <MemoryRouter>
        <App />
      </MemoryRouter>,
    )
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument()
  })

  it('loads default state when localStorage is empty', () => {
    render(
      <MemoryRouter>
        <App />
      </MemoryRouter>,
    )
    expect(screen.getByText('Map Your Agentic Skills')).toBeInTheDocument()

    // All three axes now have 6 levels.
    const autonomyLevels = skillTreeData.axes.autonomy.levels.length
    const parallelLevels = skillTreeData.axes.parallelExecution.levels.length
    const skillUsageLevels = skillTreeData.axes.skillUsage.levels.length

    expect(autonomyLevels).toBe(6)
    expect(parallelLevels).toBe(6)
    expect(skillUsageLevels).toBe(6)

    // The axis breakdown inside the LevelCrest shows "1 / 6" for each axis at default state.
    const breakdownLevels = screen.getAllByText(`1 / ${autonomyLevels}`)
    expect(breakdownLevels).toHaveLength(3)
  })

  describe('skip link', () => {
    function renderAt(path: string) {
      render(
        <MemoryRouter initialEntries={[path]}>
          <App />
        </MemoryRouter>,
      )
      const href = screen.getByRole('link', { name: /^skip to/i }).getAttribute('href') as string
      return document.getElementById(href.slice(1))
    }

    it.each([
      ['the landing page', '/'],
      ['a result that is not found', '/shared/9-9-9-nope'],
    ])('has a target on %s', (_name, path) => {
      expect(renderAt(path)).not.toBeNull()
    })

    it('has a target while a profile loads', async () => {
      readPublicProfile.mockReturnValue(new Promise(() => {}))
      renderAt('/profile/someone')
      await screen.findByText('Loading profile...')
      const href = screen.getByRole('link', { name: /^skip to/i }).getAttribute('href') as string
      expect(document.getElementById(href.slice(1))).not.toBeNull()
    })

    it('has a target on a profile that is not found', async () => {
      readPublicProfile.mockRejectedValue(new Error('missing'))
      renderAt('/profile/someone')
      await screen.findByRole('heading', { name: 'Profile not found' })
      const href = screen.getByRole('link', { name: /^skip to/i }).getAttribute('href') as string
      expect(document.getElementById(href.slice(1))).not.toBeNull()
    })
  })

  // plepic.com's footer, plus the repo's GitHub link.
  it("closes on plepic.com's footer", () => {
    render(
      <MemoryRouter>
        <App />
      </MemoryRouter>,
    )
    const footer = within(screen.getByRole('contentinfo'))
    expect(footer.getByRole('link', { name: 'Plepic home' })).toHaveAttribute(
      'href',
      'https://plepic.com/',
    )
    expect(footer.getByRole('link', { name: 'Scopeful' })).toHaveAttribute(
      'href',
      'https://plepic.com/scopeful/',
    )
    expect(footer.getByRole('link', { name: 'Follow on LinkedIn' })).toBeInTheDocument()
    expect(footer.getByRole('link', { name: '+372 5077 333' })).toBeInTheDocument()
    expect(footer.getByRole('link', { name: 'kaido@plepic.com' })).toBeInTheDocument()
    expect(footer.getByRole('link', { name: '#claude-code-ee' })).toBeInTheDocument()
    expect(footer.getByRole('link', { name: 'GitHub' })).toHaveAttribute(
      'href',
      'https://github.com/Plepic-OU/skill',
    )
    expect(footer.getByRole('link', { name: 'Privacy' })).toHaveAttribute(
      'href',
      'https://plepic.com/privacy/',
    )
    expect(
      footer.getByText('Set in Bitter, Hanken Grotesk and JetBrains Mono.'),
    ).toBeInTheDocument()
  })

  // Moving between the two sites stays in one tab. A shared result renders
  // every exit at once: header, the training CTA and footer.
  it('opens no plepic.com link in a new tab', () => {
    render(
      <MemoryRouter initialEntries={['/shared/3-4-4-hardcore']}>
        <App />
      </MemoryRouter>,
    )
    const plepicLinks = screen
      .getAllByRole('link')
      .filter((a) =>
        new URL(a.getAttribute('href') ?? '', 'https://skill.plepic.com').host.endsWith(
          'plepic.com',
        ),
      )
    expect(plepicLinks.map((a) => a.textContent)).toContain('See the training →')
    for (const link of plepicLinks) expect(link).not.toHaveAttribute('target')
  })
})
