# Soffspel

Ritstafetten är första spelet. Rita och gissa i tur och ordning och se sedan hur alla uppdrag förändrades.

## Spela på TV och mobiler

Ni behöver en Mac med Node, en TV som visar Macens skärm och 3–8 spelare med varsin mobil. Node 22 eller senare rekommenderas. Inga npm-paket behövs.

1. Anslut Macen och mobilerna till samma betrodda wifi. Spegla Macens skärm till TV:n.
2. Dubbelklicka på [Starta.command](Starta.command). Du kan också köra `node server.mjs --lan` i den här mappen och öppna [TV-vyn](http://127.0.0.1:4377/) på Macen.
3. Välj **Skapa TV-rum**. Spelarna skannar QR-koden med sina mobiler. Det går också att skriva adressen under QR-koden i mobilens webbläsare och ange den sexsiffriga rumskoden.
4. Välj varsitt smeknamn. Varje spelare får en egen figur. Värden kan ta bort en spelare med krysset i lobbyn. På mobilen finns **Lämna**.
5. Välj **Börja rita!** på TV:n. Alla får privata uppdrag på mobilerna. När alla har skickat går uppdragen vidare. [Läs spelreglerna](games/ritstafetten/README.md).
6. Visa bilderna med knapparna eller piltangenterna på Macen. **Hela kedjan** visar resten av den aktuella kedjan direkt. Klicka på ett kort för att förstora det.
7. Välj **Till lobbyn** för en ny runda med samma kod, spelare och figurer. Värden kan också avbryta en pågående runda med samma knapp.

När ni är klara kan värden välja **Stäng rummet** i lobbyn. Stoppa servern med Ctrl+C i terminalfönstret där du startade den.

## Om någon tappar kontakten

- Öppna samma flik igen. Spelet försöker återansluta automatiskt. Efter cirka 15 sekunder utan kontakt visas en spelare som ännu inte skickat som **Pausad**.
- Vid omladdning i samma flik kan spelaren fortsätta på sin senaste sparade teckning eller gissning. Om webbläsaren blockerar lagring behöver fliken hållas öppen. Ångrahistoriken försvinner vid omladdning.
- Värden kan välja **Gå vidare ändå**. Den som saknas står över just det steget. Nästa spelare tar över uppdraget. En försenad teckning eller gissning kan inte ändra en ny omgång.
- Visar TV:n `127.0.0.1` under QR-koden kan bara Macen ansluta. Kontrollera wifi och starta om med `Starta.command`. Servern väljer en lokal IPv4-adress, i första hand på en0. Gästnät kan hindra enheter från att nå varandra.

## Lokalt och privat

Använd bara betrott wifi. Spelet använder lokal HTTP utan kryptering. Alla som når servern och har rumskoden kan ansluta under lobbyn. Öppna inga portar mot internet.

Servern håller smeknamn och bilder i minnet. Vid återgång till lobbyn raderas omgångens bilder och gissningar. Rummet försvinner när värden stänger det, vid serverstopp eller efter en timme utan aktivitet. En öppen, synlig spelflik håller rummet aktivt.

Webbläsaren sparar platsen i flikens `sessionStorage`. På mobilen sparas även det aktuella utkastet där. Utkastet tas bort när mobilen får besked om att svaret är registrerat, uppdraget har ändrats eller rummet stängts.

## Prova utan server

Öppna [index.html](index.html) direkt i webbläsaren. Välj **Dela en skärm** för 3–8 personer eller **Prova själv** för att öva alla tre steg på en egen bildkedja. Dessa lägen sparar inget utkast vid omladdning.

## För utveckling

Läs [AGENTS.md](AGENTS.md) och kör `node --test test/*.mjs` från roten. Med `node server.mjs` körs servern bara på den egna datorn. Skapa ett TV-rum och öppna länken med rumskoden i tre nya flikar för att prova flera spelare.

Den tidigare [menyskissen](docs/meny/index.html) finns kvar. QR-biblioteket i `shared/` är MIT-licensierat, se [QR-LICENSE.txt](shared/QR-LICENSE.txt).
