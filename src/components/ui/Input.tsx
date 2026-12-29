import type { InputHTMLAttributes } from 'react'

type InputProps = InputHTMLAttributes<HTMLInputElement> & { label: string }

export function Input({ id, label, className = '', ...props }: InputProps) {
  const inputId = id ?? props.name
  if (!inputId) throw new Error('Input requires an id or name to associate its label.')
  return (
    <label className="grid gap-1.5 text-sm font-medium text-primary" htmlFor={inputId}>
      {label}
      <input id={inputId} className={`min-h-10 w-full min-w-0 rounded-lg border border-border bg-surface px-3 text-base font-normal text-primary placeholder:text-secondary outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus disabled:cursor-not-allowed disabled:border-disabled disabled:bg-disabled disabled:text-disabled-foreground ${className}`} {...props} />
    </label>
  )
}
