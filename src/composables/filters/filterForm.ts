import type { LocationQuery } from 'vue-router'

import type { FieldErrors } from '@/services/api/problem'
import {
  ClerkJobValue,
  ProcessTypeValue,
  SubjectMatchTypeValue,
  type ClerkJob,
  type FilterDto,
  type FilterPreviewRequest,
  type FilterRequest,
  type ProcessType,
} from '@/services/filtersService'

/** Limiti e regole del server (D15): il frontend le anticipa. */
export const FILTER_LIMITS = {
  nameMax: 100,
  senderMax: 320,
  subjectValueMax: 500,
  subfolderMax: 200,
} as const

/** Query string con cui "Crea filtro" (vista Statistiche) apre il costruttore. */
export const SENDER_QUERY_KEY = 'sender'

/** Chiavi dei campi, uguali a quelle degli errori 400 del server (camelCase). */
export const FilterField = {
  name: 'name',
  senderAddress: 'senderAddress',
  mailboxId: 'mailboxId',
  subjectMatchType: 'subjectMatchType',
  subjectValue: 'subjectValue',
  attachmentSubfolder: 'attachmentSubfolder',
  clerkJob: 'clerkJob',
  processes: 'processes',
  isEnabled: 'isEnabled',
} as const

export type FilterFieldKey = (typeof FilterField)[keyof typeof FilterField]

export const FilterErrorMessages = {
  nameRequired: 'Dai un nome al filtro.',
  nameTooLong: `Il nome può avere al massimo ${FILTER_LIMITS.nameMax} caratteri.`,
  senderRequired: 'Indica il mittente.',
  senderInvalid: 'Indica un solo indirizzo email valido.',
  senderTooLong: `L'indirizzo può avere al massimo ${FILTER_LIMITS.senderMax} caratteri.`,
  subjectTypeMissing: "Scegli come confrontare l'oggetto oppure togli il testo.",
  subjectValueMissing: "Scrivi il testo da cercare nell'oggetto.",
  subjectValueTooLong: `Il testo può avere al massimo ${FILTER_LIMITS.subjectValueMax} caratteri.`,
  processesMissing:
    "Scegli almeno un'azione: estrarre gli allegati, creare un'allerta o salvare il contenuto.",
  subfolderMissing: 'Indica la cartella in cui salvare gli allegati.',
  subfolderTooLong: `La cartella può avere al massimo ${FILTER_LIMITS.subfolderMax} caratteri.`,
  subfolderInvalid:
    'Usa un percorso relativo, senza «..», senza lettera di unità e senza caratteri non validi.',
} as const

/** Scelta del job dr-clerk: stringa vuota = nessun job. */
export type ClerkJobChoice = '' | ClerkJob

export const CLERK_JOB_NONE_CHOICE = ''

const CLERK_JOB_VALUES: readonly string[] = Object.values(ClerkJobValue)

function isClerkJob(value: string | null): value is ClerkJob {
  return value !== null && CLERK_JOB_VALUES.includes(value)
}

/** Testi del campo job dr-clerk nel costruttore. */
export const ClerkJobTexts = {
  label: 'Dopo lo scarico avvia su dr-clerk',
  hint: 'Quando il filtro salva allegati nuovi, dr-mailroom chiede a dr-clerk di avviare questo job.',
} as const

export type SubjectChoice = '' | keyof typeof SubjectMatchTypeValue

/** Stato del costruttore: valori grezzi dei controlli. */
export interface FilterFormState {
  name: string
  senderAddress: string
  /** Stringa vuota = "Tutte le caselle". */
  mailboxId: string
  subjectMatchType: SubjectChoice
  subjectValue: string
  extractAttachments: boolean
  attachmentSubfolder: string
  /** Job di dr-clerk da avviare dopo lo scarico; solo con l'estrazione allegati. */
  clerkJob: ClerkJobChoice
  createAlert: boolean
  /** Processo ContentArchive: salva il .eml della mail, scaricabile dalla tabella del filtro. */
  archiveContent: boolean
  isEnabled: boolean
}

export function emptyFilterForm(): FilterFormState {
  return {
    name: '',
    senderAddress: '',
    mailboxId: '',
    subjectMatchType: '',
    subjectValue: '',
    extractAttachments: true,
    attachmentSubfolder: '',
    clerkJob: CLERK_JOB_NONE_CHOICE,
    createAlert: false,
    archiveContent: false,
    isEnabled: true,
  }
}

export function formFromFilter(filter: FilterDto): FilterFormState {
  const processes = filter.processes ?? []
  return {
    name: filter.name,
    senderAddress: filter.senderAddress,
    mailboxId: filter.mailboxId === null ? '' : String(filter.mailboxId),
    subjectMatchType: filter.subjectMatchType ?? '',
    subjectValue: filter.subjectValue ?? '',
    extractAttachments: processes.includes(ProcessTypeValue.AttachmentExtraction),
    attachmentSubfolder: filter.attachmentSubfolder ?? '',
    clerkJob: filter.clerkJob ?? CLERK_JOB_NONE_CHOICE,
    createAlert: processes.includes(ProcessTypeValue.Alert),
    archiveContent: processes.includes(ProcessTypeValue.ContentArchive),
    isEnabled: filter.isEnabled,
  }
}

// Un solo indirizzo: niente spazi, virgole o punti e virgola; dominio con almeno un punto.
const SINGLE_EMAIL = /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/

export function isValidSenderAddress(value: string): boolean {
  const trimmed = value.trim()
  return trimmed.length <= FILTER_LIMITS.senderMax && SINGLE_EMAIL.test(trimmed)
}

const INVALID_PATH_CHARS = /[<>:"|?*]/
const DRIVE_LETTER = /^[a-zA-Z]:/

function hasControlChars(value: string): boolean {
  return [...value].some((char) => char.charCodeAt(0) < 32)
}

/** Sottocartella relativa: niente radice, `..`, unità o caratteri non validi per un percorso. */
export function isRelativeSubfolder(value: string): boolean {
  const path = value.trim()
  if (path === '' || path.startsWith('/') || path.startsWith('\\')) return false
  if (DRIVE_LETTER.test(path) || INVALID_PATH_CHARS.test(path) || hasControlChars(path))
    return false
  return !path.split(/[\\/]/).includes('..')
}

function fail(key: FilterFieldKey, message: string, into: FieldErrors): void {
  into[key] = [message]
}

/** Condizione sull'oggetto: errori su tipo e valore (condivisi con l'anteprima). */
function validateSubject(form: FilterFormState, errors: FieldErrors): void {
  const value = form.subjectValue.trim()
  if (form.subjectMatchType === '') {
    if (value !== '')
      fail(FilterField.subjectMatchType, FilterErrorMessages.subjectTypeMissing, errors)
    return
  }
  if (value === '') {
    fail(FilterField.subjectValue, FilterErrorMessages.subjectValueMissing, errors)
  } else if (value.length > FILTER_LIMITS.subjectValueMax) {
    fail(FilterField.subjectValue, FilterErrorMessages.subjectValueTooLong, errors)
  }
  // La regex la valida solo il server (motore .NET): il suo 400 arriva accanto al campo
}

function validateSender(form: FilterFormState, errors: FieldErrors): void {
  const sender = form.senderAddress.trim()
  if (sender === '') fail(FilterField.senderAddress, FilterErrorMessages.senderRequired, errors)
  else if (sender.length > FILTER_LIMITS.senderMax)
    fail(FilterField.senderAddress, FilterErrorMessages.senderTooLong, errors)
  else if (!isValidSenderAddress(sender))
    fail(FilterField.senderAddress, FilterErrorMessages.senderInvalid, errors)
}

/** Sottocartella: obbligatoria con l'estrazione allegati, facoltativa con il solo salvataggio del contenuto. */
function validateSubfolder(form: FilterFormState, errors: FieldErrors, required: boolean): void {
  const folder = form.attachmentSubfolder.trim()
  if (folder === '') {
    if (required)
      fail(FilterField.attachmentSubfolder, FilterErrorMessages.subfolderMissing, errors)
  } else if (folder.length > FILTER_LIMITS.subfolderMax)
    fail(FilterField.attachmentSubfolder, FilterErrorMessages.subfolderTooLong, errors)
  else if (!isRelativeSubfolder(folder))
    fail(FilterField.attachmentSubfolder, FilterErrorMessages.subfolderInvalid, errors)
}

/** Regole del filtro (D15) per salvare. Oggetto vuoto = nessun errore. */
export function validateFilterForm(form: FilterFormState): FieldErrors {
  const errors: FieldErrors = {}
  const name = form.name.trim()
  if (name === '') fail(FilterField.name, FilterErrorMessages.nameRequired, errors)
  else if (name.length > FILTER_LIMITS.nameMax)
    fail(FilterField.name, FilterErrorMessages.nameTooLong, errors)

  validateSender(form, errors)
  validateSubject(form, errors)

  if (!form.extractAttachments && !form.createAlert && !form.archiveContent) {
    fail(FilterField.processes, FilterErrorMessages.processesMissing, errors)
  }
  if (usesSubfolder(form)) validateSubfolder(form, errors, form.extractAttachments)
  return errors
}

/** Regole dell'anteprima: come il filtro, senza nome, processi e sottocartella. */
export function validatePreviewForm(form: FilterFormState): FieldErrors {
  const errors: FieldErrors = {}
  validateSender(form, errors)
  validateSubject(form, errors)
  return errors
}

/** Allegati estratti e contenuto salvato finiscono nella stessa sottocartella del filtro. */
export function usesSubfolder(form: FilterFormState): boolean {
  return form.extractAttachments || form.archiveContent
}

function selectedProcesses(form: FilterFormState): ProcessType[] {
  const processes: ProcessType[] = []
  if (form.extractAttachments) processes.push(ProcessTypeValue.AttachmentExtraction)
  if (form.createAlert) processes.push(ProcessTypeValue.Alert)
  if (form.archiveContent) processes.push(ProcessTypeValue.ContentArchive)
  return processes
}

function mailboxIdOf(form: FilterFormState): number | null {
  return form.mailboxId === '' ? null : Number(form.mailboxId)
}

/**
 * Body di POST/PUT. Con "Nessuna condizione" tipo e valore vanno omessi (null);
 * il job dr-clerk viaggia solo con l'estrazione degli allegati;
 * la sottocartella viaggia solo se si estraggono gli allegati o si salva il contenuto (vuota = cartella principale).
 */
export function buildFilterRequest(form: FilterFormState): FilterRequest {
  const hasSubject = form.subjectMatchType !== ''
  return {
    name: form.name.trim(),
    senderAddress: form.senderAddress.trim(),
    mailboxId: mailboxIdOf(form),
    subjectMatchType: hasSubject ? form.subjectMatchType : null,
    subjectValue: hasSubject ? form.subjectValue.trim() : null,
    attachmentSubfolder: usesSubfolder(form) ? form.attachmentSubfolder.trim() || null : null,
    clerkJob: form.extractAttachments && isClerkJob(form.clerkJob) ? form.clerkJob : null,
    isEnabled: form.isEnabled,
    processes: selectedProcesses(form),
  }
}

export function buildPreviewRequest(form: FilterFormState): FilterPreviewRequest {
  const hasSubject = form.subjectMatchType !== ''
  return {
    senderAddress: form.senderAddress.trim(),
    mailboxId: mailboxIdOf(form),
    subjectMatchType: hasSubject ? form.subjectMatchType : null,
    subjectValue: hasSubject ? form.subjectValue.trim() : null,
  }
}

const FILTER_FIELD_KEYS: readonly string[] = Object.values(FilterField)

/** Separa gli errori 400 per campo (chiavi camelCase) da quelli senza un campo corrispondente. */
export function splitServerErrors(serverErrors: FieldErrors): {
  fields: FieldErrors
  unmatched: string[]
} {
  const fields: FieldErrors = {}
  const unmatched: string[] = []
  for (const [key, messages] of Object.entries(serverErrors)) {
    if (FILTER_FIELD_KEYS.includes(key)) fields[key] = messages
    else unmatched.push(...messages)
  }
  return { fields, unmatched }
}

function firstValue(query: LocationQuery, key: string): string | null {
  const value = query[key]
  const first = Array.isArray(value) ? value[0] : value
  return typeof first === 'string' ? first : null
}

/** Mittente da `?sender=`: l'indirizzo se valido, altrimenti null (la query viene ignorata). */
export function readSenderPrefill(query: LocationQuery): string | null {
  const raw = firstValue(query, SENDER_QUERY_KEY)?.trim()
  return raw !== undefined && raw !== '' && isValidSenderAddress(raw) ? raw : null
}
