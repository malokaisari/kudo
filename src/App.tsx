import { Suspense, lazy, useEffect, useState } from 'react'
import { Header } from '@/components/Header'
import { Home } from '@/components/Home'
import { ProfilePage } from '@/components/ProfilePage'
import { MePage } from '@/components/MePage'
import { EmbedPage } from '@/components/EmbedPage'
import { Footer } from '@/components/Footer'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import { TipAlerts } from '@/components/TipAlerts'
import { parseRoute, usePath } from '@/lib/router'

const CommandPalette = lazy(() => import('@/components/CommandPalette').then((m) => ({ default: m.CommandPalette })))

export default function App() {
  const route = parseRoute(usePath())
  const [searching, setSearching] = useState(false)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearching((s) => !s)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  if (route.name === 'embed') {
    return (
      <ErrorBoundary>
        <EmbedPage key={route.handle} handle={route.handle} />
      </ErrorBoundary>
    )
  }

  return (
    <div className="canvas relative min-h-dvh overflow-x-clip">
      <div className="grid-fade pointer-events-none absolute inset-x-0 top-0 h-[640px]" />
      <div className="relative">
        <Header onSearch={() => setSearching(true)} />
        <ErrorBoundary key={route.name}>
          <main key={route.name === 'profile' ? `p:${route.handle}` : route.name} className="enter">
            {route.name === 'home' && <Home />}
            {route.name === 'profile' && <ProfilePage handle={route.handle} />}
            {route.name === 'me' && <MePage />}
          </main>
        </ErrorBoundary>
        {route.name !== 'home' && <Footer />}
      </div>
      {searching && (
        <Suspense fallback={null}>
          <CommandPalette open={searching} onClose={() => setSearching(false)} />
        </Suspense>
      )}
      <TipAlerts />
    </div>
  )
}
