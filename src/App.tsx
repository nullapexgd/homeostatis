import { lazy, Suspense, useEffect, useState } from 'react'
import { Home } from './ui/Home.tsx'
import { Icon } from './ui/Icons.tsx'
import { usePreferences } from './ui/preferences.ts'
import type { Preferences } from './ui/preferences.ts'

const Explore = lazy(() => import('./ui/Explore.tsx'))
const Gameplay = lazy(() => import('./gameplay/Gameplay.tsx'))
const Education = lazy(() => import('./ui/Education.tsx'))

const navigation = [
  ['Explore', '/explore'], ['Simulate', '/simulate'], ['Learn', '/learn'], ['Rules', '/rules'],
]

const footerLinks = [['Teacher overview', '/teacher'], ['References & credits', '/references'], ['Settings', '/settings']]

function Settings({ preferences, update }: { preferences: Preferences; update: (value: Preferences) => void }) {
  return <section className="page text-page">
    <p className="eyebrow">Accessibility</p>
    <h1>Make it work for you.</h1>
    <p className="lede">These settings apply to the whole site and save on this device when storage is available.</p>
    <div className="panel settings-panel">
      <label className="setting"><span><strong>Graphics quality</strong><small>Compatibility mode uses interactive diagrams and works without WebGL.</small></span>
        <select value={preferences.graphics} onChange={(event) => update({ ...preferences, graphics: event.target.value as Preferences['graphics'] })}>
          <option value="auto">Automatic</option><option value="2d">Compatibility (2D)</option>
          <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
        </select>
      </label>
      <label className="setting"><span><strong>Motion</strong><small>Reduced motion uses still frames in the introduction and limits anatomy animation.</small></span>
        <select value={preferences.motion} onChange={(event) => update({ ...preferences, motion: event.target.value as Preferences['motion'] })}>
          <option value="system">Follow device</option><option value="reduced">Reduce motion</option>
        </select>
      </label>
      <label className="setting"><span><strong>Advanced information</strong><small>Show more signals, graphs and feedback loops in the simulation.</small></span>
        <input type="checkbox" checked={preferences.advanced} onChange={(event) => update({ ...preferences, advanced: event.target.checked })}/>
      </label>
      <label className="setting"><span><strong>Sound cues</strong><small>Play quiet sounds for actions and mission success.</small></span>
        <input type="checkbox" checked={preferences.sound} onChange={(event) => update({ ...preferences, sound: event.target.checked })}/>
      </label>
      <label className="setting"><span><strong>Graphics diagnostics</strong><small>Show frame timing and geometry details when 3D is active.</small></span>
        <input type="checkbox" checked={preferences.diagnostics} onChange={(event) => update({ ...preferences, diagnostics: event.target.checked })}/>
      </label>
    </div>
  </section>
}

export default function App() {
  const [location, setLocation] = useState(() => window.location.pathname + window.location.search)
  const { preferences, setPreferences, reducedMotion } = usePreferences()
  useEffect(() => {
    const update = () => {
      setLocation(window.location.pathname + window.location.search)
      if (window.location.hash) {
        requestAnimationFrame(() => document.getElementById(window.location.hash.slice(1))?.scrollIntoView())
      } else window.scrollTo(0, 0)
    }
    const navigate = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const link = (event.target as HTMLElement | SVGElement | null)?.closest('a')
      if (!link || link.target || link.hasAttribute('download')) return
      const next = new URL(link.href)
      if (next.origin !== window.location.origin || (next.hash && next.pathname === window.location.pathname && next.search === window.location.search)) return
      event.preventDefault()
      if (next.href === window.location.href) {
        window.scrollTo(0, 0)
        return
      }
      history.pushState(null, '', next)
      update()
      document.getElementById('main-content')?.focus({ preventScroll: true })
    }
    window.addEventListener('popstate', update)
    document.addEventListener('click', navigate)
    return () => {
      window.removeEventListener('popstate', update)
      document.removeEventListener('click', navigate)
    }
  }, [])
  const [rawPath, query] = location.split('?')
  const path = rawPath.replace(/\/$/, '') || '/'
  const section = '/' + (path.split('/')[1] ?? '')
  useEffect(() => {
    const name: Record<string, string> = {
      '/explore': 'Anatomy Lab', '/simulate': 'Simulation', '/learn': 'Body Systems',
      '/rules': 'Game Rules', '/teacher': 'Teacher Overview', '/references': 'References & Credits', '/settings': 'Settings',
    }
    document.title = name[section] ? name[section] + ' | HOMEOSTASIS' : 'HOMEOSTASIS — The machinery of life'
  }, [section])
  const graphics = { preset: preferences.graphics, diagnostics: preferences.diagnostics, reducedMotion }
  return <div className={'app' + (reducedMotion ? ' reduce-motion' : '') + (path === '/' ? ' museum-home' : '')}>
    <a href="#main-content" className="skip-link">Skip to content</a>
    <header className="site-header">
      <a href="/" className="wordmark" aria-label="HOMEOSTASIS home">{path === '/' ? 'Homeostasis' : <><span className="brand-mark"><Icon name="pulse" size={23}/></span>HOMEOSTASIS</>}</a>
      <nav className="site-nav" aria-label="Main navigation">
        {navigation.map(([label, href]) => <a href={href} key={href} aria-current={section === href ? 'page' : undefined}>{label}</a>)}
      </nav>
      <div className="header-tools">
        <a className="teacher-link" href="/teacher" aria-current={path === '/teacher' ? 'page' : undefined}>Teacher overview</a>
        <a className="icon-button" href="/settings" aria-label="Settings" title="Settings" aria-current={path === '/settings' ? 'page' : undefined}><Icon name="settings"/></a>
      </div>
    </header>
    <main id="main-content" tabIndex={-1}>
      <Suspense fallback={<div className="page route-loading" role="status">Opening section…</div>}>
        {path === '/' ? <Home {...graphics}/> :
          path === '/explore' ? <Explore key={location} initialSystem={new URLSearchParams(query).get('system')} {...graphics}/> :
          section === '/simulate' ? <Gameplay key={path} path={path} {...graphics} advanced={preferences.advanced}
            sound={preferences.sound} setAdvanced={(advanced) => setPreferences({ ...preferences, advanced })}/> :
          path === '/settings' ? <Settings preferences={preferences} update={setPreferences}/> :
          ['/learn', '/teacher', '/rules', '/references'].includes(section) ? <Education key={path} path={path} {...graphics}/> :
          <section className="page text-page"><h1>Page unavailable</h1><p>Choose an area from the menu, or return to the introduction.</p><a className="button" href="/">Go home</a></section>}
      </Suspense>
    </main>
    <footer className="site-footer"><a href="/" className="footer-brand">HOMEOSTASIS</a><nav aria-label="Project links">
      {footerLinks.map(([label, href]) => <a key={href} href={href}>{label}</a>)}
    </nav></footer>
  </div>
}
