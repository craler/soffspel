# Soffspel

Arbeta på svenska. Det här är ett självständigt, privat projekt. Allt arbete ska kunna köras från den här mappen utan tillgång till syskonprojekt. Använd bara craler/soffspel som GitHub-repo. Publicera aldrig arbetet, aktivera Pages eller ändra synlighet utan uttryckligt tillstånd.

## Arbetsflöde

- Läs README.md och kontrollera aktuell gren, git status och origin före ändringar. Bevara användarens pågående arbete.
- För nya funktioner, arbeta i en egen gren. Visa lokalt och provspela innan du föreslår en sammanslagning. En privat Git-gren ger ingen privat spelsida.
- Kör node --test test/*.mjs från roten. Testa också visuellt på en liten mobil och en TV i 16:9. Redovisa vilka enheter som simulerades.
- Behåll projektet enkelt. Använd relativa sökvägar. Lägg aldrig in lösenord, privata nycklar eller riktiga spelardata.

## Spelupplevelse

- En kod för hela kvällen. Samma rum, spelare och figurer ska finnas kvar när värden byter spel. Värden kan alltid starta utan att vänta på röstning eller pynt.
- Separera rumslogik och anslutningar i shared/ från varje spels regler och vyer i games/. Använd egna kanalnamn och lagringsnycklar.
- TV:n visar det gemensamma. Mobilerna visar privata uppdrag och kontroller. Håll texterna korta och knapparna stora. Ge färger stöd av symboler och text.
- Testa återanslutning, avbrutna rundor, dubbla svar och sena meddelanden från förra spelet. Låt värden avgöra aktuell omgång.
