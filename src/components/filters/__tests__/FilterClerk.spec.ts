import { nextTick } from 'vue'
import { afterEach, describe, expect, it } from 'vitest'
import { flushPromises, mount, RouterLinkStub } from '@vue/test-utils'

import { emptyFilterForm, type FilterFormState } from '@/composables/filters/filterForm'
import type { FilterDto } from '@/services/filtersService'
import type { AttachmentDto } from '@/services/messagesService'
import { formatDateTime } from '@/utils/formatDate'
// Solo tipi: porta nel programma di test l'estensione di RouteMeta usata dalle viste caricate da FilterCard.
import type {} from '@/router'
import AttachmentsDialog from '../AttachmentsDialog.vue'
import FilterBuilder from '../FilterBuilder.vue'
import FilterCard from '../FilterCard.vue'

function mountBuilder(form: FilterFormState, errors = {}) {
  return mount(FilterBuilder, {
    props: {
      form,
      mode: 'classic',
      errors,
      mailboxes: [],
      editingName: null,
      saving: false,
      previewBusy: false,
      focusToken: 0,
    },
  })
}

const filter: FilterDto = {
  id: 1,
  mailboxId: null,
  name: 'Buste',
  senderAddress: 'paghe@studio.it',
  subjectMatchType: null,
  subjectValue: null,
  attachmentSubfolder: 'buste',
  clerkJob: null,
  isEnabled: true,
  processes: ['AttachmentExtraction'],
}

function mountCard(overrides: Partial<FilterDto>) {
  return mount(FilterCard, {
    global: { stubs: { RouterLink: RouterLinkStub } },
    props: { filter: { ...filter, ...overrides }, mailbox: 'tutte le caselle' },
  })
}

describe('FilterBuilder: select dr-clerk', () => {
  it('è visibile solo con l’estrazione allegati e ha label e hint collegato', () => {
    const wrapper = mountBuilder({ ...emptyFilterForm(), extractAttachments: true })
    const select = wrapper.find('select[id$="-clerk-job"]')
    expect(select.exists()).toBe(true)
    expect(wrapper.find(`label[for="${select.attributes('id')}"]`).text()).toBe(
      'Dopo lo scarico avvia su dr-clerk',
    )
    const hintId = select.attributes('aria-describedby')!
    expect(wrapper.find(`#${hintId}`).text()).toContain('chiede a dr-clerk di avviare questo job')
    expect(select.findAll('option').map((option) => option.text())).toEqual([
      'Nessuno',
      'Buste paga',
      'CU',
      'Bollette',
      'Fatture',
    ])
  })

  it('con l’estrazione disattivata non c’è', () => {
    const wrapper = mountBuilder({
      ...emptyFilterForm(),
      extractAttachments: false,
      archiveContent: true,
    })
    expect(wrapper.find('select[id$="-clerk-job"]').exists()).toBe(false)
  })

  it('mostra l’errore del server sul campo e lo collega al select', () => {
    const wrapper = mountBuilder(
      { ...emptyFilterForm(), extractAttachments: true, clerkJob: 'Cu' },
      { clerkJob: ['Job non ammesso.'] },
    )
    const select = wrapper.find('select[id$="-clerk-job"]')
    expect(select.attributes('aria-invalid')).toBe('true')
    expect(select.attributes('aria-describedby')).toContain('-clerk-job-error')
    expect(wrapper.text()).toContain('Job non ammesso.')
  })
})

describe('FilterCard: job dr-clerk', () => {
  it('mostra "dr-clerk: <etichetta>" se il filtro ha un job', () => {
    expect(mountCard({ clerkJob: 'BustePaga' }).text()).toContain('dr-clerk: Buste paga')
  })

  it('senza job non mostra nulla di dr-clerk', () => {
    expect(mountCard({ clerkJob: null }).text()).not.toContain('dr-clerk')
  })
})

describe('AttachmentsDialog: stato dr-clerk', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  function attachment(overrides: Partial<AttachmentDto>): AttachmentDto {
    return {
      id: 1,
      partId: '1',
      originalFileName: 'cedolino.pdf',
      relativePath: 'buste/cedolino.pdf',
      sizeBytes: 2048,
      sha256: 'abc',
      savedAtUtc: '2026-12-15T09:00:00Z',
      clerkJob: null,
      clerkNotifiedAtUtc: null,
      ...overrides,
    }
  }

  it('mostra in attesa, richiesto il <data> e niente senza job', async () => {
    mount(AttachmentsDialog, {
      attachTo: document.body,
      props: {
        open: true,
        message: null,
        state: 'ok',
        items: [
          attachment({ id: 1, clerkJob: 'BustePaga' }),
          attachment({
            id: 2,
            clerkJob: 'Cu',
            clerkNotifiedAtUtc: '2026-12-15T10:00:00Z',
          }),
          attachment({ id: 3 }),
        ],
      },
    })
    await flushPromises()
    await nextTick()
    await new Promise((resolve) => setTimeout(resolve, 0))
    const text = document.body.textContent ?? ''
    expect(text).toContain('dr-clerk Buste paga: in attesa')
    expect(text).toContain(`dr-clerk CU: richiesto il ${formatDateTime('2026-12-15T10:00:00Z')}`)
    expect(text.match(/dr-clerk/g)).toHaveLength(2)
  })
})
