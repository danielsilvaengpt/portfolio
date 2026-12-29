import { createContext, useContext } from 'react'
import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from 'react'

/** True in the copy of the page that is behind. That copy is only for the eyes. */
export const Behind = createContext(false)
export const useBehind = () => useContext(Behind)

export function A({ href, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  const out = href?.startsWith('http') || href?.endsWith('.pdf')
  return <a href={href} tabIndex={useBehind() ? -1 : undefined} {...(out && { target: '_blank', rel: 'noreferrer' })} {...rest} />
}
export function Btn(props: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" tabIndex={useBehind() ? -1 : undefined} {...props} />
}

/** The same children twice, one on each side of the line */
export function Split({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <>
      <div className={`side front ${className}`}>{children}</div>
      <div data-behind aria-hidden="true" className="absolute inset-0 overflow-hidden will-change-transform">
        <div className={`side behind ${className} h-full`}><Behind value={true}>{children}</Behind></div>
      </div>
    </>
  )
}
