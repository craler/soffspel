# Pixeltest

Ett tekniskt prov inför ett möjligt rymdspel. Det är inget spel och är inte kopplat till rummen i Soffspel. Provet svarar på tre frågor: flimrar pixlarna när kameran rör sig, hur lång tid tar det från mobil till bild, och orkar datorn som visar TV-bilden?

## Köra

1. Anslut datorn och mobilerna till samma wifi. Internet behövs för att de ska hitta varandra.
2. Kör `node docs/pixeltest/starta.mjs` från roten och öppna adressen som visas.
3. Visa datorns skärm på TV:n på samma sätt som under en spelkväll. Välj **Helskärm**.
4. Skanna QR-koden med en mobil.

## Prova

| Prov | Gör så här | Titta efter |
| --- | --- | --- |
| Flimmer | Välj **Kör bildtest**. Jämför sedan med **Flimmerskydd** av. | Pixlar som blinkar i kanter och mönster när kameran glider. |
| Bildfrekvens | Samma bildtest. | Nära 60 bilder i sekunden och få hack. |
| Stil | Växla mellan **Byggd för pixlar** och **Bara filter**. | Vilken som ser mest ut som ett riktigt pixelspel. |
| Lagg | Vrid ratten och skjut. Välj sedan **Mät TV:ns lagg** på mobilen och tryck i takt, först på mobilen och sedan mot TV:n. | Under 100 ms känns direkt. Över 150 ms märks tydligt. Gränserna är tumregler. |
| Flera mobiler | Anslut upp till åtta. Siffran vid varje figur är tiden från mobil till TV-sida. | Om siffrorna stiger när fler ansluter. |
| Avbrott | Lås mobilen en stund och lås upp den. | Hur snabbt samma figur är tillbaka. |
| Läsbarhet | Sätt er i soffan. Byt mellan **Små pixlar**, **Mellan** och **Stora**. | Om ni ser vem som är i vilket rum. |

Siffran bredvid figuren räknar från tryck till att TV-sidan har ritat klart. Den ser inte fördröjningen i själva TV:n eller i trådlös spegling. Takttestet mäter den genom att jämföra hur ni trycker mot samma ring på mobilen och på TV:n.

## Så fungerar bilden

Allt är 3D i Three.js och ritas i ungefär 480 × 270 pixlar. Varje ytas färg väljs ur en fast karta innan pixlarna räknas ut. Konturer läggs på efteråt. Fasta färger på skärmen i stället för på ytan gav mer flimmer, och att hålla kvar gamla färger gav spökbilder.
