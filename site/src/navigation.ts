import { useEffect, useSyncExternalStore } from 'react'

// A tiny History API router: "/" and "/projects/:slug" are all this site needs.
// GitHub Pages serves 404.html (a copy of index.html) for deep links.
// <Link> lives in router.tsx; this file holds the non-component helpers.

// The router does its own scrolling (see useScrollOnRoute), so stop the browser from
// restoring an older scroll position on Back/Forward on top of it.
if ('scrollRestoration' in history) history.scrollRestoration = 'manual'

const listeners = new Set<() => void>()
const subscribe = (fn: () => void) => {
  listeners.add(fn)
  window.addEventListener('popstate', fn)
  return () => {
    listeners.delete(fn)
    window.removeEventListener('popstate', fn)
  }
}

export function navigate(to: string) {
  const url = new URL(to, window.location.href)
  if (url.pathname === window.location.pathname && url.hash) {
    // Same page: just scroll to the section.
    history.pushState(null, '', url.hash)
    document.getElementById(url.hash.slice(1))?.scrollIntoView()
    return
  }
  history.pushState(null, '', url.pathname + url.hash)
  listeners.forEach((fn) => fn())
}

export function usePath() {
  return useSyncExternalStore(subscribe, () => window.location.pathname)
}

/** After a route change, scroll to the #hash if there is one, otherwise to the top.
 * Watches the hash too, so Back/Forward between /#projects and /#about scrolls. */
export function useScrollOnRoute() {
  const location = useSyncExternalStore(subscribe, () => window.location.pathname + window.location.hash)
  useEffect(() => {
    const id = window.location.hash.slice(1)
    const el = id && document.getElementById(id)
    if (el) el.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [location])
}
