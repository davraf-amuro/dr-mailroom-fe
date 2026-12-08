# Piano: tabella mittenti — ordine per ultima ricezione e salto di pagina
Data: 2026-12-08
Stato: COMPLETATO
Branch: plan/conteggi-pulsanti (branch corrente, scelta utente)

## Obiettivo
La tabella di `/stats` parte ordinata per "Più recente" decrescente (classifica e cella in testa restano per numero di mail); la barra di paginazione permette di scrivere il numero di pagina (nelle tre viste che la usano, scelta utente).

## Scope
### File da modificare
- [x] `src/stores/stats.ts` — ordine predefinito
- [x] `src/stores/__tests__/stats.spec.ts` — attese sull'ordine
- [x] `src/components/shared/PaginationNav.vue` — casella numero pagina
- [x] `src/components/shared/__tests__/PaginationNav.spec.ts` — nuovo
- [x] `../dr-mailroom/docs/frontend-specifiche.md` — colonna predefinita e salto di pagina

### Perimetro negativo
- Non toccherò: API, viste, grafico, cella in testa, `SenderOverviewTable.vue`, pulsanti Precedente/Successiva, modifiche non committate del backend, piano `2026-10-09-proxy-spectre`

## Fasi
- [x] 1. Store: `LastReceivedAt` come valore iniziale e al cambio casella
- [x] 2. Test aggiornati, classifica ancora su `MailCount`
- [x] 3. Casella numero pagina e relativi test
- [x] 4. Riallinea il documento al codice
- [x] 5. Test, lint, type-check, formato
- [x] 6. `docker compose up -d --build` del frontend, risposta 200

## Criteri di verifica finale
- [x] Prima richiesta della tabella con `sortBy=LastReceivedAt`, `sortDir=Desc`
- [x] Classifica ancora con `sortBy=MailCount`
- [x] Numero scritto → pagina richiesta; fuori intervallo → estremo; non intero → nessun cambio
- [x] Test, lint, type-check, formato puliti
- [x] Nessun commit né push

## Note di verifica
- Verifica a freddo (sub-agente): criteri soddisfatti; due difetti di accessibilità in `PaginationNav.vue` (cambio pagina non annunciato, focus perso dopo Invio) corretti e riverificati (315 test, lint, type-check, formato, rebuild).
- Resta, minore: numero scritto e clic su Precedente/Successiva senza Invio → vale il numero scritto.
