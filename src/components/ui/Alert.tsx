import type { HTMLAttributes } from 'react'

type AlertProps = HTMLAttributes<HTMLDivElement> & { variant?: 'info' | 'success' | 'warning' | 'error' }

const variants = {
  info: 'border-border bg-alert-info text-primary',
  success: 'border-border bg-alert-success text-primary',
  warning: 'border-border bg-alert-warning text-primary',
  error: 'border-border bg-alert-error text-primary',
}

export function Alert({ className = '', variant = 'info', ...props }: AlertProps) {
  return <div role={variant === 'error' || variant === 'warning' ? 'alert' : 'status'} className={`rounded-lg border px-4 py-3 text-sm ${variants[variant]} ${className}`} {...props} />
}
