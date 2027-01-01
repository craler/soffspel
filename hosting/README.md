# GitHub Pages

[Spelsidan](https://craler.github.io/soffspel/) använder roten på `gh-pages` i `craler/soffspel`. Den statiska versionen behöver ingen Node-server i drift. Spela på TV och mobiler genom **Skapa TV-rum**. Värden behöver ha TV-fliken öppen.

## Bygg och prova lokalt

Kör från projektroten med Node 24. Byggsteget behöver inga npm-paket.

```sh
node --test test/*.mjs
node hosting/pages.mjs
python3 -m http.server 4383 --bind 127.0.0.1 --directory dist
```

Öppna [förhandsvisningen](http://127.0.0.1:4383/soffspel/). En statisk server på localhost räcker för provspel i flera flikar. Det krävs internet för PeerJS-signalering. För helt lokal drift kan du i stället köra `node server.mjs --lan`.

`hosting/pages.mjs` kopierar enbart filer som ingår i spelet till `dist/soffspel/`. Det lägger till PeerJS och bygger `shared/host.js` från `shared/room.js`, så TV-värden och den lokala servern använder samma spelregler. Redigera källfilerna i utvecklingsgrenen. Ändringar i det genererade paketet skrivs över vid nästa bygge.

## Vid godkänd publicering

Följ [AGENTS.md](../AGENTS.md). Använd en separat, ren utcheckning av `gh-pages`. Kör `node hosting/pages.mjs /absolut/sökväg/till/utcheckningen` från projektroten. Granska nya, ändrade och eventuellt utgångna filer före en vanlig commit och push. Verifiera den publicerade adressen, QR-koden och alla fyra spelen med separata profiler.

Den tidigare webbversionen använde en Worker och en D1-databas. `hosting/prepare.mjs`, `hosting/build.mjs`, `hosting/worker.js`, `hosting/drizzle/` och `shared/public-room.mjs` avser bara den versionen. De ingår inte i GitHub Pages. Den gamla webbplatsen hänvisar nu till GitHub.
