import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router'
import LandingPage from './pages/LandingPage'
import SharedResultPage from './pages/SharedResultPage'
import { Lockup } from './components/Header'
import Toast from './components/Toast'
import { usePageViewTracking } from './hooks/usePageViewTracking'
import { MAIN_SITE } from './data/links'
import styles from './App.module.css'

// Profiles need Firebase Auth and Firestore; the landing page needs neither.
const ProfilePage = lazy(() => import('./pages/ProfilePage'))

export default function App() {
  usePageViewTracking()

  return (
    <div>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route
          path="/profile/:userId"
          element={
            <Suspense>
              <ProfilePage />
            </Suspense>
          }
        />
        <Route path="/shared/:code" element={<SharedResultPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {/* Ported from plepic.com's index.html footer, its source of truth, plus the repo's GitHub link. */}
      <footer className={styles.footer}>
        <div className={styles.container}>
          <div className={styles.footerInner}>
            <Lockup className={styles.footerLockup} />
            <div className={styles.footerMeta}>
              <div className={styles.footerLinks}>
                <a href={`${MAIN_SITE}/scopeful/`}>Scopeful</a>
                <span className={styles.footerSep} aria-hidden="true"></span>
                <a
                  href="https://linkedin.com/in/kaidokoort/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Follow on LinkedIn"
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                  </svg>
                  LinkedIn
                </a>
                <a href="tel:+3725077333">
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z" />
                  </svg>
                  +372 5077 333
                </a>
                <a href="mailto:kaido@plepic.com">
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" />
                  </svg>
                  kaido@plepic.com
                </a>
                <a href="https://discord.gg/mc4Hhh8F3p" target="_blank" rel="noopener noreferrer">
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.095 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.095 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
                  </svg>
                  #claude-code-ee
                </a>
                <a
                  href="https://github.com/Plepic-OU/skill"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub
                </a>
              </div>
              <p className={styles.footerLegal}>
                &copy; 2026{' '}
                <strong>
                  Plepic <span lang="et">OÜ</span>
                </strong>{' '}
                &middot; <span lang="et">Liivalaia 7, 10118 Tallinn</span> &middot; Reg. code
                11275881 &middot; VAT EE102813797 &middot;{' '}
                <a href={`${MAIN_SITE}/privacy/`}>Privacy</a>
              </p>
              <p className={styles.colophon}>Set in Bitter, Hanken Grotesk and JetBrains Mono.</p>
            </div>
          </div>
        </div>
      </footer>
      <Toast />
    </div>
  )
}
