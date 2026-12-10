import type { AnchorHTMLAttributes } from 'react'
import { navigate } from './navigation'

/** <a> that routes internally for same-site links and behaves normally otherwise. */
export function Link({ href, onClick, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  return (
    <a
      href={href}
      onClick={(e) => {
        onClick?.(e)
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
        if (!href.startsWith('/')) return
        e.preventDefault()
        navigate(href)
      }}
      {...rest}
    />
  )
}
