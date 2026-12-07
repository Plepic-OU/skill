import { useEffect } from 'react'
import { Link, useParams } from 'react-router'
import { useAuth } from '../contexts/AuthContext'
import { useSkillState } from '../hooks/useSkillState'
import { useSyncState } from '../hooks/useSyncState'
import { useOwnerRedirect } from '../hooks/useOwnerRedirect'
import { usePublicProfile } from '../hooks/usePublicProfile'
import { resetState } from '../data/state'
import AccountRow from '../components/AccountRow'
import Header from '../components/Header'
import SkillTreeLayout from '../components/SkillTreeLayout'
import { showToast } from '../components/Toast'
import styles from './ProfilePage.module.css'

function OwnerProfile() {
  const { state, setFullState, handleClaim, handleUnclaim, handleSafetyZone } = useSkillState()
  const { syncStatus, syncError, clearSyncError } = useSyncState(state, setFullState)

  useEffect(() => {
    if (syncError) {
      showToast(syncError, 'error')
      clearSyncError()
    }
  }, [syncError, clearSyncError])

  return (
    <SkillTreeLayout
      headerMode="owner"
      syncStatus={syncStatus}
      locked={syncStatus === 'syncing'}
      state={state}
      onClaim={handleClaim}
      onUnclaim={handleUnclaim}
      onSafetyZone={handleSafetyZone}
    />
  )
}

function VisitorProfile({ userId }: { userId: string | undefined }) {
  const { profile, loading, error } = usePublicProfile(userId)

  if (loading || error || !profile) {
    return (
      <>
        <Header />
        <AccountRow mode="visitor" />
        <main id="main-content" className={styles.visitorMessage}>
          {loading ? (
            <p>Loading profile...</p>
          ) : (
            <>
              <h2>Profile not found</h2>
              <p>This profile doesn&apos;t exist or couldn&apos;t be loaded.</p>
              <Link to="/" className={styles.ctaLink}>
                Assess your own skills
              </Link>
            </>
          )}
        </main>
      </>
    )
  }

  return (
    <SkillTreeLayout
      headerMode="visitor"
      state={profile}
      readOnly
      visitorName={profile.displayName}
      visitorAvatarUrl={profile.avatarUrl}
    />
  )
}

export default function ProfilePage() {
  const { userId } = useParams<{ userId: string }>()
  const { user, loading } = useAuth()

  useOwnerRedirect(user, loading, userId, resetState)

  const isOwner = user?.uid === userId

  if (loading) return null
  if (isOwner) return <OwnerProfile />
  return <VisitorProfile userId={userId} />
}
