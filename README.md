# Soffspel

Ritstafetten är första spelet. Rita och gissa i tur och ordning och se sedan hur alla uppdrag förändrades.

## Prova utan server

Öppna index.html direkt i en webbläsare. Välj **Dela en skärm** för 3–8 personer eller **Prova själv** för att öva alla tre steg på en egen bildkedja.

## Spela på TV och mobiler

1. Anslut Mac och mobiler till samma betrodda hemnät. Spegla datorn till TV:n.
2. Dubbelklicka på Starta.command på Mac. Alternativt kör `node server.mjs --lan` och öppna http://127.0.0.1:4377 på datorn. Node 22 eller senare rekommenderas. Inga npm-paket behövs.
3. Välj **Skapa TV-rum**. Spelarna skannar QR-koden med sina mobiler eller skriver adressen under koden. Välj varsitt smeknamn.
4. Starta när 3–8 spelare anslutit. Alla ritar samtidigt. När alla skickat går uppdragen vidare. Värden kan hoppa över saknade svar.
5. Klicka fram bilderna steg för steg. Välj Till lobbyn efter sista bilden för en ny omgång. Stäng servern med Ctrl+C i Terminal när ni är klara.

Servern väljer en lokal IPv4-adress, i första hand en0. Om QR-koden visar 127.0.0.1 kan bara samma dator ansluta. Kontrollera wifi och starta om. Gästnät kan blockera anslutningar.

Använd bara på betrott wifi. Trafiken går över lokal HTTP utan kryptering. Alla som når servern och har rumskoden kan ansluta under lobbyn. Öppna inga portar mot internet. Ladda om samma flik för att återansluta. Påbörjade streck försvinner vid omladdning. Smeknamn och bilder finns i serverns minne. Rummet försvinner efter en timmes inaktivitet eller vid serverstopp. Avsluta på skärmen lämnar bara fliken.

## För utveckling

Läs AGENTS.md. Kör `node --test test/*.mjs`. Kör `node server.mjs` för test på bara en dator. Den tidigare menyskissen finns i docs/meny/index.html. QR-biblioteket i shared/ är MIT-licensierat, se QR-LICENSE.txt.
