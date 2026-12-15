import { describe, expect, it } from 'vitest'

import {
  clerkAttachmentStatus,
  clerkJobChoiceOptions,
  clerkJobInfo,
  clerkJobLabels,
} from '../filterPresentation'

describe('presentazione del job dr-clerk', () => {
  it('le opzioni partono da Nessuno (valore vuoto) e coprono tutti i job', () => {
    expect(clerkJobChoiceOptions[0]).toEqual({ value: '', label: 'Nessuno' })
    expect(clerkJobChoiceOptions.map((option) => option.label)).toEqual([
      'Nessuno',
      'Buste paga',
      'CU',
      'Bollette',
      'Fatture',
    ])
  })

  it('l’info della card c’è solo con un job', () => {
    expect(clerkJobInfo({ clerkJob: null })).toBeNull()
    expect(clerkJobInfo({ clerkJob: 'BustePaga' })).toBe('dr-clerk: Buste paga')
  })

  it('allegato senza job: nessun testo', () => {
    expect(clerkAttachmentStatus({ clerkJob: null, clerkNotifiedAtUtc: null }, String)).toBeNull()
  })

  it('allegato con job e senza data: in attesa', () => {
    expect(clerkAttachmentStatus({ clerkJob: 'Cu', clerkNotifiedAtUtc: null }, String)).toBe(
      'dr-clerk CU: in attesa',
    )
  })

  it('allegato con job e data: richiesto il, mai "elaborato"', () => {
    const text = clerkAttachmentStatus(
      { clerkJob: 'Fatture', clerkNotifiedAtUtc: '2026-12-15T10:00:00Z' },
      () => '15 dic 2026, 10:00',
    )
    expect(text).toBe(`dr-clerk ${clerkJobLabels.Fatture}: richiesto il 15 dic 2026, 10:00`)
    expect(text).not.toMatch(/elaborat/i)
  })
})
