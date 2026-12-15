import {
  ClerkJobValue,
  ProcessTypeValue,
  SubjectMatchTypeValue,
  type ClerkJob,
  type FilterDto,
  type ProcessType,
} from '@/services/filtersService'
import type { ClerkJobChoice, SubjectChoice } from './filterForm'

export const subjectChoiceOptions: { value: SubjectChoice; label: string }[] = [
  { value: '', label: 'Nessuna condizione' },
  { value: SubjectMatchTypeValue.StartsWith, label: 'Inizia con' },
  { value: SubjectMatchTypeValue.Contains, label: 'Contiene' },
  { value: SubjectMatchTypeValue.Regex, label: 'Espressione regolare' },
]

/** Verbo nella frase del filtro: «l'oggetto contiene "fattura"». */
const subjectVerb: Record<keyof typeof SubjectMatchTypeValue, string> = {
  StartsWith: 'inizia con',
  Contains: 'contiene',
  Regex: 'corrisponde a',
}

/** Esempio nel campo del testo da cercare, coerente con il tipo di condizione scelto. */
export const subjectValuePlaceholders: Record<keyof typeof SubjectMatchTypeValue, string> = {
  StartsWith: 'es. Fattura n.',
  Contains: 'es. fattura',
  Regex: 'es. ^Fattura \\d+',
}

export const processLabels: Record<ProcessType, string> = {
  AttachmentExtraction: 'Estrai allegati',
  Alert: 'Crea allerta',
  ContentArchive: 'Salva contenuto',
}

/** Forma breve per i badge dell'elenco (specifica: "Allegati", "Allerta"). */
export const processBadgeLabels: Record<ProcessType, string> = {
  AttachmentExtraction: 'Allegati',
  Alert: 'Allerta',
  ContentArchive: 'Contenuto',
}

export interface SubjectCondition {
  verb: string
  value: string
}

export function subjectCondition(filter: FilterDto): SubjectCondition | null {
  if (filter.subjectMatchType === null || filter.subjectValue === null) return null
  return { verb: subjectVerb[filter.subjectMatchType], value: filter.subjectValue }
}

/** Nome della casella del filtro; null = vale per tutte. */
export function mailboxLabel(
  mailboxId: FilterDto['mailboxId'],
  names: ReadonlyMap<string, string>,
): string {
  if (mailboxId === null) return 'tutte le caselle'
  return names.get(String(mailboxId)) ?? `casella MR-${String(mailboxId).padStart(4, '0')}`
}

export function hasProcess(filter: FilterDto, process: ProcessType): boolean {
  return (filter.processes ?? []).includes(process)
}

/** Frase in chiaro per gli screen reader e per il nome accessibile della card. */
export function filterSentence(filter: FilterDto, mailbox: string): string {
  const parts = [`Quando scrive ${filter.senderAddress} su ${mailbox}`]
  const subject = subjectCondition(filter)
  if (subject !== null) parts.push(`e l'oggetto ${subject.verb} «${subject.value}»`)
  const actions: string[] = []
  if (hasProcess(filter, ProcessTypeValue.AttachmentExtraction)) {
    actions.push(`estrai gli allegati in ${filter.attachmentSubfolder ?? ''}`.trim())
  }
  if (hasProcess(filter, ProcessTypeValue.Alert)) actions.push("crea un'allerta")
  if (hasProcess(filter, ProcessTypeValue.ContentArchive))
    actions.push('salva il contenuto della mail')
  return `${parts.join(' ')}: ${actions.join(' e ')}`
}

/** Etichette dei job di dr-clerk (unica fonte per form, card e dialogo allegati). */
export const clerkJobLabels: Record<ClerkJob, string> = {
  BustePaga: 'Buste paga',
  Cu: 'CU',
  Bollette: 'Bollette',
  Fatture: 'Fatture',
}

export const clerkJobNoneLabel = 'Nessuno'

export const clerkJobChoiceOptions: { value: ClerkJobChoice; label: string }[] = [
  { value: '', label: clerkJobNoneLabel },
  ...Object.values(ClerkJobValue).map((value) => ({ value, label: clerkJobLabels[value] })),
]

/** Info del filtro nella card: «dr-clerk: Buste paga»; null senza job. */
export function clerkJobInfo(filter: Pick<FilterDto, 'clerkJob'>): string | null {
  return filter.clerkJob === null ? null : `dr-clerk: ${clerkJobLabels[filter.clerkJob]}`
}

/**
 * Stato della richiesta a dr-clerk per un allegato; null senza job.
 * "Richiesto" = dr-clerk ha messo in coda il job, non che il documento sia stato elaborato.
 */
export function clerkAttachmentStatus(
  attachment: { clerkJob: ClerkJob | null; clerkNotifiedAtUtc: string | null },
  formatDate: (iso: string) => string,
): string | null {
  if (attachment.clerkJob === null) return null
  const prefix = `dr-clerk ${clerkJobLabels[attachment.clerkJob]}`
  return attachment.clerkNotifiedAtUtc === null
    ? `${prefix}: in attesa`
    : `${prefix}: richiesto il ${formatDate(attachment.clerkNotifiedAtUtc)}`
}
