'use client'

import { useState, useEffect, useCallback } from 'react'
import LandingPage from '@/components/landing-page'
import AuthPage from '@/components/auth-page'
import NotesBookmarksApp from '@/components/notes-bookmarks-app'

type AppView = 'landing' | 'auth' | 'app'

export default function Page() {
  const [view, setView] = useState<AppView>('landing')
  const [transitioning, setTransitioning] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [userName, setUserName] = useState('')

  useEffect(() => {
    setMounted(true)
    // Check if user has a valid token
    const token = localStorage.getItem('mv-token')
    const name = localStorage.getItem('mv-user-name')
    if (token) {
      // Verify token
      fetch('/api/auth/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
      })
        .then((res) => {
          if (res.ok) {
            setUserName(name || '')
            setView('app')
          } else {
            // Token expired/invalid — clear and show landing
            localStorage.removeItem('mv-token')
            localStorage.removeItem('mv-user-name')
            localStorage.removeItem('mv-user-email')
          }
        })
        .catch(() => {
          // If server is down, still allow access if token exists (offline mode)
          setUserName(name || '')
          setView('app')
        })
    }
  }, [])

  const handleGetStarted = useCallback(() => {
    setTransitioning(true)
    setTimeout(() => {
      setView('auth')
      setTransitioning(false)
    }, 500)
  }, [])

  const handleAuthenticated = useCallback((token: string, user: { name: string; email: string }) => {
    localStorage.setItem('mv-token', token)
    localStorage.setItem('mv-user-name', user.name)
    localStorage.setItem('mv-user-email', user.email)
    setUserName(user.name)
    setTransitioning(true)
    setTimeout(() => {
      setView('app')
      setTransitioning(false)
    }, 400)
  }, [])

  const handleLogout = useCallback(() => {
    localStorage.removeItem('mv-token')
    localStorage.removeItem('mv-user-name')
    localStorage.removeItem('mv-user-email')
    setUserName('')
    setTransitioning(true)
    setTimeout(() => {
      setView('landing')
      setTransitioning(false)
    }, 400)
  }, [])

  const handleBackToLanding = useCallback(() => {
    localStorage.removeItem('mv-entered')
    localStorage.removeItem('mv-token')
    localStorage.removeItem('mv-user-name')
    localStorage.removeItem('mv-user-email')
    setUserName('')
    setTransitioning(true)
    setTimeout(() => {
      setView('landing')
      setTransitioning(false)
    }, 400)
  }, [])

  if (!mounted) {
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center animate-pulse" />
      </div>
    )
  }

  return (
    <>
      {view === 'landing' && (
        <div className={`transition-all duration-500 ${transitioning ? 'opacity-0 scale-105 blur-sm' : 'opacity-100 scale-100'}`}>
          <LandingPage onEnterApp={handleGetStarted} />
        </div>
      )}

      {view === 'auth' && (
        <div className={`animate-app-enter ${transitioning ? 'opacity-0 scale-95' : ''}`}>
          <AuthPage onAuthenticated={handleAuthenticated} />
        </div>
      )}

      {view === 'app' && (
        <div className={`animate-app-enter ${transitioning ? 'opacity-0' : ''}`}>
          <NotesBookmarksApp
            onBackToLanding={handleBackToLanding}
            onLogout={handleLogout}
            userName={userName}
          />
        </div>
      )}
    </>
  )
}
