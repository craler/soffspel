# Klurklubben

[Öppna Klurklubben](https://craler.github.io/soffspel/#klurklubben) eller välj **Klurklubben** i samma lobby som TICK! och Ritstafetten. På startsidan kan du fälla ut valen med **Ändra** före **Prova själv** eller **Skapa TV-rum**. Den här versionen innehåller TV-kväll och enspelarläget. Klurskolan, Duellen, musikspelaren och de separata rummen i originalet ingår inte.

- Värden väljer direkt under spelarlistan i lobbyn. Tryck på en frågetyp, åldersnivå (7–9, 10–12 eller 13+ år), antal frågor (5 eller 10) och tid per fråga (25, 40 eller 60 sekunder). En bock markerar varje val. Deltagarna ser en sammanfattning på mobilen.
- I Blandat kommer två textfrågor, en bildfråga, ett pussel och en syn- eller minnesfråga per fem frågor. Inom samma rum prioriteras uppgifter som ännu inte visats.
- Vid en minnesfråga visas den första bilden i sex sekunder innan frågetiden börjar.
- Värden kan visa en gemensam ledtråd. Svara på mobilen och ändra svaret fram till facit. Vid återanslutning visas det senaste svar som värden tagit emot. Oskickade pusseldrag finns bara kvar så länge samma sida är öppen.
- Facit visas när tiden är ute eller när värden väljer **Visa facit** efter att alla svarat. TV:n visar vilka som är klara. Den som varit utan kontakt i cirka 15 sekunder märks som pausad och behöver inte inväntas. Först visar TV:n vem som valde vilket alternativ, sedan kommer rätt svar efter en kort trumvirvel. Välj **Visa direkt** för att slippa vänta. Mobilerna visar bara det egna svaret. Varje rätt svar ger en poäng. Efter sista frågan fylls prispallen nedifrån och upp. Vid lika poäng delar ni placeringen. I **Prova själv** kommer facit direkt efter varje svar.

## Innehåll

`bank.js` samlar den lokala frågebanken, SVG-bilderna och pusslen från Klurklubben. Den innehåller 516 flervalsfrågor, 162 pussel, 36 synvillor och 18 minnesbilder. Det finns tre åldersnivåer med 244 uppgifter var. Varianter av samma uppgift räknas en gång. Allt ingår i den här mappen.

`game.js` hanterar tid, svar och poäng hos värden. `ui.js` ritar TV- och mobilvyerna. Enheten får frågans id och variant och bygger bilden lokalt. Rummet skickar aldrig någon annans enskilda svar till mobilen. Den lokala frågebanken kan inspekteras av den som läser källkoden.

Kör `node --test test/*.mjs` i projektroten. `test/klur.mjs` går igenom varianter och testar bland annat dubbla svar, minnesfrågor, timeout och spelbyte.
