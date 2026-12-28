import { describe, expect, it } from 'vitest'
import { normalizeEmail } from './normalize'

describe('normalizeEmail', () => {
  it('trims surrounding whitespace and lowercases only the domain', () => {
    expect(normalizeEmail('  Alex.Tag+News@EXAMPLE.COM  ')).toBe('Alex.Tag+News@example.com')
  })
})
