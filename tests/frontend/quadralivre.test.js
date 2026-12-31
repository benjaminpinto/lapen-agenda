import { describe, expect, it } from 'vitest'
import { isGmail } from '../../src/lib/quadralivre'

describe('isGmail', () => {
  it.each(['ana@gmail.com', 'Ana@GMAIL.com ', 'ana@googlemail.com'])('accepts %s', (email) => {
    expect(isGmail(email)).toBe(true)
  })

  it.each(['ana@hotmail.com', 'ana@gmail.com.br', 'gmail.com@uol.com.br', '', undefined])('refuses %s', (email) => {
    expect(isGmail(email)).toBe(false)
  })
})
