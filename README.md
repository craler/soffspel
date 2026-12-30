# Soffspel

En TV, en mobil per spelare och ett rum som följer med genom hela kvällen.

## Prova lokalt

Öppna index.html i webbläsaren. Välj **Prova lobbyn → Visa mobilen**, rösta, gå tillbaka till TV:n och välj ett spel. Prova en runda och byt spel från resultatet.

Det här är en klickbar menyskiss med fyra simulerade spelare. Rumskoden är ett exempel. Alla tre spel har en provfråga var. Ingen nätverkstrafik, inga riktiga telefonanslutningar och ingen publicerad webbplats.

## Arbeta i Codex

Öppna projektets rotmapp. Börja med AGENTS.md. Kör testerna med Node 22 eller senare.

    node --test test/*.mjs

**Förslag till första uppgift**

Bygg en gemensam lobby med TV-vy och två simulerade mobiler. Låt spelarna välja namn och figur, rösta och återansluta till samma plats. Kontrollera att två spel kan bytas utan ny kod. Behåll menyskissen som referens. Testa lokalt innan vi väljer hur riktiga mobiler ska anslutas.

## Nästa steg

1. Bygg rummet i shared/ med åtskild logik för anslutningar, spelare och rundor.
2. Gör Ritstafetten spelbar enligt games/ritstafetten/README.md.
3. Prova med riktiga mobiler och testa vad som händer om någon låser skärmen. Besluta separat om drift och åtkomst.
