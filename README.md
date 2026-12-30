# Soffspel

[Spela Soffspel](https://soffspel.craler.chatgpt.site/) i en webbläsare. Visa värdens flik på TV:n. Alla andra spelar på varsin mobil. Den publicerade versionen kräver varken en särskild värddator, gemensamt wifi eller inloggning.

## Spelkväll med TV och mobiler

1. Välj ett spel och **Skapa TV-rum**. Värden kan också spela genom att själv ansluta med en mobil.
2. Skanna QR-koden med mobilkameran. Det går också att öppna spelsidan och välja **Ange kod**. Ange de sex siffrorna från TV:n.
3. Välj varsitt smeknamn. Varje spelare får en egen figur. Värden kan ta bort spelare med krysset i lobbyn. På mobilen finns **Lämna**.
4. Välj spel längst upp i lobbyn och starta på TV:n. Värden kan välja **Till lobbyn** även mitt i en runda. Koden, spelarna och figurerna följer med vid spelbyte.
5. Välj **Stäng rummet** när ni är klara.

| Spel | Spelare | Så går det till |
| --- | --- | --- |
| [Ritstafetten](games/ritstafetten/README.md) | 3–8 | Rita ett hemligt uppdrag. Nästa spelare gissar. När alla bidragit visar värden bildkedjorna på TV:n. |
| [TICK!](games/tick/README.md) | 2–8 | Beskriv ledtrådar för varandra och lös tre lås på två minuter. TV:n visar bomben och lagets framsteg. |

### Om någon tappar kontakten

- Öppna samma flik igen. Spelet försöker återansluta automatiskt. Efter cirka 15 sekunder utan kontakt visas en spelare som ännu inte skickat som pausad.
- Vid omladdning i samma flik kan spelaren fortsätta på sin senaste sparade teckning eller gissning. Ångrahistoriken försvinner. Om webbläsaren blockerar lagring behöver fliken hållas öppen.
- I Ritstafetten kan värden välja **Gå vidare ändå**. Den som saknas står över just det steget. I TICK! behövs alla för varje lås och klockan fortsätter. Avbryt till lobbyn om någon måste gå.
- Webbläsaren lagrar platsen och eventuellt utkast i flikens `sessionStorage`. Utkast rensas vid bekräftat svar, nytt uppdrag eller stängt rum.

### Publika rum och integritet

Webbplatsen är publik. Alla med rumskoden kan ansluta i lobbyn. Dela koden enbart med spelarna. Använd smeknamn och rita inga känsliga uppgifter. Spelarna får egna uppdrag. Värden visar svaren i Ritstafettens galleri.

Webbservern sparar tillfälligt rumsdata och teckningar i en databas. När värden återgår till lobbyn raderas omgången. Vid stängning tas hela rummet bort. Rum blir ogiltiga efter en timme utan anslutning eller aktivitet i spelet. Utgångna rum rensas vid nästa anslutning, skapande av rum eller försök att använda det utgångna rummet. Webbtjänsten hanterar som mest 24 samtidiga rum.

## Köra lokalt

Med en Mac och Node 24 kan ni spela helt på det egna nätet. Det behövs inga npm-paket.

1. Anslut Macen och mobilerna till samma betrodda wifi. Spegla Macens skärm till TV:n.
2. Dubbelklicka på [Starta.command](Starta.command) eller kör `node server.mjs --lan` i den här mappen och öppna [TV-vyn](http://127.0.0.1:4377/) på Macen.
3. Skapa rummet på Macen och skanna QR-koden. Om TV:n visar `127.0.0.1` under QR-koden kan bara Macen ansluta. Kontrollera wifi och starta om. Gästnät kan hindra enheter från att nå varandra.
4. Stoppa servern med Ctrl+C i terminalfönstret där du startade den.

Lokala rum finns bara i serverns minne. De rensas vid stängning, serverstopp eller en timme utan kontakt. Den lokala servern använder HTTP utan kryptering. Öppna inga portar mot internet. Det frivilliga tillägget `--tailscale` kan ge en andra QR-kod om Macen redan är ansluten till ett privat Tailscale-nät. Det behövs inte för webbversionen.

## Prova utan server

Öppna [index.html](index.html) direkt i webbläsaren. Välj **Prova själv** i något av spelen eller **Dela en skärm** i Ritstafetten. De här lägena sparar inget utkast vid omladdning. Direkt från fil visas den ritade reservbilden i TICK! Använd webbservern för 3D.

## För utveckling

Läs [AGENTS.md](AGENTS.md) och kör `node --test test/*.mjs` från roten med Node 24. Med `node server.mjs` körs servern bara på den egna datorn. Skapa ett TV-rum och öppna länken med koden i nya flikar för att prova flera spelare.

Den lokala servern och [webbversionen](hosting/README.md) använder samma rums- och spelregler. Se även [stilprover](docs/stilar/index.html), [menyskissen](docs/meny/index.html), [QR-bibliotekets licens](shared/QR-LICENSE.txt) och [Three.js-licensen](games/tick/vendor/THREE-LICENSE.txt).
