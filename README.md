# dr-mailroom-fe

Frontend di [dr-mailroom](https://github.com/davraf-amuro/dr-mailroom), il servizio che legge caselle Gmail in sola lettura. È una SPA Vue 3 + Vite + TypeScript che parla solo con l'API REST del backend (`/api/v1`), autenticata con una chiave API letta a runtime da `config.json`. In produzione gira in un container nginx.

Le viste:

- **Caselle**: collegamento a Gmail, avanzamento del primo giro, pausa e ripresa, rimozione
- **Filtri**: costruttore di regole su mittente e oggetto, anteprima sulle mail già lette, riapplica allo storico, scelta facoltativa del job di dr-clerk da avviare dopo lo scarico (con badge sulla scheda del filtro), elenco delle mail di un filtro con testo leggibile, stato dr-clerk di ogni allegato e download del contenuto salvato (.eml o .txt)
- **Esecuzioni**: «Esegui ora», giri in corso con avanzamento e annullamento, cronologia
- **Statistiche**: mittenti più attivi (grafico ECharts caricato solo quando serve), panoramica paginata per mittente con data dell'ultima ricezione e griglia delle mail di un mittente, «Elimina tutte» nel cestino di Gmail con una data «fino al» facoltativa
- **Banner di stato**: database o servizio non raggiungibili, chiave API rifiutata

Cosa deve fare il frontend è descritto nella [specifica](https://github.com/davraf-amuro/dr-mailroom/blob/main/docs/frontend-specifiche.md) del backend. La direzione visiva, i token e il lessico sono in [design.md](https://github.com/davraf-amuro/dr-mailroom/blob/main/.ai/plans/2026-10-08-dr-mailroom-fe/design.md).

## Documentazione

| File | Contenuto |
|---|---|
| [docs/sviluppo.md](docs/sviluppo.md) | Avvio in locale, profili VS Code, `config.json`, `gen:api`, test e controlli di qualità |
| [docs/container.md](docs/container.md) | Immagine nginx, pubblicazione dietro `nginx-proxy`, CORS e rischio della chiave API in una SPA |

---
*Revisione v1.2 — 2026-12-15 18:00 — claude-opus-5-5 — job dr-clerk, ultima ricezione, ECharts in differita. v1.1: 2026-10-13*
