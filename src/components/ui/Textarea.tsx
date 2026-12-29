import type { TextareaHTMLAttributes } from 'react'

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string }

export function Textarea({ id, label, className = '', ...props }: TextareaProps) {
  const textareaId = id ?? props.name
  if (!textareaId) throw new Error('Textarea requires an id or name to associate its label.')
  return (
    <label className="grid gap-1.5 text-sm font-medium text-primary" htmlFor={textareaId}>
      {label}
      <textarea id={textareaId} className={`min-h-24 w-full min-w-0 rounded-lg border border-border bg-surface px-3 py-2 text-base font-normal text-primary placeholder:text-secondary outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus disabled:cursor-not-allowed disabled:border-disabled disabled:bg-disabled disabled:text-disabled-foreground ${className}`} {...props} />
    </label>
  )
}
