import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'

import PaginationNav from '../PaginationNav.vue'

function mountNav(page = 1) {
  return mount(PaginationNav, { props: { page, pages: 100, label: 'Pagine dei mittenti' } })
}

describe('PaginationNav', () => {
  it('numero scritto nella casella → cambio a quella pagina', async () => {
    const wrapper = mountNav()
    await wrapper.get('input').setValue(' 42 ')
    expect(wrapper.emitted('change')).toEqual([[42]])
  })

  it.each([
    ['999', 100],
    ['0', 1],
  ])('fuori intervallo (%s) → estremo %i', async (text, expected) => {
    const wrapper = mountNav(50)
    await wrapper.get('input').setValue(text)
    expect(wrapper.emitted('change')).toEqual([[expected]])
    expect(wrapper.get('input').element.value).toBe(String(expected))
  })

  it.each(['', 'abc', '2.5', '-3', '7'])(
    'valore "%s" → nessun cambio, la casella mostra la pagina corrente',
    async (text) => {
      const wrapper = mountNav(7)
      await wrapper.get('input').setValue(text)
      expect(wrapper.emitted('change')).toBeUndefined()
      expect(wrapper.get('input').element.value).toBe('7')
    },
  )

  it('la casella segue la pagina; in caricamento è in sola lettura, senza perdere il focus', async () => {
    const wrapper = mountNav()
    await wrapper.setProps({ page: 3, busy: true })
    expect(wrapper.get('input').element.value).toBe('3')
    expect(wrapper.get('input').element.readOnly).toBe(true)
    expect(wrapper.get('input').element.disabled).toBe(false)
  })

  it('il cambio pagina è annunciato come testo', async () => {
    const wrapper = mountNav()
    await wrapper.setProps({ page: 2 })
    expect(wrapper.get('[aria-live="polite"]').text()).toBe('Pagina 2 di 100')
  })
})
