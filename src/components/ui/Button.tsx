import type { ButtonHTMLAttributes } from 'react'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'outline'
}

const variants = {
  primary: 'bg-accent text-button-foreground hover:bg-accent-hover',
  secondary: 'border border-border bg-surface text-primary hover:bg-background',
  outline: 'border border-border bg-surface text-primary hover:bg-background',
}

export function Button({ className = '', variant = 'primary', ...props }: ButtonProps) {
  return (
    <button
      className={`inline-flex min-h-10 items-center justify-center rounded-lg px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:border-disabled disabled:bg-disabled disabled:text-disabled-foreground ${variants[variant]} ${className}`}
      {...props}
    />
  )
}
