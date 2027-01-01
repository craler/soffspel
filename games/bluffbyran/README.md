# Bluffbyrån

[Spela Bluffbyrån](https://craler.github.io/soffspel/#bluffbyran) i ett gemensamt rum för 3–8 spelare. **Prova själv** låter dig testa tre frågor mot Maj, Bosse och Doris. Det fungerar också direkt från [index.html](../../index.html) utan internet.

## Så går det till

1. Värden skapar ett TV-rum eller väljer Bluffbyrån i den befintliga lobbyn. Spelarna behåller rumskod, platser och figurer. Värden väljer 3, 5 eller 8 frågor. Fem frågor med fri tid är förvalt.
2. I lobbyn trycker **värden på spelarens namn** för att byta mellan **Skriv själv** och **Tre förslag**. Mobilen visar vilket som gäller för dig. Valet låses vid start och gäller hela spelet. När du provar själv väljer du innan första frågan.
3. Läs frågan på TV:n eller på mobilen. Hitta på en bluff på högst 40 tecken eller välj en av dina tre bluffar. Skrivtipset står kvar ovanför fältet när du skriver. Långa svar får flera rader. På hälften av korten får ni en liten notis med en lucka. Då kan du prova hur meningen låter på din mobil innan du skickar in.
4. Alla röstar i hemlighet på det de tror är sant. Den egna bluffen är markerad och spärrad. Värden har facit. Det skickas ut till mobilerna vid avslöjandet.
5. Byrån visar upp till två av de mest populära bluffarna som fick röster och sparar sanningen till sist. Först ser ni vilka som röstade på ett svar. Sedan kommer stämpeln och namnet på den som lurade dem. Ju fler som gick på bluffen, desto mer konfetti. Om alla motspelare nappar och de är minst två får ni ett guldregn. Om ingen gick på en bluff visas sanningen direkt.
6. Värden kan trycka **Visa allt** för att gå till sammanställningen. Där finns alla svar och fram till sista frågan även ställningen. På mobilen kan du läsa källan och ge en skrattstämpel till en annan spelares bluff. Tryck igen för att ångra eller välj en annan. Värden går vidare när alla hunnit läsa. Efter sista frågan ligger totalpoängen dolda fram till finalen.
7. Värden trycker på **Starta finalen**. Först delas Skrattpriset ut. Om ingen delat ut stämplar lyfter vi fram den bluff som lurade flest, om någon lyckades. Följ poängjakten och se vilka som går till slutstriden. Efter trumvirveln kröns en eller flera vinnare. Värden kan när som helst trycka på **Visa resultat**. Då får alla se slutställningen direkt.

### Ljud på värdskärmen

En ljus dubbelklang markerar sanningen, även när värden går direkt till facit med **Visa allt**. Spelet växlar mellan tre korta applåder vid stora bluffar, två publikreaktioner vid prisutdelningen och tre längre jubel vid seger. Varje grupp spelas i blandad ordning utan direkt upprepning. Ljuden ingår i [spelets ljudfil](final.wav) och spelas också i **Prova själv**.

## Poäng och tid

- **2 poäng** för att hitta det sanna svaret. Om du råkar skriva facit räknas det som en rätt röst redan från början. Då väntar du medan de andra röstar.
- **1 poäng** per spelare som går på din bluff. Skriver flera personer samma sak syns ett gemensamt kort. Alla som skrev det får en poäng per lurad spelare.
- **Sista löpet** är den sista frågan. Få **2 extra poäng** om du både hittar sanningen och lurar minst en person i just den frågan.
- **Skrattpriset** går till den eller dem som samlat flest skrattstämplar. Priset påverkar inte poängen. Alla som delar en bluff får varsin stämpel. Värden behöver aldrig invänta stämplar.
- Byrån fyller på med egna bluffar tills det finns minst tre olika falska svar. Den använder inga överblivna förslag som spelarna fått på sina mobiler.
- Båda skrivsätten ger samma poäng. Vid lika hög poäng delar spelarna segern.
- Med 60 eller 90 sekunder för att hitta på svar får ni 30 respektive 45 sekunder för röstningen. Värden kan också gå vidare förbi saknade svar med **Börja rösta nu** och **Visa facit nu**. Du får rösta även om du inte hann bluffa.

## Kortlek och spelflöde

[Frågebanken](facts.js) har 240 kort inom åtta ämnen. Varje ämne har 15 frågor och 15 notiser med en lucka. Spelet växlar mellan dem när kortleken tillåter det. Varje kort har ett facit, vanliga skrivsätt, en kort förklaring och en källa. De 27 förslagen på varje kort är skrivna för spelet och ska vara falska. Länkarna används bara när du öppnar en källa.

- Tre rader med nio förslag blandas var för sig. Varje spelare får ett från varje rad i slumpad ordning. De tre förslagen är privata för den mobilen i spelvyn. Hela frågebanken finns i den offentliga källkoden.
- [Spelreglerna](game.js) fördelar frågorna mellan ämnena. Först när rummet har visat alla frågorna kan ett kort dyka upp igen. Bara visade frågor förbrukas om värden avbryter.
- Rättningen använder angivna svar och stavningsvarianter. Den bortser från bland annat versaler och inledande artiklar. Två fria formuleringar med samma betydelse kan fortfarande räknas som olika svar.
- Finalen tar knappt 17 sekunder, eller 13 sekunder om det saknas både stämplar och lyckade bluffar. Vid återanslutning fortsätter den från värdens tid. Med minskad rörelse visas samma scener utan konfetti och svepande ljus.
- [Rummet](../../shared/room.js) sköter tur, tid och poäng. [Spelvyn](ui.js) håller utkast i den egna flikens session. Den sparar inga utkast i provrundan. Val av skrivsätt följer platsen i lobbyn och försvinner när spelaren lämnar den.

Läs även [Vad Bluffbyrån kan lära av Fibbage 1–4](RESEARCH.md) om källor, regelval och hur man kan testa nya frågor.

## Grafik

TV och mobiler utgår från samma röstning och tiden sedan sista rösten eller tidens slut. Återanslutning mitt i avslöjandet tar dig till rätt kort. Hela följden tar högst 8,5 sekunder. Med minskad rörelse på enheten visas samma steg utan kortens rörelser eller konfetti.

Illustrationerna är skapade med den inbyggda bildgeneratorn Imagegen. Den transparenta originalbilden till [byråchefen](byrachefen.webp) användes som stilreferens för [de åtta ämnesbilderna och pokalen](arkivet.webp). Båda sparades som WebP med transparens. Logotypen är ritad med SVG i [spelvyn](ui.js). Pappersfärg, stämplar och kortens rörelser finns i [stilmallen](style.css).

<details>
<summary>Bildprompt för byråchefen</summary>

Use case: illustration-story. Transparent hero cutout for the home screen and lobby of an original Swedish party game about making up facts. One iconic humorous mid-century Scandinavian editorial print illustration, square composition, no typography. A sneaky, dapper fact checker peeking over a chunky wide-open vermilion red encyclopedia. His oversized thick round black glasses with mischievously sideways-looking eyes, raised expressive eyebrows, long absurd angular peach nose, black handlebar moustache and slightly tilted dark midnight petrol bowler hat are visible above the pages. A yellow pencil is poking up from behind his ear. The front cover of the book facing us bears one big cream question mark, the other cover a little cream engraved globe. Teal suit sleeves, two hands curl around the sides of the book. Cream pages, striped book spine. A few mysterious little torn paper slips with line marks and 2 or 3 black four-point ink sparks fly around the silhouette. Bold, clever 1960s detective comedy book-jacket illustration for grownups and families. Extremely graphic flat irregular cut shapes, convincing hand-pulled screenprint ink and visible halftone shading within shapes, crisp silhouette, a very limited rich ink palette of near-black petrol, brick red, turquoise, cream and salmon. Readable from across a room at small size. Central tight bust portrait with a dynamic jaunty angle, whole silhouette and corners of book all inside the frame with narrow clear margins. Isolate on real transparent background to place on saturated golden yellow later, no backdrop, no scene, no border, no white sticker contour, no text or letters except the single question mark, no gradient rendering, no 3D, no drop shadow.

</details>

<details>
<summary>Bildprompt för ämnesbilderna och pokalen</summary>

Use case: illustration-story. One high-quality 1:1 square transparent PNG sprite sheet of EXACTLY NINE separate small spot illustrations. They are category badges for an original Swedish party game. Follow reference image 1 for the playful graphic 1960s detective comedy style and screenprinted texture ONLY. Grid layout is critical. Use 3 columns by 3 rows of equal invisible square cells with NO drawn grid, a transparent gutter between subjects, every fully visible subject centered inside its own cell with 10% clear padding on each side inside each square. Top row from left to right: (1) a very silly dodo bird in round spy sunglasses for animals; (2) a tall triple-decker sandwich with a little red flag on a toothpick for food; (3) a vintage teal desk globe with a little red propeller plane swooping around it for geography. Middle row: (4) a goofy golden antique Roman warrior helmet with red plume for history; (5) an eccentric retro telephone with a light bulb and sparks for inventions; (6) a cream and vermilion retro rocket trailing golden flames for science. Bottom row: (7) an old teal manual typewriter with a cream sheet of paper for words; (8) an athlete's sneaker with little wings for world records and games; (9) a glorious golden trophy cup with a big black handlebar moustache and a red rosette at its foot, for the winner. Restrict each subject to its own square, comparable scale. Bold flat dark petrol ink blocks with punchy turquoise, scarlet, golden yellow and ivory fills, strong rough black details, hand printed grain, halftone and slightly misaligned colors. Witty Scandinavian illustration for grownups and families as in the reference. No letters, no numbers, no text of any kind, no border, no logo, no labels, no contact between subjects, no backgrounds, no sticker outlines, no cast shadows. True transparent negative space.

</details>

## Testa

Kör `node --test test/*.mjs` från projektroten. [Spelets tester](../../test/bluff.mjs) täcker kortleken, val av skrivsätt, poäng, avslöjanden, avbrott, återanslutning och sena svar. [TV-testerna](../../test/peer-room.mjs) använder en lokal simulering av datakanalen. [Byggtestet](../../test/pages.mjs) kör även en fråga i den statiska webbversionen.
