import type { User } from 'firebase/auth'
import { Link } from 'react-router'
import { useAuth } from '../contexts/AuthContext'
import { useAuthActions } from '../hooks/useAuthActions'
import { computeProgression } from '../data/progression'
import { DEFAULT_STATE, hasAnyProgress } from '../data/state'
import { shareUrl } from '../data/share'
import SignInModal from './SignInModal'
import ConfirmDialog from './ConfirmDialog'
import ShareButton, { copyLink } from './ShareButton'
import type { SkillState, SyncStatus } from '../types/skill-tree'
import { scrollBehavior } from '../scrollBehavior'
import styles from './AccountRow.module.css'

interface AccountRowProps {
  syncStatus?: SyncStatus
  mode?: 'landing' | 'owner' | 'visitor'
  state?: SkillState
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
        <span>{classInfo.name}</span>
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
// accent, and sign-in steps down to an ink outline.
function LandingControls({ onSignIn, onShare, accent }: LandingControlsProps) {
  return (
    <>
      <button className={styles.btnShare} onClick={onShare} aria-label="Share result link">
        <span className={`material-symbols-rounded ${styles.btnShareIcon}`} aria-hidden="true">
          share
        </span>
        Share
      </button>
      <button className={accent ? styles.btnLogin : styles.btnOutline} onClick={onSignIn}>
        Sign in to save
      </button>
    </>
  )
}

/** The app's own controls, in a row under plepic.com's header so the header never changes. */
export default function AccountRow({
  syncStatus = 'idle',
  mode = 'landing',
  state,
}: AccountRowProps) {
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
    <>
      <section className={styles.row} aria-label="Account">
        <div className={styles.status}>
          {state && hasAnyProgress(state) && mode !== 'visitor' && <LevelBadge state={state} />}
          {mode === 'owner' && user && <SyncBadge syncStatus={syncStatus} />}
        </div>
        <div className={styles.actions}>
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
        </div>
      </section>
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
    </>
  )
}
