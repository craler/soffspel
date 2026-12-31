# TICK!

[Öppna TICK!](https://craler.github.io/soffspel/#tick) på TV:n och välj **Skapa TV-rum**. Skanna QR-koden med varsin mobil. Ni kan vara 2–8 spelare. [Så fungerar spelrummet](../../README.md).

## Par i tur · Test

[Prova med ett par i taget](https://craler.github.io/soffspel/#tick-par). TV:n visar vem som frågar, vem som har bilden och vilka som står på tur. Den som frågar är ensam om att styra låset. Ni byter par efter varje svar som öppnar ett lås. Det sista paret hittar och klipper en sladd. Alla 2–8 får minst en roll på de fyra stegen. Med två spelare turas ni om att fråga.

I **Prova själv** visas båda rollerna på samma skärm. Välj **Med händelser**, **Radiosignal** eller **Klassiskt** i lobbyn om alla vill spela de tre gåtorna samtidigt.

## Vem har bilden i de vanliga lägena?

- **Fråga** visar vem du behöver prata med. Läs upp frågan. Den personen har bilden du behöver. Du gör själv valet på din mobil.
- **Hjälp** eller **Läs för** visar vem som behöver din bild. Den finns kvar när du svarat rätt.

Är ni två hjälper ni varandra. Är ni tre kan Kim ha bilden som Lo frågar efter, Lo ha bilden till Mira och Mira ha bilden till Kim. Läs namnen igen när ni går vidare. Med fler än två spelare byter ni vem ni hjälper mellan stegen.

Alla får en egen bild och löser en egen fråga samtidigt. En formulering kan återkomma, men två spelare som frågar efter samma märke kan behöva helt olika svar.

## Tre gåtor och en final

Värden väljer spelläge och nivå i lobbyn och kan lägga till **+60 s**. **Par i tur** har samma tid och felavdrag som **Klassiskt**. **Med händelser** är förvalt. Det och **Radiosignal** ger er 90 extra sekunder. Välj **Klassiskt** för att gå direkt mellan de tre gåtorna och sedan klippa när ni hittat rätt sladd. Alla nivåer går att välja direkt. I **Blandat** byter ni bombmodell varje runda. Sladdar, märkningar och ledtrådar varierar även om ni väljer samma nivå igen.

| Nivå | Med händelser eller Radiosignal | Klassiskt | Avdrag per fel | Sladdfinal |
| --- | --- | --- | --- | --- |
| Blandat | 4:30 | 3:00 | 5 s | Följ lappen |
| 1 · Paketet | 5:30 | 4:00 | 3 s | Följ lappen |
| 2 · Fältväskan | 4:30 | 3:00 | 5 s | Följ lappen |
| 3 · Flygbomben | 4:00 | 2:30 | 7 s | Ta ett steg med pilen |
| 4 · Portföljen | 3:30 | 2:00 | 10 s | Jämför baksidan med skylten |
| 5 · Dynamiten | 3:15 | 1:45 | 12 s | Jämför baksidan med skylten |

Varje nivå har två utföranden. Första gången får ni ett slumpmässigt valt utförande. Nästa gång ni möter samma modell i rummet får ni det andra. Det gäller även i **Blandat**. Exempelvis kan dynamiten ha ett stoppur som följer nedräkningen. Sladdarnas färger och böjar varierar också. [Se bildreferenserna och hur modellerna togs fram](REFERENSER.md).

Från fem spelare får ni 30 sekunder extra. Efter ett fel kan du försöka igen efter en sekund. Klockan fortsätter om någon tappar kontakten. När alla är klara öppnas nästa del av bomben.

Varje runda drar tre av 45 gåtor. Fyra av fem rundor innehåller ett av de tolv minispelen under Kretsar, Styrning och Takt. På femton rundor i samma rum hinner ni med alla 45 innan någon återkommer. Gåtorna räknas när värden startar en runda, även om ni sedan avbryter. Sladdarna är alltid sist.

## Med händelser

### Strömavbrottet

Efter första eller andra gåtan slocknar rummet och en lucka på bomben öppnas. Ni behöver tre sifferpar. Är ni samma gäng får alla både samtalet och ficklampan en gång var innan rollerna lottas om.

1. **Samtalet** går till en mobil. Tryck på **Svara med ljud** eller **Läs tyst**. Säg de tre märkena högt i ordning. Du kan lyssna igen. Om uppspelningen misslyckas visas märkena som text.
2. **UV-lampan** styrs från en annan mobil. Följ den lila ljuskäglan på TV:n. Dra över kartan eller tryck på en plats. Läs upp de två siffrorna vid respektive märke på TV:n. Ett av de tre märkena finns alltid i luckan under klockan.
3. **Kodlåset** fördelas på de andra mobilerna. Fyll i dina markerade siffror i samtalets ordning. Om ni är två växlar den som svarade mellan samtalet och kodlåset.

Spelet använder åtta förinspelade svenska meddelanden från ElevenLabs. Bara den mobil som väljer att lyssna hämtar repliken. Uppspelningen avbryts om du byter flik eller lämnar momentet. Det behövs inget konto hos en rösttjänst.

### Radiosignal

[Välj Radiosignal](https://craler.github.io/soffspel/#tick-radiorum) i lobbyn för att få en sändning i stället för strömavbrottet. Två personer spelar mellan första och andra eller andra och tredje gåtan. TV:n visar vem som har respektive uppgift. Sedan fortsätter alla med samma runda och finalen **På min signal**.

1. **Kodlåset** har en lapp med ett sökband i MHz. Läs upp båda gränserna för den som har radion.
2. **Radion** har en skala och en ratt. Tryck på **Slå på radion** eller **Spela tyst**. Dra på skalan till rätt område. Vrid ratten eller finjustera med − och + tills alla staplar lyser. Släpp och vänta tills signalen låser sig.
3. **Lyssna och svara**. Den som har radion läser upp fyra siffror. Den som har kodlåset trycker in dem i samma ordning och väljer **Skicka**. En nolla räknas även i början. Rösten upprepar koden. Det går också att lyssna igen eller trycka på **Läs koden**.

[Övningen](https://craler.github.io/soffspel/#tick-radio) samlar båda rollerna på samma skärm. Vid **Öva igen** ändras frekvens och kod. Spelet kombinerar tio inspelade siffror och fyra korta fraser från ElevenLabs i `radio.wav`. Brus och filtrering skapas lokalt med Web Audio. Radion kräver ingen mikrofon. När en spelare lämnar fliken stannar ljudet.

### På min signal

Hitta sladden som hör till ditt märke och lås ditt val. Nu delar TV:n in er i två grupper som byter roller efter första omgången. Alla får klippa en gång.

- **Skakiga händer** går ut på att hålla kulan mitt i ringen i 1,4 sekunder. Dra, tryck på pilarna eller välj **Styr genom att luta mobilen** om knappen finns. Håll mobilen stilla när du aktiverar lutning. Luta sedan försiktigt. Dra för att byta tillbaka. Vinklarna lämnar aldrig mobilen.
- **Signal** ges när alla kulor är stabila och mätaren visar **NU!**. Ropa eller tryck **Ge tecken** så syns signalen hos dem som ska klippa. Sköter du både kulan och signalen låser sig kulan automatiskt.
- **Klipp** när du får signalen. Tryck direkt på tången eller använd knappen med sladdens färg och nummer. En miss kostar två sekunder på alla nivåer. Vänta in nästa varv om du tvekar. Redan klippta sladdar förblir klippta.

### Hjälp och reservkraft

En spelare kan föreslå att ni köper hjälp. En annan behöver godkänna inom 15 sekunder. Laget betalar 15 sekunder en gång för det pågående momentet. Ni kan ångra ett förslag eller säga nej utan avdrag.

- Vid en gåta får var och en se bilden till sin fråga och en ledtråd till första steget.
- Under strömavbrottet tänds nödljuset så att alla sifferpar syns på TV:n.
- Under radiosökningen får den som har radion den exakta frekvensen.
- Under finalen ökar tiden att klippa från 1,8 till 3 sekunder per varv.

Det första felet vid ett vanligt lås kan slå ut belysningen. TV:n visar en följd av tre siffror. Den som fått brytarna på sin mobil trycker i den ordningen. **Visa min gåta** växlar tillbaka utan att tappa det man redan ställt in. Alla andra kan fortsätta med sina uppgifter. Efter 12 sekunder tar reservkraften över automatiskt.

## Gåtor

### Optik

| Gåta | Så gör ni |
| --- | --- |
| Spegeln | Läs lamporna från höger till vänster. Markera platserna som stämmer med frågan. |
| Nycklarna | Läs av de två höga tänderna på rätt skugga. Välj nyckeln som passar. |
| Prismat | Beskriv formerna i ljusbilden. Slå på rätt kombination av lampor för att skapa den. |
| Oscilloskop | Följ vågtoppen åt vänster till höjdskalan. Ange värdet. |
| Filmremsan | Titta hur pilen vrider sig mellan två bildrutor. Fortsätt rörelsen till den efterfrågade rutan. |
| Laserkorset | Följ strålen från formen till raden som pilen pekar ut. Välj rutan där de möts. |
| Linslåset | Utgå från siffran i linsen. Flytta så många steg runt kanten som frågan anger. |

### Mekanik

| Gåta | Så gör ni |
| --- | --- |
| Vågen | Läs av vågskålarna. Kombinera lod för att få rätt summa eller skillnad. |
| Bultarna | Beskriv spåret i rätt bult. Välj verktyget som passar. |
| Ringarna | Byt plats på pilen och pricken eller vrid båda ett halvt varv. Varje tryck ger ett kvarts varv. |
| Kylvätskan | Hitta de två rör som tillsammans innehåller rätt antal liter och öppna båda ventilerna. |
| Drivremmar | Följ rätt rem från bokstaven. Räkna varje gång den passerar över eller under en annan rem. |
| Tapplåset | Ställ varje tand så att tanden och motsvarande tapp tillsammans blir fyra. |
| [Fjädrarna](https://craler.github.io/soffspel/#tick-fjadrar) | Räkna de ljusa varven framför axeln. Multiplicera med talet till höger och jämför krafterna. |

### El

| Gåta | Så gör ni |
| --- | --- |
| Telegrafen | Läs av korta och långa pulser från rätt håll. Ställ in tangenterna i samma ordning. |
| Reläer | Jämför lamporna två och två. Slå på reläerna som uppfyller villkoret. |
| Lampbanken | Lägg ihop talen under lamporna som är tända eller släckta enligt frågan. |
| Pejlen | Jämför signalstyrkan i de fyra väderstrecken. Fler ljusa staplar ger starkare signal. |
| Växeln | Följ två ledningar genom korsningarna. Välj uttagen i frågans ordning. |
| Stämplarna | Jämför ramarna och motiven var för sig. Leta efter detaljen som avviker. |
| Ekolodet | Räkna ut tiden mellan två ekon. Gå ett steg framåt eller bakåt i samma takt. |

### Koder och mätare

| Gåta | Så gör ni |
| --- | --- |
| Tidsbomber | Jämför fyra tider. Tryck på bokstaven för bomben som smäller först, sist eller på en viss tid. |
| Bombradar | Leta upp märket på radarn. Vrid pilen och lås riktningen. |
| Dubbelgångare | Beskriv platserna för de två likadana märkena. Markera båda, även om de ligger diagonalt. |
| Signaler | Läs upp tre märken. Tryck på dem i efterfrågad ordning, ibland baklänges. |
| Brytare | Läs upp numren på pilarna som pekar åt det håll frågan gäller. Den som frågar fäller upp just de numren. |
| Spåret | Beskriv vägen mellan A och B åt det håll frågan gäller. Dra eller tryck på fem punkter i följd. |
| Kodlås | Läs ledtråden ovanför varje hjul. Jämför siffrorna på kortet med läsningen i rummet. Dra i hjulen eller använd pilarna. |
| Manometern | Jämför två mätare. Dra visaren till det högsta eller lägsta trycket eller till skillnaden mellan dem. |
| Kugghjul | Börja vid A. Varje gång två hjul möts vänder riktningen. Räkna även de små hjulen och ställ in B, C och D. |
| Hålkort | Be om hålen på kompisens kort. Bara ett av dem finns också på ditt nedre kort. Markera och stansa det. |
| Stubiner | Jämför fyra längder och tryck på bokstäverna i ordning. Kontrollera om den kortaste eller längsta ska komma först. |
| UV-radio | Läs de lysande märkena på väggen från vänster. Kompisen har en siffra per märke. Ställ in kanalen på reglagen, ibland i omvänd ordning. |

### Kretsar, styrning och takt

| Minispel | Så gör ni |
| --- | --- |
| Kedjereaktion | Återskapa lampmönstret. Ett tryck växlar lampan och dess grannar utom diagonalerna. |
| Motrotation | Vrid visarna till rätt lägen. När en visare vrids medurs går de närmaste åt andra hållet. |
| Skjutpussel | Skjut brickorna en i taget till den tomma platsen. Även hålet ska hamna rätt. |
| Strömvägen | Be om målets bokstav. Vrid rören tills strömmen når fram. |
| Labyrinten | Den som ser kartan följer vägen med fingret och guidar kompisen genom ett tomt rutnät. |
| Traversen | Flytta översta lådan i taget. Använd det tredje spåret som mellanlager. Varje spår rymmer två lådor. |
| [Robotarmen](https://craler.github.io/soffspel/#tick-robotarm) | Fråga efter vägen från A till B. Vänster och Höger vrider pilen på stället. Gå flyttar armen en punkt. Jämför de fyra stegen och lås vägen. |
| [Djupsökning](https://craler.github.io/soffspel/#tick-djupsokning) | Be om nummer och ring för den markerade formen. Tryck på rätt plats på radarn eller använd pilarna och ringknappen. Pinga en form i taget. Ring 1 är innerst. |
| Trimmaren | Matcha vågens varv, höjd och startriktning. Ibland ska vågen speglas. |
| Slussen | Fördela åtta liter mellan tre glas. Varje hällning slutar när det första glaset är tomt eller det andra fullt. |
| Minnesbandet | Hjälparen stegar fram fem lampor. Spela in följden i rätt ordning eller baklänges. |
| Spärrhaken | Fånga tre lägen när visaren passerar dem. Med reducerad rörelse stegar du själv. |

### Sladdfinalen

Fråga efter bokstaven till ditt märke. Slå upp bokstaven på lappen på bordet på TV:n. Om kompisen säger C och lappen visar C → 2 börjar du på nummer 2.

- **Blandat och nivå 1–2** ger numret direkt. Klipp sladd 2 i exemplet.
- **Nivå 3** har en pil på bomben. Gå ett steg uppåt i nummer om den pekar höger, annars ett steg nedåt.
- **Nivå 4–5** kräver två ledtrådar. Är serienumrets sista siffra på baksidan större än talet på väggen? Gå framåt. Annars går du bakåt. Gå lika många steg som talet på väggen visar.

Efter sista numret kommer 1. Bakåt från 1 kommer sista numret. Välj sladden på mobilen. I **Klassiskt** klipper du direkt. I **Med händelser** och **Radiosignal** låser du ditt val och väntar på finalen. Alla har varsin sladd och på TV:n ser ni hur de klipps en efter en.

## Sexton varianter av kodlåset

Under en vanlig gåta har kodlåset tre hjul. Varje gång ni får gåtan varierar både frågan på telefonen och var ni hittar siffrorna. Ni kan behöva räkna hål och streck, jämföra visare, läsa en datumstämpel, tolka UV-märken, räkna sladdar eller hämta nummer från kabelkortet och bombens baksida. Texten över hjulen visar ordningen. Tryck på ett föremål på TV:n för att förstora det. **Så spelar ni** förklarar den aktuella uträkningen.

Ovanför varje hjul står källan och vad ni söker där. I övningen kan ni också öppna rätt föremål direkt med knapparna bredvid **Öppna**. Hjulen behåller sina lägen.

- På [väggskylten](https://craler.github.io/soffspel/#tick-kodlas-skylt) hittar ni numret under BEVISRUM. Sätt det mellan två av siffrorna på kortet.

- [Vägguret](https://craler.github.io/soffspel/#tick-kodlas-ur) har stannat. Läs minuterna och jämför timmen med kortet.
- På [spårtavlan](https://craler.github.io/soffspel/#tick-kodlas-spar) avgör kortet vilka tre märken ni ska följa genom korsningarna.
- På [sifferskivan](https://craler.github.io/soffspel/#tick-kodlas-skiva) pekar en pil på första siffran. Nästa siffra hittar ni genom att gå medurs eller moturs från kortets värde.
- [Signallamporna](https://craler.github.io/soffspel/#tick-kodlas-lampor) tänds i en följd som upprepas. Tryck på tavlan för att se den som stillbild. Den som valt minskad rörelse ser ordningen direkt.

Samma rum går igenom alla sexton varianterna innan en kommer tillbaka. Varje variant har egna frågor. [Öva kodlåset](https://craler.github.io/soffspel/#tick-kodlas) har en egen ordning som sparas i fliken om webbläsaren tillåter det. Välj **Öva igen** för nästa variant. Under strömavbrottet gäller i stället sifferparen från samtalet.

## Undersök bevisrummet

Värden kan dra i sidled för att vrida bomben ett helt varv på bordet. Tryck på väggskylten, UV-märkena eller lappen på bordet för att förstora dem. När ett kodlås behöver serienumret kan den som svarar också trycka på **Vänd bomben** en gång från mobilen. Det räcker att en person gör det för att alla ska se baksidan på TV:n. På nivå 4 och 5 får alla vända den en gång till under sladdfinalen.

Välj [**Närbild**](https://craler.github.io/soffspel/#tick-modeller) på startsidan för att undersöka modellerna utan tidspress. Bläddra med pilarna, tryck på **Byt variant** och använd **Lås upp** för att se de tre stegen. Tryck direkt på sladdarna eller siffrorna för att provklippa. Med tangentbord kan du markera modellen med tabbtangenten och trycka på motsvarande siffra. Med **Vänd** ser du etiketten på baksidan. Kameran står stilla när du drar i sidled. Du kan rulla sidan som vanligt med lodräta svep.

Webbläsare utan WebGL får en förenklad ritad vy med samma ledtrådar. 3D-vyn använder en lokal kopia av Three.js 0.160.1.

Ljudet på TV:n följer klockan, låsen och klippen. Under de sista 15 sekunderna hörs dubbla tick. Använd högtalarknappen för att sätta på eller stänga av ljudet i den egna fliken.

Vid vinst ryker det ibland till lite. Vid förlust hamnar hela laget bland molnen. Värden kan ta er tillbaka till samma lobby.

## Öva själv

Välj **Prova själv** för en hel runda eller [**Öva moment**](https://craler.github.io/soffspel/#tick-ovningar) för en enskild gåta. Lo visar bilden och sköter den andra kontrollen. På en liten skärm växlar du mellan **Se bordet** och **Till kontrollen**.

- [Ställ in radion](https://craler.github.io/soffspel/#tick-radio) och lyssna efter koden genom bruset.
- [Prova strömavbrottet](https://craler.github.io/soffspel/#tick-stromavbrott) och växla själv mellan samtal, UV-lampa och kodlås.
- [Öva på finalen](https://craler.github.io/soffspel/#tick-final) genom att balansera kulan och själv klippa när mätaren ger signal.
- [Öva på kodlåset](https://craler.github.io/soffspel/#tick-kodlas) och hitta alla tre siffrorna.
- [Öva på sladdarna](https://craler.github.io/soffspel/#tick-sladdar) och klipp själv fyra sladdar med fyra olika bildkort.
- [Se explosionen](https://craler.github.io/soffspel/#tick-explosion) efter fem sekunders nedräkning. Med reducerad rörelse visas slutbilden direkt när tiden tar slut.
