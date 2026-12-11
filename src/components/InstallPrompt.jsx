import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { FiX, FiShare, FiPlusSquare } from 'react-icons/fi'
import './InstallPrompt.css'

const DISMISS_KEY = 'install_prompt_dismissed_at'
const DISMISS_DAYS = 14
const SHOW_DELAY_MS = 4000

function isStandalone() {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
  )
}

function isIOS() {
  const ua = window.navigator.userAgent
  return /iphone|ipad|ipod/i.test(ua) || (ua.includes('Macintosh') && navigator.maxTouchPoints > 1)
}

function isMobile() {
  return isIOS() || /android/i.test(window.navigator.userAgent)
}

function recentlyDismissed() {
  const at = Number(localStorage.getItem(DISMISS_KEY) || 0)
  return Date.now() - at < DISMISS_DAYS * 24 * 60 * 60 * 1000
}

export default function InstallPrompt() {
  const [visible, setVisible] = useState(false)
  const [deferredPrompt, setDeferredPrompt] = useState(null)
  const [iosSheetOpen, setIosSheetOpen] = useState(false)

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {})
    }

    if (isStandalone() || recentlyDismissed() || !isMobile()) return

    const onBeforeInstall = (e) => {
      e.preventDefault()
      setDeferredPrompt(e)
    }
    const onInstalled = () => {
      setVisible(false)
      setDeferredPrompt(null)
    }
    window.addEventListener('beforeinstallprompt', onBeforeInstall)
    window.addEventListener('appinstalled', onInstalled)
    const timer = setTimeout(() => setVisible(true), SHOW_DELAY_MS)

    return () => {
      clearTimeout(timer)
      window.removeEventListener('beforeinstallprompt', onBeforeInstall)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  const dismiss = () => {
    localStorage.setItem(DISMISS_KEY, String(Date.now()))
    setVisible(false)
    setIosSheetOpen(false)
  }

  const install = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt()
      const { outcome } = await deferredPrompt.userChoice
      setDeferredPrompt(null)
      if (outcome === 'accepted') setVisible(false)
      return
    }
    // iPhone/iPad, or a browser without a native install prompt: show the steps.
    setIosSheetOpen(true)
  }

  if (!visible) return null

  return createPortal(
    <>
      {!iosSheetOpen && (
        <div className="install-banner" dir="rtl" role="dialog" aria-label="התקנת אפליקציית המועדון">
          <img src="/icons/icon-192.png" alt="" className="install-banner-logo" />
          <div className="install-banner-text">
            <strong>אפליקציית המועדון</strong>
            <span>התקינו למסך הבית, בלחיצה אחת</span>
          </div>
          <button type="button" className="install-banner-btn" onClick={install}>
            התקנה
          </button>
          <button type="button" className="install-banner-close" onClick={dismiss} aria-label="סגירה">
            <FiX />
          </button>
        </div>
      )}

      {iosSheetOpen && (
        <div className="install-sheet-overlay" onClick={() => setIosSheetOpen(false)}>
          <div
            className="install-sheet"
            dir="rtl"
            role="dialog"
            aria-modal="true"
            aria-labelledby="install-sheet-title"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="install-sheet-close"
              onClick={() => setIosSheetOpen(false)}
              aria-label="סגירה"
            >
              <FiX />
            </button>
            <img src="/icons/icon-192.png" alt="" className="install-sheet-logo" />
            <h2 id="install-sheet-title">התקנת האפליקציה</h2>
            <ol className="install-steps">
              <li>
                <span className="install-step-num">1</span>
                <span>
                  לחצו על כפתור השיתוף <FiShare className="install-step-icon" /> בתחתית המסך
                </span>
              </li>
              <li>
                <span className="install-step-num">2</span>
                <span>
                  בחרו <b>"הוספה למסך הבית"</b> <FiPlusSquare className="install-step-icon" />
                  <small>(גללו מעט למטה)</small>
                </span>
              </li>
              <li>
                <span className="install-step-num">3</span>
                <span>
                  לחצו <b>"הוסף"</b>, והאייקון של המועדון יופיע במסך הבית
                </span>
              </li>
            </ol>
            <button type="button" className="install-sheet-ok" onClick={dismiss}>
              הבנתי
            </button>
          </div>
        </div>
      )}
    </>,
    document.body
  )
}
