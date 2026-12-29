import type { HTMLAttributes } from 'react'

export function Container({ className = '', ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={`mx-auto w-full min-w-0 max-w-5xl px-4 sm:px-6 lg:px-8 ${className}`} {...props} />
}
