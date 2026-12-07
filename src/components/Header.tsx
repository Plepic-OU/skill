import { useEffect, useRef, useState } from 'react'
import type { User } from 'firebase/auth'
import { Link } from 'react-router'
import { useAuth } from '../contexts/AuthContext'
import { useAuthActions } from '../hooks/useAuthActions'
import { computeProgression } from '../data/progression'
import { DEFAULT_STATE, hasAnyProgress } from '../data/state'
import { BOOKING_URL, MAIN_SITE, trainingUrl } from '../data/links'
import { shareUrl } from '../data/share'
import SignInModal from './SignInModal'
import ConfirmDialog from './ConfirmDialog'
import ShareButton, { copyLink } from './ShareButton'
import type { SkillState, SyncStatus } from '../types/skill-tree'
import { scrollBehavior } from '../scrollBehavior'
import styles from './Header.module.css'

// The header and the lockup are ported from plepic.com's index.html, their source of truth.

interface HeaderProps {
  syncStatus?: SyncStatus
  mode?: 'landing' | 'owner' | 'visitor'
  state?: SkillState
}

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

interface LevelBadgeProps {
  state: SkillState
}

function scrollToCrest() {
  const crest = document.getElementById('level-crest')
  if (!crest) return
  crest.scrollIntoView({ behavior: scrollBehavior(), block: 'start' })
  crest.focus({ preventScroll: true })
}

function LevelBadge({ state }: LevelBadgeProps) {
  const { unifiedLevel, classInfo, stakesPrefix, title } = computeProgression(state)
  return (
    <button
      type="button"
      className={styles.levelBadge}
      aria-label={`Level ${unifiedLevel}, ${title}. Jump to class details.`}
      onClick={scrollToCrest}
    >
      <span className={styles.levelSeal}>
        <span className={styles.levelSealLabel}>Lv</span>
        <span className={styles.levelSealNumber}>{unifiedLevel}</span>
      </span>
      <span className={styles.levelClass}>
        {stakesPrefix && (
          <em className={styles.levelPrefix} aria-hidden="true">
            {stakesPrefix}
          </em>
        )}
        <span className={styles.levelClassName}>{classInfo.name}</span>
      </span>
    </button>
  )
}

function SyncBadge({ syncStatus }: { syncStatus: SyncStatus }) {
  return (
    // Mounted while empty so changes inside it are announced.
    <span className={styles.syncStatus} role="status">
      {syncStatus === 'saved' && (
        <span className={styles.syncBadge}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
            <path
              d="M3 7.5L5.5 10L11 4"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Saved
        </span>
      )}
      {syncStatus === 'syncing' && <span className={styles.syncBadge}>Saving...</span>}
    </span>
  )
}

function OwnerControls({ onSignOut }: { onSignOut: () => void }) {
  return (
    <>
      <ShareButton />
      <button className={styles.btnSignOut} onClick={onSignOut}>
        Sign out
      </button>
    </>
  )
}

interface VisitorControlsProps {
  user: User | null
  onSignOut: () => void
  onSignIn: () => void
}

function VisitorControls({ user, onSignOut, onSignIn }: VisitorControlsProps) {
  if (user) {
    return (
      <>
        <Link to={`/profile/${user.uid}`}>View your profile</Link>
        <button className={styles.btnSignOut} onClick={onSignOut}>
          Sign out
        </button>
      </>
    )
  }
  return (
    <>
      <Link to="/">Assess your own skills</Link>
      <button className={styles.btnSignInSecondary} onClick={onSignIn}>
        Sign in
      </button>
    </>
  )
}

interface LandingControlsProps {
  onSignIn: () => void
  onShare: () => void
  /** Whether sign-in is the viewport's one ember accent. */
  accent: boolean
}

// Share needs no account: the link carries the three levels and the stakes,
// nothing personal, so a visitor can post a result without signing in.
//
// Sign-in is the ember accent only while the tree is untouched. Once a level is
// claimed, the "How to level up from here" block below the crest holds the
// accent, and this sticky header must not carry a second one.
function LandingControls({ onSignIn, onShare, accent }: LandingControlsProps) {
  return (
    <>
      <button className={styles.btnShare} onClick={onShare} aria-label="Copy result link">
        <span className={`material-symbols-rounded ${styles.btnShareIcon}`} aria-hidden="true">
          share
        </span>
        Share
      </button>
      <button className={accent ? styles.btnLogin : styles.btnSignInSecondary} onClick={onSignIn}>
        Sign in to save
      </button>
    </>
  )
}

export default function Header({ syncStatus = 'idle', mode = 'landing', state }: HeaderProps) {
  const { user, loading } = useAuth()
  const {
    isModalOpen,
    openModal,
    closeModal,
    isConfirmOpen,
    handleSignOut,
    confirmSignOut,
    closeConfirm,
  } = useAuthActions()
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

  // Any link or control in the menu closes it, so a dialog it opens is not left behind it.
  const closeMenuOnAction = (e: React.MouseEvent) => {
    if ((e.target as Element).closest('a, button')) setMenuOpen(false)
  }

  function renderAuthControls() {
    if (loading) return null

    switch (mode) {
      case 'owner':
        return user ? <OwnerControls onSignOut={handleSignOut} /> : null
      case 'visitor':
        return <VisitorControls user={user} onSignOut={handleSignOut} onSignIn={openModal} />
      case 'landing':
        if (user) {
          return (
            <button className={styles.btnSignOut} onClick={handleSignOut}>
              Sign out
            </button>
          )
        }
        return (
          <LandingControls
            onSignIn={openModal}
            onShare={() =>
              copyLink(shareUrl(window.location.origin, state ?? DEFAULT_STATE), 'result_link')
            }
            accent={!state || !hasAnyProgress(state)}
          />
        )
    }
  }

  return (
    <header className={styles.header}>
      <div className={styles.headerInner}>
        <Lockup className={styles.headerLockup} />
        <div className={styles.runningSlot}>
          {state && hasAnyProgress(state) && mode !== 'visitor' ? (
            <LevelBadge state={state} />
          ) : (
            <p className={styles.runningHead} aria-hidden="true">
              Skill Tree
            </p>
          )}
          {mode === 'owner' && user && <SyncBadge syncStatus={syncStatus} />}
        </div>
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
          onClick={closeMenuOnAction}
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
          {/* On someone else's profile the hero carries their avatar; a second one here would blur whose page it is. */}
          {!loading && user && mode !== 'visitor' && (
            <div className={styles.userInfo}>
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt=""
                  className={styles.avatar}
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className={styles.avatarFallback} data-testid="user-avatar">
                  {user.displayName?.[0]?.toUpperCase() ?? '?'}
                </div>
              )}
              <span className={styles.displayName} title={user.displayName ?? undefined}>
                {user.displayName ?? 'Anonymous'}
              </span>
            </div>
          )}
          {renderAuthControls()}
          <a href={BOOKING_URL} target="_blank" rel="noopener noreferrer" className={styles.navCta}>
            Talk to Kaido
          </a>
        </nav>
      </div>
      <SignInModal open={isModalOpen} onClose={closeModal} />
      <ConfirmDialog
        open={isConfirmOpen}
        title="Sign out?"
        message={
          syncStatus === 'error'
            ? 'Your latest change was not saved. It will be lost if you sign out.'
            : 'Your progress is saved and will be here when you return.'
        }
        confirmLabel="Sign out"
        onConfirm={confirmSignOut}
        onCancel={closeConfirm}
      />
    </header>
  )
}
