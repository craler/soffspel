# Publik drift

Webbsidan körs som en Cloudflare Worker i ChatGPT Sites. `shared/public-room.mjs` använder D1 för rummen och bilderna. Värden, deltagarna och servern delar spelregler med den lokala versionen. Macen behövs bara vid lokal utveckling.

## Bygg från projektroten

Använd Node 24. För ett rent arbetsområde behövs en separat utcheckning för den befintliga webbplatsen i `.sites-output/`. Den mappen ignoreras av Git i projektet. Hämta utcheckningen via Sites och behåll platsens `.openai/hosting.json` med befintligt projekt-id, databaskopplingen `"d1": "DB"` och `"r2": null`. Inga inloggningsuppgifter ingår i Soffspel.

```sh
node --test test/*.mjs
node hosting/prepare.mjs
cd .sites-output
node hosting/build.mjs
node --check dist/server/index.js
```

Byggsteget kopierar de publika resurserna i `hosting/files.mjs` och de separata serverfilerna. Bara resurser i listan kan hämtas via webben. Testsidor, gamla skisser och den lokala utvecklingsservern ingår inte. Worker-koden ligger i `dist/server/index.js`. Vid publicering tar Sites även med SQL-migreringarna i utcheckningens `drizzle/`. Ändra aldrig en redan tillämpad migrering. Lägg till en ny, och ta med den i `hosting/prepare.mjs`.

En lokal byggning ändrar inte den publika sidan. Följ projektets publiceringsregler i [AGENTS.md](../AGENTS.md) och använd samma webbplats vid godkända uppdateringar. GitHub och webbplatsen uppdateras separat.

## Lagring och trafik

- En revision per skrivning hindrar parallella svar från att skriva över varandra. Bilddata lagras separat och hämtas bara för den som ska se bilden. Servern skickar inga privata bildledtrådar från TICK! till TV:n.
- `reset` tar bort omgångens teckningar och svar. `close` tar bort rummet och dess teckningar. Ett inaktivt rum slutar fungera efter en timme. Rensningen sker vid nästa rumsstart, anslutning eller åtkomst till det utgångna rummet.
- Webbsidan har gränser för rum och anslutningsförsök. Flikar i bakgrunden slutar fråga efter status. Det begränsar användningen, men utgör inget kostnadstak hos webbhotellet. Kontrollera [Sites aktuella villkor](https://learn.chatgpt.com/docs/sites/usage-and-cost) före ändrad drift.
