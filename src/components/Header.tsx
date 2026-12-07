import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { BOOKING_URL, MAIN_SITE, trainingUrl } from '../data/links'
import styles from './Header.module.css'

// The header and the lockup are ported from plepic.com's index.html, their source of truth.

/** The Plepic lockup: wordmark, crystalline butterfly, tagline. Links to plepic.com. */
export function Lockup({ className }: { className: string }) {
  return (
    <a
      href={`${MAIN_SITE}/`}
      className={`${styles.logoLockup} ${className}`}
      aria-label="Plepic home"
    >
      <span className={styles.logoWordmark}>Plepic</span>
      <svg
        className={styles.logoButterfly}
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 300 280"
        width="30"
        height="28"
        shapeRendering="crispEdges"
        aria-hidden="true"
      >
        <polygon points="147,105 110,68 55,48" fill="#0d5822" stroke="#0d5822" strokeWidth="0.5" />
        <polygon points="147,105 55,48 20,72" fill="#00c638" stroke="#00c638" strokeWidth="0.5" />
        <polygon points="147,105 20,72 15,108" fill="#137b30" stroke="#137b30" strokeWidth="0.5" />
        <polygon
          points="147,130 147,105 15,108"
          fill="#00c638"
          stroke="#00c638"
          strokeWidth="0.5"
        />
        <polygon points="147,130 15,108 28,150" fill="#0d5822" stroke="#0d5822" strokeWidth="0.5" />
        <polygon
          points="147,165 147,130 28,150"
          fill="#00c638"
          stroke="#00c638"
          strokeWidth="0.5"
        />
        <polygon points="147,165 28,150 50,178" fill="#137b30" stroke="#137b30" strokeWidth="0.5" />
        <polygon points="147,178 50,178 82,195" fill="#0d5822" stroke="#0d5822" strokeWidth="0.5" />
        <polygon points="147,178 82,195 75,220" fill="#00c638" stroke="#00c638" strokeWidth="0.5" />
        <polygon
          points="147,195 75,220 100,240"
          fill="#137b30"
          stroke="#137b30"
          strokeWidth="0.5"
        />
        <polygon
          points="147,195 100,240 135,232"
          fill="#0d5822"
          stroke="#0d5822"
          strokeWidth="0.5"
        />
        <polygon points="153,105 190,68 245,48" fill="#0d5822" stroke="#0d5822" strokeWidth="0.5" />
        <polygon points="153,105 245,48 280,72" fill="#00c638" stroke="#00c638" strokeWidth="0.5" />
        <polygon
          points="153,105 280,72 285,108"
          fill="#137b30"
          stroke="#137b30"
          strokeWidth="0.5"
        />
        <polygon
          points="153,130 153,105 285,108"
          fill="#00c638"
          stroke="#00c638"
          strokeWidth="0.5"
        />
        <polygon
          points="153,130 285,108 272,150"
          fill="#0d5822"
          stroke="#0d5822"
          strokeWidth="0.5"
        />
        <polygon
          points="153,165 153,130 272,150"
          fill="#00c638"
          stroke="#00c638"
          strokeWidth="0.5"
        />
        <polygon
          points="153,165 272,150 250,178"
          fill="#0d5822"
          stroke="#0d5822"
          strokeWidth="0.5"
        />
        <polygon
          points="153,178 250,178 218,195"
          fill="#137b30"
          stroke="#137b30"
          strokeWidth="0.5"
        />
        <polygon
          points="153,178 218,195 225,220"
          fill="#00c638"
          stroke="#00c638"
          strokeWidth="0.5"
        />
        <polygon
          points="153,195 225,220 200,240"
          fill="#137b30"
          stroke="#137b30"
          strokeWidth="0.5"
        />
        <polygon
          points="153,195 200,240 165,232"
          fill="#0d5822"
          stroke="#0d5822"
          strokeWidth="0.5"
        />
        <path d="M150,92 C158,120 158,150 150,200 C142,150 142,120 150,92Z" fill="#0d5822" />
        <path
          d="M150,86 C146,72 140,55 136,42"
          fill="none"
          stroke="#0d5822"
          strokeWidth="1.8"
          opacity="0.7"
        />
        <path
          d="M150,86 C154,72 160,55 164,42"
          fill="none"
          stroke="#0d5822"
          strokeWidth="1.8"
          opacity="0.7"
        />
        <circle cx="136" cy="41" r="3.5" fill="#00c638" />
        <circle cx="164" cy="41" r="3.5" fill="#00c638" />
        <circle cx="150" cy="90" r="8" fill="#e26c45" stroke="#e26c45" strokeWidth="0.8" />
      </svg>
      <span className={styles.logoTagline}>
        <span>
          Curious <i>pl</i>ay.
        </span>{' '}
        <span>
          <i>Epic</i> growth.
        </span>
      </span>
    </a>
  )
}

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const menuToggle = useRef<HTMLButtonElement>(null)

  // Escape closes the open menu and hands focus back to its toggle, as on plepic.com.
  useEffect(() => {
    if (!menuOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setMenuOpen(false)
      menuToggle.current?.focus()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [menuOpen])

  // The in-app Skill Tree link does not reload the page, so following any link closes the menu.
  const closeMenuOnLink = (e: React.MouseEvent) => {
    if ((e.target as Element).closest('a')) setMenuOpen(false)
  }

  return (
    <header className={styles.header}>
      <div className={styles.headerInner}>
        <Lockup className={styles.headerLockup} />
        <p className={styles.runningHead} aria-hidden="true">
          Skill Tree
        </p>
        <button
          ref={menuToggle}
          className={styles.menuToggle}
          aria-label="Toggle menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? '✕' : '☰'}
        </button>
        <nav
          className={menuOpen ? `${styles.nav} ${styles.navActive}` : styles.nav}
          onClick={closeMenuOnLink}
        >
          <a href={trainingUrl('header_nav')}>Training</a>
          <a href={`${MAIN_SITE}/#team`}>Team</a>
          <a href={`${MAIN_SITE}/jobs/`}>Jobs</a>
          <Link to="/" aria-current="page">
            Skill Tree
          </Link>
          <a href={`${MAIN_SITE}/et/`} lang="et" hrefLang="et">
            EST
          </a>
          <a href={BOOKING_URL} target="_blank" rel="noopener noreferrer" className={styles.navCta}>
            Talk to Kaido
          </a>
        </nav>
      </div>
    </header>
  )
}
