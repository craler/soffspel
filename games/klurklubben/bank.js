// Frågor, illustrationer och pussel från Klurklubben, avgränsade från sidans övriga spel.
// Samma fråge-id och variant ger samma uppgift hos värden och på alla mobiler.
const KlurBank=(()=>{
'use strict'
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')

// bank
const questions = [];
function addQuestions(list){
  for(const q of list){
    if(q.stage==null){const i=Number(q.id.split('-').pop());q.stage=i<=3?0:i<=5?1:2}
    questions.push(q)
  }
}
addQuestions([
  {
    id:'ord-1-01',cat:'ord',level:1,
    q:'Vilket ord saknas i det andra motsatsparet?',clue:'Tung – lätt    Hög – ?',
    a:['Låg','Kort','Stor','Lång'],
    hint:'Tänk på två torn. Ett når ända upp till molnen. Det andra når bara upp till ditt knä.',
    why:'Lätt är motsatsen till tung. Gör likadant med hög. Ett torn som knappt når till knät är lågt.'
  },
  {
    id:'ord-1-02',cat:'ord',level:1,
    q:'Samma bokstav har rymt från tre djur. Vilken?',clue:'_ATT   _O   _ANIN',
    a:['K','R','H','M'],
    hint:'Fyll först i bokstaven i det längsta djurnamnet. Fungerar den även i de andra två?',
    why:'Med K får du KATT, KO och KANIN. H ger också ett riktigt ord i början, HATT, men en hatt är inget djur.'
  },
  {
    id:'ord-1-03',cat:'ord',level:1,
    q:'Vilket ord ser likadant ut om du läser bokstäverna bakifrån?',
    a:['APA','EKA','ORM','LÖK'],
    hint:'Bokstaven i mitten stannar kvar. Vilka två bokstäver byter plats?',
    why:'I APA är både första och sista bokstaven A. Byter de plats blir det ändå APA. Sådana ord kallas palindrom.'
  },
  {
    id:'ord-1-04',cat:'ord',level:1,
    q:'Vilket ord passar i båda luckorna?',clue:'SNÖ___    FOT___',
    a:['BOLL','FLINGA','SULA','GUBBE'],
    hint:'Du kan kasta den ena på vintern och sparka den andra på sommaren.',
    why:'SNÖBOLL och FOTBOLL slutar båda på BOLL. Kontrollera alltid båda orden. FLINGA passar till exempel bara efter SNÖ.'
  },
  {
    id:'ord-1-05',cat:'ord',level:1,
    q:'Häxan har skakat om bokstäverna. Vad kan du skriva om du använder alla en gång var?',clue:'S L A S G',
    a:['GLASS','LASSO','KLASS','SALSA'],
    hint:'Vilka ord har ett G? Räkna sedan hur många S du har.',
    why:'Plocka G, L och A. Då har du två S kvar. GLASS använder precis alla bokstäverna. SALSA hade krävt ett A till.'
  },
  {
    id:'ord-1-06',cat:'ord',level:1,
    q:'Bokstavståget stannar vid varannan bokstav. Vilken hållplats kommer nu?',clue:'A   C   E   G   ?',
    a:['I','H','J','K'],
    hint:'Läs alfabetet högt och klappa på A, C, E och G. Fortsätt i samma takt.',
    why:'Mellan A och C hoppar tåget över B. Mellan C och E hoppar det över D. Efter G hoppar det över H och stannar vid I.'
  },
  {
    id:'ord-1-07',cat:'ord',level:1,
    q:'Två bokstäver byter plats i klubbens kod. Vad blir BUS med samma byte?',clue:'SOL blir LOS',
    a:['SUB','UBS','BSU','SBU'],
    hint:'Vilken bokstav står kvar på samma plats i SOL och LOS?',
    why:'O står kvar i mitten. Första och sista bokstaven byter plats. I BUS byter alltså B och S plats runt U. Det blir SUB.'
  },
  {
    id:'ord-1-08',cat:'ord',level:1,
    q:'Roboten skriver en siffra för varje bokstav. Vilken kod får SAL?',clue:'SOL = 251    AL = 41',
    a:['241','251','421','214'],
    hint:'Leta upp S i det första ordet. Du kan låna hela slutet AL från det andra.',
    why:'S står först i SOL, så S är 2. AL är redan översatt till 41. Sätt 2 framför 41 så får du 241.'
  },
  {
    id:'ord-2-01',cat:'ord',level:2,
    q:'Vilket ord gör att paren hänger ihop på samma sätt?',clue:'Klocka – tid    Våg – ?',
    a:['Vikt','Hav','Meter','Siffra'],
    hint:'Tänk på en våg i ett kök. Vad får du reda på när du lägger ett äpple på den?',
    why:'En klocka visar tid. En köksvåg visar vikt. När du har hittat ett verb som binder ihop första paret kan du testa samma verb i nästa.'
  },
  {
    id:'ord-2-02',cat:'ord',level:2,
    q:'En hemlig hälsning gömmer ett djur. Vilket?',clue:'Var alltid redo, Greta!',
    a:['Varg','Hare','Get','Räv'],
    hint:'Du behöver bara första bokstaven i varje ord.',
    why:'Var, alltid, redo och Greta börjar på V, A, R och G. Tillsammans bildar de VARG. Testa att läsa ordens första bokstäver när en mening verkar gömma ett budskap.'
  },
  {
    id:'ord-2-03',cat:'ord',level:2,
    q:'Vilket ord kan stå både sist i första ordet och först i det andra?',clue:'BRAND___    ___DÖRR',
    a:['BIL','KÅR','LÅS','HANDTAG'],
    hint:'Vilka förslag fungerar efter BRAND? Sätt sedan bara de förslagen framför DÖRR.',
    why:'BRANDBIL och BILDÖRR har BIL gemensamt. BRANDKÅR fungerar också på vänster sida, men pröva att säga KÅRDÖRR!'
  },
  {
    id:'ord-2-04',cat:'ord',level:2,
    q:'Vilken bokstav kommer härnäst i de två hopflätade raderna?',clue:'A   K   B   L   C   M   D   ?',
    a:['N','E','O','L'],
    hint:'Läs först varannan bokstav från A. Börja sedan om från K.',
    why:'På varannan plats står A, B, C, D. Mellan dem går en egen rad med K, L, M. Nu är det den radens tur, så N kommer härnäst.'
  },
  {
    id:'ord-2-05',cat:'ord',level:2,
    q:'Piraten flyttar en enda bokstav på samma sätt i varje ord. Hur skriver hon FLUGA?',clue:'STORM blir MSTOR',
    a:['AFLUG','LUGAF','AGULF','FALUG'],
    hint:'Leta efter en lång bit av ordet som fortfarande står i samma ordning.',
    why:'STOR sitter ihop i båda orden. Bara sista bokstaven M har flyttat längst fram. Flytta A i FLUGA på samma sätt så får du AFLUG.'
  },
  {
    id:'ord-2-06',cat:'ord',level:2,
    q:'Vilket djur gömmer sig i koden? Varje bokstav har flyttats ett steg framåt i det svenska alfabetet.',clue:'S Ö W',
    a:['Räv','Säl','Orm','Ulv'],
    hint:'Gå baklänges för att lösa koden. Kom ihåg att alfabetet slutar med Z, Å, Ä, Ö.',
    why:'Backa ett steg från varje bokstav. Före S kommer R, före Ö kommer Ä och före W kommer V. Djuret är en RÄV.'
  },
  {
    id:'ord-2-07',cat:'ord',level:2,
    q:'I vilket ord upprepas bokstäver på exakt samma platser som i KANAL?',
    a:['ROBOT','BANAN','KANEL','KAKAO'],
    hint:'Skriv siffror under KANAL. Ge nya bokstäver nya siffror och låt samma bokstav behålla sitt nummer.',
    why:'KANAL får mönstret 1 2 3 2 4. Bara plats två och fyra är lika. ROBOT har O på just de platserna. I BANAN upprepas dessutom N.'
  },
  {
    id:'ord-2-08',cat:'ord',level:2,
    q:'På Mars betyder ”mi lo” röd boll, ”ka lo” blå boll och ”mi tu” röd fisk. Hur säger du blå fisk med samma ordföljd?',
    a:['ka tu','mi ka','tu lo','ka lo'],
    hint:'Jämför de två bollarna för att hitta färgen. Jämför sedan de två röda sakerna för att hitta fisken.',
    why:'När bollen blir blå byts mi mot ka. När den röda bollen blir en fisk byts lo mot tu. Kombinera de två bytena så får du ka tu.'
  },
  {
    id:'ord-3-01',cat:'ord',level:3,
    q:'Varje bokstav i PAPPER får en kodbokstav. Lika bokstäver får samma ersättare, olika får olika. Vilket ord kan bildas?',
    a:['TITTAR','PAPPAN','KIKARE','MATTAN'],
    hint:'Jämför först alla platser där P förekommer. Kontrollera sedan att de tre andra bokstäverna är olika.',
    why:'P står på plats 1, 3 och 4. Där har TITTAR tre T. Resten är I, A och R, alla olika. PAPPAN upprepar också A och bryter därför mönstret.'
  },
  {
    id:'ord-3-02',cat:'ord',level:3,
    q:'Ett lösenord har exakt två bokstäver på rätt plats jämfört med SAND och exakt en jämfört med STEN. Vilket är det?',
    a:['SAGA','STAD','SVAL','BAND'],
    hint:'Räkna bara bokstäver i samma kolumn. Skriv först ned de förslag som klarar kravet för SAND.',
    why:'SAGA och STAD träffar två platser i SAND. Jämför med STEN. SAGA träffar bara S, medan STAD träffar både S och T. Alltså återstår SAGA.'
  },
  {
    id:'ord-3-03',cat:'ord',level:3,
    q:'Vilket ord delar exakt två bokstäver med STORM och exakt tre med KANEL? Ordningen spelar ingen roll.',
    a:['SKOLA','MORAL','STARK','LÅSER'],
    hint:'Grupperna STORM och KANEL har inga gemensamma bokstäver. Stryk först förslag som har en bokstav utanför båda grupperna.',
    why:'Å i LÅSER finns ingenstans. MORAL och STARK har tre bokstäver från STORM. I SKOLA hör S och O till STORM, medan K, L och A hör till KANEL.'
  },
  {
    id:'ord-3-04',cat:'ord',level:3,
    q:'Maskinen sorterar alltid om sex bokstäver på samma sätt. Vad kommer ut om du matar in VINTER?',clue:'RACKET → RCEAKT',
    a:['VNEITR','ITRVNE','VNIETR','VNETIR'],
    hint:'Numrera platserna i RACKET från 1 till 6. Från vilka tre platser kommer R, C och E?',
    why:'Först kommer plats 1, 3 och 5, sedan plats 2, 4 och 6. I VINTER blir de udda platserna VNE och de jämna ITR. Sätt ihop dem till VNEITR.'
  },
  {
    id:'ord-3-05',cat:'ord',level:3,
    q:'På en planet kan orden byta plats fritt. ”Li ko su” betyder tre blå lådor. ”Ta ko na” betyder fyra blå stolar. ”Li na vi” betyder tre röda stolar. Vilket ord betyder lådor?',
    a:['su','li','ko','na'],
    hint:'Jämför första frasen med var och en av de andra. Vilket ord i första frasen finns bara där?',
    why:'De två första fraserna delar ko och blå. Första och sista delar li och tre. Stryk ko och li ur första frasen. Kvar står su för lådor.'
  },
  {
    id:'ord-3-06',cat:'ord',level:3,
    q:'I en kod turas två fasta hopp i alfabetet om. Inga bokstäver byter plats. Vad blir SKRUV?',clue:'BORD → DNTC',
    a:['UJTTX','UMTWX','UITTX','RMQWU'],
    hint:'Skriv DNTC under BORD. Räkna hur många steg du behöver gå i alfabetet för varje bokstavspar.',
    why:'B blir D och R blir T, två steg framåt. O blir N och D blir C, ett steg bakåt. Med samma växling blir S, K, R, U, V i tur och ordning U, J, T, T, X.'
  },
  {
    id:'ord-3-07',cat:'ord',level:3,
    q:'Hoppen blir ett steg längre varje gång. Efter Ö börjar det svenska alfabetet om på A. Vilken bokstav saknas?',clue:'S   U   X   Ä   D   ?',
    a:['J','I','K','H'],
    hint:'Räkna även Å, Ä och Ö. Från X går du via Y, Z och Å för att landa på Ä.',
    why:'Hoppen är 2, 3, 4 och 5 steg. Från Ä går det via Ö, A, B och C till D. Nästa hopp är sex steg från D. Räkna E, F, G, H, I, J.'
  },
  {
    id:'ord-3-08',cat:'ord',level:3,
    q:'I en kod är A = 1, B = 2 och så vidare till Ö = 29. Mellanrummen har försvunnit. Hur många olika bokstavsföljder kan koden stå för? Även nonsens räknas.',clue:'28123',
    a:['6','8','4','5'],
    hint:'81 är för stort för att vara en bokstav. Var måste du alltså dela koden? Räkna sedan möjligheterna på varje sida.',
    why:'Dela mellan 8 och 1. Vänster sida kan vara 28 eller 2 8. Höger sida kan vara 1 2 3, 12 3 eller 1 23. Varje start passar med varje slut. Det ger 2 × 3 = 6 sätt.'
  },
  {
    id:'luring-1-01',cat:'luring',level:1,
    q:'Robin har sju kanelbullar. Han bjuder bort alla utom två. Hur många har han kvar?',
    a:['2','5','7','0'],
    hint:'Lägg undan de bullar som Robin inte bjuder bort.',
    why:'”Alla utom två” betyder att två blir kvar hos Robin. De andra fem får kompisarna.'
  },
  {
    id:'luring-1-02',cat:'luring',level:1,
    q:'En rymdpirat vill ha en guldstjärna på varje sko. Hon har tre par skor. Hur många stjärnor behöver hon?',
    a:['6','3','5','9'],
    hint:'Ställ skorna i par. Hur många skor står bredvid varandra i ett par?',
    why:'Varje par består av två skor. Tre par blir 2 + 2 + 2 = 6 skor. Det behövs en stjärna på varje sko.'
  },
  {
    id:'luring-1-03',cat:'luring',level:1,
    q:'Fem glas med saft står på bordet. Kim dricker ur tre och ställer tillbaka dem. Hur många glas står på bordet nu?',
    a:['5','2','3','8'],
    hint:'Titta på sista meningen. Vad ska du räkna?',
    why:'Tre glas är tomma och två har saft kvar. Alla fem står på bordet. Även tomma glas räknas!'
  },
  {
    id:'luring-1-04',cat:'luring',level:1,
    q:'Rymdhamstern Rut har fyra syskon. Rut och alla hennes syskon tar en selfie. Hur många hamstrar är med om inga andra syns?',
    a:['5','4','3','8'],
    hint:'Börja med Rut på bilden. Lägg sedan till syskonen ett i taget.',
    why:'Rut räknas inte som sitt eget syskon. Rut plus hennes fyra syskon blir fem hamstrar på bilden.'
  },
  {
    id:'luring-1-05',cat:'luring',level:1,
    q:'En loppa står på trappsteg 1. Den hoppar upp ett steg i taget till trappsteg 4. Hur många hopp gör den?',
    a:['3','4','5','2'],
    hint:'Loppan står redan på steg 1. På vilket steg landar det första hoppet?',
    why:'Loppan landar på steg 2, 3 och 4. Det blir tre hopp. Räkna landningarna så slipper du räkna startplatsen också.'
  },
  {
    id:'luring-1-06',cat:'luring',level:1,
    q:'Om det är lördag i morgon, vilken dag var det då i går?',
    a:['Torsdag','Fredag','Söndag','Onsdag'],
    hint:'Ta reda på vilken dag det är i dag innan du letar efter gårdagen.',
    why:'Dagen före lördag är fredag. Då är det fredag i dag. Backa en dag till så hamnar du på torsdag.'
  },
  {
    id:'luring-1-07',cat:'luring',level:1,
    q:'En discolampa är släckt. Varje tryck på knappen tänder eller släcker den. Du trycker fem gånger. Hur många gånger tänds lampan?',
    a:['3','5','2','1'],
    hint:'Låtsas att din hand är lampan. Öppna den vid första trycket, stäng vid nästa och fortsätt.',
    why:'Tryck 1, 3 och 5 tänder lampan. Tryck 2 och 4 släcker den. Lampan tänds alltså tre gånger.'
  },
  {
    id:'luring-1-08',cat:'luring',level:1,
    q:'I en påse ligger fyra röda och fyra blå kulor. Hur många måste du minst ta utan att titta för att säkert få två i samma färg?',
    a:['3','2','4','5'],
    hint:'Tänk dig att du har otur. De två första kulorna har olika färg. Vad kan nästa kula ha för färg?',
    why:'De två första kan vara en röd och en blå. Den tredje måste då ha samma färg som någon av dem. Tre räcker alltid.'
  },
  {
    id:'luring-2-01',cat:'luring',level:2,
    q:'På rymdcaféet kostar en bulle 7 kr. Ett paket med tre likadana bullar kostar 24 kr. Vad kostar tre bullar som billigast?',
    a:['21 kr','24 kr','17 kr','28 kr'],
    hint:'Vad får du betala om du köper tre lösa bullar?',
    why:'Tre lösa bullar kostar 7 + 7 + 7 = 21 kr. Paketet kostar tre kronor mer. Jämför alltid priset för samma antal.'
  },
  {
    id:'luring-2-02',cat:'luring',level:2,
    q:'Ett rött och ett blått paket är lika stora. Tillsammans väger de 6 kg. Hur mycket väger det röda paketet?',
    a:['Det går inte att veta','3 kg','2 kg','4 kg'],
    hint:'Tänk dig två likadana kartonger. En kan innehålla kuddar och den andra böcker.',
    why:'Lika stora paket kan väga olika mycket. Både 2 + 4 och 3 + 3 ger 6 kg. Två möjliga svar räcker för att visa att vikten är okänd.'
  },
  {
    id:'luring-2-03',cat:'luring',level:2,
    q:'Längs ett tolv meter långt rep sitter en flagga i varje ände och en varannan meter däremellan. Hur många flaggor sitter på repet?',
    a:['7','6','5','8'],
    hint:'Sätt första flaggan vid 0 meter. Fortsätt sedan att räkna två meter i taget.',
    why:'Flaggorna sitter vid 0, 2, 4, 6, 8, 10 och 12 meter. Det finns sex mellanrum. Med en flagga i varje ände blir det sju flaggor.'
  },
  {
    id:'luring-2-04',cat:'luring',level:2,
    q:'Elva lag spelar innebandycup. I varje match åker förloraren ut. Cupen slutar när bara ett lag är kvar. Hur många matcher blir det?',
    a:['10','11','5','22'],
    hint:'Strunta i vilka som möter varandra. Hur många lag måste åka ut innan cupen är klar?',
    why:'Tio av elva lag måste åka ut. Varje match tar bort precis ett lag. Därför behövs tio matcher, oavsett spelschema.'
  },
  {
    id:'luring-2-05',cat:'luring',level:2,
    q:'Du klappar på vart tredje trumslag och din kompis på vart fjärde. Ni klappar båda på slag 1. På vilket slag klappar ni ihop nästa gång?',
    a:['13','12','7','8'],
    hint:'Skriv två rader. Börja båda på 1. Lägg till 3 i din rad och 4 i kompisens.',
    why:'Du klappar på 1, 4, 7, 10 och 13. Kompisen klappar på 1, 5, 9 och 13. Ni väntar tolv slag från start, så ni möts på slag 13.'
  },
  {
    id:'luring-2-06',cat:'luring',level:2,
    q:'Mira numrerar sidorna i sin serietidning från 1 till 25. Hur många gånger skriver hon siffran 2?',
    a:['9','8','7','6'],
    hint:'Räkna först alla tvåor längst till höger. Räkna sedan tvåorna på tiotalsplatsen. Titta extra noga på 22.',
    why:'2, 12 och 22 slutar på 2. Dessutom börjar alla sex tal från 20 till 25 med 2. Det blir 3 + 6 = 9 tvåor. Sidan 22 ger två stycken.'
  },
  {
    id:'luring-2-07',cat:'luring',level:2,
    q:'Sex spelare firar ett mål. Alla gör en high five med var och en av de andra exakt en gång. Hur många high fives blir det totalt?',
    a:['15','30','12','6'],
    hint:'Första spelaren gör fem high fives. När du kommer till nästa spelare har de två redan firat ihop.',
    why:'Räkna bara nya par. Första spelaren har fem, nästa fyra, sedan tre, två och ett. Det blir 5 + 4 + 3 + 2 + 1 = 15.'
  },
  {
    id:'luring-2-08',cat:'luring',level:2,
    q:'Av tolv spelare gillar åtta katter och nio gillar hundar. Hur många spelare måste som minst gilla båda?',
    a:['5','4','8','1'],
    hint:'Låt först alla som inte gillar katter gilla hundar. Räcker de för att få ihop nio hundvänner?',
    why:'Fyra spelare gillar inte katter. Även om alla fyra gillar hundar behövs fem hundvänner till. De fem måste finnas bland de åtta som gillar katter.'
  },
  {
    id:'luring-3-01',cat:'luring',level:3,
    q:'En chokladkaka har 5 × 7 rutor. Du bryter längs skårorna, en bit i två delar åt gången. Hur många brytningar krävs för att få loss alla rutor?',
    a:['34','10','35','12'],
    hint:'Glöm formen en stund. Hur förändras antalet bitar när du bryter en av dem mitt itu?',
    why:'Varje brytning ökar antalet bitar med exakt en. Du börjar med en bit och behöver 35. Skillnaden är 34, oavsett i vilken ordning du bryter.'
  },
  {
    id:'luring-3-02',cat:'luring',level:3,
    q:'Spelhallen höjer priset på ett åk med 25 %. Hur många procent måste det nya priset sänkas för att åket ska kosta som förut?',
    a:['20 %','25 %','15 %','30 %'],
    hint:'Hitta på ett enkelt startpris, till exempel 100 kr. Vilket pris räknas rabatten på?',
    why:'100 kr blir 125 kr. Rabatten ska ta bort 25 kr från det nya priset. 25 av 125 är en femtedel, alltså 20 %. Procentsatserna utgår från olika belopp.'
  },
  {
    id:'luring-3-03',cat:'luring',level:3,
    q:'Du cyklar uppför en backe i 6 km/h och genast ner igen samma väg i 12 km/h. Vad är medelfarten för hela turen?',
    a:['8 km/h','9 km/h','10 km/h','7,5 km/h'],
    hint:'Välj själv en sträcka. Om backen är sex kilometer lång, hur lång tid tar varje del?',
    why:'På sex kilometer tar uppvägen en timme och nedvägen en halvtimme. Tolv kilometer på 1,5 timmar ger 8 km/h. Du håller den lägre farten dubbelt så länge som den högre.'
  },
  {
    id:'luring-3-04',cat:'luring',level:3,
    q:'En kran fyller en tom bassäng på sex timmar. Med bottenventilen öppen tar det nio timmar. Hur snabbt tömmer ventilen ensam en full bassäng om båda flödena är konstanta?',
    a:['18 timmar','3 timmar','15 timmar','12 timmar'],
    hint:'Tänk dig att bassängen rymmer 18 lika stora delar. Hur många delar fylls per timme med och utan läckan?',
    why:'Kranen fyller tre av de 18 delarna per timme. Med ventilen öppen tillkommer bara två. Ventilen släpper alltså ut en del i timmen, så alla 18 tar 18 timmar.'
  },
  {
    id:'luring-3-05',cat:'luring',level:3,
    q:'På en fest har varje gäst hälsat på exakt tre andra gäster. En hälsning gäller för båda. Vilket antal gäster är omöjligt?',
    a:['9','6','8','10'],
    hint:'Summera antalet hälsningar som alla gästerna uppger. Hur många gånger har varje möte då räknats?',
    why:'Varje möte räknas två gånger, så summan måste vara jämn. Nio gäster skulle ge 9 × 3 = 27. För de jämna alternativen kan alla i en ring hälsa på båda grannarna och den mittemot.'
  },
  {
    id:'luring-3-06',cat:'luring',level:3,
    q:'En klockas visare glider jämnt. Hur många gånger per dygn pekar timvisaren och minutvisaren åt rakt motsatta håll?',
    a:['22','24','23','12'],
    hint:'Räkna hur många hela varv varje visare gör på tolv timmar. Hur många varv vinner den ena på den andra?',
    why:'På tolv timmar gör minutvisaren tolv varv och timvisaren ett. Försprånget växer med elva varv. En gång per sådant varv pekar de åt motsatta håll. Två tolvtimmarspass ger 22 gånger.'
  },
  {
    id:'luring-3-07',cat:'luring',level:3,
    q:'På ett läger med 24 barn har 16 paddlat, 17 klättrat och 18 badat. Hur många barn måste som minst ha gjort alla tre sakerna?',
    a:['3','2','7','9'],
    hint:'Räkna tvärtom. Hur många har missat paddling, hur många har missat klättring och hur många har missat bad?',
    why:'Åtta har missat paddlingen, sju klättringen och sex badet. Om det är olika barn har så många som 8 + 7 + 6 = 21 missat något. De andra tre måste ha gjort allt.'
  },
  {
    id:'luring-3-08',cat:'luring',level:3,
    q:'Påse A har två gula kulor, B två blå och C en av varje färg. Du väljer påse och sedan kula på måfå. Kulan är gul. Hur stor är chansen att den andra i påsen också är gul?',
    a:['2 av 3','1 av 2','1 av 3','3 av 4'],
    hint:'Ge de gula kulorna var sitt namn. Hur många av dem ligger bredvid en annan gul kula?',
    why:'Alla sex kulor hade samma chans att dras. När du ser gult återstår tre möjliga kulor. Två av dem kommer från påsen med två gula. Därför blir chansen 2 av 3.'
  }
]);
addQuestions([
  {
    id:'tal-1-01', cat:'tal', level:1,
    q:'Grodan hoppar lika långt varje gång. På vilken sten landar den nu?',
    clue:'1, 3, 5, 7, 9, ?',
    a:['11','10','12','13'],
    hint:'Hur många steg är det från 1 till 3? Testa samma hopp från 3.',
    why:'Grodan hoppar över en sten varje gång. Talen ökar med 2, så från 9 hoppar den över 10 och landar på 11.'
  },
  {
    id:'tal-1-02', cat:'tal', level:1,
    q:'Spökhissen åker lika många våningar ner varje gång. Vilken våning saknas?',
    clue:'20, 17, 14, ?, 8',
    a:['11','9','10','12'],
    hint:'Räkna hur många våningar hissen åker från 20 till 17.',
    why:'Hissen åker ner 3 våningar åt gången. Från 14 kommer den till 11. Kolla med nästa stopp också. 11 − 3 blir 8.'
  },
  {
    id:'tal-1-03', cat:'tal', level:1,
    q:'Varje nummer ropas upp två gånger. Vilket nummer ropas upp härnäst?',
    clue:'4, 4, 7, 7, 10, 10, ?',
    a:['13','10','11','14'],
    hint:'Låtsas att du bara hör det första ropet i varje par.',
    why:'Stryk det ena talet i varje par så ser du serien 4, 7, 10. Varje nytt nummer är 3 större. Nästa par börjar med 13.'
  },
  {
    id:'tal-1-04', cat:'tal', level:1,
    q:'En spelautomat ger alltid lika många bonuspoäng. Vad blir summan om du har 7 poäng före bonusen?',
    clue:'1 → 6   3 → 8   7 → ?',
    a:['12','9','11','14'],
    hint:'Jämför poängen före och efter den första pilen.',
    why:'Från 1 till 6 får du 5 poäng till. Det stämmer även från 3 till 8. Lägg samma bonus på 7, så får du 12.'
  },
  {
    id:'tal-1-05', cat:'tal', level:1,
    q:'Varje rymdcell delar sig i två nya celler. Hur många blir de efter nästa delning?',
    clue:'1, 2, 4, 8, 16, ?',
    a:['32','18','24','30'],
    hint:'Tänk dig två lika stora gäng med 16 i varje.',
    why:'När alla delar sig blir det dubbelt så många. Att dubbla ett tal är samma sak som att lägga ihop talet med sig självt. 16 + 16 blir 32.'
  },
  {
    id:'tal-1-06', cat:'tal', level:1,
    q:'En robot tar varannan gång ett kort skutt och varannan gång ett långt. Var landar den?',
    clue:'2, 3, 6, 7, 10, 11, ?',
    a:['14','12','13','15'],
    hint:'Hur långt är skuttet från 3 till 6? När ser du ett lika långt skutt igen?',
    why:'Skutten är 1, 3, 1, 3, 1. Det korta skuttet till 11 följs av ett långt. 11 + 3 blir 14.'
  },
  {
    id:'tal-1-07', cat:'tal', level:1,
    q:'Kaninen hoppar ett steg längre för varje hopp. Vilket tal står på nästa ruta?',
    clue:'3, 4, 6, 9, 13, ?',
    a:['18','16','17','19'],
    hint:'Skriv hur långt kaninen hoppar i stället för var den landar.',
    why:'Hoppen blir 1, 2, 3 och 4 steg långa. Nästa hopp är därför 5 steg. Börja på 13 och räkna fem steg framåt till 18.'
  },
  {
    id:'tal-1-08', cat:'tal', level:1,
    q:'Två troll säger vartannat tal. Vad säger det andra trollet nästa gång?',
    clue:'1, 9, 2, 8, 3, 7, 4, ?',
    a:['6','5','7','8'],
    hint:'Läs bara talen på plats 2, 4 och 6. Vad händer med dem?',
    why:'Det första trollet räknar uppåt med 1, 2, 3, 4. Det andra räknar neråt med 9, 8, 7. Nästa tal i den raden är 6.'
  },
  {
    id:'tal-2-01', cat:'tal', level:2,
    q:'Vilket tal fattas i nedräkningen?',
    clue:'96, 48, ?, 12, 6, 3',
    a:['24','18','30','36'],
    hint:'Om du börjar på 3 och går bakåt i raden, hur tar du dig till 6 och sedan 12?',
    why:'Talen halveras från vänster till höger. Hälften av 48 är 24. Om du tvekar kan du gå baklänges och dubbla 12.'
  },
  {
    id:'tal-2-02', cat:'tal', level:2,
    q:'Två olika regler turas om. Vad kommer efter 52?',
    clue:'5, 10, 12, 24, 26, 52, ?',
    a:['54','53','56','104'],
    hint:'Jämför steget från 10 till 12 med steget från 24 till 26.',
    why:'Först dubblas talet, sedan läggs 2 till. Från 26 till 52 har talet redan dubblats. Nu är det dags att lägga till 2, vilket ger 54.'
  },
  {
    id:'tal-2-03', cat:'tal', level:2,
    q:'Varje tal är antalet plattor i en allt större kvadrat. Vilket tal saknas?',
    clue:'4, 9, 16, 25, ?, 49',
    a:['36','30','32','35'],
    hint:'En kvadrat med 3 plattor på varje sida har 3 rader med 3 plattor. Hur ser kvadraten med 25 plattor ut?',
    why:'Kvadraterna har sidan 2, 3, 4, 5, 6 och 7 plattor. Mellan 5 × 5 och 7 × 7 ska det stå 6 × 6, alltså 36. Sådana tal kallas kvadrattal.'
  },
  {
    id:'tal-2-04', cat:'tal', level:2,
    q:'Från och med det tredje talet använder du de två talen precis före. Vilket tal har suddats ut?',
    clue:'2, 5, 7, 12, ?, 31',
    a:['19','17','20','24'],
    hint:'Vad kan du göra med 2 och 5 för att få 7? Testa med 5 och 7 också.',
    why:'Lägg ihop de två senaste talen. 2 + 5 blir 7 och 5 + 7 blir 12. Då ger 7 + 12 talet 19. Kontrollera med 12 + 19, som blir 31.'
  },
  {
    id:'tal-2-05', cat:'tal', level:2,
    q:'En siffertjuv har ändrat ett tal. Hoppen ska växa med 2 för varje steg. Vilket tal är fel?',
    clue:'3, 7, 13, 21, 31, 44, 57',
    a:['44','13','31','57'],
    hint:'Börja med hoppet från 3 till 7. Skriv upp hur stora de följande hoppen borde vara.',
    why:'Hoppen ska vara 4, 6, 8, 10, 12 och 14. Efter 31 ska det stå 43 eftersom 31 + 12 blir 43. Byt ut 44 så stämmer även sista hoppet till 57.'
  },
  {
    id:'tal-2-06', cat:'tal', level:2,
    q:'Maskinen räknar med de två siffrorna i varje tal. Vad får du om du matar in 48?',
    clue:'35 → 15   62 → 12   73 → 21',
    a:['32','12','24','36'],
    hint:'Ta isär 35 till 3 och 5. Vilket räknesätt kan ge 15?',
    why:'Maskinen multiplicerar siffrorna. 3 × 5 blir 15, 6 × 2 blir 12 och 7 × 3 blir 21. Gör samma sak med 4 och 8 så får du 32.'
  },
  {
    id:'tal-2-07', cat:'tal', level:2,
    q:'Två talserier har flätats ihop. Vilket tal står på tur?',
    clue:'4, 2, 7, 4, 10, 8, 13, ?',
    a:['16','11','12','15'],
    hint:'Skriv talen på två rader. Lägg det första talet på den övre raden, det andra på den nedre och fortsätt så.',
    why:'På den övre raden får du 4, 7, 10, 13 med hopp på 3. På den nedre raden får du 2, 4, 8. Där dubblas talen, så nästa tal blir 16.'
  },
  {
    id:'tal-2-08', cat:'tal', level:2,
    q:'Vilket tal hör ihop med 9 om samma regel gäller för varje par?',
    clue:'3 → 12   4 → 20   7 → 56',
    a:['90','72','81','99'],
    hint:'Tänk på gångertabellen. Vad gånger 3 blir 12? Vad gånger 4 blir 20?',
    why:'3 × 4 blir 12, 4 × 5 blir 20 och 7 × 8 blir 56. Varje tal multipliceras med talet som kommer direkt efter. För 9 blir det 9 × 10, alltså 90.'
  },
  {
    id:'tal-3-01', cat:'tal', level:3,
    q:'Vilket tal fortsätter serien?',
    clue:'18, 20, 16, 24, 8, 40, ?',
    a:['−24','−32','8','104'],
    hint:'Studera både storleken och tecknet på varje förändring.',
    why:'Stegen är +2, −4, +8, −16 och +32. Storleken fördubblas och tecknet växlar. Nästa steg är −64 och 40 − 64 ger −24.'
  },
  {
    id:'tal-3-02', cat:'tal', level:3,
    q:'Vilket tal ska ersätta frågetecknet?',
    clue:'6, 9, 18, 22, 44, 49, 98, ?',
    a:['104','103','108','196'],
    hint:'Jämför vartannat steg. En av de två reglerna ändras för varje gång du använder den.',
    why:'Läs stegen i par. Först +3 och dubblera, sedan +4 och dubblera, därefter +5 och dubblera. Nästa par börjar med +6, så 98 blir 104.'
  },
  {
    id:'tal-3-03', cat:'tal', level:3,
    q:'Hoppen följer en välkänd talserie. Var hamnar du efter nästa hopp?',
    clue:'10, 12, 15, 20, 27, 38, ?',
    a:['51','49','52','55'],
    hint:'Undersök vilka heltal större än 1 som saknas bland hopplängderna. Varför utelämnas till exempel 4, 6 och 9?',
    why:'Hoppen är primtalen 2, 3, 5, 7 och 11 i ordning. Ett primtal har precis två positiva delare, 1 och talet självt. Nästa primtal är 13, så vi får 38 + 13 = 51.'
  },
  {
    id:'tal-3-04', cat:'tal', level:3,
    q:'Vilket tal kommer härnäst om storleken på varje steg styrs av siffrorna i talet du står på?',
    clue:'23, 28, 38, 49, 62, 70, ?',
    a:['77','70','79','83'],
    hint:'Jämför steget från 28 till 38 med siffrorna 2 och 8.',
    why:'Öka varje tal med dess siffersumma. Till exempel blir 28 + 2 + 8 = 38 och 62 + 6 + 2 = 70. Nu får du 70 + 7 + 0 = 77.'
  },
  {
    id:'tal-3-05', cat:'tal', level:3,
    q:'Talen växer nästan till det dubbla. Vilket tal följer på 102?',
    clue:'8, 15, 28, 53, 102, ?',
    a:['199','197','200','203'],
    hint:'Dubbla varje tal och jämför med talet som faktiskt står efter.',
    why:'Efter dubbleringen drar du bort 1, sedan 2, sedan 3 och sedan 4. Exempelvis är 53 × 2 − 4 = 102. Nästa tal är 102 × 2 − 5 = 199.'
  },
  {
    id:'tal-3-06', cat:'tal', level:3,
    q:'Varje tvåsiffrigt tal behandlas på samma sätt. Vilket resultat ger 64?',
    clue:'42 → 12   53 → 16   72 → 45',
    a:['20','10','24','32'],
    hint:'Gör om varje siffra till ett kvadrattal innan du kombinerar de två resultaten.',
    why:'Beräkna skillnaden mellan siffrornas kvadrater. 4² − 2² = 12, 5² − 3² = 16 och 7² − 2² = 45. Då ger 64 resultatet 6² − 4² = 36 − 16 = 20.'
  },
  {
    id:'tal-3-07', cat:'tal', level:3,
    q:'Från och med tredje talet används de två föregående talen. Vad kommer efter 53?',
    clue:'1, 4, 9, 22, 53, ?',
    a:['128','119','127','132'],
    hint:'Dra bort det äldre av de två föregående talen från resultatet. Vad har resten för samband med det nyare talet?',
    why:'Det senaste talet räknas två gånger och det näst senaste en gång. Du får 2 × 4 + 1 = 9, sedan 2 × 9 + 4 = 22 och 2 × 22 + 9 = 53. Nästa tal blir 2 × 53 + 22 = 128.'
  },
  {
    id:'tal-3-08', cat:'tal', level:3,
    q:'Hur fortsätter serien om även förändringen mellan hoppen följer ett mönster?',
    clue:'5, 9, 16, 28, 47, 75, ?',
    a:['114','112','113','116'],
    hint:'Gör två nya rader. Skriv först skillnaderna mellan talen och sedan skillnaderna mellan de nya talen.',
    why:'Hoppen är 4, 7, 12, 19 och 28. De växer med 3, 5, 7 och 9. Nästa ökning är 11. Då blir nästa hopp 28 + 11 = 39 och nästa tal 75 + 39 = 114.'
  },
  {
    id:'logik-1-01', cat:'logik', level:1,
    q:'Min väska är randig. Den är varken gul eller blå. Vilken väska är min?',
    a:['Röd och randig','Röd med prickar','Gul och randig','Blå och randig'],
    hint:'Börja med att välja bort alla väskor med fel färg.',
    why:'När du tar bort gult och blått har du två röda väskor kvar. Bara den ena har ränder. Ta en ledtråd i taget så blir valet lättare.'
  },
  {
    id:'logik-1-02', cat:'logik', level:1,
    q:'Fyra barn springer ett lopp. Sam är före Kim. Kim är före Liv. Liv är före Max. Vem ligger tvåa?',
    a:['Kim','Sam','Liv','Max'],
    hint:'Rita fyra rutor på en rad. Sätt den som ligger först i den första rutan.',
    why:'Ordningen är Sam, Kim, Liv, Max. Kim har bara Sam framför sig och ligger därför tvåa.'
  },
  {
    id:'logik-1-03', cat:'logik', level:1,
    q:'Mila, Noa och Ali har varsitt husdjur. Det finns en katt, en hund och en fisk. Noa har fisken. Mila har inte katten. Vem har hunden?',
    a:['Mila','Noa','Ali','Det går inte att veta'],
    hint:'Vilka två djur finns kvar när du har gett Noa fisken?',
    why:'Börja med det du vet säkert. Noa har fisken. Mila kan då ha katten eller hunden. Katten går bort, så Mila har hunden och Ali har katten.'
  },
  {
    id:'logik-1-04', cat:'logik', level:1,
    q:'Alla i backen har en enda mössa. Alla som åker pulka har gul mössa. Tim är i backen och har blå mössa. Vad vet du säkert?',
    a:['Tim åker inte pulka','Tim åker skidor','Tim fryser','Tim är ensam'],
    hint:'Vilken färg skulle Tim behöva ha på mössan för att åka pulka?',
    why:'Om Tim åkte pulka skulle hans mössa vara gul. Den är blå, så han åker inte pulka. Vad han gör i stället vet vi inte.'
  },
  {
    id:'logik-1-05', cat:'logik', level:1,
    q:'Vi ska hoppa, dansa, rulla och hjula en gång var. Vi börjar med att hoppa och slutar med att dansa. Vi hjular direkt efter att vi rullat. Vad gör vi som nummer tre?',
    a:['Hjular','Hoppar','Dansar','Rullar'],
    hint:'Lägg först ut det ni ska göra i början och i slutet. Vilka platser är lediga?',
    why:'Plats 1 och 4 är upptagna. I mitten ska vi först rulla och sedan hjula. Hela dansen blir hoppa, rulla, hjula, dansa.'
  },
  {
    id:'logik-1-06', cat:'logik', level:1,
    q:'En melon och två äpplen väger lika mycket som en likadan melon och ett päron. Hur många äpplen väger päronet om alla äpplen väger lika mycket?',
    a:['2','1','3','4'],
    hint:'Vad händer om du tar bort en melon från varje sida?',
    why:'Du kan ta bort lika mycket från båda sidor utan att vågen tippar. När melonerna är borta väger två äpplen lika mycket som päronet.'
  },
  {
    id:'logik-1-07', cat:'logik', level:1,
    q:'Fyra barn sitter på stolarna 1 till 4. Ida sitter på stol 2 eller 3. Bo har nästa nummer efter Ida. Leo sitter på stol 4. Var sitter Bo?',
    a:['Stol 3','Stol 1','Stol 2','Stol 4'],
    hint:'Pröva att sätta Ida på stol 3. Finns det då en ledig stol med högre nummer åt Bo?',
    why:'Om Ida satt på stol 3 skulle Bo behöva stol 4. Där sitter redan Leo. Då måste Ida ha stol 2 och Bo stol 3.'
  },
  {
    id:'logik-1-08', cat:'logik', level:1,
    q:'Ett mynt är gömt i en av tre burkar. Bara en skylt talar sanning. På både röd och blå burk står det ”I röd burk”. På gul står det ”I gul burk”. Var är myntet?',
    a:['I gul burk','I blå burk','I röd burk','Det går inte att veta'],
    hint:'Två skyltar säger precis samma sak. Kan bara en av dem ha rätt?',
    why:'Röd och blå har antingen båda rätt eller båda fel. Bara en skylt får ha rätt, så de måste båda ha fel. Då är gula skylten sann och myntet ligger i den gula burken.'
  },
  {
    id:'logik-2-01', cat:'logik', level:2,
    q:'En robot påstår att alla randiga bollar är stora. Vilken boll räcker för att bevisa att roboten har fel?',
    a:['En liten randig','En stor prickig','En liten prickig','En stor randig'],
    hint:'Vilka bollar handlar robotens påstående om? Vad skulle en sådan boll behöva ha för storlek för att bryta mot regeln?',
    why:'Leta efter ett motexempel. En enda randig boll som är liten räcker för att visa att ordet ”alla” är fel. Prickiga bollar säger inget om regeln.'
  },
  {
    id:'logik-2-02', cat:'logik', level:2,
    q:'Alla i filmklubben är med i spelklubben. Ingen i spelklubben är med i kanotklubben. Lo är med i kanotklubben. Vad vet du säkert?',
    a:['Lo är inte med i filmklubben','Lo gillar inte spel','Lo är med i spelklubben','Lo är bara med i en klubb'],
    hint:'Börja med Lo och kanotklubben. Vilken annan klubb kan du stryka direkt?',
    why:'Lo paddlar i kanotklubben och kan därför inte vara med i spelklubben. Då går filmklubben också bort eftersom alla där måste vara med i spelklubben.'
  },
  {
    id:'logik-2-03', cat:'logik', level:2,
    q:'Fyra djur står i kö. Musen står direkt bakom katten. Ankan står framför katten. Grisen står bakom ankan men framför musen. Vem står tvåa?',
    a:['Grisen','Katten','Ankan','Musen'],
    hint:'Se katten och musen som ett par som ingen får klämma sig in mellan.',
    why:'Grisen ska stå före musen. Eftersom katten står precis före musen måste grisen stå före hela paret. Kön blir anka, gris, katt, mus.'
  },
  {
    id:'logik-2-04', cat:'logik', level:2,
    q:'Två lika tunga robotar och en vikt på 3 kg väger lika mycket som en sådan robot och en vikt på 11 kg. Vad väger en robot?',
    a:['8 kg','4 kg','7 kg','14 kg'],
    hint:'Ta bort en robot från varje sida av vågen. Vad finns kvar?',
    why:'När en robot på varje sida försvinner är det fortfarande jämnt. En robot och 3 kg väger nu 11 kg tillsammans. Ta bort 3 kg på båda sidor så återstår 8 kg.'
  },
  {
    id:'logik-2-05', cat:'logik', level:2,
    q:'I en säck finns 10 röda, 10 blå och 10 gröna bollar. Hur många måste du minst ta upp utan att titta för att vara säker på att få två med samma färg?',
    a:['4','2','3','11'],
    hint:'Tänk att du har så mycket otur som möjligt. Hur länge kan alla bollar du tar ha olika färg?',
    why:'Med tre bollar kan du ha en av varje färg. Den fjärde måste då matcha en av de andra. För att hitta en garanti, leta först efter det värsta som kan hända.'
  },
  {
    id:'logik-2-06', cat:'logik', level:2,
    q:'Fyra glassar har olika smak. Det finns päron, vanilj, jordgubb och choklad. Liv tar päron. Kim tar jordgubb eller päron. Max tar choklad eller jordgubb. Vilken får Vega?',
    a:['Vanilj','Jordgubb','Päron','Choklad'],
    hint:'Stryk den smak som Liv har tagit från Kims lista. Fortsätt på samma sätt med Max.',
    why:'Päron är upptaget, så Kim får jordgubb. Då måste Max ta choklad. Av de fyra smakerna finns bara vanilj kvar till Vega.'
  },
  {
    id:'logik-2-07', cat:'logik', level:2,
    q:'Lampan lyser bara när exakt två av tre knappar är intryckta. Den lyser nu. Den röda knappen är inne och den blå är ute. Du trycker in den blå. Hur många är nu intryckta?',
    a:['3','2','1','Det går inte att veta'],
    hint:'Vilket läge måste den tredje knappen ha haft när lampan lyste?',
    why:'Från början måste den röda och den tredje knappen ha varit intryckta. När den blå också trycks in blir det tre. Ordet ”exakt” betyder att även för många knappar släcker lampan.'
  },
  {
    id:'logik-2-08', cat:'logik', level:2,
    q:'En drake sover bakom en av fyra dörrar. Precis två av skyltarna stämmer. De säger ”Dörr 1”, ”Dörr 1 eller 2”, ”Inte dörr 3” och ”Dörr 3”. Var sover draken?',
    a:['Dörr 2','Dörr 1','Dörr 3','Dörr 4'],
    hint:'De två sista skyltarna säger emot varandra. Hur många rätt ger de tillsammans, oavsett var draken finns?',
    why:'Exakt en av de två sista skyltarna stämmer. Av de två första måste då också precis en stämma. Dörr 1 gör båda sanna och dörr 3 eller 4 gör båda falska. Bara dörr 2 fungerar.'
  },
  {
    id:'logik-3-01', cat:'logik', level:3,
    q:'En av fyra vänner tog sista kakan. Exakt två påståenden stämmer. ”Bo eller Dani tog den.” ”Cleo tog den.” ”Ari eller Bo tog den.” ”Cleo eller Bo tog den.” Vem tog kakan?',
    a:['Cleo','Ari','Bo','Dani'],
    hint:'Pröva ett namn i taget. Räkna hur många påståenden som blir sanna om just den personen tog kakan.',
    why:'Alla påståenden nämner tänkbara kakätare. Räkna därför hur ofta varje namn finns med. Ari nämns en gång, Bo tre, Cleo två och Dani en. Bara Cleo ger precis två sanna påståenden.'
  },
  {
    id:'logik-3-02', cat:'logik', level:3,
    q:'Den röda och den blå lådan väger ihop 19 kg. Blå och grön väger 23 kg, grön och röd 26 kg. Hur mycket väger den gröna lådan?',
    a:['15 kg','11 kg','12 kg','17 kg'],
    hint:'Addera alla tre vägningarna. Hur många gånger har du då räknat varje låda?',
    why:'Summan 19 + 23 + 26 är 68 kg. Varje låda har vägts två gånger, så lådorna väger tillsammans 34 kg. Ta bort röd och blå, alltså 19 kg. Grön väger 15 kg.'
  },
  {
    id:'logik-3-03', cat:'logik', level:3,
    q:'Av 30 spelare klarade 19 ordgåtan och 17 bildgåtan. Fyra klarade ingen av dem. Hur många klarade exakt en gåta?',
    a:['16','10','20','26'],
    hint:'Hur många olika spelare klarade minst en gåta? Jämför med summan av de två grupperna.',
    why:'30 − 4 = 26 spelare klarade minst en gåta. Räknar du 19 + 17 får du 36 eftersom tio spelare räknas två gånger. Ta bort de tio som klarade båda från 26. Kvar blir 16.'
  },
  {
    id:'logik-3-04', cat:'logik', level:3,
    q:'Varje kort har en bokstav på ena sidan och ett tal på den andra. Du ser A, K, 4 och 7. Vilka kort behöver du som minst vända för att testa regeln ”Alla vokaler har ett jämnt tal på baksidan”?',
    a:['A och 7','A och 4','Bara A','K och 7'],
    hint:'Leta efter den enda kombination som bryter mot regeln. Vilka kort kan dölja den?',
    why:'Ett regelbrott kräver en vokal och ett udda tal. A kan dölja ett udda tal och 7 kan dölja en vokal. Både K och 4 passar med vad som än finns på andra sidan.'
  },
  {
    id:'logik-3-05', cat:'logik', level:3,
    q:'Fem klipp A–E visas en gång var. A visas två platser före B. D visas före C och C före E. E är inte sist. Vilket klipp visas som nummer tre?',
    a:['A','B','C','E'],
    hint:'Börja från slutet. Vilka klipp kan över huvud taget visas sist?',
    why:'D och C måste komma före E, som inte får vara sist. A måste komma före B. Då kan bara B vara sist. Två platser före B på plats 5 hittar du A på plats 3.'
  },
  {
    id:'logik-3-06', cat:'logik', level:3,
    q:'Fyra lag möter varandra en gång utan oavgjorda matcher. Alfa och Bravo vinner två var. City och Dal vinner en var. Alfa slår Bravo och City slår Alfa. Vilket lag förlorar mot Dal?',
    a:['City','Alfa','Bravo','Det går inte att avgöra'],
    hint:'Varje lag spelar tre matcher. Börja med de lag som redan har använt sin enda förlust.',
    why:'Både Alfa och Bravo har redan förlorat varsin match och måste vinna sina övriga två. Båda slår alltså Dal. Dals enda seger måste då vara mot City.'
  },
  {
    id:'logik-3-07', cat:'logik', level:3,
    q:'Av 21 kulor är 20 lika tunga och en tyngre. Du har en balansvåg utan vikter. Hur många vägningar krävs som minst för att säkert hitta kulan?',
    a:['3','2','4','5'],
    hint:'En vägning kan ge tre besked. Vänster är tyngre, höger är tyngre eller båda väger lika mycket. Hur kan du utnyttja alla tre?',
    why:'Väg 7 mot 7. Om de väger lika finns kulan bland de 7 som blev över. Annars finns den på den tyngre sidan. Väg sedan 3 mot 3 av dessa 7 och vid behov 1 mot 1. Två vägningar kan bara skilja på 3 × 3 = 9 fall.'
  },
  {
    id:'logik-3-08', cat:'logik', level:3,
    q:'A, B, C och D står i kö med A först. De får varsin rygglapp ur en hög med tre röda och fyra blå. Alla ser bara lapparna framför sig och resonerar felfritt. D, C och B säger i tur och ordning ”Jag vet inte min färg”. Vad är säkert?',
    a:['A har blått','A har rött','B har blått','C har blått'],
    hint:'Vad hade D vetat om alla tre framför hade rött? Använd sedan D:s svar när du tänker som C.',
    why:'D ser färre än tre röda, annars hade D vetat att den egna var blå. Om C såg två röda skulle C då veta att den egna var blå. Nu vet B att A och B inte båda har rött. Såg B rött skulle B veta sin färg. Alltså har A blått.'
  }
]);
;

// visual
// Bildalfabet. Alla koordinater anges i en ruta på 60 gånger 60 enheter.
const geom={
 C:['cirkel','<circle r="19"/>','#ff85a6'],
 S:['kvadrat','<rect x="-18" y="-18" width="36" height="36" rx="3"/>','#a68aff'],
 T:['triangel','<path d="M0-21 22 17h-44Z"/>','#ffda40'],
 D:['romb','<path d="M0-23 21 0 0 23-21 0Z"/>','#69e0c3'],
 H:['hjärta','<path d="M0-10C-18-32-37-4 0 19 37-4 18-32 0-10Z"/>','#ff6e83']
};
const dice=['','5','19','159','1379','13579','134679','1235789','12346789','123456789'];
const loc=['','uppe till vänster','uppe i mitten','uppe till höger','i mitten till vänster','i mitten','i mitten till höger','nere till vänster','nere i mitten','nere till höger'];
const dirs=['upp','snett uppåt åt höger','åt höger','snett nedåt åt höger','ned','snett nedåt åt vänster','åt vänster','snett uppåt åt vänster'];
const pictureColors=['#ff85a6','#a68aff','#ffda40','#69e0c3','#79caff','#ffa654','#fe7a79'];
function symbolInfo(code,v=0){
  const tone=(i,base)=>v?pictureColors[(i+v)%pictureColors.length]:base;
  const fill=k=>tone('CSTDH'.indexOf(k),geom[k][2]);
  const first=code[0], mod=code.slice(1);
  let name,s;
  const dot=(x,y,r=5,color=tone(2,'#6545d7'))=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" stroke-width="1.7"/>`;
  if(geom[first]){
    const [n,d]=geom[first],c=fill(first),size=mod.includes('s')?.55:1,open=mod.includes('o');
    name=(size<1?'liten ':'')+(open?'tom ':'fylld ')+n;
    s=`<g transform="scale(${size})" fill="${open?'white':c}" stroke-width="${3/size}">${d}</g>`;
  }else if(first==='n'||first==='m'){
    const dots=first==='n'?dice[mod]:mod;
    name=first==='n'?mod+' '+(+mod===1?'prick':'prickar'):'Prickar '+[...dots].map(x=>loc[x]).join(', ');
    s=(first==='m'?'<path d="M-9-26v52M9-26v52M-26-9h52M-26 9h52" stroke="#cec4e4" stroke-width="1.3"/>':'')+
    [...dots].map(v=>dot((((+v-1)%3)-1)*17,(Math.floor((+v-1)/3)-1)*17,5.6)).join('');
  }else if(first==='a'){
    name='Pil '+dirs[+mod];
    s=`<path transform="rotate(${45*mod})" d="M0-23 17-3H7V21H-7V-3H-17Z" fill="${tone(3,'#68d9c1')}"/>`;
  }else if(first==='b'){
    const bars=['M0-22V22','M-16 16 16-16','M-22 0H22','M-16-16 16 16'];
    name='Streck '+[...mod].map(x=>['lodrätt','snett uppåt','vågrätt','snett nedåt'][x]).join(', ');
    s=`<path stroke="${['#241b46','#7334ad','#165394','#b02d55','#006654'][v%5]}" stroke-width="5" d="${[...mod].map(v=>bars[v]).join(' ')}"/>`;
  }else if(first==='f'||first==='g'){
    const left=first==='g';
    name=`Flagga med toppen ${dirs[+mod]}, tyget åt ${left?'vänster':'höger'} sett från foten mot toppen`;
    s=`<g transform="rotate(${45*mod}) scale(${left?-1:1} 1)"><path d="M-10 21V-19H15L9-10 15-2H-10" fill="${tone(0,'#ff827e')}"/><path d="M-16 21h12" stroke-width="5"/></g>`;
  }else if(first==='w'){
    name=`Pil ${dirs[+mod[0]]}, prick ${loc[mod[1]]}`;
    s=`<path transform="rotate(${45*mod[0]})" d="M0-15 10-2H4V14H-4V-2H-10Z" fill="${tone(4,'#ffca27')}" stroke-width="2.4"/>`+
    dot((mod[1]-1)%3*20-20,Math.floor((mod[1]-1)/3)*20-20,5);
  }else if(first==='p'){
    name='Två figurer, '+[...mod].map(v=>geom[v][0]).join(' följd av ');
    s=[...mod].map((k,i)=>`<g fill="${fill(k)}" transform="translate(${i?14:-14} 0) scale(.52)" stroke-width="4">${geom[k][1]}</g>`).join('');
  }else if(first==='?'){name='Lucka';s='<text text-anchor="middle" y="13" fill="#6d44cf" font-family="Lilita,sans-serif" font-size="39" stroke="none">?</text>'}
  else throw new Error('Okänd bild '+code);
  return {name,s};
}
function symbol(code,v=0){
  const {name,s}=symbolInfo(code,v);
  return `<svg role="img" aria-label="${name}" viewBox="0 0 60 60" fill="none" stroke="#241b46" stroke-linecap="round" stroke-linejoin="round" stroke-width="3.1"><g transform="translate(30 30)">${s}</g></svg>`;
}
function board(str,v=0){
  const cells=str.split(' '),cols=cells.length===9?3:cells.length;
  return `<div class="board ${cols===3&&cells.length===9?'matrix':''}" style="--cols:${cols}">${cells.map(c=>`<span class="${c==='?'?'missing':''}">${symbol(c,v)}</span>`).join('')}</div>`;
}
// Behåll regeln. Flytta samma symbol på tavlan, bland svaren och i förklaringen.
function pictureVersion(base,v) {
  const change=(fn,why,hint=base.hint,q=base.q)=>({...base,why,hint,q,
    diagram:base.diagram.split(' ').map(code=>code==='?'?code:fn(code)).join(' '),
    a:base.a.map(fn)});
  const swaps=['CSTDH','HTDCS','TDHSC','DHCST','SCDHT','TCDSH','HSDTC','STHCD','DTSHC','CHTSD','TSCHD','SHDTC'];
  const name=k=>geom[swaps[v]['CSTDH'.indexOf(k)]][0];
  const shape=code=>code.replace(/[CSTDH]/g,k=>swaps[v]['CSTDH'.indexOf(k)]);
  const reasons={
    'monster-1-01':`Säg raden högt. Först ${name('C')}, sedan ${name('S')}. Paret upprepas och nästa form är ${name('S')}.`,
    'monster-1-03':`Gruppen är ${name('C')}, ${name('C')}, ${name('T')}. De två första syns igen. Nu är det dags för formen ${name('T')}.`,
    'monster-1-05':`I varje rad är alla tre figurerna likadana. I sista raden har de formen ${name('S')}.`,
    'monster-1-06':`Varje kolumn har sin egen form. Både ovanför och under luckan är formen ${name('T')}.`,
    'monster-1-08':`Former i tur och ordning är ${name('C')}, ${name('T')}, ${name('S')}. Tom och fylld turas om. Nu behövs en fylld figur med formen ${name('S')}.`,
    'monster-2-01':`Varje grupp är ${name('H')}, ${name('S')}, ${name('S')}. Nästa grupp börjar alltså med formen ${name('H')}.`,
    'monster-2-03':`Varje rad behöver ${name('C')}, ${name('T')} och ${name('D')}. Formen ${name('C')} saknas i sista raden och i högra kolumnen.`,
    'monster-2-04':`Varje rad har samma form. I mittenraden är det ${name('D')}. Mittenkolumnen behöver en stor, tom figur.`,
    'monster-2-06':`Varje par börjar med det förra parets högra figur. Bara ett alternativ börjar med formen ${name('H')}.`,
    'monster-3-02':`Varje rad och kolumn har tre former och tre utföranden. Sista raden saknar formen ${name('T')} och en liten fylld figur. Kombinera dem.`,
    'monster-3-03':`Ta vänster figur från första rutan och höger figur från andra rutan. Då får du ${name('D')} följd av ${name('T')}.`,
    'rum-1-05':`Byt plats på de två figurerna. Nu är det ${name('H')} till vänster och ${name('C')} till höger.`
  };
  if (reasons[base.id]) return change(shape,reasons[base.id]);
  if (base.id==='monster-1-04') return change(shape,
    `Stor och liten turas om. Alla figurer är fyllda, så det blir en stor fylld figur med formen ${name('H')}.`,
    'Säg både storlek och om figuren är fylld.','Vilken storlek ska nästa figur ha?');
  const turns={
    'rum-1-01':'Ett halvt varv ger motsatt riktning.',
    'rum-1-02':'Pilen växlar mellan två motsatta håll.',
    'rum-1-06':'Varje steg är ett kvarts varv medurs.',
    'rum-2-01':'Ett kvarts varv medurs är tre timmar på en klocka.',
    'rum-2-03':'Räkna även de sneda riktningarna. Varje steg är ett åttondels varv medurs.',
    'rum-2-05':'Följ plats 1, 3, 5 och 7. Mellan dem går pilen ett åttondels varv medurs.',
    'rum-3-04':'Hoppen är 1, 2, 3 och 4 åttondelar medurs. Nästa hopp är 5 åttondelar.'
  };
  if (turns[base.id]) {
    const shift=base.level===1||base.id==='rum-2-01'?2*v:v;
    const rotate=code=>'a'+((+code[1]+shift)%8);
    return change(rotate,turns[base.id]+' Därför pekar nästa pil '+dirs[rotate(base.a[0])[1]]+'.',
      base.id==='rum-2-01'?'Tänk att pilen är en klockvisare. Flytta den tre timmar framåt.':base.hint);
  }
  if (['monster-1-02','monster-1-07','monster-2-02'].includes(base.id)) {
    const add=code=>'n'+(+code[1]+v%4),answer=add(base.a[0])[1];
    const why={'monster-1-02':'Varje ny bild får en prick till.',
      'monster-1-07':'Antalet ökar med ett både åt höger och nedåt.',
      'monster-2-02':'Lägg till två och ta bort en växelvis. Nu ska vi lägga till två.'};
    return change(add,why[base.id]+' Nästa bild ska ha '+answer+' prickar.');
  }
  return {...base};
}
function visual(cat,level,rows){
  addQuestions(rows.map(([q,diagram,answers,hint,why],i)=>{
    const base={id:cat+'-'+level+'-'+String(i+1).padStart(2,'0'),cat,level,q,diagram,a:answers.split(' '),hint,why,visual:true};
    base.vary=v=>pictureVersion(base,v);
    return base;
  }));
}
const nextShape='Vilken figur står på tur?', lastCell='Vilken bild ska ersätta frågetecknet?',nextArrow='Åt vilket håll pekar nästa pil?';
visual('monster',1,[
 [nextShape,'C S C S C ?','S C T H','Säg formerna högt i takt.','Cirkel, kvadrat. Sedan börjar det om. Efter en cirkel kommer alltid en kvadrat här.'],
 ['Vilken tärningsbild kommer nu?','n1 n2 n3 n4 ?','n5 n2 n4 n6','Jämför antalet prickar.','Varje ny bild får en prick till. Fyra plus en blir fem.'],
 [nextShape,'C C T C C ?','T C D S','Hitta en liten grupp som börjar om.','Två cirklar och en triangel bildar en grupp. Nu har vi två cirklar igen. Dags för en triangel!'],
 ['Vilken storlek ska nästa hjärta ha?','H Hs H Hs ?','H Hs Ho Hos','Säg både storlek och om hjärtat är fyllt.','Stort och litet turas om. Alla hjärtan är fyllda, så det blir ett stort fyllt hjärta.'],
 [lastCell,'C C C T T T S S ?','S D T C','Läs en rad i taget, från vänster.','I varje rad är alla tre figurerna likadana. I sista raden har vi redan två kvadrater.'],
 ['Vilken figur har gömt sig?','S T D S ? D S T D','T S D H','Titta uppifrån och ner.','I varje kolumn finns en och samma form. Ovanför och nedanför luckan finns en triangel.'],
 ['Hur många prickar passar i mitten?','n1 n2 n3 n2 ? n4 n3 n4 n5','n3 n2 n5 n4','Räkna ett steg i taget åt höger.','I varje rad ökar antalet med ett. Mellan två och fyra ligger tre. Samma regel stämmer uppifrån och ner.'],
 [nextShape,'Co T So C To ?','S So T Co','Följ formen först. Titta sedan på vilka som är fyllda.','Cirkel, triangel, kvadrat börjar om. Tom och fylld turas om. Efter en tom triangel ska det vara en fylld kvadrat.']
]);
visual('monster',2,[
 [nextShape,'H S S H S S ?','H S C T','Prova att dela raden i grupper om tre.','Varje grupp är hjärta, kvadrat, kvadrat. Det fattas ett hjärta i början på nästa grupp.'],
 ['Vilken bild saknas i den serien?','n1 n3 n2 n4 n3 ?','n5 n6 n2 n4','Hur ändras antalet prickar mellan bilderna?','Lägg till två, ta bort en. Efter att fyra har blivit tre ska vi lägga till två och få fem.'],
 [lastCell,'C T D D C T T D ?','C D T S','Varje rad behöver samma tre former.','Första raden innehåller cirkel, triangel och romb. I nedersta raden och högra kolumnen saknas cirkeln.'],
 ['Vilken figur saknas i mitten?','S So Ss D ? Ds C Co Cs','Do D Dos Ds','Följ en rad för att se vad som händer med formen.','I varje rad ser vi en stor fylld, en stor tom och en liten fylld figur. Mittenraden består av romber. Vi behöver den stora tomma romben.'],
 ['Vilken tärningsbild avslutar sista raden?','n2 n3 n5 n1 n5 n6 n3 n4 ?','n7 n1 n5 n8','Hur kan de två första rutorna ge den tredje?','Lägg ihop prickarna i varje rad. Två och tre ger fem. Ett och fem ger sex. Tre och fyra ger sju.'],
 ['Vilken bild kommer efter de här paren?','pCS pST pTD pDH ?','pHC pCH pDT pTH','Titta på den högra figuren i ett par och den vänstra i nästa.','Varje par börjar med det förra parets högra figur. Bara ett alternativ börjar med hjärtat.'],
 [lastCell,'m1 m13 m3 m2 m28 m8 m4 ? m6','m46 m456 m5 m28','Jämför de två yttersta rutorna med mittenrutan.','I mitten syns båda prickarna från ytterkanterna. Nederst får vi en prick till vänster och en till höger på mittenraden.'],
 [lastCell,'b0 b2 b02 b1 b3 b13 b02 b1 ?','b012 b013 b12 b023','Låtsas att rutorna är genomskinliga. Lägg de två första ovanpå varandra.','Sista rutan på varje rad visar alla strecken från de två första. Lägg det sneda strecket på plustecknet. Det ska luta uppåt åt höger.']
]);
visual('monster',3,[
 [lastCell,'n2 n6 n4 n3 n8 n5 n4 ? n3','n7 n6 n8 n5','Börja i mitten av en rad. Vilka två tal ger det antalet tillsammans?','Ytterkanterna ger summan i mitten. Två plus fyra blir sex och tre plus fem blir åtta. Nederst blir fyra plus tre lika med sju.'],
 [lastCell,'Cs T So To Ss C S Co ?','Ts T To Tos','Läs form och utförande som två olika mönster.','Varje rad och kolumn har tre olika former och tre utföranden. Sista raden saknar en triangel och en liten fylld figur. Kombinera dem.'],
 ['Vilken bild passar i luckan?','pCT pSD pCD pHS pTC pHC pDH pST ?','pDT pHD pDS pHT','Följ bara den vänstra delen av varje par. Gör sedan om det med den högra.','I varje rad tas vänster figur från första rutan och höger figur från andra rutan. En romb från det första paret och en triangel från det andra ska vara kvar.'],
 [lastCell,'m13 m39 m19 m79 m17 m19 m135 m357 ?','m17 m1357 m37 m15','Vad händer med en prick som finns på samma plats i båda rutorna?','Prickar som finns i båda försvinner. De som bara finns i en ruta stannar kvar. Stryk övre högra hörnet och mitten. Då återstår vänsterkantens båda hörn.'],
 [lastCell,'b02 b12 b2 b13 b03 b3 b012 b013 ?','b01 b23 b0123 b02','Vilka streck delar de två första rutorna?','Behåll bara streck som finns i båda. I första raden är det vågrätt, i andra snett nedåt. Sist delar rutorna det lodräta strecket och det som lutar uppåt åt höger.'],
 [lastCell,'n2 n3 n5 n1 n3 n4 n3 ? n9','n6 n5 n7 n8','Prova samma räknesätt åt både höger och nedåt.','De två första antalen ger det tredje när de adderas. Mittkolumnen ger 3 + 3 = 6. Kontrollera nedersta raden med 3 + 6 = 9.'],
 [lastCell,'w01 w23 w49 w23 w49 w67 w49 w67 ?','w01 w03 w21 w61','Jämför pilen och pricken var för sig när du tar ett steg åt höger eller nedåt.','Pilen vrids ett kvarts varv medurs. Pricken går samtidigt till nästa hörn medurs. Från vänster och nedre vänstra hörnet går de till upp och övre vänstra hörnet.'],
 ['På varje rad vrids första rutan ett kvarts varv medurs före en överlagring med den andra. Vad hamnar sist?','m13 m17 m1379 m57 m12 m25 m179 m35 ?','m157 m1379 m137 m159','Titta på andra raden. När två prickar hamnar ovanpå varandra suddas båda ut.','Efter vridningen på sista raden ligger prickarna i båda övre hörnen och nere till vänster. Lägg på mittenrutan. Uppe till höger försvinner pricken och i mitten tillkommer en.']
]);
visual('rum',1,[
 ['Pilen vänder och pekar rakt åt andra hållet. Hur ser den ut då?','a2','a6 a2 a0 a4','Peka åt samma håll som pilen. Vänd dig sedan ett halvt varv.','Höger och vänster är motsatser. Ett halvt varv gör att pilen pekar åt vänster.'],
 [nextArrow,'a0 a4 a0 a4 ?','a0 a4 a2 a6','Titta på de två första pilarna tillsammans.','Pilarna turas om att peka upp och ner. Efter ner kommer upp igen.'],
 ['Pricken hoppar en ruta åt höger i taget. Var hamnar den?','m4 m5 ?','m6 m3 m9 m8','Följ pricken med fingret på samma rad.','Pricken går rakt från vänster till höger. Efter mitten ska den till höger i mittenraden.'],
 ['Hur ser den här pilen ut när den pekar mot golvet?','a6','a4 a2 a0 a6','Var är golvet jämfört med din stol?','Golvet finns nedanför dig. Vrid spetsen från vänster neråt.'],
 ['Hur ser bilden ut om du byter plats på figurerna?','pCH','pHC pCH pHS pSC','Vilken figur står längst till höger just nu?','Hjärtat står till höger. Efter bytet står hjärtat till vänster och cirkeln till höger.'],
 [nextArrow,'a0 a2 a4 ?','a6 a0 a4 a2','Låtsas att pilen är en visare på en klocka.','Visaren går från klockan 12 till 3 till 6. Nästa stopp är 9. Där pekar den åt vänster.'],
 ['En spegel står precis till höger om rutan. Vad ser du i spegeln?','m1','m3 m7 m9 m1','Den som står på tå i en spegel är fortfarande lika högt upp.','Upp och ner behålls. Vänster och höger byter plats. Pricken hamnar uppe till höger.'],
 ['Vart flyttar sig pricken om den fortsätter runt hörnen?','m1 m3 m9 ?','m7 m1 m4 m6','Dra ett streck mellan hörnen med fingret.','Överkanten, högerkanten och sedan underkanten. Vi hamnar i hörnet nere till vänster.']
]);
visual('rum',2,[
 ['Pilen vrids ett kvarts varv medurs. Hur ser den ut sedan?','a6','a0 a2 a4 a6','Tänk på en klocka där visaren står på nio.','Ett kvarts varv på klockan är tre timmar. Från nio till tolv pekar visaren uppåt.'],
 ['Spegeln står till höger om flaggan. Hur ser spegelbilden ut?','f0','g0 f4 g4 f0','Leta efter stången. På vilken sida hamnar den i spegeln?','Stången flyttas från vänster till höger. Tyget är kvar där uppe och vajar åt vänster.'],
 [nextArrow,'a7 a0 a1 a2 ?','a3 a4 a0 a1','Räkna också de sneda riktningarna.','Varje vridning är ett åttondels varv medurs. Efter höger följer snett nedåt åt höger.'],
 ['Vrid hela rutan ett halvt varv. Vilken får du?','m128','m289 m238 m278 m128','Hörnet byter till motsatt hörn. Följ sedan de två andra prickarna.','Övre vänster blir nedre höger. Prickarna i mitten på över- och underkanten byter plats med varandra och ser därför likadana ut.'],
 ['Vilken pil följer sedan?','a0 a2 a1 a3 a2 a4 ?','a3 a6 a5 a0','Prova att läsa varannan pil för sig.','Pilarna på plats 1, 3 och 5 går från upp via snett uppåt till höger. Plats 7 är därför snett nedåt åt höger.'],
 ['Pricken studsar mellan kanterna. Var är den efter ytterligare två hopp?','m4 m5 m6 m5','m5 m4 m6 m8','Börja där pricken är i sista bilden. Kom ihåg att räkna två hopp.','Från mitten går pricken först åt vänster. Där vänder den och hamnar tillbaka i mitten på andra hoppet.'],
 ['Du viker rutans högra halva över den vänstra. Två prickar är redan ritade. Var syns alla märken när färgen smittat av sig och du öppnar rutan?','m16','m1346 m19 m34 m123456','Varje prick får en tvilling lika långt på andra sidan mittlinjen.','Pricken uppe till vänster ger en till uppe till höger. Pricken i mitten till höger ger en i mitten till vänster.'],
 ['Flaggan vrids lika långt åt samma håll i varje steg. Vilken bild kommer sedan?','f0 f6 f4 ?','f2 g2 f6 g6','Följ bara den lilla foten nederst på stången.','Foten går från nedre vänstra till nedre högra och sedan övre högra hörnet. Nästa steg är övre vänstra hörnet. Flaggan vrids ett kvarts varv moturs utan att speglas.']
]);
visual('rum',3,[
 ['Bilden speglas först från vänster till höger och sedan uppifrån och ner. Vilket blir resultatet?','f1','f5 g5 g7 f3','Två speglingar runt vinkelräta linjer motsvarar en enda vridning.','Den första speglingen flyttar flaggans topp till övre vänster. Den andra skickar den nedåt till vänster. Två speglingar ger ett halvt varv utan sidvändning.'],
 ['Vilken ruta visar originalet vridet ett kvarts varv moturs?','m1468','m2678 m2689 m2469 m1268','Följ hörnpricken först. Kontrollera sedan mittpunkterna på kanterna.','Övre vänster går till nedre vänster. Vänsterkanten går till nederkanten, högerkanten till överkanten och nederkanten till högerkanten.'],
 ['Hela bilden vrids 135° medurs och speglas sedan från vänster till höger. Vilket blir resultatet?','f6','g7 f7 g1 g5','Räkna tre åttondels varv från vänster innan du speglar.','Vänster blir först snett uppåt åt höger efter tre steg medurs. Speglingen skickar toppen åt vänster och byter sida på tyget.'],
 [nextArrow,'a0 a1 a3 a6 a2 ?','a7 a6 a4 a5','Mät varje hopp i åttondels varv medurs.','Stegen är 1, 2, 3 och 4 åttondelar. Nästa hopp är 5. Från höger går du via ner och vänster till snett uppåt åt vänster.'],
 ['Rutan speglas i diagonalen från övre vänstra till nedre högra hörnet. Vilken bild blir det?','m1267','m1348 m2348 m1678 m3489','Prickar på diagonalen ligger stilla. Byt radnummer och kolumnnummer för de andra.','Övre vänster står stilla. Övre mitten går till vänster i mitten. Höger i mitten går till nedre mitten och nedre vänster går till övre höger.'],
 ['Pilen och pricken rör sig åt olika håll. Vilket steg kommer härnäst?','w01 w27 w49 w63 ?','w01 w03 w47 w61','Jämför början och slutet av varje rörelse för sig.','Pilen går ett kvarts varv medurs och pricken ett hörn moturs. Efter fyra steg är båda tillbaka på utgångsplatsen.'],
 ['Samma två rörelser upprepas växelvis. Hur ser nästa flagga ut?','f0 f2 g6 g0 f0 ?','f2 g2 f6 g6','En rörelse är en vridning och en är en spegling. När byter tyget sida i förhållande till stången?','Först vrids bilden ett kvarts varv medurs. Sedan speglas den från vänster till höger. Efter fyra steg är den tillbaka i början, så nästa bild är likadan som den andra.'],
 ['Varje rad visar samma två förändringar. Hur ser sista rutan ut?','w01 w23 w67 w49 w67 w23 w67 w01 ?','w49 w43 w69 w47','Jämför mittenrutan med den sista på de två färdiga raderna. Båda delarna ändras samtidigt.','Från mitten till höger gör hela bilden ett halvt varv. Pilen vänder från upp till ner och pricken går från övre vänstra till nedre högra hörnet.']
]);
;

// text
// Varje rad innehåller nivå, svårighetssteg, fråga, facit, tre andra val, ledtråd och förklaring.
function addText(cat,rows){
 const counter=[0,0,0,0];
 addQuestions(rows.map(([level,stage,q,right,b,c,d,hint,why])=>({
   id:cat+'-'+level+'-'+String(++counter[level]).padStart(2,'0'),
   cat,level,stage,q,a:[right,b,c,d],hint,why
 })));
}
addText('gata', [
  [1,0,'Jag är ett tak med ett enda ben. När det regnar tar du mig i benet och går ut. Vad är jag?',
    'Ett paraply','En regnjacka','Ett tält','En keps',
    'Vad håller du i handen hela promenaden?',
    'Taket är tyget som stoppar regnet. Benet är skaftet. En regnjacka håller dig också torr, men den har inget skaft.'],
  [1,0,'Jag står i en mugg men får aldrig saft. Morgon och kväll skrubbar jag ett gäng vita tänder. Vad är jag?',
    'En tandborste','Ett sugrör','En diskborste','En sked',
    'Var står muggen? Tänk på vad du gör precis innan du går och lägger dig.',
    'En diskborste kan skrubba och ett sugrör kan stå i en mugg. Det är tänderna som avslöjar att det är en tandborste.'],
  [1,0,'Jag föds i en ring när du blåser. Jag flyger med regnbågsfärger på magen. Peta på mig med ett torrt finger så säger det plopp!',
    'En såpbubbla','En ballong','En badboll','En drake',
    'Tänk på vad man doppar ringen i innan man blåser.',
    'En ballong fylls också med luft. Men det tunna skalet av såpvatten gör att en såpbubbla lätt spricker när du rör den.'],
  [1,0,'En kanin vill äta min näsa. Jag har en halsduk men vill helst slippa värmen. Vem står där på gården?',
    'En snögubbe','En fågelskrämma','En skidåkare','En tomte',
    'Tänk om näsan är en grönsak!',
    'Näsan är en morot. Halsduken kan lura dig att tro att jag fryser, men en snögubbe smälter när det blir varmt.'],

  [1,1,'På din jacka har jag två rader tänder. När min lilla vagn åker uppåt hakar tänderna i varandra. Vad är jag?',
    'En dragkedja','En kam','Ett skosnöre','En knapp',
    'Vad drar du i när det blåser kallt om magen?',
    'En kam har också tänder, men bara en rad. På dragkedjan kallas vagnen som för ihop tänderna för löpare.'],
  [1,1,'Jag åker hiss i köket. Jag åker ner blek och mjuk och hoppar upp brun och knaprig. Vem åker i hissen?',
    'En brödskiva','En brödrost','En potatis','Ett popcorn',
    'Du ska hitta passageraren. Vad kan man bre smör på efter åkturen?',
    'Brödrosten är själva hissen. Det är brödskivan som åker ner, blir rostad och hoppar upp.'],
  [1,1,'Jag har många blad men inga rötter. Mellan mina pärmar kan en prinsessa rädda en drake från en ilsken riddare. Vad är jag?',
    'En sagobok','Ett träd','En pennvässare','En blomkruka',
    'Vilken sorts blad går det att vända på när du läser?',
    'Blad kan vara av papper. Pärmarna sitter utanpå boken och sagan finns mellan dem.'],
  [1,1,'Jag går ombord i ditt glas från frysen. På resan gör jag saften kallare och mig själv mindre. Vad är jag?',
    'En isbit','Ett sugrör','En sockerbit','Ett kylskåp',
    'Vad händer med mig om saften är varm?',
    'Sockerbiten kan också försvinna i saften. Isbiten kommer från frysen och tar upp värme från saften när den smälter.'],

  [1,2,'Vi möts i badrummet. Du är blöt och jag är torr. Efter en lång kram är det tvärtom. Vem kramade dig?',
    'En handduk','En dusch','En tvål','En badanka',
    'Vart tar vattnet på din hud vägen under kramen?',
    'Handduken suger åt sig vattnet från din hud. Samma vatten gör att du blir torrare och handduken blötare.'],
  [1,2,'Jag följer dig på stranden men bara en fot i taget. När du lyfter foten blir jag kvar. En våg kan sudda ut mig. Vad är jag?',
    'Ett fotspår','En skugga','En strumpa','En sandal',
    'Titta i den våta sanden bakom dig när du går.',
    'Skuggan följer med dig. Fotspåret är märket som foten lämnar i sanden, så det stannar kvar när du går vidare.'],
  [1,2,'Jag knaprar på trä. Ju mer jag äter av din penna, desto kortare blir den och desto mer lockigt hår får jag i magen. Vad är jag?',
    'En pennvässare','Ett suddgummi','En bäver','En sax',
    'Det lockiga håret har samma färg som utsidan av pennan.',
    'När du vässar en penna lossnar tunna, krulliga spån. Gåtan kallar spånen för lockigt hår.'],
  [1,2,'Jag bor på andra sidan glaset. När du kommer fram till mig ser du din egen näsa. Sträcker du ut tungan gör jag likadant. Vem är jag?',
    'Din spegelbild','Din skugga','Ditt skolfoto','Din tvilling',
    'Vem kan härma dig i precis samma ögonblick, utan att öva?',
    'Fotot visar ditt ansikte men kan inte röra sig. Spegelbilden visar både ansiktet och precis vad du gör just nu.'],

  [2,0,'En hel dal har fått en envis härmapa. Jag ropar ”Håll tyst!” och den gör precis tvärtom med min egen röst. Vad hör jag?',
    'Ett eko','Ett åskmuller','En vissling','En applåd',
    'Tänk på vad en boll gör när den träffar en vägg. Ljud kan göra något liknande.',
    'Ljudet studsar mot till exempel en bergvägg och kommer tillbaka. Ekot upprepar till och med ordern att vara tyst.'],
  [2,0,'Jag är full av små hål men kan ändå bära med mig vatten upp ur hinken. Krama mig så regnar det. Vad är jag?',
    'En tvättsvamp','Ett durkslag','En badboll','En vattenkanna',
    'Vilken av sakerna ändrar form när du kramar den?',
    'En tvättsvamp håller kvar vatten i sina små hål. När du trycker ihop den minskar platsen för vattnet och det rinner ut.'],
  [2,0,'På kvällen somnar jag mellan två blad. Jag kan hitta rätt sida i morgon fast jag inte har läst ett enda ord. Vad är jag?',
    'Ett bokmärke','Ett sidnummer','En läslampa','Ett par glasögon',
    'Du låter mig ligga kvar just där berättelsen blev som mest spännande.',
    'Sidnumret är tryckt på en viss sida. Bokmärket kan du flytta och lämna mellan de två blad där du slutade läsa.'],
  [2,0,'Jag följer dig gärna i solen. Ibland når jag långt framför dig på marken, ibland släpar jag efter. I totalt mörker försvinner jag. Vad är jag?',
    'Din skugga','Ditt fotspår','Din ryggsäck','Din ficklampa',
    'Vänd ansiktet mot solen och tänk på vad som då hamnar bakom dig.',
    'Din kropp stoppar en del av ljuset. Skuggan hamnar på motsatt sida av dig från solen. Utan ljus syns ingen skugga.'],

  [2,1,'Jag blir längre varje gång någon ställer sig sist. När en ny kassa öppnar i affären delar jag ofta på mig. Vad är jag?',
    'En kö','En väntsal','En glasspinne','En meny',
    'Tänk på vad som händer när alla i affären vill betala samtidigt.',
    'Varje person som ställer sig sist gör kön längre. När några går över till den nya kassan blir en kö till två.'],
  [2,1,'På väggen i köket går jag utan att flytta mig. Går jag en kvart för fort kan du råka komma en kvart för tidigt till skolan. Vad är jag?',
    'En klocka','En kalender','En skolbuss','En linjal',
    'Ordet går behöver inte betyda att någon tar steg.',
    'En klocka som går för fort visar en senare tid än den riktiga. När du tror att det är dags att gå har du därför tid över.'],
  [2,1,'Jag har länkar och springer runt bland tänder när du trampar. Hoppar jag av kan benen snurra utan att bakhjulet får fart. Vad är jag?',
    'En cykelkedja','En cykelpedal','Ett däck','En bromsvajer',
    'Följ kraften från pedalerna till bakhjulet. Vad sitter runt de taggiga hjulen?',
    'Tänderna sitter på kugghjulen. Cykelkedjans länkar hakar i dem och för kraften vidare till bakhjulet.'],
  [2,1,'Du kan ställa mig utan att ha något i händerna. Jag kan vara svår att svara på. Skriver du mig slutar jag ofta med en krok och en prick. Vad är jag?',
    'En fråga','Ett svar','En stol','Ett utrop',
    'Vilket tecken brukar du skriva efter meningen ”Får jag en glass”?',
    'Man kan ställa en stol eller en fråga. Att du kan svara och att meningen slutar med ett frågetecken pekar på frågan.'],

  [2,2,'En innebandyspelare jublar när hon gör ett. En vandrare vill nå sitt. En hungrig kompis vill äta ett. Vad passar på alla tre ställena?',
    'Ett mål','Ett skott','Ett mellanmål','Ett rekord',
    'Leta efter ett enda ord med tre betydelser. Prova först vad vandraren vill nå.',
    'Du kan göra mål i en match, gå i mål efter vandringen och äta ett mål mat. Innebandyspelaren behöver alltså inte äta upp nätet.'],
  [2,2,'En kung bär mig. I skogen är jag högst upp bland grenarna. I spargrisen är jag ett svenskt mynt. Vad är jag?',
    'En krona','En topp','En ring','En gren',
    'Börja med vad kungen kan ha på huvudet och sätt sedan ordet efter ”träd”.',
    'En kungakrona, en trädkrona och ett mynt värt en krona har samma ord gemensamt. Prova alla ledtrådar innan du väljer.'],
  [2,2,'Jag kan gå av mitt i en söm. Du kan också tappa mig mitt i en berättelse, fast du inte ens håller i något. Vad är jag?',
    'Tråden','Nålen','Rösten','Knappen',
    'Vad brukar man säga när man glömt vart man ville komma med det man berättade?',
    'En sytråd kan gå av på riktigt. Att tappa tråden är ett uttryck för att tappa bort hur det man berättar hänger ihop.'],
  [2,2,'Jag kan delas med en kompis utan att bli mindre. Men om precis alla känner till mig slutar jag vara det jag var. Vad är jag?',
    'En hemlighet','Ett skämt','Ett smeknamn','En sång',
    'Ett skämt är fortfarande ett skämt när hela skolan hört det. Vad måste däremot hållas inom en liten krets?',
    'När du delar en hemlighet vet ni båda om den. Blir den allmänt känd försvinner just det som gjorde den hemlig.'],

  [3,0,'Från båten ser jag ut som en söm mellan två blå tyger. Segla rakt mot mig hela dagen. På öppet hav håller jag ändå undan. Vad är jag?',
    'Horisonten','Kustlinjen','Kölen','Ett vågskvalp',
    'Sömmen sitter varken fast i havet eller i himlen. Vad händer med den när du flyttar dig?',
    'Horisonten är den skenbara gränsen mellan himmel och hav. När du förflyttar dig ser du en ny bit hav längst bort. En kustlinje kan du däremot nå.'],
  [3,0,'Jag kan ges med några få ord, hållas med tomma händer och brytas utan att det hörs. Den som fått mig brukar hoppas att givaren håller mig. Vad är jag?',
    'Ett löfte','Ett råd','Ett tal','Ett rekord',
    'Pröva samma ord efter verben ge, hålla och bryta. Vem ska göra alla tre sakerna?',
    'Ett råd kan ges och ett tal kan hållas. Ett löfte passar med alla tre verben, och det är den som lovat något som kan hålla eller bryta det.'],
  [3,0,'Jag kan vara av koppar i en vägg. Ett lag kan tappa mig i sista sekunden. På ett företag kan jag bestå av människor. Vad är jag?',
    'En ledning','En kontakt','En styrelse','En tråd',
    'Låt sista sekunden avgöra. Vad hade laget innan motståndarna kvitterade?',
    'En elektrisk ledning kan vara av koppar. Ett lag som leder kan tappa sin ledning. Företagets ledning är de som styr verksamheten.'],
  [3,0,'På en tunn filmremsa från morfars låda bär bruden svart och sotaren vitt. Även snön är svart. Vad håller jag mot lampan?',
    'Ett fotonegativ','En spegelbild','En silhuett','Ett tidningsurklipp',
    'Vilken egenskap har bytt plats med sin motsats i precis hela bilden?',
    'På ett svartvitt negativ har ljusa och mörka partier bytt plats. En silhuett kan göra bruden svart men skulle knappast göra en svartklädd sotare vit.'],

  [3,1,'Ensemblen kan repetera inför mig hundra gånger. Om de gör om precis samma sak för publik kvällen efter mig är jag ändå borta. Vad var jag?',
    'Premiären','Finalscenen','Pausen','Applådtacket',
    'Vad ändras när hela föreställningen spelas igen, även om ingen ändrar ett ord?',
    'Det är platsen i tiden som räknas. Premiären är första föreställningen av uppsättningen. Samma finalscen kan spelas varje kväll.'],
  [3,1,'Vandraren letar efter mig för att slippa gå över toppen. Resenären kan ha mig i innerfickan. Simmaren är slut efter ett hårt sådant. Vad är jag?',
    'Ett pass','Ett kort','Ett lopp','Ett spår',
    'Tänk på en lägre väg mellan två bergstoppar. Samma ord kan stå efter ”tränings”.',
    'Ett bergspass går mellan topparna. Ett pass kan också vara en resehandling eller ett tillfälle då du tränar, som ett simpass.'],
  [3,1,'När en sprinter slår mig får jag en ny tid. Sprintern kan sedan springa lika fort hundra gånger utan att slå mig en enda gång till. Vad är jag?',
    'Ett tidsrekord','Ett tidtagarur','En motståndare','Ett kvalkrav',
    'Fundera på skillnaden mellan att tangera något och att slå det.',
    'Att springa lika fort som den bästa tiden är att tangera rekordet. För att slå det igen måste sprintern springa ännu fortare.'],
  [3,1,'Domaren har redan blåst för mål. Nu ser tiotusen åskådare exakt samma skott gå in igen, den här gången långsammare. Varför står det fortfarande 1–0?',
    'De ser en repris','Domaren tar paus','Målvakten har bytts ut','Det är ett självmål',
    'Frågan säger att de ser samma skott igen. Behöver någon verkligen skjuta på nytt?',
    'Det är samma mål som visas i repris på en skärm. Skilj på hur många gånger något händer och hur många gånger du får se det.'],

  [3,2,'Vid brädet sitter någon och överväger sitt nästa. Vid fönstret vill någon täta bort det. I ett ansikte kan man känna igen flera. Vilket ord söker jag?',
    'Drag','Spel','Uttryck','Mönster',
    'På brädet står kungar och bönder. Vid fönstret hjälper en tätningslist.',
    'Ett schackdrag är ett val av förflyttning. Kall luft kan ge drag vid fönstret. Ett ansiktsdrag är ett kännetecken hos ansiktet.'],
  [3,2,'En reporter kan lova att skydda mig. En vandrare kan fylla sin flaska hos mig. I en uppsats får du gärna ange mig så att andra kan kontrollera dig. Vad är jag?',
    'En källa','En uppgift','En ledtråd','En brunn',
    'Tänk på vad vatten och information har gemensamt. Var kommer de ifrån?',
    'En källa är ett ursprung. Det kan vara platsen där vatten kommer fram, en person som lämnat en uppgift eller boken där du hittade den.'],
  [3,2,'Jag är pappa och står med min pappa och min son på kalaset. Min sons faster är min helsyster. Hon ger sin pappas ende son ett paket. Vem får paketet?',
    'Jag','Min pappa','Min son','Min farbror',
    'Utgå från din son. Vem kallar han för faster? Byt till ditt eget perspektiv innan du fortsätter.',
    'En faster är pappans syster. Din sons faster är din syster. Hennes pappa är din pappa, och hans enda son är du själv.'],
  [3,2,'Jag vill få dig att säga något som omöjligt kan vara sant just medan du säger det högt. Vilken mening ska du läsa upp, även om du är ensam?',
    'Jag är helt tyst just nu.','Ingen annan hör mig just nu.','Jag hör inte mig själv.','Ingen svarar mig just nu.',
    'Skilj på själva ljudet och om någon råkar höra det. Vad garanterar handlingen att tala högt?',
    'Att tala högt bryter tystnaden även om ingen hör dig. De andra meningarna beror på vem som finns i närheten, vad du hör eller om någon svarar.']
]);
addText('deckare', [
  [1,0,
    'Någon trampade i sylt. Spåren på golvet visar ett hjärta på varje häl. Vems skor lämnade spåren?',
    'Livs med hjärtan','Mios med blixtar','Sams med stjärnor','Alis med kryss',
    'Titta på formen som sylten har lämnat kvar.',
    'Skosulan fungerar som en stämpel. Bara Livs skor kan stämpla ett hjärta med varje steg.'],
  [1,0,
    'Någon lade en strumpa i pokalen. Filmen visar en spelare med två lika siffror på ryggen. Vilket nummer hade busen?',
    '11','12','21','10',
    'Jämför den första siffran i varje nummer med den andra.',
    'I 11 finns en etta på båda platserna. I de andra numren är siffrorna olika.'],
  [1,0,
    'Slottets badanka kan bara sjunga om spöket är i samma rum som den. Nu hörs ankan sjunga för fullt i badrummet. Var är spöket?',
    'I badrummet','I köket','I tornet','I källaren',
    'Måste spöket vara nära ankan eller kan det vara i ett annat rum?',
    'En sjungande anka avslöjar spöket. Ankan sjunger i badrummet och spöket måste vara i samma rum.'],
  [1,0,
    'Klubbens lösenord är namnet på ett djur. Det börjar på samma ljud som mus och slutar på samma ljud som sås. Vad ska du viska?',
    'Mås','Mask','Gås','Mård',
    'Lyssna på början av mus och på slutet av sås.',
    'Du behöver ett djur som börjar på m och slutar på s. Mås passar. Gås har rätt slut och mård har rätt början.'],
  [1,1,
    'Någon tog det översta paketet. Ingen flyttade de andra. Först låg det röda på bordet, det blå på det röda och det gula på det blå. Vilket är borta?',
    'Det gula','Det blå','Det röda','Det går inte att veta',
    'Bygg ett torn i huvudet. Börja vid bordet.',
    'Rött ligger längst ner. Lägg blått på rött och gult på blått. Det gula paketet ligger överst.'],
  [1,1,
    'Ett troll har bytt plats på två av tre hattar. Förut låg de i ordningen vit, svart, röd. Nu ligger den röda först. Vilken ligger sist?',
    'Den vita','Den svarta','Den röda','Det går inte att veta',
    'Vems gamla plats har den röda hatten fått?',
    'Den röda gick från sista till första plats. Den måste ha bytt med den vita, som alltså hamnade sist.'],
  [1,1,
    'Ada, Bo, Lo och Kim är pirater. En av dem tog en tugga av kartan ombord. Bo och Lo sov då i sina kojer. Kim var på land. Vem bet i kartan?',
    'Ada','Kim','Lo','Bo',
    'Den du letar efter måste ha varit vaken och ombord.',
    'Bo och Lo sov. Kim kunde inte nå kartan från land. Av de fyra återstår bara Ada.'],
  [1,1,
    'En granne såg en gul boll fara ut ur ett fönster på andra våningen. Siri bor under Bo. Bo bor under Ted. Huset har tre våningar med en bostad på varje. Vems fönster var det?',
    'Bos','Siris','Teds','Det går inte att veta',
    'Vem har någon både över och under sig?',
    'Nerifrån räknat bor först Siri, sedan Bo och sist Ted. Den andra våningen är den i mitten.'],
  [1,2,
    'Polly har gömt en nöt i ett av fyra rum. Hon säger ”Den är inte i hallen” och ”Den är i köket”. För en gångs skull ljuger hon om allt. Var är nöten?',
    'I hallen','I sovrummet','I köket','I badrummet',
    'Gör om Pollys första lögn till en sann mening.',
    'Om ”Den är inte i hallen” är en lögn så ligger nöten i hallen. Då stämmer det också att hon ljuger om köket.'],
  [1,2,
    'Ett snömonster kom på besök. Dess spår går ovanpå ett skidspår. Ett cykelspår går ovanpå monstrets spår. Vem kom först?',
    'Skidåkaren','Monstret','Cyklisten','Alla samtidigt',
    'Ett nytt spår lägger sig ovanpå ett äldre spår.',
    'Skidorna var där före monstret. Cykeln kom efter monstret. Läser du spåren nerifrån och upp får du hela ordningen.'],
  [1,2,
    'I måndags var det maskerad. Dagen efter maskeraden försvann lösmustaschen. Det tog två hela dygn att hitta den. Vilken dag dök den upp?',
    'Torsdag','Tisdag','Onsdag','Fredag',
    'Räkna från dagen då mustaschen försvann.',
    'Den försvann på tisdagen. Ett dygn senare var det onsdag och efter två dygn var det torsdag.'],
  [1,2,
    'Tre koppar står i rad. En ärta ligger under den till vänster. Du byter plats på vänster kopp och mittenkoppen. Sedan byter de två yttersta plats. Ärtan följer sin kopp. Var är den nu?',
    'I mitten','Till höger','Till vänster','Utanför kopparna',
    'Följ bara koppen med ärtan. Är den med i båda bytena?',
    'Första bytet flyttar ärtan till mitten. Andra gången flyttas bara ytterkopparna. Då ligger ärtan kvar i mitten.'],
  [2,0,
    'En kamera filmade någon som knöt ihop tränarens skosnören. Filmen visar tiden 09.04. Kamerans klocka går sju minuter före. När hände buset?',
    '08.57','09.11','09.01','08.53',
    'När klockan går före visar den en senare tid än den riktiga.',
    'Backa sju minuter från 09.04. Fyra minuter tar dig till 09.00 och tre till ger 08.57.'],
  [2,0,
    'Någon satte en mustasch på ett porträtt. På filmen syns hur en hand i gul vante trycker fast den. Inget mer av personen syns. Vad vet du säkert?',
    'En gul vante användes','Vantens ägare var där','Båda vantarna var gula','En vuxen gjorde det',
    'Vilken uppgift får du faktiskt veta? Vilka detaljer får du fylla i själv?',
    'En vante syns. Den kan vara lånad. Om det fanns en annan vante eller hur gammal busen var kan vi inte se.'],
  [2,0,
    'På rymdhotellet ligger rummen 1 till 4 i nummerordning. Snarkningarna kommer från ett rum med grannar på båda sidor. Numret är udda. Var sover snarkaren?',
    'Rum 3','Rum 1','Rum 2','Rum 4',
    'Vilka rum ligger längst ut på raden?',
    'Rum 1 och 4 har bara en granne var. Av 2 och 3 är bara 3 udda. Båda ledtrådarna måste stämma samtidigt.'],
  [2,0,
    'I klubben skriver alla sitt namn baklänges och stryker sedan första bokstaven. På ett tomt kuvert står ”LLE”. Vem skickade det?',
    'Ella','Lelle','Elin','Leo',
    'Sätt ett frågetecken framför LLE och läs hela raden baklänges.',
    'Före strykningen stod det något följt av LLE. Baklänges blir det ELL och en okänd bokstav. Ella passar.'],
  [2,1,
    'En boll låg kvar i hallen 15.10 och var borta 15.20. Det tar minst sex minuter från hallen till kiosken. Vilket kvitto bevisar att köparen inte hann ta bollen och sedan gå till kiosken?',
    '15.15','15.17','15.20','15.25',
    'Anta att bollen försvann precis efter att någon såg den. Hur tidigt kan den då nå kiosken?',
    'Från 15.10 till 15.15 är det bara fem minuter. De andra tiderna ger minst sex minuter om bollen tas tillräckligt tidigt.'],
  [2,1,
    'Flaskorna med saft, vatten och mjölk har fått varandras etiketter. Alla sitter fel. Det står ”saft” på mjölkflaskan. Vad står det på vattenflaskan?',
    'Mjölk','Vatten','Saft','Det går inte att veta',
    'Stryk etiketten som redan sitter på mjölkflaskan. Stryk sedan den som skulle vara rätt.',
    'Etiketten ”saft” sitter redan på mjölken. Vattenflaskan får inte heta vatten. Den måste alltså ha etiketten ”mjölk”.'],
  [2,1,
    'En av tre hundar stal korven. Taxen säger ”Pudeln tog den”. Pudeln säger ”Jag tog den inte”. Mopsen säger ”Taxen tog den inte”. Bara en hund talar sanning. Vem tog korven?',
    'Taxen','Pudeln','Mopsen','Det går inte att veta',
    'Jämför taxens och pudelns svar innan du funderar på mopsen.',
    'Taxen och pudeln säger tvärtom, så exakt en av dem talar sanning. Mopsen måste då ljuga. Alltså tog taxen korven.'],
  [2,1,
    '”I morgon har biblioteket stängt. Det hade det också i förrgår.” Båda ledtrådarna stämmer. Biblioteket har bara stängt på tisdagar och lördagar. Vilken dag är det i dag?',
    'Måndag','Fredag','Torsdag','Söndag',
    'Dagen före en stängd dag är antingen måndag eller fredag. Backa två dagar från båda.',
    'Två dagar före fredag är det onsdag och då är det öppet. Två dagar före måndag är det lördag och då är det stängt. Bara måndag passar.'],
  [2,2,
    'Råttan Ralf tog ost ur kylen. Han åt genast hälften av bitarna. Han gav sedan två till sin kusin och delade resten lika med sin syster. Han fick då tre. Hur många bitar tog han ur kylen?',
    '16','10','12','20',
    'Följ ostspåret bakåt. Hur många bitar fanns kvar precis före delningen med systern?',
    'Ralf och systern fick tre var, alltså sex ihop. Lägg tillbaka kusinens två så får du åtta. Det var hälften, så från början fanns sexton.'],
  [2,2,
    'Fyra tåg avgick ett i taget. Blått gick före rött men efter grönt. Gult gick direkt efter grönt. Tåget med spökpassageraren gick näst sist. Vilken färg hade det?',
    'Blått','Grönt','Gult','Rött',
    'Sätt ihop grönt och gult till ett par. Får blått gå mellan dem?',
    'Grönt måste gå före blått och gult direkt efter grönt. Först går alltså grönt och gult. Blått måste gå före rött och blir därmed näst sist.'],
  [2,2,
    'Någon har målat en ros på isen. Du går från kiosken 30 steg österut och 30 steg norrut till rosen. I vilken riktning går du för att ta dig raka vägen tillbaka till kiosken?',
    'Sydväst','Nordväst','Sydöst','Nordöst',
    'Gå först samma väg tillbaka i tanken. Vilka två väderstreck går du åt?',
    'På vägen tillbaka skulle du gå söderut och sedan västerut. Gena snett över isen genom att gå lika mycket åt båda hållen. Det blir sydväst.'],
  [2,2,
    'Ett fickur ger ett pip var sjätte minut. Ett annat piper var åttonde. Båda pep precis när dörren öppnades. När den stängdes pep båda för första gången samtidigt igen. Hur länge var den öppen?',
    '24 minuter','14 minuter','16 minuter','48 minuter',
    'Lista piptiderna för ett ur i taget. Hitta det första talet som står på båda listorna.',
    'Det ena piper efter 6, 12, 18 och 24 minuter. Det andra efter 8, 16 och 24. Efter 24 minuter sammanfaller pipen för första gången.'],
  [3,0,
    'Förrådet stod utan vakt 19.03–19.14. Dörren var olåst 19.07–19.18 och kameran avstängd 19.01–19.12. Hur länge var det både olåst, obevakat och utan kamera?',
    '5 minuter','7 minuter','9 minuter','11 minuter',
    'Leta upp den senaste av de tre starttiderna och den tidigaste sluttiden.',
    'Först 19.07 är alla tre villkoren uppfyllda. Redan 19.12 går kameran igång igen. Tidsluckan är fem minuter.'],
  [3,0,
    'Spionen satt vid ett runt bord med åtta numrerade stolar. Platserna 1–8 följde medurs. Hon satt mitt emot personen som satt två steg moturs från stol 1. Var satt spionen?',
    'Stol 3','Stol 4','Stol 6','Stol 7',
    'Går du ett steg bakåt från ettan hamnar du på åttan. Hur många steg är ett halvt varv?',
    'Två steg moturs tar dig till 7. Ett halvt varv är fyra steg. Gå medurs via 8, 1 och 2 till stol 3.'],
  [3,0,
    'Någon har rivit bort tiotalssiffran från ett tresiffrigt skåpnummer. Kvar står 4 och 7 i den ordningen. Hela numret är delbart med 9. Vilket skåp ska du öppna?',
    '477','427','447','487',
    'Ett heltal är delbart med 9 precis när summan av dess siffror är delbar med 9.',
    'De synliga siffrorna ger 4 + 7 = 11. Den enda multipeln av nio mellan 11 och 20 är 18. Den saknade siffran är därför 7.'],
  [3,0,
    'Färglarmet sprutar blå färg på hela utsidan av en stor kub byggd av 4 × 4 × 4 små kuber. Tjuven tar alla små kuber med färg på precis en sida. Hur många tog tjuven?',
    '24','8','16','32',
    'Titta på en sida av den stora kuben. Småkuberna vid kanterna får också färg från en annan sida.',
    'På varje sida finns fyra små kuber innanför kanten, i en kvadrat på 2 × 2. Den stora kuben har sex sidor. Alltså försvann 6 × 4 = 24 små kuber.'],
  [3,1,
    'Robotdammsugaren smet från köket och körde genom varje dörr exakt en gång. Dörrarna går mellan kök och hall, kök och badrum, hall och badrum, kök och sovrum samt badrum och sovrum. Var stannade den?',
    'I badrummet','I hallen','I sovrummet','I köket',
    'Para ihop varje ankomst med en avfärd. Vilka rum har ett udda antal dörrar?',
    'Köket och badrummet har tre dörrar var. Övriga har två. Bara start och mål kan ha en oparad dörr. Börjar roboten i köket måste den sluta i badrummet.'],
  [3,1,
    'I arkivet är lamporna 1–12 släckta. Vid midnatt byter alla med jämnt nummer läge. En minut senare byter alla vars nummer är delbart med 3 läge. Sedan gör alla delbara med 4 detsamma. Vilken av de här lamporna lyser till slut?',
    '12','4','6','8',
    'Varje byte tänder en släckt lampa eller släcker en tänd. Räkna antalet byten per lampa.',
    '4 och 8 byter läge två gånger, liksom 6. Alla tre slutar släckta. 12 finns med i alla tre grupperna och hinner tändas, släckas och tändas igen.'],
  [3,1,
    'Garderobens brickor ska ha numren 1 till 9, ett av varje. Ett nummer saknas och ett annat finns dubbelt. De nio brickornas summa är 48. Numret som finns på två brickor är dubbelt så stort som det saknade. Vilket nummer saknas?',
    '3','6','4','2',
    'Para ihop 1 och 9, 2 och 8 och så vidare. Hur mycket har summan ökat?',
    'Summan ska vara 45. Den har ökat med tre när en bricka byttes mot en med dubbelt så stort tal. Ökningen är alltså lika med talet som försvann. Bricka 3 ersattes av en extra 6.'],
  [3,1,
    'Fyra paket kom ett i taget. Ett av vittnets fyra minnen är fel. ”B kom direkt efter D. B kom före C. A kom sist. C kom direkt efter A.” Vilket paket kom först?',
    'D','B','C','A',
    'Kan de två sista minnena vara sanna samtidigt? Vad säger det om de två första?',
    'Om A var sist kan C inte ha kommit efter A. Felet finns bland de två sista minnena. Alltså kom D och B ihop före C. A var antingen sist eller precis före C, så D måste ha kommit först.'],
  [3,2,
    'Någon bytte ut pokalen mot en ananas. Två kameror fångade bytet samtidigt. De ställdes rätt 09.00. Sedan dess har en vunnit en minut per 20 minuter och den andra tappat en minut per 30 minuter. Filmernas tider skiljer 15 minuter. När skedde bytet?',
    '12.00','11.30','12.15','14.00',
    'Räkna på en verklig timme i taget. Hur mycket längre ifrån varandra hamnar klockorna?',
    'På en timme går ena klockan tre minuter för fort och den andra två minuter för långsamt. Avståndet ökar med fem minuter varje timme. Femton minuter kräver tre timmar från 09.00.'],
  [3,2,
    'Dörrens fyrsiffriga kod saknar upprepningar. Försöket 1234 gav en siffra på rätt plats, 2345 gav två och 5432 gav en. Vilken av koderna kan öppna dörren?',
    '1342','1325','2413','4315',
    'Börja med försöket som kräver två träffar. Jämför bara siffror på samma plats.',
    '1342 har ettan på rätt plats i 1234, trean och fyran i 2345 samt tvåan i 5432. 1325 och 4315 saknar träff i 5432. 2413 ger bara en träff i 2345.'],
  [3,2,
    'En museivakt letar efter en gömd ring i ett av 16 skåp. Hon får välja valfria skåp och fråga om ringen finns i något av dem. Hon får alltid ett sant ja eller nej. Första frågan gällde tre skåp. Hur många frågor till behövs i värsta fall med bästa strategin?',
    '4','3','5','13',
    'Utgå från det sämsta svaret på första frågan. Hur många olika skåp kan tre ja- eller nej-svar skilja åt?',
    'Ett nej lämnar tretton skåp. Tre svar skiljer högst åtta fall åt. Halvera i stället gruppen så jämnt det går. Som mest återstår då sju, fyra, två och till sist ett skåp.'],
  [3,2,
    'Fyra vittnen bedömer varandras svar. Ada säger ”Bo ljuger”. Bo säger ”Både Cleo och Dani talar sanning”. Cleo säger ”Både Ada och Dani ljuger”. Dani säger ”Både Bo och Cleo talar sanning”. Vem talar sanning?',
    'Ada','Bo','Cleo','Dani',
    'Anta först att Bo har rätt. Vad skulle Cleo då påstå om Dani?',
    'Om Bo har rätt talar Cleo och Dani sanning. Men Cleo säger att Dani ljuger. Alltså har Bo fel och Ada rätt. Cleo har då fel om Ada, och Dani har fel om Bo och Cleo.']
]);
addText('vardag', [
  [1,0,'På drakens bord ligger åtta ädelstenar. Du stoppar tre i din tomma ficka och låter resten ligga. Hur många stenar har du i fickan?',
    '3','5','8','0',
    'Ska du räkna på bordet eller i fickan?',
    'Tre stenar åkte ner i fickan. Fem ligger kvar på bordet. Peka på platsen som frågan handlar om.'],
  [1,0,'Fyra pingviner sitter på en isbit. Två bestämmer sig för att hoppa i. Hur många sitter kvar precis innan någon rör sig?',
    '4','2','0','6',
    'Har någon hunnit bli blöt?',
    'Alla fyra sitter kvar. Att bestämma sig för ett hopp och att faktiskt hoppa är två olika saker.'],
  [1,0,'En säck med popcorn väger ett kilo. En liten klump guld väger också ett kilo. Vad väger mest?',
    'De väger lika','Guldet','Popcornen','Det går inte att veta',
    'Läs vad det står på vågen för varje sak.',
    'Vågen visar ett kilo båda gångerna. Popcornen tar mycket mer plats, men här är det vikten som räknas.'],
  [1,0,'När farmor ringer säger Leo ”Hej farmor!” och Leos pappa säger ”Hej mamma!”. Hur många olika personer hälsar de på i telefonen?',
    '1','2','3','4',
    'Tänk på vem som håller i telefonen i andra änden.',
    'Båda pratar med samma person. Leos farmor är också hans pappas mamma.'],
  [1,1,'Det tar sju minuter för ett spöke att sväva till skolan. Fem spöken svävar dit tillsammans i samma fart från samma plats. Hur lång tid tar det?',
    '7 minuter','35 minuter','12 minuter','5 minuter',
    'Måste ett spöke komma fram innan nästa får börja?',
    'Alla fem startar samtidigt och svävar lika fort. Då kommer de fram samtidigt också. Du behöver bara ta tid på ett av dem.'],
  [1,1,'Du står näst sist i en kö med sex barn. Hela kön vänder sig om på stället och ska gå åt andra hållet. Vilken plats har du nu?',
    'Andra','Första','Femte','Sista',
    'Hur många barn stod bakom dig från början?',
    'Ett barn stod bakom dig. Efter vändningen står bara det barnet framför dig. Alltså är du tvåa.'],
  [1,1,'Pelle målar tre röda prickar på sin vänstra kind. Han ser tre till i badrumsspegeln. Hur många prickar måste han tvätta bort från ansiktet?',
    '3','6','2','1',
    'Kan Pelle tvätta en spegelbild med tvål?',
    'Spegeln visar samma tre prickar en gång till. Räkna bara prickarna som är målade på huden.'],
  [1,1,'Klockan är sju på morgonen när Max somnar om. Han vaknar två timmar före klockan tio samma morgon. Hur länge sov han extra?',
    '1 timme','2 timmar','3 timmar','4 timmar',
    'Börja vid tio och gå bakåt på klockan.',
    'Två timmar före tio är klockan åtta. Från sju till åtta går det en timme.'],
  [1,2,'Asta och Ben har fem sura remmar var. Asta ger en av sina till Ben. Hur många fler remmar har Ben än Asta nu?',
    '2','1','4','6',
    'Ändra bådas högar innan du jämför dem.',
    'Asta går från fem till fyra och Ben från fem till sex. Sex är två mer än fyra. En enda rem ändrar båda högarna.'],
  [1,2,'En kortlek för troll har bara tre färger. Du har ett kort i varje färg och tar upp två kort till. Hur många olika färger har du nu?',
    '3','5','2','1',
    'Finns det någon ny färg kvar att få?',
    'Du hade redan alla tre färgerna. Två nya kort kan ge fler av samma färg. Antalet olika färger är fortfarande tre.'],
  [1,2,'En båt har fyra sittplatser. Kaptenen tar en. Hur många turer till ön krävs som minst för att köra dit åtta barn om alla måste sitta?',
    '3','2','4','8',
    'Dra bort kaptenens plats innan du delar in barnen i grupper.',
    'Tre barn får plats varje gång. Det blir tre barn, tre barn och till sist två. Vi räknar bara turerna till ön.'],
  [1,2,'I en påse finns bara hela och halva päron. Kocken tar upp två hela och fyra halvor. Hur många hela päron motsvarar det?',
    '4','6','3','8',
    'Lägg ihop halvorna två och två.',
    'Fyra halvor blir två hela päron. Lägg till de två som redan var hela så blir det fyra.'],

  [2,0,'Du ligger trea i ett lådbilsrace. I sista kurvan kör du om bilen på andra plats. Ingen annan byter plats. Vilken placering får du?',
    'Tvåa','Etta','Trea','Fyra',
    'Vilken plats blir ledig när den andra bilen hamnar bakom dig?',
    'Du tar tvåans plats. Bilen som ledde är fortfarande framför dig.'],
  [2,0,'Tre systrar fiskar. De är helsyskon och har två bröder var. Bara systrarna och deras bröder är med. Hur många personer fiskar?',
    '5','9','6','7',
    'Skriv namn på bröderna till den första systern. Måste du hitta på fler namn?',
    'Systrarna har samma två bröder. Räkna varje person en gång så får du tre systrar och två bröder.'],
  [2,0,'Nattklubben för ugglor öppnar på fredag klockan 22 och stänger sju timmar senare. När är det dags att flyga hem?',
    'Lördag kl. 05','Fredag kl. 05','Lördag kl. 07','Lördag kl. 03',
    'Dela upp tiden vid midnatt.',
    'De första två timmarna tar oss till midnatt. Då börjar lördagen och det är fem timmar kvar till stängning.'],
  [2,0,'På biografen står det ”Inga barn utan vuxen”. Vilket sällskap bryter mot just den regeln?',
    'Tre barn på egen hand','Två vuxna utan barn','En vuxen med fem barn','Ett barn med en vuxen',
    'Vem är det som måste ha sällskap enligt skylten?',
    'Barnen måste ha en vuxen med sig. Skylten säger inget om hur många barn en vuxen får ta med eller om vuxna måste ha barn med sig.'],
  [2,1,'En snigel vill uppför en tio meter hög flaggstång. Den klättrar fyra meter varje dag och glider ner två varje natt. Vilken dag når den toppen först?',
    'Fjärde dagen','Femte dagen','Tredje dagen','Sjätte dagen',
    'När snigeln når toppen behöver du inte vänta på nästa natt.',
    'Efter de tre första nätterna står den på två, fyra och sex meter. Under fjärde dagen klättrar den från sex till tio. Där är den framme!'],
  [2,1,'På Piratön finns bara ettor, tvåor, femmor och tior. Olle har två mynt värda 12 kr ihop. Myntet i handen är ingen tvåkrona. Vilket ligger i fickan?',
    'En tvåkrona','En tiokrona','En femkrona','En enkrona',
    'Vilka två mynt blir tolv kronor ihop? Tänk sedan på vad du vet om det ena.',
    'Bara en tia och en tvåkrona ger tolv kronor på två mynt. Tian är i handen, så tvåkronan ligger i fickan.'],
  [2,1,'En magisk deg blir dubbelt så stor varje minut. Klockan 14.20 fyller den hela badkaret. När fyllde den en fjärdedel av karet?',
    '14.18','14.15','14.10','14.19',
    'Spola tiden bakåt. Vad händer med storleken för varje minut du backar?',
    'En minut tidigare var karet halvfullt. En minut före det var det en fjärdedel fullt. Backa två minuter från 14.20.'],
  [2,1,'Du köper ett begagnat spel för 70 kr och säljer det för 90 kr. Du ångrar dig, köper tillbaka det för 100 kr och säljer det igen för 120 kr. Hur stor är vinsten totalt?',
    '40 kr','50 kr','30 kr','20 kr',
    'Räkna vinsten på varje köp och försäljning för sig.',
    'Första affären ger 90 − 70 = 20 kr. Andra ger 120 − 100 = 20 kr. Lägg ihop vinsterna. Återköpet finns redan med i den andra affären.'],
  [2,2,'I dag fyller Eli 12 år och hans moster 36 år. Hur många år dröjer det tills hon är precis dubbelt så gammal som Eli?',
    '12 år','6 år','18 år','24 år',
    'Åldersskillnaden ändras aldrig. Hur stor är den?',
    'Det skiljer 24 år. När mostern är dubbelt så gammal måste Eli själv vara 24. Då är hon 48 och det har gått 12 år.'],
  [2,2,'Du har sju kuponger. Tre kuponger kan bytas mot en glass. Med varje glass får du genast en ny kupong som också gäller. Hur många glassar kan du få som mest?',
    '3','2','4','7',
    'Räkna hur många kuponger du har kvar efter varje byte.',
    'Vid varje byte lämnar du tre och får tillbaka en. Från sju går du till fem, sedan till tre och till sist till en. Det räcker till tre glassar.'],
  [2,2,'Tre pannkakor ska stekas en minut per sida. Två får plats i pannan samtidigt. Du får lyfta ur dem efter en sida och lägga i dem igen. Hur snabbt kan alla bli klara?',
    '3 minuter','4 minuter','6 minuter','2 minuter',
    'Ge pannkakorna namn. Försök hålla båda platserna upptagna hela tiden.',
    'Stek A och B, sedan A och C, till sist B och C. Vänd vid andra besöket. Sex sidor på två platser kräver minst tre minuter, så snabbare går det inte.'],
  [2,2,'På ett kalas är 18 barn med i en lek. Fyra fler barn är drakar än riddare. Alla är antingen drake eller riddare. Hur många är drakar?',
    '11','13','9','14',
    'Låt fyra drakar gå åt sidan. Hur stora är grupperna då?',
    'När fyra drakar går åt sidan är det lika många i båda grupperna. Fjorton delat på två är sju. Lägg tillbaka de fyra drakarna så blir de elva.'],

  [3,0,'Ett tåg passerar en lyktstolpe på åtta sekunder. Från det att nosen går in i en 360 meter lång tunnel tills sista vagnen är ute tar det 32 sekunder. Farten är konstant. Hur långt är tåget?',
    '120 m','90 m','180 m','240 m',
    'När nosen når tunnelns slut återstår lika lång tid som vid lyktstolpen.',
    'Tåget färdas sin egen längd på åtta sekunder. De andra 24 sekunderna motsvarar tunnelns 360 meter. Åtta sekunder är en tredjedel av 24, så tåget är 120 meter.'],
  [3,0,'En rund pizza har diametern 36 cm. Två mindre har diametern 24 cm var. Hur mycket större yta har den stora än de två små tillsammans?',
    '12,5 %','50 %','25 %','Ingen skillnad',
    'Jämför kvadraterna på radierna. Faktorn pi är gemensam.',
    'Den stora har arean 324 gånger pi. De små har ihop 288 gånger pi. Skillnaden 36 delad med 288 är en åttondel, alltså 12,5 procent.'],
  [3,0,'Två lika stora glas är halvfulla, ett med mjölk och ett med kaffe. Flytta en sked mjölk till kaffet, rör om och flytta en lika stor sked tillbaka. Vilket glas har mest av den andra drycken?',
    'Lika mycket i båda','Kaffeglaset','Mjölkglaset','Det beror på skeden',
    'Titta på mjölkglaset efteråt. Vad har ersatt mjölken som fattas?',
    'Glaset har samma volym som från början. Varje droppe mjölk som blev kvar i kaffet har därför ersatts av precis lika mycket kaffe i mjölkglaset.'],
  [3,0,'Arrangören säger ”Det stämmer inte att alla som gick i mål fick medalj.” Vad vet du säkert om loppet?',
    'Någon i mål blev utan','Ingen fick medalj','Någon bröt loppet','Minst två blev utan',
    'Hur få undantag krävs för att kullkasta ett påstående om alla?',
    'Om bara en enda person i mål saknar medalj är påståendet om alla redan falskt. Vi vet att minst en blev utan. Hur det gick för resten är öppet.'],
  [3,1,'En syskonskara består av flickor och pojkar. My har dubbelt så många bröder som systrar. Hennes bror Max har lika många bröder som systrar. Hur många barn är de?',
    '7','6','5','9',
    'Var och en räknar bort sig själv. Vad säger Max svar om antalet pojkar jämfört med antalet flickor?',
    'Det finns en pojke mer än flickor. My räknar dessutom bort sig själv, så hon har två fler bröder än systrar. Dubbelt så många blir då fyra bröder och två systrar. Med My blir det sju.'],
  [3,1,'Två löpare håller varsin jämn fart på en rundbana. Åt motsatta håll möts de varannan minut. Åt samma håll varvar den snabbare den andra var sjätte minut. Hur lång tid tar den snabbare på ett varv?',
    '3 minuter','4 minuter','2 minuter','6 minuter',
    'Jämför hur många varv de hinner springa på sex minuter. Du känner både summan och skillnaden.',
    'På sex minuter springer de tillsammans tre varv. Den snabbare springer ett varv mer. Då är varven fördelade två och ett. Två varv på sex minuter ger tre minuter per varv.'],
  [3,1,'18 gäster sitter i en ring. En hatt hoppar sex platser medurs varje gång och landar på ett huvud. Hur många blir utan när hatten är tillbaka där den började?',
    '15','14','12','3',
    'Numrera stolarna från noll. Skriv upp varje stol där hatten faktiskt landar.',
    'Från stol 0 går hatten till 6, vidare till 12 och tillbaka till 0. Bara tre olika personer har burit den. De övriga 15 blev utan.'],
  [3,1,'En kund köper först en tredjedel av butikens ballonger. Nästa köper hälften av resten och två till. Då återstår åtta ballonger. Hur många fanns från början?',
    '30','24','36','27',
    'Ångra den sista kundens köp i omvänd ordning. Börja med de två extra ballongerna.',
    'Lägg tillbaka två så får du tio. Det är halva mängden före andra köpet, alltså fanns då 20. De 20 var två tredjedelar av det ursprungliga antalet, som var 30.'],
  [3,2,'En skörd hallon väger 10 kg. Vatten utgör 90 procent av vikten. Efter torkning är andelen vatten 80 procent. Bara vatten har försvunnit. Vad väger bären nu?',
    '5 kg','8 kg','9 kg','8,9 kg',
    'Räkna på delen som inte försvinner när bären torkar.',
    'Allt utom vattnet väger ett kilo från början. Det kilot finns kvar och är nu 20 procent av vikten. Om en femtedel väger ett kilo väger alla bären fem kilo.'],
  [3,2,'Pappa brukar hämta Mira kl. 17 vid stationen. En dag börjar hon gå därifrån mot hemmet 16.30. Pappa kör som vanligt men tar upp henne och vänder när de möts. De är hemma 12 minuter tidigare. Farten är samma åt båda håll. Hur länge gick Mira?',
    '24 minuter','18 minuter','12 minuter','6 minuter',
    'Vilken del av bilresan slipper pappa köra två gånger?',
    'De sparar sträckan från mötesplatsen till stationen och tillbaka. Tolv minuter tur och retur ger sex minuter enkel väg. De möts alltså 16.54. Från 16.30 är det 24 minuter.'],
  [3,2,'Varje hel timme och varje kvart däremellan går en färja från var och en av två öar till den andra. Resan tar en timme i jämn fart. Hur många mötande färjor passerar du ute på vattnet, om de vid kajerna inte räknas?',
    '7','4','8','3',
    'Låtsas att du reser klockan tolv. Glöm inte dem som redan är ute på vattnet då.',
    'De som avgår från andra ön 11.15, 11.30, 11.45, 12.00, 12.15, 12.30 och 12.45 möter dig ute på vattnet. Avgångarna 11 och 13 möter du vid kajerna.'],
  [3,2,'Fyra troll ska över en bro i mörkret. De behöver 1, 3, 7 och 10 minuter var. Högst två går åt gången, i den långsammas takt. De har en lykta som måste bäras på varje tur. Hur snabbt kan alla komma över?',
    '20 minuter','21 minuter','24 minuter','17 minuter',
    'Låt de långsammaste gå ihop. Vem ska då ta tillbaka lyktan från andra sidan?',
    'Skicka 1 och 3, låt 1 gå tillbaka. Skicka 7 och 10, låt 3 gå tillbaka. Avsluta med 1 och 3. Det tar 3 + 1 + 10 + 3 + 3 = 20 minuter. Att låta 1 följa alla var för sig tar 22.']
]);
addText('ordlek', [
 [1,0,'Lova säger att hon står på tomten. Nisse blir orolig för julklapparna. Vad står Lova troligen på utanför sitt hus?','Marken runt huset','En julklapp','Ett renhorn','En skorsten','Prova att säga ”tomten” på två olika sätt.','Tomten kan vara en figur med skägg, men också marken som ett hus står på. Nisse tänkte på julen.'],
 [1,0,'”Min drake har ingen eld i magen. Den är av papper och jag håller i ett snöre.” Vad gör jag med den en blåsig dag?','Flyger den','Matar den','Rider på den','Badar den','Tänk på vad vinden kan lyfta.','En drake kan vara ett sagodjur eller en leksak. Papperet, snöret och vinden hör ihop med leksaken.'],
 [1,0,'I skafferiet står det RIS på en påse. Vilken enda bokstav ska du sätta framför RIS för att få ett djur som grymtar?','G','K','P','S','Säg ljudet som djurets namn börjar med.','G framför RIS bildar GRIS. Med K hade det blivit KRIS, vilket också är ett ord men knappast ett djur.'],
 [1,0,'Kocken har två lappar. På den ena står det PANN och på den andra KAKA. Vilken rätt får han om han sätter ihop lapparna?','Pannkaka','Pepparkaka','Kanelbulle','Köttbulle','Läs första lappen och fortsätt direkt med den andra.','PANN och KAKA bildar PANNKAKA. Läs båda delarna utan paus så hör du maträtten.'],
 [1,1,'I vilket ord har en hel KO gömt sig, med K och O precis intill varandra i den ordningen?','SKOR','KATT','BOK','KRONA','Börja på K och läs bokstaven direkt efter.','I SKOR står K direkt före O. I BOK finns också båda bokstäverna, fast åt andra hållet.'],
 [1,1,'I morse åt en bokstavsmus upp den första bokstaven i mitt BRÖD. Vilken färg lämnade den kvar?','Röd','Blå','Grön','Gul','Täck över en bokstav med fingret.','Täck över B i BRÖD så står det RÖD. Resten av bokstäverna ska stå kvar i samma ordning.'],
 [1,1,'”Får får får?” undrar Fatima. ”Nej, får får …” Vilket ord avslutar skämtet med namnet på ungarna?','Lamm','Kalvar','Föl','Killingar','Det andra ”får” betyder ungefär ”föder”.','Byt ut mittenordet. Då blir frågan ”Föder får får?” Och svaret är att får föder lamm.'],
 [1,1,'En trollkarl byter bara första bokstaven i MUS. Plötsligt kan du flytta in i ordet! Vad trollade han fram?','HUS','BUR','MUR','BUSS','De två sista bokstäverna ska vara U och S.','Låt US stå kvar. Ersätter du M med H får du HUS, en plats där man kan bo.'],
 [1,2,'I skogen finns en ren. I badrummet finns en ren handduk. Vad betyder ”ren” i den andra meningen?','Inte smutsig','Ett djur','Helt ny','Blöt','Kan en nytvättad handduk vara flera år gammal?','Först är ren ett djur. Sedan beskriver ordet hur handduken är. Den kan vara gammal och torr och ändå vara ren.'],
 [1,2,'Siri skriver sista bokstaven i varje ord på en lapp. Hon ser HUS, SKO och PIL i den ordningen. Vad står det på lappen?','SOL','HSP','SOP','LOS','Börja med den sista bokstaven i HUS.','HUS slutar på S, SKO på O och PIL på L. Läs slutbokstäverna i samma ordning som orden.'],
 [1,2,'I vilket ord står ett A precis i mitten, med lika många bokstäver på båda sidor?','GLASS','ANKOR','STARKA','SKATTEN','Stryk en bokstav från varje kant tills du når mitten.','GLASS har GL före A och SS efter A. Båda sidor har två bokstäver. I SKATTEN är det första T som står i mitten.'],
 [1,2,'Vilket ord kan stå både efter SOL och före BUKETT så att du får två ord som har med blommor att göra?','ROS','HATT','STOL','LJUS','Prova att göra en blomma av solen först.','En SOLROS är en blomma och en ROSBUKETT består av rosor. Solhatt är också en blomma, men hattbukett passar inte.'],
 [2,0,'På en skylt står det ”Här arbetar en sjuk gymnast”. Gymnasten är frisk och hjälper folk med onda knän. Vilka ord borde skrivas ihop för att få ett yrke?','Sjuk och gymnast','En och sjuk','Här och arbetar','Arbetar och en','Kläm ihop två av orden och se om du känner igen yrket.','En sjuk gymnast är en gymnast som är sjuk. En sjukgymnast hjälper människor att träna och må bättre. Ett litet mellanrum kan ändra hela betydelsen.'],
 [2,0,'Någon har målat RÅTTA på buren. En av bokstäverna trillar ner och plötsligt står det ett tal på skylten. Vilket?','8','3','12','2','Skriv svaren med bokstäver inne i huvudet.','Tar du bort R står det ÅTTA. Knepet är att se talen som ord.'],
 [2,0,'Planen var att måla om planen på skolgården. Vilken plan kan målaren springa omkring på?','Den andra','Den första','Båda','Ingen','Ersätt ett av orden med ”idén”.','Idén var att måla om planen. Det första ordet beskriver en avsikt. Det andra kan vara en spelplan.'],
 [2,0,'En robot följer receptet ”Ta bort alla S”. Vad blir kvar av ordet SKRATTSALVA?','KRATTALVA','KRATTSALVA','SKRATTALVA','KRATALVA','Det är lätt att glömma ett S eller ta med ett extra T.','Ta bort S i början och S efter de båda T. Läs resten i ordning. KRATT och ALVA blir KRATTALVA, ett rätt bra namn på en trädgårdsälva.'],
 [2,1,'Familjen har köpt korv. Kim ropar ”Nu grillar vi pappa!” Efter vilket ord behövs ett kommatecken för att pappa ska våga komma ut?','vi','Nu','grillar','pappa','Pappa ska höra att det är honom Kim pratar med.','”Nu grillar vi, pappa!” Kommatecknet visar att Kim tilltalar pappa. Utan paus låter det som om pappa ska hamna på grillen.'],
 [2,1,'En fågel på fyra bokstäver gömmer sig över en ordgräns i ”På rasten kan du vara ute.” Vilken fågel?','Duva','Kråka','Trut','Svan','Läs utan mellanrum från ordet ”du”.','DU ligger direkt före VA i VARA. När mellanrummet försvinner flyger en DUVA fram.'],
 [2,1,'I ”Lina jagar Ali som jagar katten som jagar en mus” gör alla sitt bästa. Vem blir jagad av någon som själv blir jagad av Lina?','Katten','Ali','Lina','Musen','Följ kedjan ett steg i taget. Börja med Lina.','Lina jagar Ali. Frågan gäller den som Ali i sin tur jagar. Följ två steg från Lina så hamnar du hos katten.'],
 [2,1,'En kodmaskin tar varannan bokstav från och med den andra. Vad får du om du matar in ASBPCODRET?','SPORT','SPORE','SPOT','SORBET','Stryk bokstav 1, 3, 5 och så vidare.','På platserna 2, 4, 6, 8 och 10 står S, P, O, R och T. Kontrollera att svaret är hälften så långt som det du matade in.'],
 [2,2,'ETT, TVÅ, TRE, FYRA, FEM står i kön till en hiss. Den med flest bokstäver åker först. De andra åker i bokstavsordning. Vem åker trea?','FEM','TRE','TVÅ','ETT','Plocka bort det längsta ordet. Vem kommer tvåa bland de fyra som är kvar?','FYRA har fyra bokstäver och åker först. Resten sorteras ETT, FEM, TRE, TVÅ. FEM får den tredje turen.'],
 [2,2,'Du får byta ut en enda bokstav i VÄSKA och sedan blanda om bokstäverna. Vilket ord kan du få?','KVAST','VÄXLA','VÄRLD','KASSA','Stryk alla bokstäver som finns i båda orden. Du ska ha en kvar i varje.','VÄSKA och KVAST har V, S, K och A gemensamt. Byt ut Ä mot T och flytta om bokstäverna.'],
 [2,2,'I vilken mening används ordet ”får” på tre olika sätt, som djur, som tillåtelse och som att ta emot något?','Vårt får får vila och får hö.','Tre får får hö.','Jag får klappa två får.','Två får och tre får får mat.','Byt ut ett ”får” mot ”har lov att” och ett annat mot ”tar emot”.','Vårt djur har lov att vila och tar emot hö. Tre olika betydelser får plats i samma mening.'],
 [2,2,'Jag står en gång i SKRATT, två gånger i SKATTEKISTA och inte alls i KAKA. Vilken bokstav är jag?','S','T','K','A','Kontrollera hela ordet SKATTEKISTA. En bokstav kan dyka upp långt från sin tvilling.','S finns först i SKRATT och både först och nära slutet i SKATTEKISTA. I KAKA saknas S.'],

 [3,0,'Frukthandlaren har uppfunnit BANANANAS. Hur många gånger kan du läsa ANA från vänster till höger? Samma bokstav får användas flera gånger.','3','2','4','1','Starta ett nytt försök vid varje A.','ANA börjar på plats 2, 4 och 6. Slutet på ett ANA kan vara början på nästa. Det sista A följs bara av S.'],
 [3,0,'Vilket förnamn kan man läsa i ett enda svep inuti MINERALVATTEN, utan att hoppa över eller flytta en bokstav?','Alva','Malin','Vera','Elva','Titta där de två delarna av ordet möts.','Dela upp det som MINER, ALVA och TTEN. När man ser ett välbekant ord är det lätt att missa gränsen mitt i namnet.'],
 [3,0,'”Den som inte ogillar lakrits får gå in.” Vilken person släpper vakten in om regeln följs exakt?','Den som är likgiltig','Den som avskyr lakrits','Den som hatar lakrits','Den som ogillar lakrits lite','Fundera på den som varken gillar eller ogillar lakrits.','Att inte ogilla något kräver inte att man älskar det. Personen utan åsikt uppfyller villkoret. De andra ogillar lakrits i olika grad.'],
 [3,0,'Januari till december har samlats till årsmöte. De ropas upp i svensk bokstavsordning. Vilken månad får vänta allra längst?','September','December','Oktober','November','Strunta i årstiderna. Vilken begynnelsebokstav ligger sist i alfabetet bland månaderna?','September börjar på S. Ingen annan månad på svenska har en senare begynnelsebokstav.'],
 [3,1,'I ”Sju sjösjuka sjömän styr skeppet” byts varje SJ ut mot X. Stora och små bokstäver räknas lika. Hur många X får den nya meningen?','4','3','5','6','Titta både i början och mitt i orden.','Sju ger ett X, sjösjuka ger två och sjömän ger ett. S i styr och SK i skeppet saknar ett J direkt efter S.'],
 [3,1,'På ett språk betyder ”lur” ost, ”talur” ostbutik och ”tami” glassbutik. Delarna används likadant varje gång. Vad blir en butik som säljer butiker?','tata','lurlur','mitami','talurmi','Vilken del betyder butik, oavsett vad som säljs?','Ta står för butik och följs av varan. Om varan i sin tur är en butik får vi ta följt av ta.'],
 [3,1,'I ett korsord ska STORM skrivas vågrätt och MOROT lodrätt. Hur många olika par av bokstavsplatser kan bilda krysset, även om samma bokstav återkommer?','5','3','4','6','Skriv upp varje bokstav i STORM och räkna hur många platser den kan möta i MOROT.','M, R och T ger varsin möjlighet. O kan möta två olika O i MOROT. Det ger sammanlagt fem.'],
 [3,1,'I meningen ”Jag såg tjuven med kikaren” vet vi inte vem som hade kikaren. Vilken omskrivning gör det entydigt att den var tjuvens?','Jag såg tjuven som ägde kikaren.','Med kikaren såg jag tjuven.','Jag såg tjuven genom kikaren.','Jag såg en kikare och en tjuv.','Leta efter en mening där ägaren uttryckligen pekas ut.','”Som ägde kikaren” syftar på tjuven. Att berätta vem som använde en kikare säger inget säkert om vem som ägde den.'],
 [3,2,'En skrivare börjar med HALLON och gör samma sak om och om igen. Sista bokstaven flyttas längst fram. Direkt efter det byter de två första plats. Vilken bokstav står först efter 50 omgångar?','H','N','A','L','Testa en enda omgång och följ ursprungliga första bokstaven.','HALLON blir NHALLO och sedan HNALLO. Första bokstaven flyttas till plats två och direkt tillbaka vid varje omgång. Därför står H alltid först.'],
 [3,2,'Radera varje intilliggande par av likadana bokstäver i ABBAKATTACK. Fortsätt tills inget mer går att radera. Vad blir kvar?','KCK','KACK','KAACK','ABBAKCK','När ett par försvinner kan två nya grannar bli ett par.','BB försvinner och de båda A i ABBA möts och försvinner. KATTACK blir KAACK när TT försvinner. Radera AA så återstår KCK.'],
 [3,2,'Vilket påstående om den här korta meningen stämmer? ”Den här meningen har sex ord.”','Det sjätte ordet har tre bokstäver','Det femte ordet har fem bokstäver','Det finns sju ord','Precis två ord börjar på m','Numrera orden i citatet. Kontrollera sedan varje påstående i lugn och ro.','Orden är Den, här, meningen, har, sex, ord. Det sjätte ordet är ”ord”, som har tre bokstäver.'],
 [3,2,'En skylt har texten BOK. Du får lägga till exakt två A, var du vill. Hur många olika texter med fem bokstäver kan du få om B, O och K står kvar i samma ordning?','10','8','12','16','Prova först att lägga båda A i samma lucka. Räkna sedan hur många sätt det finns att välja två olika luckor.','Det finns fyra luckor, även före B och efter K. Två A i samma lucka ger fyra sätt. Två olika luckor ger sex par. Totalt 4 + 6 = 10.']
]);
;

// stories
// Egna id:n så att äldre sparade spel och omgångar kan hitta rätt fråga.
(() => {
  function series(cat, level, rows) {
    addQuestions(rows.map(([stage, q, right, b, c, d, hint, why], i) => ({
      id: 'ny' + cat + '-' + level + '-' + String(i + 1).padStart(2, '0'),
      cat, level, stage, q, a: [right, b, c, d], hint, why
    })));
  }

  series('gata', 1, [
    [0, 'När jag blir varm i grytan hoppar jag högt. Jag landar i en vit puffig kostym och hamnar ofta på bio. Vad blev jag?',
      'Ett popcorn', 'En köttbulle', 'En isglass', 'En potatis',
      'Före hoppet är jag ett litet gult majskorn.',
      'Ett majskorn av rätt sort spricker när det hettas upp. Det vita inuti puffar ut. Popp!'],
    [0, 'Jag har randig pyjamas på mig mitt på dagen. Jag är släkt med hästen men kom till kalaset utan ryttare. Vem är jag?',
      'En zebra', 'En tiger', 'En åsna', 'En get',
      'En ledtråd handlar om pälsen och en om familjen. Båda ska passa.',
      'En tiger har ränder och en åsna är släkt med hästen. Zebran prickar in båda ledtrådarna.'],
    [0, 'Jag har håret i ena änden. Doppa frisyren i blått så målar jag ett hav. Vad har du i handen?',
      'En pensel', 'En krita', 'En linjal', 'En kam',
      'Tänk på vilket verktyg som får skölja håret när du byter färg.',
      'Penselns strån fungerar som en liten frisyr. De fångar upp färg och lämnar den på papperet.'],
    [0, 'Mina passagerare sitter i varsin ände. När den ena åker upp får den andra gräs under skorna. Vad är jag?',
      'En gungbräda', 'En karusell', 'En rutschkana', 'En sparkcykel',
      'Jag vickar runt ett stöd i mitten.',
      'På en gungbräda rör sig ändarna åt olika håll. När ena änden går ner följer den andra med upp.'],
    [1, 'Jag har ett rum bara för tummen. De andra fyra får sova ihop. Vem är jag?',
      'En tumvante', 'En fingervante', 'En socka', 'En mössa',
      'Hur många små rum finns det i en fingervante?',
      'I en fingervante får varje finger ett eget rum. I en tumvante finns bara två rum för hela handen.'],
    [1, 'Jag får skjuts i ett hörn hela vägen till din mormor. När jag kommer fram sitter jag fast på kuvertet. Vem är jag?',
      'Ett frimärke', 'Ett vykort', 'Ett suddgummi', 'En brevlåda',
      'Du sätter dit mig för att visa att resan med posten är betald.',
      'Frimärket sitter ofta i kuvertets övre högra hörn. Det följer med brevet hela vägen.'],
    [1, 'Jag bär huset på ryggen och lämnar en blank väg bakom mig. Jag har inga ben men glider fram på en enda fot. Vem är jag?',
      'En snigel med skal', 'En sköldpadda', 'En mask', 'En igelkott',
      'Efter regn kanske du ser mitt hus bland bladen. Det ser ut som en spiral.',
      'En snigel med skal kallas också snäcka. Huset följer med när den kryper. Den breda undersidan kallas fot och lämnar ett spår av slem.'],
    [2, 'Jag slukar smulor under bordet. Min långa snabel kan rycka till när den hittar en strumpa. Varför låter det så i köket?',
      'Någon dammsuger', 'Någon diskar', 'Hunden äter', 'Brödet rostas',
      'Vad kan suga upp både luft och smulor genom ett rör?',
      'Snabeln är dammsugarens slang. Luften drar med sig smulorna. En strumpa kan fastna i munstycket.'],
    [2, 'Två kompisar följs åt genom papperet. De har varsitt öga att stoppa ett finger i. När de kramas går papperet itu. Vad använder jag?',
      'En sax', 'En häftapparat', 'En hålslagare', 'En gaffel',
      'Vilket redskap öppnar och stänger du med fingrarna i två ringar?',
      'Ögonen är hålen i saxens handtag. När du för ihop handtagen klipper de två bladen i papperet.'],
    [2, 'Jag satt på dina byxor, mitt på knät. Du sydde ihop mig och vips var jag borta. När du halkade på gruset kom jag tillbaka. Vad är jag?',
      'Ett hål', 'En ficka', 'En knapp', 'En fläck',
      'Tänk på vad som saknas när du ser huden genom byxorna.',
      'Ett hål är en öppning i tyget. När kanterna sys ihop försvinner öppningen. Grus kan nöta upp en ny.']
  ]);

  series('gata', 2, [
    [0, 'Jag har en hel stad i fickan. Alla gator ligger rätt men inga bilar tutar och jag kan vika en sjö på mitten. Vad har jag?',
      'En papperskarta', 'En tågbiljett', 'En bilnyckel', 'En kompass',
      'På vad kan en mil i verkligheten bli en centimeter?',
      'En karta visar staden i liten skala. Sjön är ritad på papperet, så den går lika bra att vika som resten.'],
    [0, 'Jag får hela familjen att leta mellan soffkuddarna. När de hittar mig kan de tysta TV:n med ett enda tryck. Vem har alla knappar?',
      'Fjärrkontrollen', 'Soffbordet', 'Popcornskålen', 'Högtalarkabeln',
      'Jag kan också byta kanal från andra sidan rummet.',
      'Fjärrkontrollen skickar signaler till TV:n. En knapp stänger av ljudet utan att någon behöver resa sig.'],
    [0, 'När luften står still hänger jag och slokar på min stång. Så fort det blåser pekar jag ut vindens väg för piloterna. Vad är jag?',
      'En vindstrut', 'En fallskärm', 'En vindruta', 'En flygplansvinge',
      'Tänk dig en lång, randig strumpa som sitter på en stång och är öppen i båda ändar.',
      'Vinden blåser in i den breda änden av en vindstrut. Den smala änden sträcks ut åt det håll luften rör sig.'],
    [1, 'Jag går med i soppan klädd i små vita kristaller. Efter ett varv med sleven kan du smaka mig men inte fiska upp mig. Vem är jag?',
      'Salt', 'Ris', 'Grädde', 'Kokosflingor',
      'Finns de vita kornen kvar som korn när du rör om i varmt vatten?',
      'Saltet löser sig i vätskan. Det är fortfarande kvar i soppan, men kornen är borta. Ris och kokos går att fånga i en sil.'],
    [1, 'Jag snurrar på en lastbil med sten, vatten och cement i magen. Min gröt måste hällas ut innan den stelnar. Vad är det för gröt?',
      'Betong', 'Grus', 'Asfalt', 'Mjöl',
      'På bygget ska blandningen hällas i en form och bli hård.',
      'Betong blandas av bland annat sten, cement och vatten. Den körs ofta i en roterande trumma och hårdnar efter gjutningen.'],
    [1, 'Du ser mig på kylskåpet. Jag håller fast en teckning utan tejp. På en glasruta trillar både jag och teckningen ner. Vad är jag?',
      'En magnet', 'En sugpropp', 'Ett klistermärke', 'En klädnypa',
      'Tänk på vad det är för skillnad på en dörr av stål och en ruta av glas.',
      'En magnet dras mot många sorters stål, även med ett papper emellan. Glas drar inte till sig magneten på det sättet.'],
    [1, 'När jag ljuder vill laget som ligger under att jag ska vänta lite till. Laget som leder har längtat efter mig. Vad hörs över planen?',
      'Slutsignalen', 'Bollen', 'En målvakt', 'En repris',
      'Man behöver inte kunna se mig för att veta att jag kom.',
      'Slutsignalen gör att laget som ligger under inte längre kan komma ikapp. För laget som leder betyder den seger!'],
    [2, 'En elev säger ”nu” och genast har jag bytt namn till ”då”. Hur mycket du än skyndar dig kan du aldrig stanna kvar i mig. Vad är jag?',
      'Ögonblicket', 'Klassrummet', 'Framtiden', 'En sovmorgon',
      'Fundera på vad som precis hann passera medan du läste meningen.',
      'När eleven sa ”nu” pekade ordet på ett särskilt ögonblick. När ordet är färdigsagt ligger just det ögonblicket redan i det förflutna.'],
    [2, 'Hemma drar du för mig för att grannarna inte ska se. På teatern drar man undan mig för att alla ska se. Vad kallas jag hemma?',
      'En gardin', 'En matta', 'En vägg', 'En scen',
      'Jag brukar vara sydd av tyg och hänga framför något.',
      'Gardinen täcker fönstret. På teatern heter den stora gardinen framför scenen ridå. Samma knep kan gömma eller visa något.'],
    [2, 'Jag kan bli alldeles förstörd av en enda applåd. När sista ekot dött ut kan jag vara tillbaka. Vad var det som låg över den tomma salen?',
      'Tystnad', 'Mörker', 'Damm', 'Dimma',
      'Lägg märke till vad som förändras för öronen när någon klappar.',
      'Det räcker med ett enda ljud för att bryta tystnaden. När inget längre hörs i salen är det tyst igen.']
  ]);

  series('gata', 3, [
    [0, 'Fotografen säger att de två stålskenorna håller exakt samma avstånd hela vägen. På bilden närmar de sig ändå varandra ju längre bort de kommer. Vad lurar ögat?',
      'Perspektivet', 'En kurva', 'Rost på rälsen', 'En tunnel',
      'Föreställ dig en vän som står bredvid dig och sedan går långt bort. Vad händer med storleken på bilden?',
      'Avstånd långt bort tar mindre plats på fotot. Därför ser gapet mellan två parallella räler ut att krympa mot horisonten.'],
    [0, 'Jag kan vara självklar för en gitarrist och riktigt otrevlig i ett mejl. En målare kan få mig ljusare genom att blanda i vitt. Vad är jag?',
      'En ton', 'En sträng', 'En takt', 'En pensel',
      'Hur beskriver du sättet någon uttrycker sig på när orden låter sura?',
      'Gitarren ger en ton. En otrevlig ton hörs i hur man skriver. Målaren arbetar med färgtoner.'],
    [0, 'Mellan två dagar i min almanacka ligger ett helt år. Dagarna heter båda 15 maj. Hur kan båda vara söndagar om de ligger precis 52 veckor från varandra?',
      'Det går inte', 'Det är skottår', 'Året börjar på en söndag', 'Maj har 31 dagar',
      'Räkna hur många dygn du får av 52 gånger sju. Räcker de till ett helt år?',
      '52 veckor är 364 dygn. Från 15 maj till nästa 15 maj går 365 eller 366 dygn. Veckodagen flyttar sig därför ett eller två steg.'],
    [1, 'Det klirrar och alla tittar på filmen. Skärvorna från golvet hoppar upp på bordet, hittar varandra och blir en vas. Vilket enda knep räcker om filmen visar en riktig olycka?',
      'Spela baklänges', 'Spegla bilden', 'Öka hastigheten', 'Byt till svartvitt',
      'Vilken ändring gör att det sista som hände visas först?',
      'När filmen spelas baklänges blir fallet ett hopp uppåt och ögonblicket då vasen sprack blir ögonblicket då den blir hel.'],
    [1, 'Jag kan vara lika lång som tonen bredvid mig. Musikern måste följa mig exakt, men om jag hörs har något gått snett. Vad är jag på notbladet?',
      'En paus', 'En baston', 'Ett ackord', 'En trumvirvel',
      'Även ett ögonblick utan ljud kan ha en bestämd längd i musik.',
      'Ett paustecken talar om hur länge en musiker ska vara tyst. Ett ackord och en trumvirvel ska däremot låta.'],
    [1, 'Jag är en rund pannkaka, 20 cm rakt över. Med ett enda snitt genom mitten får jag dubbelt så många delar. Hur mycket längre blev alla kanter ihop?',
      '40 cm', '20 cm', '10 cm', '0 cm',
      'Följ kanten på båda halvorna med fingret. Var får du gå två gånger?',
      'Hela rundningen finns kvar. Dessutom får varje halva en ny rak kant på 20 cm. Det blir 20 + 20 = 40 cm mer kant att ringla sylt på.'],
    [1, 'Jag kan ställas in utan att något avbokas. När jag blir fel får hela familjen röda näsor och snön på bilden blir rosa. Vad justerar fotografen?',
      'Färgbalansen', 'Självutlösaren', 'Minneskortet', 'Stativets höjd',
      'Tänk på vilket reglage som kan få ett vitt papper att se rosa ut.',
      'Att ställa in kan betyda att justera. Om färgbalansen drar för mycket åt rött får också saker som borde vara vita en röd ton.'],
    [2, 'I förrgår var jag 14. Nästa år fyller jag 17. Båda påståendena stämmer och vi räknar vanliga kalenderår. Vilket datum är det i dag?',
      '1 januari', '31 december', '29 februari', '1 juli',
      'Kan både en födelsedag och ett årsskifte ha hunnit passera sedan i förrgår?',
      'Jag var 14 den 30 december. I går, på nyårsafton, fyllde jag 15. Senare i år fyller jag 16 och nästa nyårsafton därefter blir jag 17.'],
    [2, 'Jag är en cirkel som cyklar. En prick på min kant är för ett ögonblick helt stilla mot vägen, trots att cykeln rullar framåt utan att slira. Var är pricken just då?',
      'Längst ner', 'Längst upp', 'Längst fram', 'Längst bak',
      'Var på däcket skulle du märka det om gummit gled mot vägen?',
      'Gummit precis där däcket möter marken får inte glida. Där tar hjulets rörelse bakåt runt navet ut cykelns fart framåt för ett kort ögonblick.'],
    [2, 'I spegeln ser mina visare ut att visa 8.20 på en vanlig urtavla med tolv timmar. Tolvan är överst i spegeln också. Vilken tid visar jag egentligen?',
      '3.40', '4.20', '4.40', '3.20',
      'Höger och vänster byter plats. Räkna hur långt det är från 8.20 till tolvslaget.',
      'Från 8.20 är det tre timmar och fyrtio minuter fram till 12. När du spegelvänder går du lika långt från 12 åt andra hållet. Då visar klockan 3.40.']
  ]);

  series('deckare', 1, [
    [0, 'Bara blått och gult ihop blir grönt i ankfabriken. Någon hällde en färg i det gula badet. Nu är ankorna gröna! Vad hällde busen i?',
      'Blå', 'Gul', 'Röd', 'Vit',
      'Läs receptet på grönt och kolla vilken färg som redan fanns i badet.',
      'Det gula fanns där från början. Då är det blått som saknas för att få grönt.'],
    [0, 'Tårtan hade fyra ljus med bokstäverna A, B, C och D. Nu syns bara D, C och A. Vilket ljus har tjuven tagit?',
      'B', 'D', 'C', 'A',
      'Bry dig inte om ordningen. Leta efter en bokstav i taget på det andra fotot.',
      'A gömmer sig sist, C i mitten och D först. Bara B saknas på det andra fotot.'],
    [0, 'En robothund smet genom en lucka. Den är stel som en pinne och får bara plats om den är lägre än 20 cm. Vem smet?',
      'Mys, 18 cm', 'Bus, 21 cm', 'Pip, 24 cm', 'Puss, 30 cm',
      'Jämför höjderna med 20. Vilket tal är mindre?',
      'Mys har två centimeter till godo. Alla de andra är högre än hålet.'],
    [0, 'Glufs åt sex bullar i smyg och ritade ett X per bulle. Måndag XX, tisdag X, onsdag XXX. När åt Glufs hälften av alla sex?',
      'På onsdagen', 'På måndagen', 'På tisdagen', 'Ingen av dagarna',
      'Dela sex bullar lika i två högar. Hur många X letar du efter?',
      'Hälften av sex är tre. Bara onsdagen har tre X.'],
    [1, 'En krokodil skickar sitt hemliga rop tre gånger i rad. Du hör PIP PIP POFF PIP PIP POFF PIP PIP POFF. Vilket är ett helt rop?',
      'PIP PIP POFF', 'PIP POFF PIP', 'PIP POFF', 'PIP PIP',
      'Räkna alla ljud och dela dem i tre lika stora grupper från början.',
      'Nio ljud delat på tre rop ger tre ljud i varje. De tre första ljuden är PIP PIP POFF, och sedan kommer samma rop två gånger till.'],
    [1, 'En låda har bara ost, två har bara kulor. Musen skakar dem i tur och ordning. Det rasslar, rasslar och blir tyst. Bara kulor kan rassla. Var är osten?',
      'I den tredje', 'I den första', 'I den andra', 'Det går inte att veta',
      'Vad vet du om båda lådorna som låter?',
      'Lådorna som rasslar innehåller kulor. De kan då inte innehålla ost. Kvar finns den tysta lådan.'],
    [1, 'Ett troll stal en toffel från tre par. Kvar i hallen ligger två blå, en röd och två gula. Varje par hade en enda färg. Vilken färg tog trollet?',
      'Röd', 'Gul', 'Blå', 'Det går inte att veta',
      'Para ihop tofflor som har samma färg. Vilken är ensam?',
      'Båda blå och båda gula är kvar. Den röda saknar sin kompis, så trollet har en röd toffel.'],
    [2, 'I spökhissen går sol upp två våningar och måne ner en. En tjuv började på våning 3 och tryckte sol, måne, sol. Var klev hon av?',
      'Våning 6', 'Våning 4', 'Våning 5', 'Våning 7',
      'Börja på tre och säg våningen högt efter varje knapptryck.',
      'Första solen tar dig från 3 till 5. Månen tar dig till 4 och nästa sol tar dig till 6.'],
    [2, 'Bävern hade två åror, en hink och tre nötter. Någon snodde en sak. Nu har bävern lika många nötter som åror. Vad är borta?',
      'En nöt', 'En åra', 'En hink', 'Det går inte att veta',
      'Vilken av de två olika stora högarna måste bli mindre för att de ska bli lika?',
      'Om en nöt försvinner blir två nötter kvar till två åror. Försvinner en åra blir skillnaden större. Hinken ändrar inget av antalen.'],
    [2, 'Två vakter står på var sida om en hemlig dörr. Alla har stövlar på båda fötterna. Du ser bara stövlarna i dimman. Hur många ser du?',
      '8', '4', '6', '12',
      'Räkna först alla vakter. Dörren har en vänster sida och en höger sida.',
      'Två vakter till vänster och två till höger blir fyra vakter. Fyra par stövlar betyder åtta stövlar.']
  ]);

  series('deckare', 2, [
    [0, 'Det sitter ett spöke i bokhyllan. Det äter alla böcker vars titel börjar och slutar på samma bokstav. Vilken bok försvinner i natt?',
      'Nattågen', 'Rymdkatten', 'Dimmornas ö', 'Den lilla ladan',
      'Läs bara första och sista bokstaven i varje titel. Stor eller liten bokstav spelar ingen roll.',
      'Nattågen börjar med N och slutar med n. De tre andra har olika bokstäver i ändarna.'],
    [0, 'Piratens rep var 14 meter. Någon klippte det i tre bitar. En på 3 meter satt kvar vid båten och en på 4 meter låg på bryggan. Hur lång bit tog tjuven?',
      '7 meter', '6 meter', '10 meter', '11 meter',
      'Räkna ihop vad piraten redan har hittat.',
      'De två hittade bitarna blir 3 + 4 = 7 meter. Av de 14 metrarna saknas då 7 meter.'],
    [0, 'Larmet går så fort tavlan lyfts eller golvet vidrörs. Tavlan hänger precis vid ett öppet fönster. Vad kan en tjuv utanför göra utan att larmet går?',
      'Rita på ramen', 'Lyfta med ett snöre', 'Krypa på golvet', 'Lyfta med vantar',
      'Den som klarade sig måste ha undvikit båda sakerna som får larmet att gå.',
      'En hand genom fönstret kan nå ramen utan att lyfta tavlan eller nudda golvet. Vantar och snören hjälper inte om tavlan ändå lyfts.'],
    [1, 'Någon skrev HEJ på insidan av en immig ruta. Du står utanför och tittar rakt mot samma text. Vilken bokstav ser du längst till vänster från ditt håll?',
      'Ett spegelvänt J', 'Ett H', 'Ett spegelvänt E', 'Ett vanligt J',
      'Tänk dig att du håller upp en lapp av genomskinlig plast och går runt till baksidan.',
      'Från andra sidan byter höger och vänster plats. J hamnar först, och själva bokstaven blir också spegelvänd.'],
    [1, 'Spökets nyckel syns i varenda ruta från ruta 8 till och med ruta 15 på filmen. I hur många bildrutor syns nyckeln?',
      '8', '7', '6', '9',
      'Om nyckeln bara syntes i rutorna 8 och 9 skulle det bli två rutor. Hur många fler finns fram till 15?',
      'Räkna även den första rutan. Från 8 till 15 är det sju steg men åtta rutor.'],
    [1, 'En drake stal några ägg ur en korg med tolv. Sedan lade en höna tre nya. Nu är vart och ett av de nio äggen märkt med en stjärna. Hur många ägg stal draken?',
      '6', '3', '4', '9',
      'Föreställ dig korgen precis innan hönan lade sina ägg.',
      'Av de nio äggen är tre nya. Efter stölden fanns alltså sex kvar. Draken tog 12 − 6 = 6 ägg. Stjärnorna är ett villospår.'],
    [1, 'Vakten ser dörr 14, 11 och 8 i en korridor med samma hopp mellan alla nummer. Bakom andra dörren efter 8 skrattar någon. Vilket nummer?',
      '2', '5', '6', '14',
      'Hur mycket minskar numret för varje dörr? Gör det två gånger till.',
      'Från 14 till 11 och från 11 till 8 är det minus tre. Första dörren efter 8 är 5 och den andra är 2.'],
    [2, 'Två vittnen såg ett mynt gömmas i en ask. Ett säger ”Röd eller blå ask”. Det andra säger ”Blå eller vit ask”. Båda har rätt. Var är myntet?',
      'I den blå', 'I den röda', 'I den vita', 'Det går inte att veta',
      'Leta efter en färg som överlever båda tipsen.',
      'Första tipset utesluter vit och andra tipset utesluter röd. Den blå asken är den enda som passar in på båda.'],
    [2, 'Tre troll delar på ett byte. Rut får dubbelt så många mynt som Bo. Lo får ett mer än Bo. Det finns 13 mynt och inga blir över. Hur många får Rut?',
      '6', '3', '4', '8',
      'Lägg undan Los extra mynt. Hur många lika stora högar behöver ni nu om Rut ska ha två högar?',
      'Utan extramyntet finns 12 mynt för fyra lika högar. Varje hög har 3 mynt. Rut får två högar, alltså 6. Bo får 3 och Lo får 4.'],
    [2, 'Spionens tåg går A → B → C → D. Hon åker minst två sträckor, till exempel A till C. Hur många olika resor kan hon ha gjort på tåget?',
      '3', '2', '4', '6',
      'Undersök en startplats i taget. Från A måste du åka minst till C.',
      'Från A går det att åka till C eller D. Från B går det bara att åka till D. Från C är det för nära till slutet. Totalt finns tre resor.']
  ]);

  series('deckare', 3, [
    [0, 'Tjuven bytte ut tre av sex likadana guldtackor mot kopior. Varje kopia väger hälften av en äkta tacka. Nu väger alla sex ihop 18 kg. Vad väger en äkta?',
      '4 kg', '2 kg', '3 kg', '6 kg',
      'Byt i tanken ut varje äkta tacka mot två kopior. Hur många kopior motsvarar hela vikten?',
      'Tre äkta motsvarar sex kopior. Med de tre falska blir det nio kopiors vikt. Varje kopia väger 18 ÷ 9 = 2 kg och en äkta tacka väger 4 kg.'],
    [0, 'Av alla biljetter i kuvertet är en falsk. Äkta biljetter kostar 8 eller 12 kr styck. Priserna på alla biljetter blir 99 kr ihop. Vilket pris kan den falska ha?',
      '7 kr', '5 kr', '10 kr', '13 kr',
      'Både 8 och 12 går att dela med fyra. Vad måste då gälla för summan utan den falska biljetten?',
      'Tar du bort 7 återstår 92, som är delbart med fyra. Till exempel blir tio åttor och en tolva 92. Inget annat val ger en summa delbar med fyra.'],
    [0, 'En museikamera tar en bild var tionde sekund. Mellan bilderna från 18.00.20 och 18.00.50 har tjuven raderat alla foton. Hur många raderades?',
      '2', '1', '3', '4',
      'Skriv ut sekunderna för varje foto och stryk de två som detektiven redan har.',
      'Bilderna vid 20 och 50 sekunder finns kvar. Bara bilderna vid 30 och 40 sekunder saknas.'],
    [1, 'En spion startar på svart på ett schackbräde. Hon tar sju steg, en ruta i taget, aldrig på snedden. Hon får gå tillbaka. Vad är säkert om slutrutan?',
      'Den är vit', 'Den är svart', 'Den är i ett hörn', 'Den gränsar till starten',
      'Lägg märke till vad varje tillåtet steg gör med rutans färg.',
      'Varje steg byter färg. Efter två steg är hon på svart igen. Sex steg ger tre sådana par, och det sjunde måste gå till en vit ruta.'],
    [1, 'Två spioner hann läsa varsin bit av ett lösenord. En såg KATT, den andra ATTEN. Bitarna får överlappa. Hur kort kan lösenordet vara?',
      '6 tecken', '5 tecken', '7 tecken', '9 tecken',
      'Kan slutet på den ena texten användas en gång till som början på den andra?',
      'De tre bokstäverna ATT kan delas av båda delarna. KATTEN har då sex tecken och rymmer båda. Fem skulle kräva att KATT redan fanns i ATTEN.'],
    [1, 'Sex ark vikta ihop och häftade i mitten ger en tidning med sidorna 1–24, omslag inräknat. Arket med sidan 5 är stulet. Vilken sida saknas också?',
      '20', '4', '18', '22',
      'Yttersta arket har sidorna 1, 2, 23 och 24. Arbeta dig inåt ett ark i taget.',
      'Nästa ark har 3, 4, 21 och 22. Arket därpå har 5, 6, 19 och 20. Det är alltså sidan 20 som saknas bland alternativen.'],
    [1, 'Flyktbilen körde 30 km på en halvtimme med ett stopp på tio minuter inräknat. Fartgränsen var 80 km/h hela vägen. Vad vet du säkert?',
      'Bilen överskred 80', 'Toppen var exakt 90', 'Bilen höll fartgränsen', 'Bilen nådde 120',
      'Hur lång tid var bilen i rörelse? Räkna sedan ut snittfarten under just den tiden.',
      'Bilen rullade i tjugo minuter, en tredjedels timme. För att hinna 30 km måste den då hålla 90 km/h i snitt när den rör sig. Någon gång måste den alltså över 80.'],
    [2, 'En av sex skurkar vet en hemlighet. Den som vet får ringa en ny person i minuten. Ett samtal tar en hel minut. Hur fort kan alla sex veta?',
      '3 minuter', '2 minuter', '4 minuter', '5 minuter',
      'Vilka kan själva börja ringa när första minuten är över?',
      'Efter en minut vet två. Efter två minuter kan högst fyra veta. Under den tredje minuten räcker det att två av de fyra ringer de sista två.'],
    [2, 'Tre båtar rymmer 4, 5 och 6 personer. Två är fulla, en är exakt halvfull. Bara tjuvar är ombord. Hur många tjuvar kan det INTE vara i de tre båtarna ihop?',
      '11', '12', '13', 'Alla tre går',
      'Vilken båt går inte att fylla till exakt hälften med hela personer?',
      'Båten för fem kan inte vara halvfull. Med fyrabåten halvfull blir det 2 + 5 + 6 = 13 personer. Med sexbåten halvfull blir det 4 + 5 + 3 = 12. Aldrig 11.'],
    [2, 'I kuverten A, B, C och D ligger talen 1, 2, 3 och 4 i okänd ordning. A + B = C + D. A är dubbelt så stort som C men mindre än D. Vilket tal ligger i B?',
      '3', '1', '2', '4',
      'Alla fyra tal ger summan 10. Dela upp dem i två par med lika stor summa. Testa sedan vad dubbelt kan betyda.',
      'A är dubbelt så stort som C, alltså 2 eller 4. Men D ska vara större än A, så A måste vara 2. Båda paren ger summan 5. Därför är B lika med 5 − 2 = 3.']
  ]);
})();
;

// wordplay
// Varje rad har ett fast nummer, svårighetssteg, fråga, fyra svar, ledtråd och förklaring.
(() => {
  function block(cat,level,rows) {
    addQuestions(rows.map(([n,stage,q,a,hint,why])=>({
      id:'ny'+cat+'-'+level+'-'+String(n).padStart(2,'0'),cat,level,stage,q,a,hint,why
    })));
  }

  block('ordlek',1,[
    [1,0,'Avsluta rimmet! ”I dag fick vår gris en glass av krossad …”',
      ['is','saft','snö','mjölk'],
      'Dra ut på slutet av ordet gris. Vilket ord har samma slutljud?',
      'Gris och is rimmar. Saft blir också god glass, men lyssna på hur saft låter ihop med gris.'],
    [2,0,'Precis innan ridån går upp säger Vera att hon har fjärilar i magen. Vad menar hon?',
      ['Hon är pirrig','Hon är proppmätt','Hon är sömnig','Hon är förkyld'],
      'Tänk på hur det kan kännas när många ska titta på dig.',
      'När man är nervös eller förväntansfull kan det kittla i magen. Det känns nästan som små vingar som fladdrar.'],
    [3,0,'Rytmroboten klappar en gång för varje stavelse. BA-NAN ger två klappar. Hur många får KROKODIL?',
      ['3','2','4','8'],
      'Säg djurets namn riktigt långsamt och klappa med.',
      'KRO-KO-DIL. Tre ljudbitar ger tre klappar, fast ordet har hela åtta bokstäver.'],
    [4,1,'Jag ritar ett tak med två sneda streck som möts i toppen. Jag drar ett streck tvärs över mellan dem, halvvägs ner. Vilken stor bokstav ritade jag?',
      ['A','H','V','T'],
      'Följ spåret med fingret i luften.',
      'Taket blir ett uppochnervänt V. Strecket mellan takets sidor gör det till ett stort A.'],
    [5,1,'Djuren står i kedja. Varje djurnamn börjar på sista bokstaven i namnet före. Vem saknas i MÅS → SÄL → ? → APA?',
      ['LAMA','LEJON','KOALA','ÄLG'],
      'Grannarna ger dig varsin bokstav. Titta på både SÄL och APA.',
      'SÄL slutar på L och APA börjar på A. Vi behöver L först och A sist. LEJON klarar bara halva jobbet!'],
    [6,1,'Mellanslagstangenten har fastnat. På lappen står ”VEMÅTMINBULLE?” Hur många ord finns i frågan på lappen?',
      ['4','3','5','6'],
      'Läs frågan högt. Var skulle du lägga in små mellanrum?',
      'VEM / ÅT / MIN / BULLE blir fyra ord. Mellan dem behövs bara tre mellanrum.'],
    [7,1,'O-monstret byter ut alla vokaler mot O. En BIL blir en BOL. Vad blir en DRAKE?',
      ['DROKO','DROKE','DRAKO','DOROK'],
      'Lyssna efter de två ljuden i DRA och KE som du kan byta mot ett O.',
      'Vokalerna i DRAKE är A och E. Byt båda och låt D, R och K stå kvar. Då får du DROKO.'],
    [8,2,'På hittepåplaneten är en bananbil en bil gjord av banan. Vad är en bilbanan om samma regel gäller?',
      ['En banan av bilar','En bil av bananer','En bil för apor','En bana för bilar'],
      'Vilken del av ordet bananbil talar om vad prylen är?',
      'Läs sista delen först! En bananbil är en sorts bil. En bilbanan blir då en sorts banan, byggd av bilar.'],
    [9,2,'Du har en stämpel för varje bokstav. Varje stämpel får bara användas en gång. Vilket djur kan du skriva?',
      ['HÄST','ANKA','KANIN','LAMA'],
      'Se om någon bokstav behövs två gånger, även om den har andra bokstäver emellan.',
      'I HÄST är alla fyra bokstäverna olika. ANKA och LAMA behöver varsitt par A. I KANIN återkommer N.'],
    [10,2,'En studsig skrivare skriver varje bokstav två gånger. HEJ blir HHEEJJ. Vad skrev du om skrivaren spottade ut BBAALLLLOONNGG?',
      ['BALLONG','BALONG','BALLON','BALLONNG'],
      'Läs två bokstäver i taget. Räkna extra noga vid L.',
      'Dela upp i BB, AA, LL, LL, OO, NN, GG. Fyra L på papperet kommer från två tryck på L. Det blir BALLONG.']
  ]);

  block('ordlek',2,[
    [1,0,'Städaren skriver ”Köp 2L till handfatet”. Skriv ut siffran med bokstäver och låt L stå kvar precis efter. Vilket ord blir det?',
      ['Tvål','Två liter','Två lampor','Tvättlapp'],
      'Börja med att stava till talet mellan ett och tre.',
      '2 skrivs TVÅ. TVÅ följt av L blir TVÅL. Städaren har hittat ett sätt att spara två tecken!'],
    [2,0,'”Ella lånade ut sin cykel till Saga. Sedan hämtade Saga sin hjälm.” Vems hjälm hämtade Saga enligt texten?',
      ['Sagas','Ellas','Bådas','Det framgår inte'],
      'Vem är det som gör något i just den andra meningen?',
      'Ordet sin pekar tillbaka på den som gör något. Först är det Ella som lånar ut sin cykel. Sedan är det Saga som hämtar sin egen hjälm.'],
    [3,0,'En trollkarl byter plats på de första bokstäverna i RUND och HAND. Vilken sorts djur dyker upp i det första ordet?',
      ['Hund','Hare','Häst','Höna'],
      'Låt UND stå kvar. Vilken bokstav flyttar in framför?',
      'R och H byter plats. RUND blir HUND och HAND blir RAND. Plötsligt har trollkarlen både en hund och en rand!'],
    [4,1,'I ordtrappan ändrar du en enda bokstav per steg. Vilket ord passar på det tomma steget i BIL → ? → HÅL?',
      ['BÅL','BÅT','BAL','HÄL'],
      'Prova både att gå upp från BIL och att gå ner från HÅL.',
      'Byt I i BIL mot Å så får du BÅL. Byt sedan B mot H. BAL ligger också nära BIL men två bokstäver från HÅL.'],
    [5,1,'Flytta en enda bokstav från SKATT till AND. På första lappen ska du få ett husdjur och på andra lappen något på stranden. Vad står på andra lappen?',
      ['SAND','TAND','ANKA','LAND'],
      'Vilket husdjur kan bli kvar när en bokstav försvinner från skatten?',
      'Ta S från SKATT så får du KATT. Lägg samma S framför AND så landar du i SAND.'],
    [6,1,'En pappersremsa med ordet GODIS blir en ring när du tejpar ihop ändarna. Läs framåt precis fem bokstäver. Vilken rad går inte att läsa från någon startpunkt?',
      ['DIGSO','ODISG','ISGOD','SGODI'],
      'Tänk dig att ordet står två gånger i rad på ett papper.',
      'Läs GODISGODIS. Efter I måste det komma ett S, även när du läser från D. Det går att läsa DISGO men inte DIGSO.'],
    [7,1,'På rövarspråket blir varje konsonant tre bokstäver. B blir BOB, S blir SOS och så vidare. Vokalerna är kvar. Hur skriver du BUS?',
      ['BOBUSOS','BOBUOS','BOBUOUSOS','BOBOSUS'],
      'Ta en bokstav i taget. Vilken av de tre får vila?',
      'B ger BOB. Vokalen U får vara som den är. S ger SOS. Sätt ihop bitarna så står det BOBUSOS.'],
    [8,2,'En innebandyklubb trycker smeknamn på tröjor. I en rad utan mellanslag syns ANNABOBLIV. Om de tre namnen läses i omvänd ordning blir det LIVBOBANNA. Vilket namn stod i mitten?',
      ['BOB','BO','OB','ANN'],
      'Första och sista namnet byter plats. Jämför de två ändarna.',
      'ANNA byter plats med LIV. Kvar mellan namnen står BOB i båda raderna.'],
    [9,2,'En trasig tangent skriver alltid ett extra E precis före varje A. Vilket ord försökte Ali skriva när det stod KEANELKEAKEA på skärmen?',
      ['KANELKAKA','KANLKAKA','KEANELKAKA','KANELKAKEA'],
      'Stryk bara de E som står direkt framför ett A. Rör inga andra bokstäver.',
      'Byt de tre paren EA mot varsitt A. Spara det E som står precis före L, så får du KANELKAKA.'],
    [10,2,'För att öppna trollporten ska du säga ett ord som har exakt två olika vokaler. En och samma vokal får finnas flera gånger. Vilket ord fungerar?',
      ['KARAMELL','ANANAS','CITRONER','PAPRIKOR'],
      'Skriv upp vokalerna och stryk dem du redan har på listan.',
      'I KARAMELL finns A, A och E. Det är två olika vokaler. ANANAS har bara A. CITRONER har I, O och E, medan PAPRIKOR har A, I och O.']
  ]);

  block('ordlek',3,[
    [1,0,'På ett kafé har varje bokstav ett eget pris. KOK kostar 13 kr och KO kostar 8 kr. Vad kostar OKO?',
      ['11 kr','10 kr','12 kr','16 kr'],
      'Titta på prisskillnaden mellan KOK och KO. Vad fick du för de extra kronorna?',
      'Ett extra K kostar 13 − 8 = 5 kr. Då kostar O bara 3 kr. För OKO blir det 3 + 5 + 3 = 11 kr.'],
    [2,0,'Du klipper ut bokstäver ur likadana skyltar med ordet APPARAT. Hur många skyltar behöver du minst för att skriva PAPPA två gånger?',
      ['3','2','4','6'],
      'Vilken bokstav kommer att ta slut först? Räkna hur många av varje du får per skylt.',
      'Två PAPPA kräver sex P och fyra A. Varje skylt ger bara två P, så det behövs tre skyltar. Då har du gott om A.'],
    [3,0,'Bokstäverna A till Ö står på en enda rad i svensk ordning. Ditt finger börjar på F och pekar ut FÅGELBÄR i tur och ordning. Hur många gånger flyttar du det åt vänster?',
      ['4','2','3','5'],
      'Ge ett streck till varje bokstavspar där den andra kommer tidigare i alfabetet.',
      'Det blir fyra vänsterflyttar. Å till G, G till E, L till B och Ä till R. Å och Ä står efter Z.'],
    [4,1,'Du ska dela KANELBULLSKALAS i bitar så att ingen bokstav står två gånger i samma bit. Hur många snitt mellan bokstäverna behövs som minst?',
      ['3','2','4','5'],
      'Leta efter den vanligaste bokstaven. Hur många egna bitar behöver den?',
      'Fyra L behöver fyra olika bitar. Tre snitt räcker precis. Prova KANELBU / L / LSKA / LAS. Inga bokstäver upprepas i någon av bitarna.'],
    [5,1,'I ordet STOL får två grannar byta plats i taget. Hur många sådana byten behövs minst för att stava LOTS?',
      ['6','3','4','5'],
      'Flytta L hela vägen till vänster. Vilken ordning har de tre andra bokstäverna då?',
      'Tre byten flyttar L till första platsen och ger LSTO. Två till flyttar O förbi T och S. Sist måste S och T byta plats för att LOST ska bli LOTS. Totalt sex byten.'],
    [6,1,'Tre kort har en bokstav på framsidan och en på baksidan. Du får korten A/B, A/C och D/E. Du får vända och sortera dem. Vilken rad kan du inte visa?',
      ['BDE','ACE','AAD','BCD'],
      'Två bokstäver som står på samma kort kan aldrig synas samtidigt.',
      'D och E delar kort. I BDE måste du visa båda på en gång. De andra raderna behöver bara en sida av varje kort.'],
    [7,1,'Ordet LEK växer i en maskin. I varje tick byts L mot EK och E mot L samtidigt. K ligger kvar. Hur många bokstäver har du efter tre tick?',
      ['6','5','7','8'],
      'Ändra alla gamla bokstäver samtidigt. Hur många nya platser behövs för varje L?',
      'LEK blir EKLK, sedan LKEKK och sist EKKLKK. Varje tick finns precis ett L som tar en extra plats när det blir EK.'],
    [8,2,'En visselpipa piper en gång för A, två gånger för B och tre för C. Du hör sex jämnt fördelade pip. Hur många olika rader med exakt tre bokstäver av A, B och C kan det vara? Upprepning är tillåten.',
      ['7','3','6','9'],
      'Vilka tre tal från 1 till 3 kan ge summan 6? Glöm inte att räkna olika ordningar.',
      'Antingen hör du 2 + 2 + 2, som ger BBB, eller 1, 2 och 3 i någon ordning. Välj första bokstaven på tre sätt och nästa på två. Det blir 1 + 6 = 7 rader.'],
    [9,2,'Använd SIL, LO, MYS och SÅS en gång var i en ordkedja. Varje ord måste börja på förra ordets sista bokstav. Vilket ord måste stå på andra plats?',
      ['SÅS','SIL','MYS','LO'],
      'Prova att börja med det ord som inget annat ord kan leda till. Se upp så att du inte hamnar i en återvändsgränd!',
      'MYS måste stå först eftersom inget ord slutar på M. Går du direkt till SIL och sedan LO blir SÅS över. Det fungerar bara med MYS → SÅS → SIL → LO.'],
    [10,2,'På ett lås ska du skriva alla bokstäverna i KAJAK exakt en gång var. De båda K får inte stå bredvid varandra. Hur många olika rader kan du skriva? Även nonsens räknas.',
      ['18','12','24','30'],
      'Börja med A, A och J. Hur många luckor finns det före, mellan och efter de tre bokstäverna?',
      'J kan stå på tre platser bland de två A. För varje rad finns fyra luckor för K. Välj två olika luckor på sex sätt. Det blir 3 × 6 = 18 rader.']
  ]);

  block('vardag',1,[
    [1,0,'Du kör skolbussen. Ombord finns bara du och fem skolbarn. Du har båda händerna på ratten. Alla barn vinkar med båda händerna. Hur många personer vinkar med händerna?',
      ['5','6','10','12'],
      'En person kan vinka med flera händer. Vad skulle du räkna här?',
      'De tio vinkande händerna hör till fem barn. Själv håller du händerna på ratten.'],
    [2,0,'Häxan får besök av fyra levande möss och två datormöss. Varje levande mus får en ostbit. Hur många ostbitar går åt?',
      ['4','2','6','8'],
      'Vilka gäster har en mage?',
      'Bara de fyra levande mössen får ost. Datormössen får klicka vidare utan mellanmål.'],
    [3,0,'På ett fat ligger fem kakor. Du byter en kaka mot en apelsin och lägger apelsinen på fatet. Hur många kakor ligger där nu?',
      ['4','5','6','3'],
      'Gör två högar i tanken, en för kakor och en för frukt.',
      'En av fem kakor försvinner. Kvar på fatet ligger fyra kakor och en apelsin. Fortfarande fem saker, men bara fyra kakor.'],
    [4,1,'Kim och Jo sitter mitt emot varandra. Båda lägger händerna rakt framför sina axlar på bordet. Vilken av Jos händer är på Kims vänstra sida?',
      ['Den högra','Den vänstra','Båda','Ingen'],
      'Håll upp höger hand och tänk dig att du går runt bordet och vänder dig om.',
      'När ni tittar mot varandra är din högra sida den andras vänstra. Jos högra hand hamnar på Kims vänstra sida.'],
    [5,1,'Två barn bygger varsin snögubbe av tre snöbollar. En hund knuffar ner båda huvudena. Hur många snöbollar sitter fortfarande på snögubbarna?',
      ['4','2','3','6'],
      'Prova att bygga klart en enda huvudlös gubbe först.',
      'Varje gubbe har två bollar kvar. Två och två blir fyra. De två huvudena ligger bredvid.'],
    [6,1,'Piratens hiss har knapparna 1, 2, 3 och 4. Du åker från 2 till 4 och sedan ner en våning. Vilken knapp lyser då om hissen alltid visar var du är?',
      ['3','1','2','4'],
      'Var är du precis innan hissen börjar åka ner?',
      'Du stannar på 4 först. Därifrån åker du ner ett steg till 3. Tvåan var bara starten.'],
    [7,1,'En tia ligger i din ficka. Du köper ett klistermärke för 6 kr och får rätt växel. Hur mycket mindre pengar har du än innan du köpte märket?',
      ['6 kr','4 kr','10 kr','2 kr'],
      'Jämför det du hade i fickan från början med det du har efteråt.',
      'Du hade 10 kr och får 4 kr tillbaka. Det är 6 kr mindre än förut. Skillnaden är precis vad märket kostade.'],
    [8,2,'Gräsklipparen äter bara tusenskönor på sin väg. Den slukar fem tusenskönor på vägen fram och backar sedan exakt samma väg. Hur många blommor har den ätit om inga nya hinner växa?',
      ['5','10','0','4'],
      'Vad finns på gräsmattan när maskinen börjar backa?',
      'På vägen fram försvinner alla fem blommorna. När klipparen backar är det redan tomt där.'],
    [9,2,'Tre lika långa ljus brinner på bordet. Du blåser ut ett. När de andra två har brunnit ner helt, hur många ljus har du kvar att tända igen?',
      ['1','2','3','0'],
      'Följ det ljus som slutade brinna först.',
      'Det utblåsta ljuset sparades när lågan slocknade. De två som fortsatte brinna har tagit slut.'],
    [10,2,'En kortfilm är tio minuter lång. Mitt i filmen spolar du genast tillbaka tre minuter och tittar sedan till slutet. Hur länge har du tittat sammanlagt?',
      ['13 minuter','7 minuter','10 minuter','16 minuter'],
      'Var det någon del som du fick se mer än en gång?',
      'Du ser hela filmen en gång och tre av minuterna en extra gång. Det blir 10 + 3 = 13 minuter.']
  ]);

  block('vardag',2,[
    [1,0,'När Sirius ställer sig på vågen med en ryggsäck visar den 43 kg. Utan säcken visar den 38 kg. Den tomma säcken väger 1 kg. Vad väger innehållet?',
      ['4 kg','5 kg','6 kg','3 kg'],
      'Börja med att väga hela packningen i huvudet. Vad finns kvar när den är tömd?',
      'Skillnaden är 43 − 38 = 5 kg med säck och allt. Själva säcken väger 1 kg, så sakerna i den väger 4 kg.'],
    [2,0,'En läsk kostar 15 kr plus 2 kr i pant. Du köper två och pantar båda flaskorna för fullt belopp. Vad kostade kalaset till slut?',
      ['30 kr','26 kr','32 kr','34 kr'],
      'Vilka pengar får du tillbaka när automaten sväljer flaskorna?',
      'Först betalar du 34 kr. Automaten ger dig tillbaka 4 kr. Kvar blir priset för själva läsken, alltså 30 kr.'],
    [3,0,'Receptet på draksaft är en del saftkoncentrat och fyra delar vatten. Du använder 2 dl koncentrat. Hur många glas på 2 dl kan du fylla till kanten?',
      ['5','4','8','10'],
      'Hur stor är en del i just din kanna? Kom ihåg att koncentratet också tar plats.',
      'Varje del är 2 dl, precis ett glas. Med en del koncentrat och fyra delar vatten får du fem glas.'],
    [4,1,'På en vanlig tärning blir två motsatta sidor alltid 7 ihop. Två tärningar visar 5 och 3 uppåt. Hur många prickar ligger mot bordet totalt?',
      ['6','8','7','9'],
      'Ta reda på vad som gömmer sig under varje tärning för sig.',
      'Under femman finns 7 − 5 = 2 prickar. Under trean finns 7 − 3 = 4. Bordet får alltså se sex prickar.'],
    [5,1,'I en innebandymatch blir det 8–5. Maja gjorde vartannat av vinnarlagets mål, med början på lagets andra mål. Hur många gjorde hon?',
      ['4','3','6','7'],
      'Vilka mål ska du ta med när du numrerar dem?',
      'Titta bara på vinnarnas åtta mål. Maja gjorde nummer 2, 4, 6 och 8. Motståndarnas fem mål hör till en annan lista.'],
    [6,1,'Bakom en hög mur syns åtta öron från kaniner och katter. Varje djur har två öron och alla öron syns. Hur många av djuren är kaniner?',
      ['Det går inte att veta','2','4','8'],
      'Kan en kanin smita i väg och ersättas av en katt utan att antalet öron ändras?',
      'Åtta öron avslöjar fyra djur. En kanin och tre katter ger lika många öron som två av varje sort. Vi behöver en ledtråd till.'],
    [7,1,'En kvadratisk servett viks på mitten och sedan på mitten åt andra hållet. Du stansar ett hål mitt genom hela det lilla paketet. Hur många hål ser du när du vecklar ut servetten?',
      ['4','1','2','8'],
      'Tänk på hur många lager du känner mellan fingrarna efter varje vikning.',
      'Första vikningen ger två lager. När båda viks igen blir det fyra. Mitt i paketet går stansen genom fyra olika ställen på servetten.'],
    [8,2,'En ruta på kartan är 2 km bred och lika hög. Från ett hörn ser du skatten tre rutor österut och två norrut. Du får bara följa rutnätets linjer. Hur kort kan vägen bli?',
      ['10 km','5 km','6 km','12 km'],
      'Prova att flytta en spelpjäs en rutkant i taget. Hur lång är varje kant?',
      'Du måste gå tre kanter österut och två norrut i valfri ordning. Fem kanter på 2 km blir 10 km. Varje steg tillbaka gör vägen längre.'],
    [9,2,'Du har ett pussel med 5 rader och 6 bitar i varje rad. Hur många bitar ligger längs ytterkanten när pusslet är färdigt? Hörnen räknas bara en gång.',
      ['18','20','22','16'],
      'Plocka bort översta och nedersta raden. Hur långa är sidorna som finns kvar?',
      'Överst och nederst ligger 6 + 6 bitar. Däremellan finns tre till vänster och tre till höger. Totalt 18 kantbitar.'],
    [10,2,'Ett glas står i ett annat likadant glas. Tillsammans är de 14 cm höga. Ett glas är 10 cm högt. Hur hög blir en stapel med fem glas om alla går lika långt ner i nästa?',
      ['26 cm','20 cm','30 cm','50 cm'],
      'Hur mycket av varje nytt glas sticker upp ovanför kanten?',
      'Det andra glaset ökar höjden med 4 cm. Första glaset är 10 cm och sedan tillkommer fyra sådana ökningar. Det blir 10 + 16 = 26 cm.']
  ]);

  block('vardag',3,[
    [1,0,'I skolans cup spelas tio matcher. En seger ger 3 poäng och en förlust 0. Vid oavgjort får lagen 1 poäng var. Lagen får totalt 26 poäng. Hur många matcher slutar oavgjort?',
      ['4','2','6','8'],
      'Tänk dig först att alla matcher har en vinnare. Vad kostar ett kryss i poäng?',
      'Tio segrar ger 30 poäng. Varje oavgjord match delar ut två poäng i stället för tre. Det saknas fyra poäng, alltså blev det fyra kryss.'],
    [2,0,'I kiosken finns två sorters nötter. De kostar 20 kr och 50 kr per hekto. Du blandar 2 hekto av den billigare sorten med 1 hekto av den dyrare. Vad kostar ett hekto av din blandning?',
      ['30 kr','35 kr','40 kr','45 kr'],
      'Vad får du betala för hela påsen, och hur många hekto finns i den?',
      'Räkna 20 + 20 + 50 = 90 kr. Dela på tre hekto så får du 30 kr. Ett vanligt snitt av de två skyltpriserna hade passat om mängderna var lika stora.'],
    [3,0,'Två cyklister är 30 km från varandra och cyklar mot varandra i 10 respektive 5 km/h. En svala flyger oavbrutet mellan dem i 24 km/h tills de möts. Hur långt flyger den?',
      ['48 km','30 km','60 km','72 km'],
      'Glöm svalans vändningar en stund. Hur länge är cyklisterna på väg mot varandra?',
      'Avståndet minskar med 15 km i timmen, så de möts efter två timmar. På samma tid hinner svalan 2 × 24 = 48 km.'],
    [4,1,'En månad har 31 dagar och precis fem fredagar, fem lördagar och fem söndagar. Vilken veckodag är det den 15:e?',
      ['Fredag','Lördag','Söndag','Torsdag'],
      'Vilka veckodagar får en femte chans när fyra hela veckor har gått?',
      'Efter 28 dagar återstår tre dagar. De tre som förekommer fem gånger måste därför stå först i månaden, med fredag som dag 1. Två veckor senare är det fredag den 15:e.'],
    [5,1,'En tärning har sex lika sannolika sidor. Tre är blå, två är röda och en är gul. Du kastar två gånger. Hur stor är chansen att få blått exakt en gång?',
      ['1 av 2','1 av 4','1 av 3','3 av 4'],
      'Slå ihop rött och gult till en enda grupp. Vilka två ordningar fungerar?',
      'Blått och övrigt har lika stor chans. De fyra lika troliga paren är blå–blå, blå–övrigt, övrigt–blå och övrigt–övrigt. Två av fyra passar.'],
    [6,1,'En ekorre hoppar från marken uppför en trappa med fem steg. Varje hopp går upp ett eller två steg. Hur många olika följder av hopp landar precis på steg fem?',
      ['8','5','7','10'],
      'Räkna sätten att nå steg ett och två. Från vilka steg kan sista hoppet till tre komma?',
      'För att nå ett steg kommer ekorren från ett eller två steg längre ner. Lägg ihop antalen för de två föregående stegen. Då blir följden 1, 2, 3, 5, 8.'],
    [7,1,'En robot packar lådor med tre eller fem bollar i varje. Alla lådor måste vara fulla. Vilket är det största antalet bollar som den inte kan packa exakt?',
      ['7','8','11','14'],
      'Leta efter tre antal i rad som går att packa. Sedan kan du alltid lägga till en trelåda.',
      'Sju går inte. Åtta blir 3 + 5, nio blir 3 + 3 + 3 och tio blir 5 + 5. Därifrån når du alla större antal genom att lägga till tre i taget.'],
    [8,2,'På bordet ligger 19 knappar. Du och en kompis turas om att ta 1, 2 eller 3. Den som tar sista knappen vinner. Hur många ska du ta först för att sedan kunna vinna hur kompisen än spelar?',
      ['3','1','2','Det går inte'],
      'Kan ditt drag och kompisens drag tillsammans alltid ta bort samma antal?',
      'Ta 3 och lämna 16. Tar kompisen 1 tar du 3, tar kompisen 2 tar du 2 och tar kompisen 3 tar du 1. Då lämnar du i tur och ordning 12, 8, 4 och 0.'],
    [9,2,'Ett smycke ska bli en sluten ring av fyra korta kedjor med tre hela länkar i varje. Du får öppna länkar och sedan stänga dem igen. Hur många länkar måste du minst öppna?',
      ['3','2','4','6'],
      'Måste du behålla alla fyra kedjorna, eller kan en av dem bli reservdelar?',
      'Öppna alla tre länkarna i en kedja. Använd dem som skarvar mellan de tre andra kedjorna, runt i en ring. Öppnar du två länkar blir det minst tre bitar kvar som behöver varsin skarv för att sluta ringen.'],
    [10,2,'Ett godisstånd har en våg med två skålar. Du har tre olika vikter i hela gram. De får bara läggas på sidan mitt emot godiset. Vilka tre räcker för att väga upp varje helt antal gram från 1 till 7?',
      ['1, 2 och 4 g','1, 3 och 4 g','1, 2 och 5 g','2, 3 och 4 g'],
      'Bygg mängderna i ordning. Vilket är det första talet du saknar när du har valt två vikter?',
      'För att väga 1 och 2 gram behöver du ettan och tvåan. Ihop ger de 3. En fyra ger sedan 4, 5, 6 och 7 när du kombinerar den med de två små.']
  ]);
})();
;

// scenes
// Fyra bildserier. Värd och spelare får samma motiv, även vid omladdning.
(() => {
  const ink='#241b46', pink='#ff8da9', mint='#68e4c2', gold='#ffda3d', lilac='#b6a1ff', sky='#89d6ff';
  const colors=[pink,mint,gold,lilac,sky,'#ffb27b'];
  const seq=n=>Array.from({length:n},(_,i)=>i);
  const sum=xs=>xs.reduce((a,b)=>a+b,0);
  const group=(x,y,s,body)=>`<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`;
  const dot=(x,y,r,fill=ink,w=0)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke-width="${w}"/>`;
  const rect=(x,y,a,b,r,fill,w=0)=>`<rect x="${x}" y="${y}" width="${a}" height="${b}" rx="${r}" fill="${fill}" stroke-width="${w}"/>`;
  const path=(d,fill='none',w=3)=>`<path d="${d}" fill="${fill}" stroke-width="${w}"/>`;
  const label=(x,y,value,size=26,fill=ink)=>`<text x="${x}" y="${y}" font-family="Lilita,Arial,sans-serif" font-size="${size}" font-weight="bold" text-anchor="middle" fill="${fill}" stroke="none">${value}</text>`;
  const star=(x,y,s,fill=gold)=>group(x,y,s,path('M0-12 4-4 13-3 6 3 8 12 0 8-8 12-6 3-13-3-4-4Z',fill,2.4));
  const svg=(desc,parts)=>`<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${desc}" viewBox="0 0 560 280" stroke="${ink}" stroke-linejoin="round" stroke-linecap="round">${parts}</svg>`;
  const badge=(i,x,y,ok)=>dot(x,y,16,ok?mint:ink,2)+label(x,y+8,i+1,24,ok?ink:'white');
  const panel=(i,ok,inside)=>group(73+138*i,196,1,
    rect(-65,-64,130,128,17,ok?'#aff7dc':'white',ok?5:2)+inside+badge(i,0,65,ok));
  // Samma variant ger identiska motiv, tal och svar på alla enheter.
  function random(seed){
    let state=seed;
    return n=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return Math.floor(state*n/4294967296)};
  }
  function shuffle(xs,r){
    const out=xs.slice();
    for(let i=out.length-1;i>0;i--){const j=r(i+1);[out[i],out[j]]=[out[j],out[i]]}
    return out;
  }
  const numbers=(right,...near)=>[...new Set([right,...near,right-1,right+1,right-2,right+2,right+3])].filter(x=>x>=0).slice(0,4).map(String);
  const indices=n=>[n+1,...[1,2,3,4].filter(i=>i!==n+1)].map(String);
  // Varje steg har en färdig slutbild. Därför går det också att bläddra bakåt
  // och att följa förklaringen med reducerad rörelse eller utan animationer.
  const lessonStyle=`<style>
    @keyframes kkScenePop{from{opacity:0;transform:scale(.35)}75%{transform:scale(1.09)}to{opacity:1;transform:scale(1)}}
    @keyframes kkSceneFlipX{from{transform:scaleX(-1)}to{transform:scaleX(1)}}
    @keyframes kkSceneFlipY{from{transform:scaleY(-1)}to{transform:scaleY(1)}}
    @keyframes kkSceneSlide{from{transform:translate(var(--sx),var(--sy)) scale(.75)}to{transform:translate(0,0)}}
    @keyframes kkSceneDim{from{opacity:1}to{opacity:.18}}
    @keyframes kkSceneLift{from{transform:translateY(0);opacity:1}to{transform:translateY(-56px);opacity:0}}
    .kkScenePop,.kkSceneSlide{transform-box:fill-box;transform-origin:center}
    .kkScenePop{animation:kkScenePop .47s ease-out both}
    .kkSceneDim{opacity:.18;animation:kkSceneDim .5s ease both}
    .kkSceneLift{opacity:0;animation:kkSceneLift .65s ease-in both}
    .kkSceneSlide{animation:kkSceneSlide .9s ease-in-out both}
    .kkSceneFlipX{animation:kkSceneFlipX 1.15s ease-in-out both}
    .kkSceneFlipY{animation:kkSceneFlipY 1.15s ease-in-out both}
    @media(prefers-reduced-motion:reduce){.kkScene *{animation:none!important}}
  </style>`;
  const motion=(name,body,delay=0,style='')=>`<g class="kkScene${name}" style="animation-delay:${delay}ms;${style}">${body}</g>`;
  const pop=(body,delay)=>motion('Pop',body,delay);
  const stepFrame=(caption,body)=>({caption,html:
    `<svg xmlns="http://www.w3.org/2000/svg" class="kkScene" role="img" aria-label="${caption}" viewBox="0 0 560 260" stroke="${ink}" stroke-linejoin="round" stroke-linecap="round">`+
    lessonStyle+rect(2,2,556,256,22,'#f1ecff')+body+'</svg>'});
  const pill=(x,y,w,text,fill=mint,size=23)=>group(x,y,1,
    rect(-w/2,-21,w,42,18,fill,2.4)+label(0,8,text,size));
  function put(family,cat,level,i,question,illustrate) {
    // Bilderna byggs vid visning. En mobil behöver bara rita den aktuella frågan.
    return {
      id:`sc-${family}-${level}-${i+1}`, family,cat,level,stage:Math.floor(i/3),...question,
      get picture(){return illustrate(false)}, get solution(){return illustrate(true)}
    };
  }

  // Monsterklubben. Fyra egenskaper som kan följas var för sig.
  const sides=['vänster','höger'], mouths=['ler','gapar','surar'];
  function monster([eyes,mouth,hand,side],color){
    const eye=x=>dot(x,-6,9,'white',2.4)+dot(x,-6,4);
    const antennas=[-1,1].map((dir,k)=>path(`M${14*dir}-23l${8*dir}-19`)+
      (k===side?star(22*dir,-44,.96):dot(22*dir,-44,7,'white',2.6))).join('');
    const arms=[-1,1].map((dir,k)=>{
      const x=48*dir,y=k===hand?-15:23;
      return path(`M${27*dir} 11 Q${x} 12 ${x} ${y}`,'none',5)+dot(x,y,7,color,3);
    }).join('');
    const face=rect(-34,-29,68,63,24,color,3.8)+
      seq(eyes+1).map(k=>eye((k-eyes/2)*20)).join('')+
      [path('M-12 12Q0 28 12 12','none',4),dot(0,15,7,ink),path('M-12 20Q0 4 12 20','none',4)][mouth];
    return antennas+arms+rect(-26,27,19,15,6,ink)+rect(7,27,19,15,6,ink)+face;
  }
  const features=['ögon','mun','armar','stjärna'];
  function aliens(level,i,v=0) {
    const r=random(408903+level*297+i*318+v*9127);
    const color=colors[(i+2*level+v)%colors.length];
    const ref=[(i+v)%3,(Math.floor(i/3)+i+Math.floor(v/3))%3,r(2),r(2)];
    const change=(x,k)=>x.map((v,j)=>j===k?(v+1)%(j<2?3:2):v);
    const alter=(x,ks)=>ks.reduce(change,x);
    const describe=x=>`${x[0]+1} ög${x[0]?'on':'a'}, ${mouths[x[1]]}, arm upp till ${sides[x[2]]}, stjärna till ${sides[x[3]]}`;
    const pair=level===3;
    let q,hint,why,winner,other,wrong,take,child,target=null;
    const mirror=level===2||(pair&&i>=6);
    if(level===1){
      target=i<3?null:[1,0,2,3,2,0][i-3];
      winner=target===null?ref:change(ref,target);
      q=target===null?'Vilket monster ser precis ut som det översta?':
        ['Vem har bara ändrat antalet ögon?','Vem har bara ändrat munnen?','Vem har bara bytt vilken arm som vinkar?','Vem har bara flyttat stjärnan till den andra antennen?'][target];
      const rest=shuffle([0,1,2,3].filter(k=>k!==target),r);
      wrong=rest.slice(0,3).map((k,j)=>change(j===0?ref:winner,k));
      hint=target===null?'Jämför ögonen först. Titta sedan på munnen, armen och stjärnan.':
        'Hoppa över den del som ska ändras. Vilket monster har alla de andra detaljerna på rätt plats?';
      why=target===null?'Alla fyra detaljer stämmer. ':'Bara en detalj har ändrats. ';
    }else if(level===2){
      target=i<3?null:[0,1,0,1,0,1][i-3];
      const extra=target;
      winner=alter(ref,[2,3]);
      if(extra!==null)winner=change(winner,extra);
      q='Vilket monster är spegelbilden av det översta'+(extra===null?'?':
        extra===0?' fast med ett annat antal ögon?':' fast med en ny mun?');
      wrong=[change(winner,2),change(winner,3),extra===null?ref:change(change(winner,extra),extra)];
      hint='Tänk dig en spegel som byter höger och vänster. Följ både stjärnan och armen.';
      why='I spegeln byter armen och stjärnan sida. '+
        (extra===null?'':'Dessutom ändras '+(extra===0?'antalet ögon. ':'munnen. '));
    }else{
      take=[[0,1],[2,3],[0,2],[1,3],[0,3],[1,2],[1,2],[0,2],[1,3]][i];
      other=alter(ref,[0,1,2,3]);
      child=ref.map((v,j)=>take.includes(j)?v:other[j]);
      winner=mirror?alter(child,[2,3]):child;
      const traits=take.map(k=>features[k]).join(' och ');
      q=`Barnet ärver ${traits} från monstret till vänster och resten från det till höger. ${mirror?'Vilken bild är barnets spegelbild?':'Vem är barnet?'}`;
      wrong=shuffle([0,1,2,3],r).slice(0,3).map((k,j)=>{
        if(mirror && j===0)return child;
        const copy=child.slice();
        copy[k]=take.includes(k)?other[k]:ref[k];
        return mirror?alter(copy,[2,3]):copy;
      });
      hint=`Ta en sak i taget. Börja med ${features[take[0]]} och sedan ${features[take[1]]}.${mirror?' Spegelvänd sist.':''}`;
      why=`Ta ${traits} från vänster och resten från höger.${mirror?' Byt sedan sida på armen och stjärnan.':''} `;
    }
    const cards=shuffle([winner,...wrong],r),correct=cards.indexOf(winner);
    const render=solved=>svg((pair?'Överst från vänster. ':'Överst. ')+[ref,...(pair?[other]:[])].map(describe).join('. ')+'. '+
      cards.map((x,j)=>`${j+1}. ${describe(x)}`).join('. '),
      rect(7,3,546,119,24,'#ede6ff')+
      [83,477].map((x,j)=>star(x,64,1.08,j?pink:mint)+dot(x-25,35,5,lilac)+dot(x+24,89,6,gold)).join('')+
      group(pair?199:280,69,1.1,monster(ref,color))+
      (pair?group(361,69,1.1,monster(other,color))+path('M268 65h24M280 53v24','none',7):'')+
      cards.map((x,j)=>panel(j,solved&&correct===j,monster(x,color))).join(''));
    why+=`Nummer ${correct+1} ${mouths[winner[1]]} och har ${['ett öga','två ögon','tre ögon'][winner[0]]}. `+
      (winner[2]===winner[3]?`Både armen och stjärnan är uppe till ${sides[winner[2]]}.`:
       `Armen är uppe till ${sides[winner[2]]} och stjärnan sitter till ${sides[winner[3]]}.`);
    function walkthrough(){
      const steps=[];
      const highlight=(x,parts)=>parts.map((k,j)=>{
        const [cx,cy,w,h]=[[0,-6,16+10*x[0],14],[0,16,19,12],
          [x[2]?48:-48,-15,13,13],[x[3]?22:-22,-44,17,17]][k];
        const ring=(col,width)=>`<rect x="${cx-w}" y="${cy-h}" width="${w*2}" height="${h*2}" rx="10" stroke="${col}" fill="none" stroke-width="${width}"/>`;
        return pop(ring(ink,4)+ring('white',2),160+j*550);
      }).join('');
      const figure=(x,t,body,fill,scale=1.62)=>pill(x,34,152,t,fill)+group(x,162,scale,body);
      const show=(a,b,parts,note,flip=false)=>{
        const last=monster(b,color)+highlight(b,parts);
        steps.push(stepFrame(note,
          figure(138,pair?'Barnet':mirror&&!flip&&a!==ref?'Spegelbild':'Original',monster(a,color)+highlight(a,parts),'white')+
          (flip?'<path d="M280 40v185" stroke-dasharray="8 8" stroke-width="4"/>':path('M253 139h53m-15-16 15 16-15 16','none',6))+
          figure(422,flip?'Spegelbild':'Vi söker',flip?motion('FlipX',last):last,mint)));
      };
      if(pair){
        const rest=seq(4).filter(k=>!take.includes(k));
        for(const [j,parts] of [take,rest].entries()){
          const note=parts.map(k=>features[k]).join(' och ');
          steps.push(stepFrame(`Ta ${note} från föräldern till ${sides[j]}. Se hur de stämmer med barnet i mitten.`,
            [ref,child,other].map((x,k)=>{
              const focus=k===1||k===j*2,body=monster(x,color);
              return figure(94+k*186,['Vänster','Barnet','Höger'][k],focus?body+highlight(x,parts):motion('Dim',body),
                k===1?mint:'white',1.44);
            }).join('')));
        }
        if(mirror)show(child,winner,[2,3],'Spegla barnet sist. Armen och stjärnan byter sida samtidigt.',true);
      }else{
        const first=mirror?alter(ref,[2,3]):ref;
        if(mirror)show(ref,first,[2,3],'Spegeln byter höger och vänster. Följ armen och stjärnan.',true);
        if(target!==null){
          const note=['Antalet ögon ska vara ett annat.','Leta efter en ny mun.','Nu ska den andra armen vinka.','Stjärnan ska sitta på andra sidan.'][target];
          show(first,winner,[target],note+' Jämför de inringade delarna.');
        }
        if(!mirror&&target===null)show(ref,winner,[0,1],'Börja med ansiktet. Räkna ögonen och jämför munnens form.');
        const parts=(mirror?[0,1]:target===null?[2,3]:seq(4)).filter(k=>k!==target);
        show(first,winner,parts,'Kontrollera att resten är likadant. Följ ringarna en i taget.');
      }
      steps.push(stepFrame(`Nummer ${correct+1} passar. Monstret har ${describe(winner)}.`,
        pill(280,37,240,'Nummer '+(correct+1))+
        cards.map((x,j)=>group(73+138*j,143,1,(j===correct?pop:body=>motion('Dim',body))(
          rect(-64,-66,128,137,20,j===correct?mint:'white',2.8)+monster(x,color)+badge(j,0,77,j===correct)))).join('')));
      return steps;
    }
    return put('monsterklubben','monster',level,i,{q,hint,a:indices(correct),numbered:true,why,walkthrough},render);
  }


  // Djurkalas. Varje huvud är ett djur, färger används aldrig som enda ledtråd.
  const species=['katt','kanin','mus','groda'];
  function guest({kind,hat,specs}){
    const skin=['#ffaf67','#fffef6','#b5a3ea','#96e886'][kind];
    const sides=fn=>[-1,1].map(fn).join('');
    let ears='',eyes='',mouth='';
    if(kind===0){
      ears=path('M-28 3V-25L-6-10H6L28-25V3Z',skin);
      mouth=path('M-6 17Q-3 21 0 16Q3 21 6 17M-22 13l-12-2M-22 17l-12 3M22 13l12-2M22 17l12 3','none',2.4);
    }else if(kind===1){
      ears=sides(d=>group(d*17,-20,1,rect(-8,-20,16,38,8,skin,3)+rect(-3,-14,6,26,3,pink)));
      mouth=rect(-4,15,8,8,2,'white',2)+path('M-7 16Q-3 20 0 16Q3 20 7 16','none',2.4);
    }else if(kind===2){
      ears=sides(d=>dot(23*d,-10,14,skin,3)+dot(23*d,-10,7,pink));
      mouth=path('M-19 14l-11-3M-19 17l-12 4M19 14l11-3M19 17l12 4M-4 18q4 4 8 0','none',2.4);
    }else{
      eyes=sides(d=>dot(d*13,-7,14,skin,3)+dot(d*13,-7,10,'white'));
      mouth=path('M-16 13Q0 28 16 13')+dot(-3,10,1.7)+dot(3,10,1.7);
    }
    const ey=kind===3?-6:4, dx=kind===3?13:12;
    const smile=kind===3?'':path('M-3 13h6l-3 3Z',ink,2);
    return ears+rect(-29,-14,58,43,19,skin,3)+eyes+
      (specs?sides(d=>rect(d*dx-10.5,ey-9,21,18,4,sky,3.5))+path(`M-3 ${ey}h6m-32 0h5m47 0h5`,'none',3.8):'')+
      sides(d=>dot(d*dx,ey,3.8)+dot(d*dx+1,ey-1,1,'white'))+smile+mouth+
      (hat?path(`M-12 -17L0 -40L12 -17Z`,gold,2.4)+path('M-6-28h12l3 6H-9Z',pink,1.4)+dot(0,-40,4.7,pink,2):'');
  }
  function party(level,i,v=0){
    const r=random(21595+level*1113+i*73+v*12491);
    const cols=[0,4,5,6][level],rows=level===1?2:3;
    const cat=p=>p.kind===0, bunny=p=>p.kind===1, mouse=p=>p.kind===2, frog=p=>p.kind===3;
    const tasks=[
      [
        ['Hur många katter har kommit på kalaset?',cat,'Leta efter spetsiga öron.'],
        ['Hur många gäster har kalashatt?',p=>p.hat,'Räkna de randiga strutarna.'],
        ['Hur många par glasögon finns på kalaset?',p=>p.specs,'Två glas i samma båge är ett par.'],
        ['Hur många gäster har långa kaninöron?',bunny,'Räkna näsorna under de långa öronen.'],
        ['Hur många grodor saknar glasögon?',p=>frog(p)&&!p.specs,'Hitta grodorna först. Hoppa över dem som har fyrkantiga glasögon.'],
        ['Hur många möss har hatt?',p=>mouse(p)&&p.hat,'Mössen har stora, runda öron. Leta efter en strut mellan öronen.'],
        ['Hur många katter och kaniner finns det ihop?',p=>cat(p)||bunny(p),'Räkna först alla med spetsiga öron och sedan alla med långa öron.'],
        ['Varje gäst med hatt får två kakor. Hur många kakor går åt?',p=>p.hat,'Räkna hattarna och dubbla sedan.',2,'kakor'],
        ['Hur många kaninöron kan du se?',bunny,'Varje kanin har två öron.',2,'öron']
      ],
      [
        ['Hur många gäster har både hatt och glasögon?',p=>p.hat&&p.specs,'Utgå från hattarna. Räkna bara dem som också har glasögon.'],
        ['Hur många katter eller möss har glasögon?',p=>(cat(p)||mouse(p))&&p.specs,'Räkna glasögon på katter först, sedan på möss.'],
        ['Hur många har glasögon men saknar hatt?',p=>p.specs&&!p.hat,'Leta efter ett par fyrkantiga glasögon. Titta sedan uppåt.'],
        ['Hur många är utan både hatt och glasögon?',p=>!p.specs&&!p.hat,'Hoppa över alla som har något av tillbehören.'],
        ['Hur många har hatt eller glasögon eller båda?',p=>p.specs||p.hat,'Räkna varje gäst bara en gång, även den som har båda sakerna.'],
        ['Hur många hattar bärs av andra djur än kaniner?',p=>p.hat&&!bunny(p),'Stryk hattarna som sitter mellan två långa kaninöron.'],
        ['Grodorna utan hatt får tre flugor var. Hur många flugor behövs?',p=>frog(p)&&!p.hat,'Börja med att hitta de barhuvade grodorna.',3,'flugor'],
        ['Möss med glasögon och katter med hatt får varsin ballong. Hur många ballonger?',p=>(mouse(p)&&p.specs)||(cat(p)&&p.hat),'Gör två rundor. Leta först efter möss, sedan efter katter.'],
        ['Hur många har precis en av sakerna hatt och glasögon?',p=>p.hat!==p.specs,'Ta med den som har bara hatt eller bara glasögon.']
      ],
      [
        ['Alla med hatt får två kuponger var, utom katterna som får noll. Hur många kuponger går åt?',p=>p.hat&&!cat(p),'Stryk katterna. Hur många av de andra har hatt?',2,'kuponger'],
        ['Hur många öron har alla kaniner med hatt och alla möss utan hatt ihop?',p=>(bunny(p)&&p.hat)||(mouse(p)&&!p.hat),'Varje mus och varje kanin bidrar med två öron om hatten stämmer.',2,'öron'],
        ['Grodorna går hem. Hur många som är kvar har exakt en av sakerna hatt och glasögon?',p=>!frog(p)&&p.hat!==p.specs,'Uteslut först grodorna, sedan de som har båda sakerna eller ingen.'],
        ['Katter och möss får komma in med hatt. De andra behöver glasögon. Hur många släpps in?',p=>(cat(p)||mouse(p))?p.hat:p.specs,'Testa en regel i taget. Hatt gäller för två arter, glasögon för de två andra.'],
        ['Alla vill ha exakt en av sakerna hatt och glasögon. Hur många behöver lägga till eller ta av något?',p=>p.hat===p.specs,'Vem saknar båda sakerna? Vem har en sak för mycket?'],
        ['Gäster med hatt eller glasögon får tre kolor var. Ingen får dubbelt. Hur många kolor behövs?',p=>p.hat||p.specs,'Räkna dem som saknar båda sakerna och dra bort dem från alla 18.',3,'kolor'],
        ['Hur många par kan gäster utan glasögon bilda? Varje gäst får bara vara med i ett par.',p=>!p.specs,'Dela antalet möjliga deltagare med två och räkna bara hela par.',0,'par'],
        ['Alla med glasögon ska åka hem. Hur många bilar behövs minst om fyra gäster får plats i varje?',p=>p.specs,'En enda extra passagerare kan betyda en bil till.',-4,'bilar'],
        ['Katter med hatt stannar hemma. Alla andra ska paddla. Hur många trepersonerskanoter behövs minst?',p=>!(cat(p)&&p.hat),'Dra bort katterna med hatt från alla 18. Dela sedan upp resten i treor.',-3,'kanoter']
      ]
    ];
    const [q,test,hint,factor=1,unit]=tasks[level-1][i];
    let animals,n,totals;
    // Undvik tomma grupper och serier av triviala ja-svar.
    for(let k=0;k<200;k++){
      const kinds=shuffle(seq(rows*cols).map(j=>j<4?j:r(4)),r);
      animals=kinds.map(kind=>({kind,hat:r(2)===1,specs:r(2)===1}));
      totals=seq(rows).map(row=>animals.slice(row*cols,(row+1)*cols).filter(test).length);
      n=sum(totals);
      if(n>=(level===1&&i===5?1:2) && n<=animals.length-2 && (factor>=1 || (factor===0?n%2===1:n%factor!==0)))break;
    }
    const answer=factor===0?Math.floor(n/2):factor<0?Math.ceil(n/(-factor)):n*factor;
    const scale=level===1?1.39:1.04;
    const render=solved=>svg(animals.map((p,j)=>`${j%cols===0?'Rad '+(1+Math.floor(j/cols))+'. ':''}${species[p.kind]}${p.hat?' med hatt':''}${p.specs?' med glasögon':''}`).join(', '),
      rect(4,4,552,272,23,'#eee8ff')+
      animals.map((p,j)=>{
        const x=12+(j%cols+.5)*536/cols,y=8+(Math.floor(j/cols)+.5)*264/rows;
        const yes=test(p);
        return (solved&&yes?rect(x-40*scale,y-40*scale,80*scale,80*scale,16,mint,2.8):'')+
          `<g opacity="${solved&&!yes ? .24 : 1}">${group(x,y+7*scale,scale,guest(p))}</g>`;
      }).join(''));
    const vehicles=answer!==2?(answer-1)+' '+unit:factor===-4?'En bil':'En kanot';
    const calc=factor===0?` Det räcker till ${answer} hela par och en gäst blir över.`:
      factor<0?` ${vehicles} rymmer ${(answer-1)*(-factor)} gäster. Det behövs alltså ${answer} ${unit}.`:
      factor>1?` ${n} × ${factor} = ${answer} ${unit}.`:'';
    const explain=`Räkna de markerade djuren rad för rad, uppifrån och ner. ${totals.join(' + ')} = ${n}.${calc}`;
    const step=factor>1?factor:1;
    function walkthrough(){
      const steps=[];
      const s=Math.min(440/cols,238/rows)/88;
      const y=j=>10+(j+.5)*240/rows;
      function grid(row){
        return animals.map((p,j)=>{
          const r=Math.floor(j/cols),c=j%cols;
          const item=group(0,7,1,guest(p)),on=r===row;
          const mark=test(p)?rect(-41,-41,82,82,15,mint,2.5)+item:`<g opacity=".17">${item}</g>`;
          const draw=on?(test(p)?pop(mark,c*160):motion('Dim',item,c*160)):(r<row?mark:item);
          return group(6+(c+.5)*440/cols,y(r),s,draw);
        }).join('')+totals.map((v,r)=>r>row?'':(r===row?x=>pop(x,cols*160):x=>x)(
          pill(503,y(r),76,String(v),row===r?gold:'white',30))).join('');
      }
      for (let r=0;r<rows;r++){
        const find=level!==3?hint:([
          'Markera gäster med hatt. Hoppa över alla katter.',
          'Ta med kaniner med hatt och möss utan hatt.',
          'Hoppa över grodorna. Vilka andra har bara en av sakerna?',
          'Katter och möss behöver hatt. De andra behöver glasögon.',
          'Leta efter gäster som har båda sakerna eller ingen av dem.',
          'Markera alla som har hatt, glasögon eller båda delarna.',
          'Vi ska para ihop gäster utan glasögon. Hitta dem först.',
          'Markera alla med glasögon. De ska åka med i bilarna.',
          'Hoppa över katterna med hatt. Alla andra ska paddla.'
        ])[i];
        const note=r===0?find:r===1?'Fortsätt på nästa rad. Räkna varje träff en gång.':'Kolla även sista raden. Ta med alla som passar in.';
        steps.push(stepFrame(`${note} Rad ${r+1} ger ${totals[r]}.`,grid(r)));
      }
      const matches=animals.filter(test);
      const equation=totals.join(' + ')+' = '+n;
      const groupSize=factor===0?2:factor<0?-factor:factor;
      const bundles=factor<=0?Math.ceil(n/groupSize):n;
      const perLine=Math.min(6,bundles);
      const lines=Math.ceil(bundles/perLine);
      const drawGroups=seq(bundles).map(k=>{
        const partial=(k+1)*groupSize>n && factor<=0;
        const m=Math.min(bundles-perLine*Math.floor(k/perLine),perLine);
        const x=280+(k%perLine-(m-1)/2)*(526/perLine);
        const y=61+(Math.floor(k/perLine)+.5)*(187/lines);
        const width=526/perLine-7, height=187/lines-7;
        const members=factor>0?[matches[k]]:matches.slice(k*groupSize,(k+1)*groupSize);
        const f=Math.min((width-10)/(members.length*78), (height-8)/(factor>1?114:80),1.2);
        const heads=members.map((p,j)=>group((j-(members.length-1)/2)*f*78,f*(factor>1?-8:7),f,guest(p))).join('');
        const chips=factor<=1?'':seq(factor).map(j=>dot((j-(factor-1)/2)*21*f,41*f,8*f,gold,2)).join('');
        return group(x,y,1,pop(rect(-width/2,-height/2,width,height,13,partial?factor===0?pink:gold:'white',2)+heads+chips,k*78));
      }).join('');
      const result=factor===1?equation:factor>1?`${n} × ${factor} = ${answer}`:factor===0?`${answer} par + 1 gäst`:`${n} gäster → ${answer} ${unit}`;
      const count=factor>1?` Räkna ${factor} gula prickar per gäst.`:'';
      steps.push(stepFrame('Lägg ihop raderna. '+equation+'.'+count+calc,pop(pill(280,33,336,result,mint,25),600)+drawGroups));
      return steps;
    }
    return put('kalaset','logik',level,i,{q,hint,a:numbers(answer,answer-step,answer+step,step>1?n:answer-2),why:explain,walkthrough},render);
  }


  // Trappsteg mot kameran gör att alla staplars toppar syns. Inga svävande klossar.
  const faces=[
    [mint,'#46cba9','#229c97'],
    [gold,'#ffb53d','#fa8f45'],
    [pink,'#f6789d','#d65386'],
    [lilac,'#9785f2','#7360d0']
  ];
  function stackView(plan,numbered,palette,locate){
    const tiles=[];
    let low=Infinity,high=-Infinity,left=Infinity,right=-Infinity;
    plan.forEach((row,v)=>row.forEach((height,u)=>{
      if(!height)return;
      const x=42*(u-v),y=18*(v+u);
      low=Math.min(low,y-18-36*height);
      high=Math.max(high,y+18);
      left=Math.min(left,x-42);
      right=Math.max(right,x+42);
      tiles.push({z:u+v,x,y,height});
    }));
    tiles.sort((a,b)=>a.z-b.z);
    const scale=Math.min(251/(high-low),302/(right-left));
    const blocks=tiles.map(t=>seq(t.height).map(z=>{
      const [top,l,r]=palette[z];
      locate?.(t,z,scale*(t.x-(right+left)/2),scale*(t.y-(z+1)*36+13-(high+low)/2));
      return group(t.x,t.y-(z+1)*36,1,
        path('M-42 0L0 18V54L-42 36Z',l,2.4)+path('M42 0L0 18V54L42 36Z',r,2.4)+
        path('M0-18 42 0 0 18-42 0Z',top,2.4)+
        (numbered&&t.height===z+1?label(0,8,t.height,24):''));
    }).join('')).join('');
    return group(0,0,scale,group(-(right+left)/2,-(high+low)/2,1,blocks));
  }

  function build(level,i,v=0){
    const plans=[
      ['211 110','221 100','211 111','221 210','221 211','222 210','211 210 100','222 211 110','221 221 111'],
      ['321 221 100','322 211 110','332 331 111','321 221 210','332 322 210','332 321 111','321 321 310','331 321 210','333 321 221'],
      ['432 331 220','433 322 311','4321 3211 2211','443 332 321','432 431 220','4321 3211 3110','433 332 321','443 321 321','4432 4321 3211']
    ];
    // Bevara uppgifter som kräver ett särskilt format eller lika många ettor och treor.
    const options=level===2 && i===6 ? [plans[1][6],'332 321 110','332 322 111','322 222 210','332 331 111'] :
      level===3 && i===2 ? [plans[2][2],'4332 3221 2110','4432 3211 2100','4322 3221 2211'] : plans[level-1];
    const which=(options.indexOf(plans[level-1][i])+v)%options.length;
    const palette=faces.map((_,j)=>faces[(j+v)%faces.length]);
    const plan=options[which].split(' ').map(row=>Array.from(row,Number));
    const heights=plan.flat().filter(Boolean).sort((a,b)=>a-b);
    const max=Math.max(...heights),total=sum(heights),n=heights.length;
    const eq=k=>heights.filter(h=>h===k).length;
    const floors=seq(max).map(j=>heights.filter(h=>h>j).length);
    const countWhy=`Räkna våningarna nerifrån. ${floors.join(' + ')} = ${total}. Även klossarna längst in bär upp tornet.`;
    const fillWhy=`${n} staplar med ${max} i varje kräver ${n*max} klossar. Du har ${total}, så det saknas ${n*max-total}.`;
    const cut=k=>sum(heights.map(h=>Math.max(0,h-k)));
    const full=plan.length*plan[0].length;
    const tasks=[
      [
        ['Hur många klossar har en annan kloss ovanpå sig?',total-n,'Varje stapel har en topp. Under vilka toppar finns en kloss till?',`I varje dubbelstapel finns en kloss med en annan ovanpå sig. Räkna taken på våning två. De är ${eq(2)}.`],
        ['Hur många klossar behövs till hela bygget?',total,'Räkna en våning i taget. Glöm inte botten under de höga tornen.',countWhy],
        ['Det regnar rakt ner. Hur många klossar får regn på ovansidan?',n,'Leta efter alla platta tak, både höga och låga.',`Varje stapel har ett tak. Räkna alla tak. ${eq(1)} + ${eq(2)} = ${n} blöta ovansidor.`],
        ['Hur många klossar är det på bottenvåningen?',n,'Varje stapel börjar med en kloss på golvet.',`Du ser ${eq(1)} enkla staplar och ${eq(2)} dubbla. De behöver en bottenkloss var, alltså ${n}.`],
        ['Alla staplar ska bli två klossar höga. Hur många klossar saknas?',2*n-total,'Leta efter de låga taken.',fillWhy],
        ['En mus lägger en ost under varje kloss på våning två. Hur många ostar går åt?',floors[1],'Leta efter taken på våning två.',`En ost i varje dubbelstapel. Det finns ${floors[1]} sådana, alltså ${floors[1]} ostar.`],
        ['Hur många klossar är det om du räknar även dem du inte ser?',total,'En dubbelstapel räknas som två.',countWhy],
        ['Lyft bort den översta klossen från varje stapel. Hur många blir kvar?',total-n,'En enkelstapel försvinner helt. En dubbelstapel blir en enkelstapel.',`Det står kvar en kloss under varje tak på våning två. Det blir ${total-n} klossar kvar.`],
        ['Två flaggor på varje hög stapel och en på varje låg. Hur många flaggor behövs?',total,'Höga staplar har två klossar, låga har en.',`${eq(2)} höga staplar får ${eq(2)*2} flaggor. Lägg till ${eq(1)} för de låga. Totalt ${total} flaggor.`]
      ],
      [
        ['Hur många staplar är exakt två klossar höga?',eq(2),'Räkna bara tak på våning två.',`${floors[1]} staplar når till våning två. Av dem fortsätter ${floors[2]} till våning tre. Kvar blir ${eq(2)} staplar.`],
        ['Hur många klossar har bygget sammanlagt?',total,'Räkna taken och använd siffrorna i nyckeln för att se staplarnas höjder.',countWhy],
        ['Hur många klossar ligger högre än bottenvåningen?',total-n,'Räkna varje kloss på våning två och sedan de på våning tre.',`På våning två finns ${floors[1]} klossar, även under de högsta taken. På våning tre finns ${floors[2]}. Summan blir ${total-n}.`],
        ['Varje stapel ska bli tre klossar hög. Hur många behöver du hämta?',3*n-total,'Låga staplar saknar två klossar. Mellanhöga saknar en.',fillWhy],
        ['Ta bort varje stapel som är tre klossar hög. Hur många klossar blir kvar?',total-3*eq(3),'Räkna bara enkla och dubbla staplar.',`Räkna en per låg stapel och två per mellanhög. Det blir ${eq(1)} + ${2*eq(2)} = ${total-3*eq(3)} klossar.`],
        ['Hur många klossar behövs för att fylla ut bygget till en stor kub på 3 × 3 × 3?',27-total,'En hel kub har nio klossar i var och en av tre våningar.',`Bygget har ${floors.join(' + ')} = ${total} klossar. Till en kub behövs 27. Du saknar ${27-total}.`],
        ['Flytta en toppkloss i taget. Hur många flyttar krävs minst för att alla befintliga staplar ska bli lika höga?',eq(3),'Sikta på två klossar i varje stapel. Vem har en extra och vem saknar en?',`${eq(3)} höga staplar kan lämna en var till ${eq(1)} låga. Då får alla två klossar. Alla de höga måste ändras, så ${eq(3)} flyttar är bäst.`],
        ['Du får en poäng per kloss och en extra per stapel med tre. Vad blir poängen?',total+eq(3),'Räkna hela bygget först. Lägg sedan till bonusen för de högsta tornen.',`Våningarna ger ${floors.join(' + ')} = ${total}. De ${eq(3)} högsta staplarna ger extra poäng, alltså ${total+eq(3)} totalt.`],
        ['Lyft bort en kloss från toppen på varje stapel. Hur många klossar har då en annan kloss över sig?',eq(3),'Vilka staplar är fortfarande minst två klossar höga?',`Bara de ${eq(3)} trippelstaplarna har två klossar kvar. Den nedersta i varje sådan stapel är fortfarande täckt.`]
      ],
      [
        ['Ta bort alla klossar ovanför våning två. Hur många tar du bort?',cut(2),'Varje fyrastapel förlorar två klossar och varje trestapel en.',`Våning tre har ${floors[2]} klossar och våning fyra har ${floors[3]}. Du tar alltså bort ${cut(2)}.`],
        ['Två poäng per synligt tak och tre extra per stapel högre än två. Vad blir poängen?',n*2+3*floors[2],'Räkna staplarna först. De höga ger både vanliga poäng och bonus.',`${n} tak ger ${n*2} poäng. ${floors[2]} staplar ger tre extra var. Totalt ${n*2+3*floors[2]} poäng.`],
        ['Hur många klossar till skulle fylla ut hela bygget till 4 × 3 × 4?',4*full-total,'Fyra hela våningar har tolv klossar var.',`Du har ${floors.join(' + ')} = ${total} klossar. Ett fullt block rymmer ${full*4}. Det fattas ${full*4-total}.`],
        ['Du får bygga om allt. Hur många hela torn med fyra klossar kan du bygga som mest?',Math.floor(total/4),'Summera alla våningarna och dela sedan med fyra.',`Du har ${total} klossar. ${Math.floor(total/4)} hela torn använder ${4*Math.floor(total/4)}. Resten räcker inte till ännu ett torn.`],
        ['Vilket är det största antalet klossar du får bort med ett enda vågrätt snitt mellan våningarna? Allt ovanför snittet lyfts av.',total-n,'Lägg snittet så långt ner du kan utan att ta bort bottenvåningen.',`Ta allt ovanför första våningen. Då lossnar ${floors.slice(1).join(' + ')} = ${total-n} klossar.`],
        ['Alla befintliga staplar ska bli tre höga. Hur många extra klossar behövs om du får flytta de du har?',3*n-total,'De högsta staplarna får bidra till de lägsta. Tänk på totalsumman.',`Målet är ${n} × 3 = ${3*n} klossar. Du har ${total}. Flytta överskottet först och lägg till ${3*n-total}.`],
        ['Hur många klossar har en kloss direkt ovanför och en direkt under sig?',cut(2),'Räkna bort både toppen och botten i varje stapel. En enkelstapel har ingen mittenkloss.',`I varje trestapel finns en mittenkloss, i varje fyrastapel två. Det ger ${eq(3)} + ${eq(4)*2} = ${cut(2)}.`],
        ['Alla staplar ska finnas kvar och vara lika höga. Hur många klossar kan du som mest plocka bort?',total-n,'En stapel får aldrig bli lägre än en kloss.',`Lämna en bottenkloss i var och en av de ${n} staplarna. Då får du ta bort ${total} − ${n} = ${total-n}.`],
        ['Två byggen som detta rivs. Hur många hela små kuber på 2 × 2 × 2 räcker klossarna till?',Math.floor(total/4),'Två lika byggen ger dubbelt så många klossar. En liten kub kräver åtta.',`Ett bygge innehåller ${floors.join(' + ')} = ${total}. Två ger ${2*total}. Det räcker till ${Math.floor(total/4)} hela kuber med åtta i varje.`]
      ]
    ];
    const [q,answer,hint,why]=tasks[level-1][i];
    const render=solved=>svg('Trappbyggnad utan hål under klossarna. Staplarnas höjd radvis från de bakre hörnen. '+plan.map(row=>row.join(', ')).join('. '),
      rect(5,4,340,272,24,'#ede7ff')+group(175,140,1,stackView(plan,solved,palette))+
      rect(355,4,200,272,24,'#d7f6f1')+label(455,35,'Våning',26)+
      seq(max).map(j=>{
        const z=max-1-j, y=45+((j+.5)*179/max);
        return group(411,y,.76,path('M-42-11 0-28 42-11 0 6Z',palette[z][0])+
          path('M-42-11 0 6V29L-42 12Z',palette[z][1])+path('M42-11 0 6V29L42 12Z',palette[z][2]))+
          label(492,y+11,z+1,36);
      }).join('')+label(455,257,'Inga hål',23));
    function walkthrough(){
      const task=10*level+i+1;
      const sources=new Map();
      const model=stackView(plan,true,palette,(tile,z,x,y)=>{
        if(!sources.has(tile))sources.set(tile,[]);
        sources.get(tile).push([155+.93*x,130+.93*y]);
      });
      const steps=[stepFrame('Varje siffra visar hur många klossar som står på varandra. Även dolda klossar räknas.',
        group(155,130,.93,model)+label(420,36,'Antal staplar',25)+
        seq(max).map(j=>{
          const h=max-j;
          return pop(pill(420,48+(j+.5)*192/max,216,`Höjd ${h} → ${eq(h)} st`,palette[h-1][0],21),j*260);
        }).join(''))];
      // Plocka isär bygget från de verkliga skärmpositionerna. Staplarna
      // behåller sin höjd. För hela lådor behövs även de tomma platserna.
      const columns=[...sources.values()].sort((a,b)=>a.length-b.length);
      if(task===26||task===33)while(columns.length<full)columns.push([]);
      const pitch=Math.min(55,424/columns.length);
      const pos=(j,z)=>[223+pitch*(j-(columns.length-1)/2),227-47*(z-1)];
      const bloc=(z,text='',fill=palette[z-1][0])=>rect(-pitch*.44,-18,pitch*.88,36,6,fill,2.4)+
        (text?label(0,8,text,23):path(`M${-pitch*.44+5}-10h${pitch*.88-10}`,'none',1.4));
      const slide=([x,y],[a,b],body,delay=0)=>group(a,b,1,motion('Slide',body,delay,`--sx:${x-a}px;--sy:${y-b}px`));
      const lay=fn=>columns.map((col,j)=>seq(col.length).map(z=>fn(col.length,z+1,j,col[z])).join('')).join('');
      const counts=(values,delay=0)=>values.map((v,k)=>
        pop(pill(492,pos(0,k+1)[1],88,`= ${v}`,v?palette[k][0]:'white',21),delay+120*k)).join('');
      const sumText=floors.join(' + ')+' = '+total;
      steps.push(stepFrame('Dra ut staplarna bredvid varandra. Nu kan vi räkna varje våning från vänster till höger.',
        pill(280,36,305,sumText,'white',26)+lay((h,z,j,src)=>slide(src,pos(j,z),bloc(z),58*j))+counts(floors,990)));
      // Varje ruta som räknas får ett märke. Räkna exakt den del som frågan gäller.
      const mark=(take,formula,note=why,score=false)=>{
        const values=Array(max).fill(0);
        const art=lay((h,z,j)=>{
          if((task===18||task===29)&&h===z)return group(...pos(j,z),1,motion('Lift',bloc(z),j*61));
          const value=Number(take(h,z));
          values[z-1]+=value;
          return group(...pos(j,z),1,value?pop(bloc(z,score?'+'+value:'✓'),j*70+(z-1)*95):motion('Dim',bloc(z),j*50));
        });
        steps.push(stepFrame(note,art+counts(values,580)+pop(pill(280,36,350,formula,mint,26),1150)));
      };
      const add=parts=>parts.join(' + ')+' = '+answer;
      const fill=target=>{
        const holes=[],spares=[];
        let art=columns.map((col,j)=>seq(Math.max(target,col.length)).map(k=>{
          const z=k+1,p=pos(j,z);
          if(z>target){spares.push(p);return '';}
          if(z>col.length){holes.push(p);return '';}
          return group(...p,1,bloc(z));
        }).join('')).join('');
        art+=holes.map((p,j)=>j<spares.length?slide(spares[j],p,bloc(target,'↓',sky),j*140):
          group(...p,1,pop(bloc(1,'+',mint),(spares.length?960:60)+j*46))).join('');
        const formula=task===27?`${answer} flytt${answer===1?'':'ar'}`:`${target} × ${columns.length} − ${total} = ${answer}`;
        steps.push(stepFrame(why,art+pop(pill(280,36,350,formula,mint,26),1250)+
          label(493,153,task===27?'Flytta':'Lägg till',21)+pill(493,194,88,task===27?'↓':'+',task===27?sky:mint)));
      };
      switch(task){
        case 11: mark((h,z)=>z===1&&h===max,answer+' med en kloss över',
          'Varje hög stapel har en bottenkloss med en kloss ovanpå. Räkna bockarna.'); break;
        case 29: mark((h,z)=>z===1&&h===max,answer+' med en kloss över'); break;
        case 18: mark((h,z)=>z<h,answer+' kvar'); break;
        case 12: case 17: case 22:
          mark(()=>true,sumText);break;
        case 13: mark((h,z)=>z===h,add([eq(1),eq(2)]));break;
        case 14: mark((h,z)=>z===1,n+' på botten');break;
        case 15: case 24: case 26: case 33: fill(max);break;
        case 16: mark((h,z)=>z===2,answer+' '+(answer===1?'ost':'ostar'));break;
        case 19: mark(()=>1,add([eq(2)*2,eq(1)]),why,true);break;
        case 21: mark((h,z)=>h===2&&z===2,`${floors[1]} − ${floors[2]} = ${answer}`);break;
        case 23: case 35: case 38: mark((h,z)=>z>1,add(floors.slice(1)));break;
        case 25: mark(h=>h<3,add([eq(1),2*eq(2)]));break;
        case 27: fill(2);break;
        case 28: mark((h,z)=>z===3?2:1,add([total,eq(3)]),why,true);break;
        case 31: mark((h,z)=>z>2,add(floors.slice(2)));break;
        case 32: mark((h,z)=>z===h?(h>2?5:2):0,add([n*2,3*floors[2]]),why,true);break;
        case 36: fill(3);break;
        case 37: mark((h,z)=>z>1&&z<h,add([eq(3),eq(4)*2]));break;
        case 34: case 39: {
          const cubes=task===39,amount=cubes?2*total:total,need=cubes?8:4;
          const unit=cubes?stackView([[2,2],[2,2]],false,palette):stackView([[4]],false,palette);
          const noun=cubes?'kuber':'torn';
          const art=seq(answer).map(j=>group(280+(j-(answer-1)/2)*(510/answer),127,
            Math.min(cubes ? .39 : .49,480/(answer*230)),pop(unit,j*180))).join('');
          steps.push(stepFrame(why,pill(280,36,345,`${amount} klossar i grupper om ${need}`,'white')+
            art+pop(pill(280,224,312,`${answer} ${noun} · ${amount%need} över`),1110)));
          break;
        }
      }
      return steps;
    }
    return put('klossbygget','rum',level,i,{q,hint,why,a:numbers(answer,answer+1,answer-1,answer>8?answer-3:answer+2),walkthrough},render);
  }


  // Hålpapper. Varje punkt är en cell på den hopvikta gula delen.
  // Positiva tal viker in från vänster eller uppifrån, negativa från höger eller nerifrån.
  function fold(level,i,v=0){
    const cards=[
      [
        [4,4,2,0,'10'], [4,4,0,2,'21'], [4,4,-2,0,'12'],
        [4,4,0,-2,'01 30'], [4,4,2,0,'00 12'], [4,4,0,2,'10 21'],
        [4,4,-2,0,'01 13 10'], [4,4,0,-2,'00 11 31'], [4,4,2,0,'10 01 13']
      ],[
        [4,4,2,2,'01'], [4,4,-2,2,'11'], [4,4,-2,-2,'00 11'],
        [6,4,3,-2,'00 11'], [6,4,-3,2,'21 10'], [4,6,-2,-3,'01 12'],
        [6,6,3,3,'00 11 12'], [6,6,-3,3,'01 10 22'], [6,6,3,-3,'20 01 12']
      ],[
        [5,4,1,0,'02 11 32'], [4,5,0,-2,'20 12 31'], [5,5,-2,0,'00 13 22'],
        [5,5,2,1,'10 23'], [5,5,-1,2,'31 02'], [5,5,1,-2,'00 31 12'],
        [6,5,-2,-2,'00 22 31'], [5,6,2,-1,'04 21 12'], [6,6,-2,2,'10 20 33']
      ]
    ];
    const [w,h,dx0,dy0,holes]=cards[level-1][i];
    // Spegla både viklinjen och hålen, innan frågan och facit skapas.
    const fx=v&1?-dx0:dx0,fy=v&2?-dy0:dy0;
    const x0=Math.max(fx,0),x1=w+Math.min(fx,0),y0=Math.max(fy,0),y1=h+Math.min(fy,0);
    const marks=holes.split(' ').map(([x,y])=>[v&1?x1-1-x:x0+Number(x),v&2?y1-1-y:y0+Number(y)]);
    const reflect=(x,n,d)=>{
      if(!d)return [x];
      const mirror=2*(d>0?d:n+d)-1-x;
      return mirror>=0&&mirror<n?[x,mirror]:[x];
    };
    const unfold=pts=>pts.flatMap(([x,y])=>reflect(y,h,fy).flatMap(v=>reflect(x,w,fx).map(u=>v*w+u)));
    const single=marks.map(([x,y])=>y*w+x);
    const answer=unfold(marks);
    const r=random(18293+2431*level+137*i+v*11317);
    const same=(xs,ys)=>xs.length===ys.length&&xs.every(x=>ys.includes(x));
    const choices=[answer];
    function offer(xs){
      if(choices.length<4&&!choices.some(ys=>same(xs,ys)))choices.push(xs);
    }
    const cells=seq(w*h);
    const inside=k=>k%w>=x0&&k%w<x1&&Math.floor(k/w)>=y0&&Math.floor(k/w)<y1;
    // Låt minst ett lockbete ha rätt hål i det gula fältet men fel i fliken.
    const empty=shuffle(cells.filter(k=>!answer.includes(k)&&!inside(k)),r);
    const moved=shuffle(answer.filter(k=>!inside(k)),r);
    if(empty.length&&moved.length)offer(answer.map(k=>k===moved[0]?empty[0]:k));
    // Andra rimliga hålmönster med samma antal hål.
    for(const k of shuffle(cells.filter(k=>inside(k)&&!single.includes(k)),r)){
      const sample=marks.slice();
      sample[r(sample.length)]=[k%w,Math.floor(k/w)];
      const alt=unfold(sample);
      if(alt.length===answer.length)offer(alt);
      if(choices.length===3)break;
    }
    if(fx&&fy){
      const cross=answer.filter(k=>(k%w<x0||k%w>=x1)&&(Math.floor(k/w)<y0||Math.floor(k/w)>=y1));
      if(cross.length)offer(answer.filter(k=>!cross.includes(k)));
    }
    for(const k of empty){
      if(choices.length===4)break;
      offer(answer.map(v=>v===moved[0]?k:v));
    }
    const sorted=shuffle(choices,r),correct=sorted.indexOf(answer);
    const top=fy>0?'uppifrån':'nerifrån',side=fx>0?'vänster':'höger';
    const direction=[fx?'från '+side:'',fy?top:''].filter(Boolean).join(' och ');
    const q=level===1?'Vik in det grå fältet och gör hål genom pappret. Hur ser pappret ut när du öppnar det?':
      level===2?'Vik in båda grå delarna och stansa hålen. Vilket papper får du när du viker upp?':
        'Vik in de grå fälten och stansa hålen. Vilket papper får du när du viker upp?';
    const hint=level<3?'Tänk att varje vikning är en spegel. Ett hål intill vecket får sin tvilling precis på andra sidan.':
      'Flikarna täcker inte hela pappret. Spegla bara hål som faktiskt går igenom en flik.';
    const why=`Vik in ${direction}. ${level===1?'Varje hål får en tvilling lika långt från vecket.':level===2?'Varje hål går genom fyra lager.':'Räkna lagren vid varje hål.'} Det blir ${level===3?marks.map(p=>unfold([p]).length).join(' + ')+' = ':''}${answer.length} hål. I bild ${correct+1} visar rosa prickar hålen i flikarna.`;
    const dx=109/Math.max(w,h);
    function sheet(mode,spots,solved=false){
      const fold=mode==='fold',punch=mode==='punch',plain=mode==='plain';
      const cell=plain?104/Math.max(w,h):dx;
      const arrow=(x,y,angle)=>group(x,y,.81,
        `<g transform="rotate(${angle})">${path('M-9-3H0V-8L10 0 0 8V3H-9Z',ink,1)}</g>`);
      let body=cells.map(k=>{
        if(punch&&!inside(k))return '';
        const x=(k%w)*cell,y=Math.floor(k/w)*cell;
        const fill=plain?'#fff9e6':inside(k)?gold:'#ccc9db';
        return rect(x,y,cell,cell,0,fill,1.3)+
          (spots.includes(k)?dot(x+cell/2,y+cell/2,cell*.33,solved&&!single.includes(k)?pink:ink,1.8):'');
      }).join('');
      if(fold){
        if(fx)body+=arrow((fx>0?fx/2:w+fx/2)*cell,(y0+y1)/2*cell,fx>0?0:180);
        if(fy)body+=arrow((x0+x1)/2*cell,(fy>0?fy/2:h+fy/2)*cell,fy>0?90:270);
      }
      body+=punch?rect(x0*cell,y0*cell,(x1-x0)*cell,(y1-y0)*cell,1,'none',3):
        rect(0,0,w*cell,h*cell,2,'none',3);
      return group(-w*cell/2,-h*cell/2-(plain?6:0),1,body);
    }
    const describe=spots=>spots.map(k=>`rad ${Math.floor(k/w)+1} kolumn ${k%w+1}`).join(', ');
    const render=solved=>svg(`${h} rader och ${w} kolumner. Vik in ${fx?Math.abs(fx)+' kolumner från '+side:''} ${fy?Math.abs(fy)+' rader '+top:''}. Hål i ${describe(single)}. `+
      sorted.map((opts,j)=>`Bild ${j+1}. ${describe(opts)}`).join('. '),
      rect(7,3,546,119,24,'#ede6ff')+
      label(71,73,'Vik',32)+group(179,62,1,sheet('fold',[]))+
      path('M259 63h42m-11-11 11 11-11 11','none',6)+
      group(381,62,1,sheet('punch',single))+label(487,73,'Hål',32)+
      sorted.map((spots,j)=>panel(j,solved&&correct===j,sheet('plain',spots,solved&&correct===j))).join(''));
    function walkthrough(){
      const cell=218/Math.max(w,h);
      const centered=body=>group(146-w*cell/2,130-h*cell/2,1,body);
      const border=rect(0,0,w*cell,h*cell,2,'none',3);
      const paint=(list,fill,holes,punch=false)=>list.map(k=>{
        const x=(k%w)*cell,y=Math.floor(k/w)*cell;
        const spot=dot(x+cell/2,y+cell/2,cell*.29,single.includes(k)?ink:pink,2.4);
        return rect(x,y,cell,cell,1,fill,1.8)+(holes.includes(k)?punch?pop(spot,holes.indexOf(k)*330):spot:'');
      }).join('');
      const dash=(x,y,X,Y)=>`<path d="M${x} ${y}L${X} ${Y}" stroke-dasharray="6 6" stroke-width="4"/>`;
      const text=(title,eq)=>label(401,94,title,26)+pop(pill(401,147,227,eq,mint,27),550);
      const base=cells.filter(inside);
      const startHoles=single.length===1?'det svarta hålet':'de svarta hålen';
      const steps=[stepFrame(`Vik in ${direction}. Börja med ${startHoles} i den gula delen.`,
        centered(paint(cells,'#d7d4e4',[])+paint(base,gold,single,true)+border)+text('Stansa',single.length+' hål'))];
      let open=base;
      // Fäll ut i omvänd ordning. Flikens grupp roterar runt just den kant
      // som veks in, även när fliken täcker mindre än halva pappret.
      for(const horizontal of [false,true]){
        if(horizontal?!fx:!fy)continue;
        const ax=horizontal?(fx>0?x0:x1)*cell:0,ay=horizontal?0:(fy>0?y0:y1)*cell;
        const flap=cells.filter(k=>!open.includes(k)&&(horizontal||k%w>=x0&&k%w<x1));
        const a=open.filter(k=>answer.includes(k)).length,b=flap.filter(k=>answer.includes(k)).length;
        const art=paint(cells,'#d7d4e4',[])+paint(open,'#fff7dd',answer)+paint(base,gold,single)+
          group(ax,ay,1,motion(horizontal?'FlipX':'FlipY',group(-ax,-ay,1,paint(flap,'#fffae7',answer))))+
          (horizontal?dash(ax,0,ax,h*cell):dash(x0*cell,ay,x1*cell,ay))+border;
        const edge=horizontal?side:fy>0?'uppåt':'nedåt';
        const note=b===a?'Varje hål får en tvilling lika långt från vecket.':
          'Spegla bara de hål som fliken täckte.';
        steps.push(stepFrame(`Vik ut ${horizontal?'åt ':''}${edge}. ${note}`,
          centered(art)+text('Fäll ut',`${a} + ${b} = ${a+b}`)));
        open=open.concat(flap);
      }
      steps.push(stepFrame(`Börja med ${startHoles}. Med de rosa hålen blir det ${answer.length} hål. Det stämmer med bild ${correct+1}.`,
        centered(paint(cells,'#fff7dd',answer)+border)+
        group(405,113,1.3,rect(-75,-74,150,154,17,'white',2.2)+sheet('plain',answer,true)+
          pop(pill(0,65,136,'Bild '+(correct+1),mint),350))));
      return steps;
    }
    return put('halpapper','rum',level,i,{q,hint,why,a:indices(correct),numbered:true,walkthrough},render);
  }

  for(let level=1;level<=3;level++){
    for(let i=0;i<9;i++){
      for (const make of [aliens,party,build,fold]) {
        const vary=v=>Object.assign(make(level,i,v),{vary});
        addQuestions([vary(0)]);
      }
    }
  }
})();
;

// workshop
// Varje pussel har samma bräde på alla enheter. Spelaren redigerar en kort
// sträng lokalt. Värden kontrollerar dragens giltighet och räknar själv ut resultatet.
const Workshop = (() => {
  const items = [];
  const digits = '0123456789abcdefghijklmnp';
  const unpack = value => Array.from(value,c=>digits.indexOf(c));
  const arr = (n,fn)=>Array.from({length:n},(_,i)=>fn(i));
  const repeat = (n,fn)=>arr(n,fn).join('');
  const xy = (i,w)=>'ABCDEFG'[i%w]+(1+Math.floor(i/w));
  function adjacent(i,j,w) {
    return Math.abs(Math.floor(i/w)-Math.floor(j/w))+Math.abs(i%w-j%w)===1;
  }
  function add(family,title,cat,maps,make) {
    maps.forEach((map,i)=>{
      const level = Math.floor(i/9)+1;
      const vary=v=>({id:'bygg-'+family+'-'+level+'-'+(i%9+1),level,stage:Math.floor(i/3)%3,
        family,title,cat,interactive:true,vary,...make(...changedMap(family,map,v,i),v)});
      items.push(vary(0));
    });
  }
  function shuffle(list,seed) {
    const copy=[...list];
    for(let i=copy.length-1;i>0;i--) {
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const j=Math.floor((i+1)*seed/4294967296);
      [copy[i],copy[j]]=[copy[j],copy[i]];
    }
    return copy;
  }
  function changedMap(family,map,v,i) {
    if (!v || family==='words') return map;
    if (family==='queue') {
      const [solution,animals,clues]=map;
      const order=shuffle(arr(animals.length,k=>k),v*4219+i*3989);
      const key=k=>order.indexOf(Number(k));
      const newList=order.map(k=>(animals[k]+v)%beasts.length);
      const rules=clues.map(([op,a,b])=>op+key(a)+(op==='p'?b:key(b)));
      return [[...solution].map(key).join(''),newList,shuffle(rules,v*1789+i)];
    }
    if (family==='fruit') {
      // Flytta alla priser lika långt. Differenser förblir positiva och varje rad är lösbar.
      const [a,b,c,lines,last]=map;
      const shift=1+(v-1)%4;
      return [a+shift,b?b+shift:0,c?c+shift:0,lines,last];
    }
    // Tre symmetriska nybörjarbanor ser likadana ut i spegeln.
    // Växla med en bana som kräver lika många tryck.
    if (family==='lights' && [1,6,8].includes(i) && (v&4)) map=lightsMaps[i-1];
    const [w,h,first,second,third,fourth]=map;
    const flipX=!!(v&1), flipY=!!(v&2);
    const index=n=>{
      const x=n%w,y=Math.floor(n/w);
      return (flipY?h-1-y:y)*w+(flipX?w-1-x:x);
    };
    const path=s=>unpack(s).map(i=>digits[index(i)]).join('');
    if (family==='trail') {
      // Omvänd färdriktning ger ytterligare en lösbar bana.
      const route=path(first);
      return [w,h,v&4?[...route].reverse().join(''):route,path(second),path(third)];
    }
    if (family==='lights') {
      let mask=0;
      for(let j=0;j<w*h;j++) if(first&(1<<j))mask|=1<<index(j);
      return [w,h,mask,path(second)];
    }
    // Spegla både rutornas platser och rörens öppningar. IN ska alltid vara till vänster.
    function transform(layout) {
      return repeat(w*h,k=>{
        let m=digits.indexOf(layout[index(k)]);
        if(flipX)m=(m&5)|((m&2)<<2)|((m&8)>>2);
        if(flipY)m=(m&10)|((m&1)<<2)|((m&4)>>2);
        return digits[m];
      });
    }
    const start=index(flipX?second:first),end=index(flipX?first:second);
    const solution=transform(fourth);
    let initial=transform(third);
    if(v>=4) {
      const turns=(v>>2);
      initial=unpack(initial).map((mask,j)=>{
        if(mask && (j+v)%3===0)mask=((mask<<turns)|(mask>>(4-turns)))&15;
        return digits[mask];
      }).join('');
      if(initial===solution)initial=transform(third);
    }
    return [w,h,start,end,initial,solution];
  }
  const glyph = body=>`<svg viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="#241b46" stroke-linejoin="round" stroke-linecap="round" stroke-width="3">${body}</svg>`;
  const rocket = glyph('<g transform="rotate(42 32 32)"><path d="M25 42Q12 50 32 61q18-12 7-19" fill="#ff9d51"/><path d="M27 27Q9 32 12 50l18-9h5l17 9Q56 28 35 27Z" fill="#ff789b"/><path d="M32 3Q13 19 24 45h16Q51 19 32 3Z" fill="#fffbed"/><circle cx="32" cy="25" r="6" fill="#59d1fe"/><path d="M25 14h14M24 39h16"/></g>');
  const rock = glyph('<path d="M6 38 14 17 31 8l17 6 11 19-9 17-21 7-18-8Z" fill="#a898ce"/><path d="m8 39 22 7 19-7 9-9-5 15-17 11-21-5Z" fill="#7764a9" stroke="none"/><circle cx="26" cy="23" r="6" fill="#73609a"/><circle cx="43" cy="35" r="4" fill="#73609a"/>');
  const starIcon = glyph('<path d="M32 4 41 21 60 24 46 38 50 57 32 48 14 57 18 38 4 24 23 21Z" fill="#ffda3d"/><path d="M26 30v5m12-5v5"/><path d="m20 27 7-1 4-7" stroke="white"/>');
  const planet = glyph('<circle cx="32" cy="32" r="21" fill="#7ce7cd"/><path d="M19 24h21m-9 19h12" stroke="#1db793" stroke-width="5"/><path d="M12 33C-18 59 70 33 53 24 91 29-19 73 12 33Z" fill="#ffd34e" stroke="#fff4c2"/><path d="M50 4v9m-4-4h8" stroke="#fff"/>');
  const lamp = glyph('<path d="M24 45c0-9-10-10-10-22a18 18 0 0 1 36 0c0 11-10 14-10 22Z" fill="var(--glass)"/><path d="m27 43-3-15 8 6 8-6-4 15M24 45h16v10H24Zm6 14h5" fill="#fff9cd"/><path d="M21 21q0-5 7-8" stroke="white"/>');
  const cell = (play,i,label,inside,cls='',active=false)=>play?
    `<button type="button" class="wk-cell ${cls}" data-build="${i}" aria-label="${esc(label)}" aria-pressed="${active}">${inside}</button>`:
    `<span class="wk-cell ${cls}" role="img" aria-label="${esc(label)}">${inside}</span>`;
  const grid = (type,w,h,body,axes=false)=>`<div class="wk-grid wk-${type}" style="--w:${w};--h:${h}">${repeat(w*h,i=>body(i)+(axes&&i<w?`<i class="wk-col" style="left:${(i+.5)*100/w}%">${'ABCDE'[i]}</i>`:'')+
    (axes&&i%w===0?`<i class="wk-rowmark" style="top:${(i/w+.5)*100/h}%">${i/w+1}</i>`:''))}</div>`;
  const badge = n=>`<b class="wk-n">${n}</b>`;
  const caption = t=>`<div class="wk-cap">${esc(t)}</div>`;

  // En pausbar bild per steg. Allt hämtas från just den variant som spelades.
  const gold='#ffda3d', mint='#89efcd', outline='#241b46';
  const box=(x,y,w,h,fill,r=10,stroke=outline,line=2.6)=>
    `<rect x="${x-w/2}" y="${y-h/2}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${line}"/>`;
  const txt=(x,y,str,size=25,fill=outline,cls='')=>
    `<text class="${cls}" x="${x}" y="${y+size*.34}" font-size="${size}" fill="${fill}">${esc(str)}</text>`;
  const number=(x,y,n)=>box(x,y,27,27,'#fffbee',14)+txt(x,y,n,18);
  const place=(x,y,body)=>`<g transform="translate(${x} ${y})">${body}</g>`;
  const pic=(art,x,y,size)=>art?art.replace('<svg ',`<svg x="${x-size/2}" y="${y-size/2}" width="${size}" height="${size}" overflow="hidden" `):'';
  const motion=(name,body,wait=0,style='')=>`<g class="wp-${name}" style="--wait:${wait}s;${style}">${body}</g>`;
  function frame(w,h,caption,body){
    return {caption,html:`<svg xmlns="http://www.w3.org/2000/svg" class="wk-story" role="img" aria-label="${esc(caption)}" viewBox="0 0 ${w} ${h}">${body}</svg>`};
  }
  const trailMaps = [
    [4,3,"9567b","1a","5"],
    [4,3,"56210","48","6"],
    [4,3,"456a9","1b","5"],
    [4,3,"673210","45","3"],
    [4,3,"48956a","17","6"],
    [4,3,"b76a98","54","6"],
    [4,3,"ba98451","60","a9"],
    [4,3,"b765401","a9","64"],
    [4,3,"b765984","0a","86"],
    [4,4,"98456732","c10","86"],
    [4,4,"a9562104","7ef","09"],
    [4,4,"73265401","adc","24"],
    [4,4,"15489aedc","f20","e4"],
    [4,4,"0459defba","176","b5"],
    [4,4,"fea621045","78d","e1"],
    [4,4,"37ba651048","c92","045"],
    [4,4,"dc89512376","fba","c97"],
    [4,4,"efb76a9840","c5d","64a"],
    [5,4,"abchid87234","f6eg","bh7"],
    [5,4,"98dihgfa56b","7c1e","d6i"],
    [5,4,"38dihgb6105","e9c7","18h"],
    [5,4,"ije98dchgbaf","2046","d9j"],
    [5,4,"10567238dchg","j4ia","2h0"],
    [5,4,"216bafghc78d","5i9j","ag1"],
    [5,4,"je9438dc765ab","igh1","9ac7"],
    [5,4,"ije9432105ab6","hg87","2j09"],
    [5,4,"432165afghcdi","0ejb","fdg1"]
  ];
  const pipesMaps = [
    [3,3,0,2,"9065c9390","c06569390"],
    [3,3,6,5,"00066c939","0006c6939"],
    [3,3,0,2,"c0650a359","c065053a9"],
    [3,3,0,5,"a30059069","ac0056039"],
    [3,3,6,2,"696533c00","6c6539900"],
    [3,3,0,8,"6003a3006","c003ac003"],
    [3,3,0,8,"a5c9a935a","aac6a93aa"],
    [3,3,3,2,"06ac6cca6","06ac3c3a9"],
    [3,3,3,5,"03c599000","06ca93000"],
    [4,3,4,7,"9c0093cc006c","6c0093c60039"],
    [4,3,8,11,"6a563a6aaa93","6aac3ac5aa93"],
    [4,3,8,11,"000006a3530c","000006aca903"],
    [4,3,8,7,"0cc063ca6000","06c0693a9000"],
    [4,3,4,3,"6c0cca0503ac","6c06950503a9"],
    [4,3,4,11,"06c0355096ca","06c0c550393a"],
    [4,3,8,11,"0000cc693696","00006c6c9393"],
    [4,3,8,7,"0630c3a6c039","06c069569039"],
    [4,3,4,7,"66696a560390","6c6c95530390"],
    [4,4,8,3,"069c336990000000","06c6693990000000"],
    [4,4,8,11,"cac0a99096a50000","6ac0569093aa0000"],
    [4,4,8,7,"06c00565c9c0c590","06c0053ac3c03a90"],
    [4,4,0,15,"a5906350ac90caaa","aac06c5053903aaa"],
    [4,4,4,3,"069665c3c6000000","06c6c53939000000"],
    [4,4,12,15,"00000c59050a5c03","000006ac0505a903"],
    [4,4,12,15,"009300a56c55c6c6","006c00556c559393"],
    [4,4,0,11,"5a5ccaa9a63c9939","aaac6aa956c63939"],
    [4,4,12,11,"6c9c5c9a6a66aac0","6c6c53953ac3aa90"]
  ];
  const lightsMaps = [
    [3,3,23,"1"],
    [3,3,186,"4"],
    [3,3,11,"0"],
    [3,3,223,"16"],
    [3,3,28,"01"],
    [3,3,291,"15"],
    [3,3,365,"35"],
    [3,3,156,"24"],
    [3,3,455,"17"],
    [4,3,3408,"8a"],
    [4,3,2182,"27"],
    [4,3,3239,"1b"],
    [4,3,1150,"289"],
    [4,3,3169,"48a"],
    [4,3,2389,"46b"],
    [4,3,845,"028"],
    [4,3,2804,"257"],
    [4,3,1931,"139"],
    [4,4,20932,"69d"],
    [4,4,18646,"56a"],
    [4,4,16945,"4cd"],
    [4,4,8696,"2569"],
    [4,4,28889,"135d"],
    [4,4,42354,"5cde"],
    [4,4,36910,"29acf"],
    [4,4,52745,"0356f"],
    [4,4,40821,"1238b"]
  ];

  add('trail','Stjärnjakten','rum',trailMaps,(w,h,example,walls,stars)=>{
    const start=example[0], end=example.at(-1), steps=example.length-1;
    const valid=s=>s.length===steps+1 && s[0]===start && new Set(s).size===s.length &&
      unpack(s).every((n,i,a)=>n>=0 && n<w*h && !walls.includes(s[i]) && (!i||adjacent(a[i-1],n,w)));
    const right=s=>valid(s) && s.endsWith(end) && [...stars].every(k=>s.includes(k));
    const direction=(a,b)=>a-b===1?'←':b-a===1?'→':b<a?'↑':'↓';
    return {
      q:`Ta alla stjärnor och landa på planeten med exakt ${steps} steg.`,
      guide:'Tryck på en ruta i taget. Gå rakt, aldrig snett eller över samma ruta två gånger.',
      hint:'Räkna också bakåt från planeten. Vilken stjärna behöver du ta sist?',
      why:`Gå från raketen så här  ${unpack(example).slice(1).map((b,i)=>direction(digits.indexOf(example[i]),b)).join(' ')}. Då slipper du både stenarna och att korsa ditt eget spår.`,
      initial:start,example,valid,right,
      walkthrough(){
        const path=unpack(example), to=b=>[b%w*72+36,Math.floor(b/w)*72+36];
        const picture=(last,prev,caption)=>{
          const ground=repeat(w*h,i=>{
            const key=digits[i],at=example.indexOf(key),[x,y]=to(i);
            const art=key===start?rocket:key===end?planet:walls.includes(key)?rock:stars.includes(key)?starIcon:'';
            const square=box(x,y,66,66,walls.includes(key)?'#1b153c':'#594598',11,'#7463bd',1.5);
            const active=at>=0&&at<=last;
            const lit=active?box(x,y,66,66,'#b3f4fd',11,at===last?gold:'#fff',at===last?4:1.6):'';
            const icon=pic(art,x,y,53);
            const focus=(!last&&stars.includes(key))||(at===last&&art);
            return square+(at>prev&&lit?motion('add',lit,(at-prev)*.22):lit)+
              (focus?motion('pop',icon,(last-prev)*.22):icon);
          });
          const route=path.slice(1,last+1).map((b,j)=>{
            const a=path[j],[x,y]=to(a), [u,v]=to(b);
            const wait=(j-prev)*.22, dx=(u-x)/72,dy=(v-y)/72;
            const spine=`<path d="M${x+24*dx} ${y+24*dy}L${u-24*dx} ${v-24*dy}" pathLength="1" stroke="#1469aa" stroke-linecap="round" stroke-width="8" ${j>=prev?`class="wp-draw" style="--wait:${wait}s"`:''}/>`;
            const tag=stars.includes(example[j+1])||j+1===steps;
            const mark=tag?number(u+20,v+19,j+1):txt(u,v,j+1,29);
            return spine+(j>=prev?motion('pop',mark,wait+.17):mark);
          }).join('');
          return frame(72*w+12,72*h+12,caption,box(36*w+6,36*h+6,72*w+10,72*h+10,'#251c54',16)+place(6,6,ground+route));
        };
        const frames=[picture(0,0,'Planera vägen via stjärnorna. Spara planeten till sista steget.')];
        let prev=0;
        for(let i=1;i<=steps;i++){
          if(!stars.includes(example[i]) && i<steps && i-prev<4)continue;
          const arrows=path.slice(prev+1,i+1).map((b,j)=>direction(path[prev+j],b)).join(' ');
          const left=steps-i, n=[...stars].filter(k=>example.indexOf(k)<=i).length;
          const note=!left?`Framme på exakt ${steps} steg! Vi har tagit alla stjärnor utan att korsa spåret.`:
            stars.includes(example[i])?`Stjärna ${n} av ${stars.length}! Nu har vi ${left===1?'ett':left} steg kvar.`:
            `Gå runt stenarna och undvik de blå rutorna. ${left} steg kvar.`;
          frames.push(picture(i,prev,arrows+'   '+note));
          prev=i;
        }
        return frames;
      },
      move(s,i) {
        const c=digits[i],at=s.indexOf(c);
        if (at!==-1) return s.slice(0,at+1);
        return i>=0 && i<w*h && s.length<=steps && !walls.includes(c) && !s.endsWith(end) &&
          adjacent(digits.indexOf(s.at(-1)),i,w) ? s+c : s;
      },
      describe:s=>`${s.length-1} av ${steps} steg · ${[...stars].filter(k=>s.includes(k)).length} av ${stars.length} stjärnor`,
      render(s,play,solved) {
        return grid('space',w,h,i=>{
          const key=digits[i],j=s.indexOf(key),used=j!==-1;
          const name=key===start?'Start':key===end?'Planet':walls.includes(key)?'Sten':stars.includes(key)?'Stjärna':'Tom';
          const art=key===start?rocket:key===end?planet:walls.includes(key)?rock:stars.includes(key)?starIcon:'';
          const content=used && !art?`<strong>${j}</strong>`:art+(used&&j?badge(j):'');
          return cell(play,i,xy(i,w)+' '+name+(used?', steg '+j:''),content,(used?'lit ':'')+
            (j===s.length-1?'at ':'')+(walls.includes(key)?'rock':''),used);
        })+(solved?'':caption(this.describe(s)+(s.endsWith(end)&&s.length<=steps?' · Backa ett steg!':'')));
      }
    };
  });

  // Fyra bitar motsvarar öppningarna norr, öster, söder och väster.
  const sides=[1,2,4,8], opposite=dir=>((dir<<2)|(dir>>2))&15;
  function pipePic(mask,water) {
    const ends=['32 -3','67 32','32 67','-3 32'];
    const d=sides.map((side,j)=>mask&side?'M32 32L'+ends[j]:'').join('');
    return glyph(`<path d="${d}" stroke-width="31"/><path d="${d}" stroke="${water?'#44d6f9':'#af9dd8'}" stroke-width="24"/><path d="${d}" stroke="${water?'#c3f6ff':'#e6ddfa'}" stroke-width="8"/><circle cx="32" cy="32" r="6" fill="${water?'#fff':'#c7b1ee'}" stroke="none"/>`);
  }
  add('pipes','Rörmokaren','rum',pipesMaps,(w,h,start,end,initial,example)=>{
    function flow(s) {
      const connected=new Set(),tiles=unpack(s);
      let i=start,from=8;
      while (!connected.has(i) && tiles[i]&from) {
        connected.add(i);
        const dir=tiles[i]^from;
        if (i===end && dir===2) return {connected,exit:true};
        const next=i+[-w,1,w,-1][sides.indexOf(dir)];
        if(next<0||next>=w*h||!adjacent(i,next,w)) break;
        from=opposite(dir);
        i=next;
      }
      return {connected,exit:false};
    }
    const valid=s=>s.length===initial.length && unpack(s).every((v,i)=>initial[i]==='0'?v===0:
      '5a'.includes(initial[i])?[5,10].includes(v):[3,6,9,12].includes(v));
    const count=initial.replaceAll('0','').length;
    return {
      q:'Led vattnet från IN till UT genom alla rör.',
      guide:'Tryck på ett rör för att vrida det ett kvarts varv. Vattnet blir blått.',
      hint:'Börja med hörnen. Ett rör får aldrig sluta mot en kant utan öppning.',
      why:`Följ det blå spåret från vänster. Varje rör måste möta nästa öppning. Här går vattnet genom alla ${count} rör innan det rinner ut.`,
      initial,example,valid,
      walkthrough(){
        // Gå i vattnets ordning. Vridningarna härleds från samma drag som på mobilen.
        const route=[...flow(example).connected];
        const picture=(s,caption,turn=-1,n=0,finish=false)=>{
          const connected=[...flow(s).connected];
          const cells=unpack(s).map((mask,i)=>{
            const x=i%w*68+34,y=Math.floor(i/w)*68+34;
            const edge=box(0,0,66,66,'#7361b7',9,'#433273',2);
            if(!mask)return place(x,y,box(0,0,14,14,'#9682dd',7));
            const dry=pic(pipePic(mask,false),0,0,68);
            const wet=pic(pipePic(mask,true),0,0,68);
            const index=connected.indexOf(i);
            const from=connected.indexOf(turn);
            const part=index<0?dry:finish||from>=0&&index>=from?
              dry+motion('add',wet,finish?index*.075:(index-from)*.07+.31*n):wet;
            // Centrera rotationen i rutan, även för en böj med två korta armar.
            const piece=turn===i?motion('turn',edge+part,0,`--angle:${-90*n}deg;--duration:${.31*n}s`)+
              box(0,0,62,62,'none',10,gold,5):edge+part;
            const tag=i===start?box(-56,0,41,33,'#86eaff',8)+txt(-56,0,'IN',19):
              i===end?box(56,0,41,33,finish?mint:gold,8)+txt(56,0,'UT',19):'';
            return place(x,y,piece+tag);
          }).join('');
          return frame(w*68+100,h*68+16,caption,box(w*34+50,h*34+8,w*68+10,h*68+10,'#433273',14)+place(50,8,cells));
        };
        let s=initial;
        const frames=[picture(s,'Börja vid IN. Följ öppningarna och leta efter första stoppet.')];
        for(const [j,i] of route.entries()){
          if(s[i]===example[i])continue;
          let n=0;
          while(s[i]!==example[i]&&n<3){s=this.move(s,i);n++;}
          const target=j===route.length-1?'mot UT':({'1':'åt höger','-1':'åt vänster'})[route[j+1]-i]||
            (route[j+1]<i?'uppåt':'nedåt');
          const times=['','en gång','två gånger','tre gånger'][n];
          const input=!j?'från IN':({'1':'från höger','-1':'från vänster'})[route[j-1]-i]||
            (route[j-1]<i?'uppifrån':'nerifrån');
          frames.push(picture(s,`Tryck ${times} på det markerade röret. Vattnet kommer ${input} och ska ${target}.`,i,n));
        }
        frames.push(picture(s,`Följ det blå spåret. Vattnet går genom alla ${count} rör och når UT!`,-1,0,true));
        return frames;
      },
      right(s){if(!valid(s))return false; const f=flow(s);return f.exit && f.connected.size===count;},
      move(s,i){const mask=digits.indexOf(s[i]);return !mask?s:s.slice(0,i)+digits[(mask*2%16)+(mask>>3)]+s.slice(i+1);},
      describe(s){return `${flow(s).connected.size} av ${count} rör har vatten`;},
      render(s,play,solved) {
        const {connected}=flow(s),tiles=unpack(s);
        return grid('pipes',w,h,i=>{
          const active=connected.has(i),mask=tiles[i];
          if (!mask) return '<span class="wk-rivet" aria-hidden="true"></span>';
          const desc=sides.map((bit,j)=>mask&bit?['upp','höger','ner','vänster'][j]:'').filter(Boolean).join(' och ');
          const label=xy(i,w)+(i===start?' in':i===end?' ut':'')+', '+desc+(active?', vatten':'');
          return cell(play,i,label,pipePic(mask,active)+(i===start?'<b class="wk-in">IN</b>':i===end?'<b class="wk-out">UT</b>':''),'pipe',active);
        })+(solved?'':caption(this.describe(s)));
      }
    };
  });

  add('lights','Ljuslabbet','logik',lightsMaps,(w,h,off,example)=>{
    const masks=arr(w*h,i=>arr(w*h,j=>i===j||adjacent(i,j,w)?1<<j:0).reduce((a,b)=>a|b,0));
    const dark=s=>unpack(s).reduce((a,b)=>a^masks[b],off);
    const valid=s=>s.length===example.length&&unpack(s).every(i=>i>=0 && i<w*h);
    const names=unpack(example).map(i=>xy(i,w));
    return {
      q:`Tänd alla lampor med ${example.length===1?'ett enda tryck':example.length+' tryck'}.`,
      guide:'Tryck på en lampa. Den och grannarna rakt ovanför, under och på sidorna växlar mellan tänt och släckt.',
      hint:`Börja med ${names[0]}. Lampor som påverkas två gånger återgår till hur de var från början.`,
      why:`Tryck på ${names.join(' → ')}. Varje mörk lampa växlar ett udda antal gånger. De redan tända växlar ett jämnt antal gånger eller inte alls.`,
      initial:'',example,valid,right:s=>valid(s)&&dark(s)===0,
      walkthrough(){
        const sequence=unpack(example);
        const picture=(j,caption)=>{
          const s=example.slice(0,j),now=dark(s),pressed=sequence[j-1];
          const before=pressed===undefined?now:dark(s.slice(0,-1));
          const cells=repeat(w*h,i=>{
            const x=i%w*74+36,y=Math.floor(i/w)*74+36;
            const coords=(i<w?txt(x,-10,'ABCD'[i],23):'')+(i%w===0?txt(-12,y,i/w+1,23):'');
            const light=mask=>{
              const on=!(mask&(1<<i));
              return box(0,0,68,68,on?gold:'#9e8aca',13)+
                `<g style="--glass:${on?'#fffbd7':'#6f6093'}">${pic(lamp,0,0,59)}</g>`;
            };
            const affected=(before^now)&(1<<i), k=s.indexOf(digits[i]);
            const center=i===pressed;
            const body=affected?light(before)+motion('light',light(now),center?.12:.29)+
              box(0,0,64,64,'none',11,center?'#f34388':'#fff',center?6:3):light(now);
            return coords+place(x,y,body+(k>=0?number(23,22,k+1):''));
          });
          return frame(w*74+42,h*74+42,caption,
            box(w*37+31,h*37+31,w*74+12,h*74+12,'#4b3488',18)+place(31,31,cells));
        };
        const frames=[picture(0,'Ett tryck växlar lampan och grannarna i ett kors. Lampor snett intill ändras inte.')];
        sequence.forEach((i,j)=>{
          const before=dark(example.slice(0,j));
          const change=arr(w*h,k=>k).filter(k=>masks[i]&(1<<k));
          const gain=change.filter(k=>before&(1<<k)).length,loss=change.length-gain;
          const message=loss? `${gain} tänds och ${loss} släcks. De släckta lamporna kan tändas igen.`:
            `Alla ${gain} markerade lampor tänds.`;
          frames.push(picture(j+1,`Tryck på ${names[j]}. ${message}`));
        });
        frames.push(picture(sequence.length+1,sequence.length===1?'Alla lyser! Ett tryck nådde precis de lampor som var släckta.':
          'Alla lyser! Två växlingar av samma lampa tar ut varandra.'));
        return frames;
      },
      move(s,i){return i>=0&&i<w*h&&s.length<example.length?s+digits[i]:s;},
      describe:s=>`${s.length} av ${example.length} tryck`,
      render(s,play,solved) {
        const unlit=dark(s);
        return grid('lights',w,h,i=>{
          const on=!(unlit&(1<<i)), at=s.lastIndexOf(digits[i]);
          return cell(play,i,xy(i,w)+(on?', tänd':', släckt'),lamp+(at<0?'':badge(at+1)),on?'on':'off',on);
        },true)+(solved?'':caption(this.describe(s)));
      }
    };
  });
  const queues=[
    ["210",[2,7,1],["b20","p11"]],
    ["021",[3,5,1],["a02","p00"]],
    ["120",[2,3,1],["b20","p21"]],
    ["120",[6,0,7],["c01","b12"]],
    ["021",[4,5,0],["a21","p12"]],
    ["021",[4,5,3],["p00","a21"]],
    ["210",[2,4,0],["b20","a21"]],
    ["201",[5,1,6],["a01","b21"]],
    ["120",[2,6,1],["a20","a12"]],
    ["1032",[1,4,3,6],["a32","b02","b10"]],
    ["3021",[4,3,1,5],["p13","a30","d12"]],
    ["3102",[4,6,1,2],["d02","a10","p30"]],
    ["2310",[2,0,6,1],["a10","a31","d23"]],
    ["0321",[2,5,4,3],["p22","b32","b03"]],
    ["3210",[2,5,7,0],["b32","b21","p12"]],
    ["0312",[0,4,1,2],["c23","a12","b02"]],
    ["2103",[1,3,5,4],["d03","p02","a10"]],
    ["1302",[2,5,1,6],["b30","p10","c01"]],
    ["40321",[5,4,1,0,3],["d23","d04","p40","a21"]],
    ["01432",[5,1,3,4,6],["b03","a01","p42","c24"]],
    ["40132",[1,5,3,4,7],["p01","b32","a40","b13"]],
    ["04312",[4,0,3,5,2],["e41","b32","b01","a43"]],
    ["32014",[0,1,5,6,3],["d23","b14","e21","a01"]],
    ["24301",[2,3,6,4,7],["b21","e31","a43","c04"]],
    ["02143",[3,2,6,5,4],["d12","b43","d34","d14","b02"]],
    ["02431",[1,6,5,0,4],["d13","b43","b31","b02","c04"]],
    ["10432",[0,7,4,6,5],["b42","b03","c03","b10","a04"]]
  ];

  // Brickor flyttas med tryck så det också går att spela med tangentbord.
  const slotLine=(values,s,prefix,play,letters=false)=>{
    const row=(inside,cls)=>`<div class="wk-tiles ${cls}">${inside}</div>`;
    const bank=repeat(values.length,i=>{
      const used=s.includes(String(i));
      const text=values[i];
      return play?`<button type="button" class="wk-tile" data-build="${i}" aria-label="${esc(prefix[i])}" ${used?'disabled':''}>${esc(text)}</button>`:`<span class="wk-tile">${esc(text)}</span>`;
    });
    const target=repeat(values.length,i=>`<span class="wk-tile ${s[i]?'filled':'empty'}" aria-label="${s[i]?esc(prefix[+s[i]]):'Plats '+(i+1)}">${s[i]?esc(values[+s[i]]):letters?'·':i+1}</span>`);
    return `<div class="wk-order ${letters?'wk-letters':''}" style="--n:${values.length}">${row(target,'target')}${!play&&s.length===values.length?'':row(bank,'bank')}</div>`;
  };
  function uniqueOrder(n) {
    return {
      initial:'',
      valid:s=>s.length===n && new Set(s).size===n && unpack(s).every(i=>i>=0 && i<n),
      move(s,i){return s.includes(String(i))||i<0||i>=n?s:s+i;}
    };
  }
  const beasts=['🐶','🐸','🦊','🐼','🐵','🐷','🐨','🐱'];
  const names=['Hunden','Grodan','Räven','Pandan','Apan','Grisen','Koalan','Katten'];
  add('queue','Djurkön','logik',queues,(example,list,clues)=>{
    const figures=list.map(i=>beasts[i]),animals=list.map(i=>names[i]);
    function clueText([code,i,j]) {
      const first=animals[i],other=animals[j].toLowerCase();
      return {
        p:`${first} står på plats ${+j+1}.`,
        a:`${first} står precis före ${other}.`,
        b:`${first} står före ${other}.`,
        c:`Ett djur står mellan ${first.toLowerCase()} och ${other}.`,
        d:`${first} och ${other} står intill varandra.`,
        e:`${first} står två platser före ${other}.`
      }[code];
    }
    const rules=`<ul class="wk-rules">${clues.map(c=>`<li>${clueText(c)}</li>`).join('')}</ul>`;
    const strongest=clues.find(c=>c[0]==='p')||clues.find(c=>'ae'.includes(c[0]))||clues[0];
    const reason=strongest[0]==='p'?'Fyll först i den plats du vet säkert.':
      strongest[0]==='a'?'Tänk på paret som ett paket.':strongest[0]==='e'?'Lämna bara en lucka mellan de två.':
      'Testa ett par i taget och flytta det tills alla ledtrådar passar.';
    const describe=s=>[...s].map(i=>figures[i]).join(' ');
    return {
      ...uniqueOrder(list.length),example,
      q:'I vilken ordning står djuren i kön?',
      guide:'Tryck på djuren från första till sista plats. Kön börjar till vänster.',
      hint:`${clueText(strongest)} ${reason}`,
      why:`${animals[example[0]]} står först och ${animals[example.at(-1)].toLowerCase()} sist. ${clueText(strongest)} ${reason}`,
      describe,right:s=>s===example,
      walkthrough(){
        // Stryk alla köer som bryter mot en ledtråd. En enda möjlig figur i en
        // kolumn betyder att dess plats är säker även om flera köer återstår.
        function permutations(s) {
          if(!s.length)return [''];
          return [...s].flatMap(c=>permutations(s.replace(c,'')).map(rest=>c+rest));
        }
        function matches(s,[op,a,b]){
          const pos=s.indexOf(a), delta=s.indexOf(b)-pos;
          return {p:pos===+b,a:delta===1,b:delta>0,c:Math.abs(delta)===2,
            d:Math.abs(delta)===1,e:delta===2}[op];
        }
        const n=list.length, width=n*94+20;
        let possible=permutations(digits.slice(0,n));
        const options=()=>arr(n,i=>[...new Set(possible.map(order=>order[i]))]);
        const picture=(caption,before=[],clue='')=>{
          const columns=options().map((choices,i)=>{
            const fixed=choices.length===1;
            const symbol=(k,x,y,size)=>txt(x,y,figures[k],size,outline,'wp-animal');
            const up=before[i]||[], fresh=fixed&&up.length>1;
            const animals=fixed?symbol(choices[0],0,0,55):
              repeat(n,j=>{
                const k=String(j),x=(j%2-.5)*36,y=(Math.floor(j/2)-(Math.ceil(n/2)-1)/2)*38;
                if(!choices.includes(k))return up.includes(k)?motion('pop',place(x,y,
                  '<path d="M-8 -8L8 8M8 -8L-8 8" stroke="#c43267" stroke-width="5" stroke-linecap="round"/>'),.13):'';
                const involved=clue[1]===k||(clue[0]!=='p'&&clue[2]===k);
                const icon=symbol(k,x,y,29);
                return involved?motion('pop',box(x,y,35,35,gold,9,outline,1.7)+icon,.08*i):icon;
              });
            const panel=box(0,0,86,138,fixed?mint:'#ede8ff',15,outline,3)+animals;
            const changed=up.length>choices.length;
            return place(57+i*94,113,txt(0,-95,i+1,28)+
              (changed?motion(fresh?'pop':'light',panel,.07*i):panel));
          }).join('');
          const left=possible.length===1?'Bara en kö passar!':possible.length+' möjliga köer';
          const counter=motion('pop',box(width/2,215,238,38,gold,18)+txt(width/2,215,left,23),.32);
          return frame(width,240,caption,columns+counter);
        };
        const frames=[picture('Varje kolumn visar vilka djur som kan stå där. Vi tar en ledtråd i taget.')];
        for(const clue of [strongest,...clues.filter(c=>c!==strongest)]){
          const before=options();
          possible=possible.filter(s=>matches(s,clue));
          const after=options();
          const fixed=after.findIndex((a,i)=>a.length===1&&before[i].length>1);
          const tip=fixed>=0&&clue[0]!=='p'? ` Då måste ${animals[after[fixed][0]].toLowerCase()} stå på plats ${fixed+1}.`:
            possible.length===1?' Nu är alla platser klara!':clue===strongest?' '+reason:' Stryk köer som inte passar.';
          frames.push(picture(clueText(clue)+tip,before,clue));
        }
        return frames;
      },
      render(s,play,solved){return `<div class="wk-queue">${rules}${slotLine(figures,s,animals,play)}</div>`;}
    };
  });

  const wordFacts=[
    'Krabbans ben sitter på sidorna. Lyssna på det korta a-ljudet före dubbel-b.',
    'Månen är rund hela tiden. Det är den solbelysta delen vi ser som växer och krymper.',
    'Glas har ett s. Med två s får du något att äta i en strut!',
    'Ordet börjar med PIL. Då återstår bara O och T.',
    'När något stoppar ljuset bildas en skugga. Två g hör ihop mitt i ordet.',
    'En nyckels tänder måste passa i låset. Bokstäverna C och K brukar stå ihop.',
    'En raket skjuter gas bakåt för att själv ta fart framåt.',
    'En tumvante har ett eget rum för tummen och ett för de andra fyra fingrarna.',
    'Börja på B och varva sedan A och N. Du använder två av varje.',
    'IS och KUB blir ett sammansatt ord för en tärning av fruset vatten.',
    'REGN och BÅGE är två egna ord. Tillsammans beskriver de det färgglada fenomenet.',
    'En kompass har en magnetisk nål. Slutet PASS är också ett eget ord.',
    'Melodin är tonerna du känner igen även när någon annan nynnar dem.',
    'LÖS på slutet kan betyda att något saknas, precis som i hårlös och ärmlös.',
    'Ett ekolod skickar ut ljud och mäter hur lång tid det tar innan ekot kommer tillbaka.',
    'En fluga kan vara både en insekt och något man knyter runt halsen.',
    'Dela ordet i BOK och MÄRKE. Det är ett märke för en sida i boken.',
    'Fjärilens liv börjar med ett ägg. Sedan blir den larv, puppa och till slut fjäril.',
    'En siluett visar ytterkonturen. Prova att dela upp ordet i SI, LU och ETT.',
    'Läs KAJAK från höger. Det blir samma ord. Just sådana ord kallas palindrom.',
    'Horisonten är den skenbara linjen mellan himmel och hav. Börja med HORI och sätt sedan ihop S och ONT.',
    'PARA och PLY ger de två delarna. Det är paraplyets duk som håller regnet borta.',
    'LAB, Y och RINT får med alla bokstäver. En labyrint kan ha både falska vägar och återvändsgränder.',
    'I spegelsymmetri sammanfaller halvorna om du viker längs symmetrilinjen.',
    'En reflex kan både kasta tillbaka ljus och vara en automatisk reaktion i kroppen.',
    'Sätt ihop TIM och GLAS. I ett timglas mäter man tiden genom att låta sand rinna.',
    'Täljaren visar hur många delar vi räknar. I bråket 3/4 är det 3.'
  ];
  const words=[
    ['KRABBA','Jag går ofta i sidled och nyps med två klor.','Leta efter två likadana bokstäver bredvid varandra.'],
    ['MÅNE','Jag byter form på natthimlen och snurrar runt jorden.','Ordet börjar som ”mås”.'],
    ['GLASS','Jag bor i frysen men vill gärna sitta i en strut.','Det ska vara två s på slutet.'],
    ['PILOT','Vem styr ett flygplan?','Börja med det som flyger från en båge.'],
    ['SKUGGA','Jag följer efter dig i solen men försvinner i mörkret.','Två g vill stå bredvid varandra.'],
    ['NYCKEL','Jag har tänder och vrider mig i ett lås.','De två första bokstäverna är motsatsen till gammal.'],
    ['RAKET','Jag lyfter med eld i svansen och kan resa till månen.','Börja med motsatsen till krokig.'],
    ['VANTE','Jag har plats för en tumme i ett eget litet rum.','Det rimmar på Dante.'],
    ['BANAN','Jag har ett gult skal som brukar få tecknade figurer att halka.','Bokstaven som bara finns en gång ska stå först.'],
    ['ISKUB','En liten frusen tärning för saftglaset.','Två ord i ett. Det första har två bokstäver.'],
    ['REGNBÅGE','Jag syns när solen lyser på droppar i luften.','Börja med vädret. Sluta med något böjt.'],
    ['KOMPASS','Min nål hjälper dig att hitta norr.','Leta efter två likadana bokstäver som avslutning.'],
    ['MELODI','Min tur av toner går att nynna, även utan text.','Prova att lägga ID baklänges sist.'],
    ['TANDLÖS','Vad är en haj som har tappat varenda gadd?','Slutet är motsatsen till fast.'],
    ['EKOLOD','Ett instrument som mäter djup med studsande ljud.','Börja med det du hör när du ropar mot en bergvägg.'],
    ['FLUGA','Samma ord kan surra i köket och sitta knutet runt halsen.','Det börjar likadant som ”flyga”.'],
    ['BOKMÄRKE','Jag håller reda på var du slutade läsa.','Dela upp i tre och fem bokstäver.'],
    ['FJÄRIL','Jag har varit både larv och puppa.','Två konsonanter följs av en prickig vokal.'],
    ['SILUETT','Du ser bara min mörka ytterform mot en ljus bakgrund.','Två t avslutar ordet.'],
    ['PALINDROM','Så kallas ett ord som är likadant baklänges, som kajak.','De tre sista bokstäverna bildar Italiens huvudstad.'],
    ['HORISONT','Där himlen ser ut att möta havet.','Den sista biten rimmar på front.'],
    ['PARAPLY','Jag fäller ut ett tak på ett skaft när regnet kommer.','Ordet slutar med en ensam vokal efter två konsonanter.'],
    ['LABYRINT','Mitt mål är ofta lättare att se än att nå. Jag har gott om återvändsgränder.','Början är en vanlig förkortning av laboratorium, med ett b.'],
    ['SYMMETRI','Två spegelvända halvor är ett exempel på detta.','Börja med en syssla som kräver nål och tråd.'],
    ['REFLEX','Jag kan sitta på jackan i mörkret eller få knät att rycka.','Det finns ett ovanligt kryss på slutet.'],
    ['TIMGLAS','Min sand rinner från den ena halvan till den andra medan tiden går.','Sista delen kan man dricka ur.'],
    ['TÄLJARE','I ett bråk står jag ovanför strecket.','Första delen är något man kan göra med en kniv och en pinne.']
  ];
  // Välj en bit som passar ledtråden. Börja ibland mitt i ordet eller på slutet.
  const pieces={
    KRABBA:'BB KRA A',MÅNE:'MÅ NE',GLASS:'SS GLA',PILOT:'PIL OT',SKUGGA:'GG SKU A',
    NYCKEL:'NY CK EL',RAKET:'RAK ET',VANTE:'V ANTE',BANAN:'B AN AN',
    ISKUB:'IS KUB',REGNBÅGE:'REGN BÅGE',KOMPASS:'SS KOM PA',MELODI:'DI MELO',
    TANDLÖS:'LÖS TAND',EKOLOD:'EKO LOD',FLUGA:'FL UG A',BOKMÄRKE:'BOK MÄRKE',
    FJÄRIL:'FJÄ RIL',SILUETT:'TT SI LUE',PALINDROM:'ROM PAL IND',HORISONT:'ONT HORI S',
    PARAPLY:'PLY PARA',LABYRINT:'LAB Y RINT',SYMMETRI:'SY MM ETRI',REFLEX:'X RE FLE',
    TIMGLAS:'GLAS TIM',TÄLJARE:'TÄLJA RE'
  };
  add('words','Ordbygget','ordlek',words,(word,q,hint,v)=>{
    // Lika bokstäver får byta plats även i det rätta svaret.
    const symbols=Array.from(word);
    const order=arr(word.length,i=>i).sort((a,b)=>Math.sin((a+1)*word.charCodeAt(a))-Math.sin((b+1)*word.charCodeAt(b)));
    const shuffled=v?shuffle(symbols,v*24551+word.charCodeAt(0)):order.map(i=>symbols[i]);
    if(shuffled.join('')===word)shuffled.push(shuffled.shift());
    const available=shuffled.slice();
    const example=symbols.map(letter=>{const i=available.indexOf(letter);available[i]='';return i;}).join('');
    const describe=s=>[...s].map(i=>shuffled[i]).join('');
    return {
      ...uniqueOrder(word.length),q,hint,example,describe,
      guide:'Tryck på bokstäverna i rätt ordning. Använd alla en gång.',
      why:wordFacts[words.findIndex(row=>row[0]===word)],
      walkthrough(){
        const n=word.length, width=n*61+20, x=i=>40+i*61;
        const placed=new Set();
        const picture=(caption,current=[])=>{
          const tile=(i,y,text,fill)=>box(x(i),y,54,68,fill,10)+txt(x(i),y,text,36);
          const slots=repeat(n,i=>{
            const src=example.indexOf(String(i));
            const bank=placed.has(src)?tile(i,161,'','#e9dff9'):tile(i,161,shuffled[i],gold);
            return bank+(placed.has(i)&&!current.includes(i)?tile(i,46,symbols[i],mint):tile(i,46,'·','#fffdf3'));
          });
          const moving=current.map((i,j)=>motion('move',tile(i,46,symbols[i],mint),j*.15,
            `--x:${x(+example[i])-x(i)}px;--y:115px`)).join('');
          return frame(width,207,caption,slots+moving);
        };
        const frames=[picture(hint)];
        let unused=word;
        for(const piece of pieces[word].split(' ')){
          const start=unused.indexOf(piece);
          const current=arr(piece.length,j=>j+start);
          current.forEach(i=>placed.add(i));
          unused=unused.replace(piece,'·'.repeat(piece.length));
          const where=start===0?'först':start+piece.length===n?'sist':`med början på plats ${start+1}`;
          const line=placed.size===n?`${word}! ${this.why}`:`Lägg ${piece} ${where}. Vilka bokstäver har du kvar?`;
          frames.push(picture(line,current));
        }
        return frames;
      },
      right(s){return this.valid(s) && describe(s)===word;},
      render(s,play){return slotLine(shuffled,s,shuffled,play,true);}
    };
  });

  const fruit=[
    glyph('<path d="M32 20Q5 7 6 33q4 30 25 21C48 64 66 29 52 19q-9-5-20 1Z" fill="#ff819c"/><path d="M32 22Q34 10 26 6m5 10Q47-2 51 9q-4 9-20 7" fill="#93d75d"/><path d="M15 31q0-6 7-6" stroke="white" stroke-width="4"/><path d="M27 33v4m13-4v4m-10 5q3 4 7 0"/>'),
    glyph('<path d="M23 18q-3 15-12 22c-12 24 55 27 41-1q-9-9-10-19C40 8 26 8 23 18Z" fill="#9ade77"/><path d="M32 13q1-6-5-9m4 8Q46-2 47 7q-4 7-16 5" fill="#66c797"/><path d="M17 44q6-5 7-10" stroke="white" stroke-width="5"/><path d="M28 34v4m12-4v4m-10 5q4 4 8 0"/>'),
    glyph('<path d="M12 42C42 37 38 17 42 5l8 3-1 9C67 54 18 67 5 47Z" fill="#ffdb4c"/><path d="M12 44q26 0 32-19M44 12l5 2" stroke="#fff5a2" stroke-width="4"/><path d="M32 41v3m14-10v3m-7 7q4 1 4-3"/>')
  ];
  // Strängarna är räknekedjor med frukter. a, b och c bestäms i den ordningen.
  const market=[
    [2,0,0,'aa','aaa'], [4,0,0,'aa','a'], [3,0,0,'aaa','aa'],
    [3,2,0,'a ab','b'], [2,4,0,'a b','aab'], [6,3,0,'a a-b','b'],
    [3,5,0,'aa ab','b'], [2,3,0,'aa bb','aba'], [4,1,0,'aa a-b','ab'],
    [4,6,0,'aaa ab','abb'], [5,3,0,'aa a-b','bb'], [3,6,0,'aa b-a','ba-a'],
    [4,7,0,'aaa abb','bb-a'], [6,8,0,'aa bb-a','aab'], [7,3,0,'aaa a-b','aa-b'],
    [6,2,4,'aa ab bc','ac-b'], [3,7,2,'aaa b-a ac','bbc'], [4,8,5,'aa abb b-c','ca'],
    [8,3,9,'aa a-b cb','cc-b'], [4,7,3,'aaa bba cc-a','bc-a'], [5,9,7,'aa b-a ccb','bb-c'],
    [6,10,8,'aaa abb cab','ca-b'], [6,4,5,'aa bb-a cc-b','bac-c'], [4,5,10,'aaa bb-a cc-b','cca-b'],
    [7,9,4,'aaa abb-a ca-b','bc-a'], [10,7,8,'aa bb-a cc-a','aac-b'], [7,10,5,'aaa bb-a cc-a','aba-c']
  ];
  add('fruit','Fruktmatte','tal',market,(a,b,c,lines,last,v)=>{
    const icon=ch=>('abc'.indexOf(ch)+v)%3;
    const labels=['Äpplet','Päronet','Bananen'];
    const types=['äpple','päron','banan'];
    const clues=lines.split(' ');
    const prices={a,b,c};
    function result(str) {
      let sign=1,total=0;
      for(const ch of str) {
        if(ch==='-')sign=-1;
        else { total+=prices[ch]*sign; sign=1; }
      }
      return total;
    }
    const example=String(result(last));
    const format=str=>str.replace('-', ' − ').split(' ').map(part=>[...part].join(' + ')).join(' ');
    const substitute=str=>format(str).replace(/[abc]/g,ch=>prices[ch]);
    const values=clues.map((expr,i)=>{
      const key='abc'[i],label=labels[icon(key)];
      const n=expr.split(key).length-1;
      const before=result(expr.replaceAll(key,''));
      const value=prices[key];
      const diff=expr.endsWith('-'+key) ? before+' − '+result(expr) :
        before>0 ? result(expr)+' − '+before : before<0 ? result(expr)+' + '+(-before) : String(result(expr));
      if(expr.length===1)return label+' ger '+value+'.';
      const calc=n===1 ? diff : (before ? '('+diff+')' : diff)+' ÷ '+n;
      return label+' ger '+calc+' = '+value+'.';
    });
    const equation=(str,v,show)=>`<div class="wk-eq">${format(str).replace(/[abc]/g,ch=>`<span role="img" aria-label="${types[icon(ch)]}">${fruit[icon(ch)]}${show?badge(prices[ch]):''}</span>`)} = <b>${v}</b></div>`;
    return {
      initial:'',example, q:'Vilket tal ska stå på sista raden?',
      guide:'Varje frukt står för ett tal. Tryck in ditt svar.',
      hint:clues[0].length>1?`Dela ${result(clues[0])} med ${clues[0].length}. Då får du värdet på ${labels[icon('a')].toLowerCase()}.`:`Byt ut ${labels[icon('a')].toLowerCase()} mot talet på första raden.`,
      why:`${values.join(' ')}${last.length>1?' Sista raden blir '+substitute(last)+' = '+example+'.':''}`,
      walkthrough(){
        const picture=(expr,known,caption,final=false)=>{
          const symbols=format(expr).split(' ');
          const width=Math.max(356,(symbols.length+2)*57+20);
          const start=width/2-(symbols.length+1)*28;
          const line=symbols.map((ch,j)=>{
            const x=start+j*56;
            if(!'abc'.includes(ch))return txt(x,49,ch,32);
            const show=known>'abc'.indexOf(ch);
            const visible=pic(fruit[icon(ch)],x,49,66);
            if(!show)return visible;
            const value=box(x,123,54,52,mint,11)+txt(x,123,prices[ch],31);
            return visible+motion('pop',value,.09*j);
          }).join('');
          const x=start+symbols.length*56;
          const answer=final?motion('pop',box(x+56,123,54,52,gold)+txt(x+56,123,example,31),.82):'';
          const signs=symbols.map((s,i)=>'abc'.includes(s)?'':txt(start+i*56,123,s,32)).join('');
          const finish=final?signs+txt(x,123,'=',32)+answer:'';
          const formula=known&&!final?values[known-1].split(' ger ')[1].slice(0,-1):'';
          const summary=known&&!final?motion('pop',box(width/2,194,width-16,56,gold,15)+
            pic(fruit[icon('abc'[known-1])],41,194,44)+txt(width/2+18,194,'= '+formula,25),.42):'';
          return frame(width,known&&!final?232:final?164:107,caption,line+txt(x,49,'=',32)+
            txt(x+56,49,final?'?':result(expr),33)+finish+summary);
        };
        const frames=[picture(clues[0],0,this.hint)];
        clues.forEach((expr,i)=>{
          const key='abc'[i],label=labels[icon(key)],n=expr.split(key).length-1;
          const known=result(expr.replaceAll(key,''));
          let tip;
          if(expr.length===1)tip='Här kan vi läsa av talet direkt.';
          else if(expr.endsWith('-'+key))tip=`Från ${known} till ${result(expr)}. Hur mycket tog vi bort?`;
          else if(!known)tip=`Dela ${result(expr)} lika mellan ${n} frukter.`;
          else tip=(known>0?`Dra bort ${known}.`:`Lägg tillbaka ${-known}.`)+(n>1?` Dela sedan med ${n}.`:'');
          frames.push(picture(expr,i+1,`${tip} ${label} är ${label==='Bananen'?'värd':'värt'} ${prices[key]}.`));
        });
        frames.push(picture(last,clues.length,last.length===1?
          `Hämta värdet direkt. Svaret är ${example}.`:
          `Byt ut frukterna på sista raden. ${substitute(last)} = ${example}.`,true));
        return frames;
      },
      valid:s=>/^(0|[1-9]\d?)$/.test(s),right:s=>s===example,describe:s=>s,
      move(s,i){return s.length===2||s==='0'?String(i):s+i;},
      render(s,play,solved){
        const pad=repeat(10,n=>`<button type="button" class="wk-tile" data-build="${(n+1)%10}">${(n+1)%10}</button>`);
        return `<div class="wk-fruit">${clues.map(str=>equation(str,result(str),solved)).join('')}${equation(last,s||'?',solved)}</div>`+
          (play?`<div class="wk-keys">${pad}</div>`:'');
      }
    };
  });

  function board(q,s=q.initial,mode='initial') {
    return `<div class="wk-board wk-${q.family}-board">${q.render(s,mode==='play',mode==='solution')}</div>`;
  }
  function editor(q,initial) {
    return {value:initial??q.initial, history:[]};
  }
  function form(q,edit,submitted=null) {
    const s=edit.value,changed=s!==submitted,canSend=q.valid(s)&&changed;
    const label=submitted===null?'Skicka svar':changed?'Skicka igen':'Skickat';
    return `<div class="wk-editor">
      <div class="wk-guide">${esc(q.guide)}</div>
      ${board(q,s,'play')}
      <div class="wk-actions">
        <button type="button" class="wk-back" data-build="undo" ${edit.history.length?'':'disabled'}>↶ Ångra</button>
        <button type="button" class="wk-reset" data-build="clear" ${s===q.initial?'disabled':''}>Börja om</button>
        <button type="button" class="action wk-send" data-build="send" ${canSend?'':'disabled'}>${label}</button>
      </div>
    </div>`;
  }
  function change(q,edit,action) {
    if(action==='undo' && edit.history.length) {edit.value=edit.history.pop();return true;}
    const v=action==='clear'?q.initial:/^\d+$/.test(action)?q.move(edit.value,Number(action)):edit.value;
    if(v===edit.value)return false;
    edit.history.push(edit.value);
    if(edit.history.length>100)edit.history.shift();
    edit.value=v;
    return true;
  }
  function update(q,edit,submitted,focus) {
    const panel=document.querySelector('.wk-editor');
    if(!panel)return;
    panel.outerHTML=form(q,edit,submitted);
    if(focus!=null)document.querySelector(`[data-build="${focus}"]`)?.focus({preventScroll:true});
  }
  const art={trail:rocket,pipes:pipePic(6,true),lights:lamp,fruit:fruit[0],queue:'🐼',words:'<b>Å</b>'};
  return {items,board,editor,form,change,update,art};
})();
;

// optics
// Silhuetter och mått kommer från samma tal i frågan och i beviset.
// Varje bild ritas lokalt från frågans id och variant. Inga filter eller bildfiler.
const Optics = (() => {
  const ink='#241b46', plum='#6144bb', pink='#ff6e9c', aqua='#68e1bf', sky='#96deff', gold='#ffda47', paper='#f3efff';
  const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const place=(x,y,content,a=0)=>`<g transform="translate(${x} ${y}) rotate(${a})">${content}</g>`;
  const pop=(s,t=350)=>`<g class="opt-pop" style="--ot:${t}ms">${s}</g>`;
  const slide=(s,x,y,a=0)=>`<g class="opt-slide" style="--ox:${x}px;--oy:${y}px;--oa:${a}deg">${s}</g>`;
  const guide=s=>`<g class="opt-guide">${s}</g>`;
  const hide=s=>`<g class="opt-hide">${s}</g>`;
  const dot=(x,y,r,c,w=0)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke-width="${w}"/>`;
  const box=(x,y,w,h,r,c,l=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke-width="${l}"/>`;
  const path=(d,c=ink,w=3,fill='none',dashes='')=>`<path d="${d}" fill="${fill}" stroke="${c}" stroke-width="${w}" ${dashes?'stroke-dasharray="'+dashes+'"':''}/>`;
  const text=(x,y,t,c=ink,size=27)=>`<text x="${x}" y="${y}" font-family="Lilita,Arial,sans-serif" font-size="${size}" text-anchor="middle" fill="${c}" stroke="none">${t}</text>`;
  const badge=(x,y,i,yes=false,r=20)=>dot(x,y,r,yes?aqua:ink,2)+text(x,y+Math.round(.45*r),i+1,yes?ink:'white',Math.round(1.4*r));
  const svg=(content,alt,step=false)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 300" role="img" aria-label="${alt}" stroke="${ink}" stroke-linejoin="round" stroke-linecap="round"${step?' class="opt-show"':''}>${box(0,0,600,300,21,paper)}${content}</svg>`;
  const three=['1','2','3','Alla lika'];
  const px=i=>100+200*i;
  const py=i=>57+93*i;

  // Fyra bilder per del av stegen. Varje svar är rätt tre gånger på tolv versioner.
  function make(index,level,v) {
    const [slug,draw]=types[index], k=index+level*5;
    const winner=(v*3+k+Math.floor(v/4)*2)%4;
    const order=i=>(v%2?i:2-i)+Math.floor(v/4)+k;
    const rank=i=>order(i)%3;
    const color=[gold,pink,aqua][(k+Math.floor(v/4))%3];
    const varies=(i,n,d)=>n+(winner===i?d:0);
    const sizes=(n,d)=>[0,1,2].map(i=>varies(i,n,d));
    const {q,hint,why,steps,picture,proof,answers=three}=draw({
      level, winner, rank, color, sizes, v, k, is:i=>winner===3||winner===i
    });
    const answer=answers[winner], a=[answer,...answers.filter((_,i)=>i!==winner)];
    return {
      id:`opt-${slug}-${level}`, cat:'rum', family:'opt-'+slug, title:'Optisk illusion',
      optics:true, level, stage:Math.floor(index/4), variant:v, q, hint, why, a,
      get picture(){return svg(picture(),q)},
      get solution(){return svg(proof(),why)},
      vary:n=>make(index,level,n),
      walkthrough(){
        return [[hint,picture],...steps,[why,proof]].map(([caption,render])=>({
          caption,html:svg(render(),caption,true)
        }));
      }
    };
  }

  // Ebbinghaus och Delboeuf. Mät skivornas diametrar mellan samma två hjälplinjer.
  function discs({winner,level,v,rank,sizes,is,color},plates=false) {
    const small=plates && level===3;
    const base=plates?45:26;
    const radii=sizes(base,(small?-1:1)*[0,9,7,5][level]);
    const phase=(v%4)*Math.PI/12;
    const food=plates?'pannkakorna':'prickarna';
    const surround=()=>seq(3,i=>{
      const r=rank(i),size=[9,17,26][r],orbit=[50,57,65][r],sides=8-r;
      if (plates) {
        const radius=[66,80,94][r];
        return dot(px(i),134,radius,'white',4)+dot(px(i),134,radius-7,sky,2);
      }
      return seq(sides,j=>{
        const a=phase+j*2*Math.PI/sides;
        return dot(px(i)+Math.cos(a)*orbit,134+Math.sin(a)*orbit,size,plum,2);
      });
    });
    const discs=done=>seq(3,i=>place(px(i),134,
      dot(0,0,radii[i],plates?'#ffb554':color,3.5)+
      (plates?path('M-16 -23Q-6 -30 11 -24','#ffe2a2',5)+box(-10,-8,20,16,4,gold,2):'')+
      (done?path('M-'+radii[i]+' 0H'+radii[i],ink,3.5):''))+
      badge(px(i),266,i,done&&is(i)));
    const guides=()=>guide([-1,1].map(s=>path('M24 '+(134+base*s)+'H576',plum,3,'none','8 8')).join(''));
    const rule=plates?'En stor tallrik kan få en pannkaka att se mindre ut.':'En prick kan se mindre ut bland stora grannar.';
    const result=winner===3?'Alla tre når precis mellan linjerna.':small?
      'Bara nummer '+(winner+1)+' når inte ut till linjerna.':'Bara nummer '+(winner+1)+' sticker utanför linjerna.';
    return {
      q:plates?'Vilken pannkaka är '+(small?'minst':'störst')+' på bilden?':'Vilken prick i mitten är störst?',
      hint:'Täck över '+(plates?'tallrikarna':'de lila prickarna')+' i tanken. Jämför bara '+food+'.',
      why:result+' '+rule,
      picture:()=>surround()+discs(false),
      steps:[['Nu försvinner allt runt '+food+'. Själva storleken är kvar.',()=>hide(surround())+discs(false)]],
      proof:()=>discs(true)+guides()
    };
  }

  // Müller-Lyer, Ponzos räls och Oppel–Kundt. Håll ett ändstreck fast och flytta de andra intill.
  function lengths({winner,level,rank,color,sizes,is,v},type) {
    const flags=type==='fins', train=type==='rail';
    const shorter=level===3&&!flags;
    const base=train?189:flags?280:319;
    const lens=sizes(base,(shorter?-1:1)*[0,46,31,20][level]);
    const x=[0,1,2].map(i=>300+(rank(i)-1)*(train?9:24)-lens[i]/2);
    const origin=310-base/2;
    const tint=train||color===gold?'#bf315f':plum;
    const track=()=>{
      if(train){
        const upside=v%2===0;
        const rails=path('M252 9L86 291M348 9L514 291',ink,9)+
          seq(10,i=>{const y=12+i*11+i*i*2,d=48+(y-9)*166/282+16;return path('M'+(300-d)+' '+y+'h'+(2*d),'#8f88a1',5)});
        return upside?place(600,300,rails,180):rails;
      }
      return seq(3,i=>{
        const l=lens[i];
        if(flags) {
          const dir=rank(i)-1;
          const tail=d=>path('M'+(dir*d*43)+' -28L0 0L'+(dir*d*43)+' 28',ink,6);
          return place(x[i],py(i),tail(-1)+place(l,0,tail(1)));
        }
        const lines=[0,4,13+level][rank(i)];
        return place(x[i],py(i),seq(lines,j=>path('M'+((j+1)*l/(lines+1))+' -21v42',ink,4)));
      });
    };
    const pieces=state=>seq(3,i=>{
      const l=lens[i];
      const line=box(0,-6,l,12,0,tint)+path('M0 -12V12M'+l+' -12V12',tint,5);
      const body=state===2?slide(line,origin-x[i],0):line;
      return badge(45,py(i),i,state===2&&is(i))+place(x[i],py(i),body);
    });
    const ruler=()=>pop(path('M'+origin+' 15v270M'+(origin+base)+' 15v270','#009e81',4,'none','9 7'),1300);
    const rule=flags?'Ändarnas vinklar kan lura ögat.':train?
      'Där spåret smalnar av ser samma längd ofta större ut.':'Många små mellanrum kan få en sträcka att se längre ut.';
    const result=winner===3?'Alla tre slutar på samma linje.':'Streck '+(winner+1)+' slutar '+(shorter?'före':'efter')+' de andra.';
    return {
      q:'Vilket '+(tint===plum?'lila':'rosa')+' streck är '+(shorter?'kortast':'längst')+' på bilden?',
      hint:flags?'Följ bara det färgade strecket från ena änden till den andra.':train?'Jämför strecken på skärmen. Tänk bort spåret.':'Jämför de färgade strecken. Strunta i hur många svarta pinnar de korsar.',
      why:result+' '+rule,
      picture:()=>track()+pieces(0),
      steps:[['Nu syns bara strecken och ändarna. Vi kan flytta dem så att de börjar på samma ställe.',()=>hide(track())+pieces(1)]],
      proof:()=>pieces(2)+ruler()
    };
  }

  // Samma grå prov kan se olika ut beroende på omgivningen.
  function shades({winner,level,v,rank,is,sizes}) {
    const light=level!==2;
    const grays=sizes(136+(v%3-1)*7,(light?1:-1)*[0,48,34,26][level]);
    const surround=()=>seq(3,i=>{
      const c=['#241d37','#62616e','#fffeff'][rank(i)];
      return box(px(i)-96,16,192,212,15,c,3);
    });
    const patches=state=>seq(3,i=>{
      const c=grays[i], size=100;
      const square='<g shape-rendering="crispEdges">'+box(-size/2,-size/2,size,size,0,'rgb('+[c,c,c].join(',')+')')+'</g>';
      const done=state===2;
      const pos=done?px(i)+(1-i)*100:px(i);
      return place(px(i),122,done?slide(square,(1-i)*100,0):square)+
        place(px(i),263,done?slide(badge(0,0,i,is(i)),pos-px(i),0):badge(0,0,i));
    });
    const rule='Mot en mörk bakgrund kan grått se ljusare ut.';
    const result=winner===3?'Rutorna flyter ihop. Samma grå ton!':
      'Ruta '+(winner+1)+' är '+(light?'ljusare':'mörkare')+' än de andra.';
    return {
      q:'Vilken av de tre små grå rutorna är '+(light?'ljusast':'mörkast')+'?',
      hint:'Jämför bara mitten av varje ruta. Vad händer om vi tar bort de stora ramarna?',
      why:result+' '+rule,
      picture:()=>surround()+patches(0),
      steps:[['Vi tar bort ramarna men behåller exakt samma grå färg i varje ruta.',()=>hide(surround())+patches(1)]],
      proof:()=>patches(2)
    };
  }

  // Kanizsa. Ljus bakgrund och luckor i tre skivor ger en triangel med skenbara kanter.
  function cuts({winner,level,rank,is,v}) {
    const angles=[-15,0,15];
    function dots() {
      const r=31, h=96, d=h*Math.sqrt(3)/2;
      const circle=path('M0 0 L'+(r*.5)+' '+(r*Math.sqrt(3)/2)+' A'+r+' '+r+' 0 1 1 '+r+' 0Z',ink,2,ink);
      return place(-h/2,d/3,circle,-60)+place(h/2,d/3,circle,180)+place(0,-2*d/3,circle,60);
    }
    const group=(i,body)=>place(px(i),134,body,angles[rank(i)]*(v%2===0?1:-1));
    const backgrounds=()=>seq(3,i=>group(i,dots()));
    const real=(show)=>seq(3,i=>{
      const w=[0,6,4,3][level];
      const frame=path('M-48 27.713L0 -55.426L48 27.713Z',show?plum:'#a495ba',w);
      return (winner===i?group(i,frame):'')+badge(px(i),260,i,show&&is(i));
    });
    return {
      answers:['1','2','3','Ingen'],
      q:'Vilken triangel har en linje ritad längs alla tre sidor?',
      hint:'Titta på mellanrummen mellan de mörka skivorna. Finns det en linje där?',
      why:(winner===3?'Ingen hel triangel var ritad.':'Bara nummer '+(winner+1)+' har ritade sidor.')+' Hjärnan kan fylla i kanter som saknas.',
      picture:()=>backgrounds()+real(false),
      steps:[['Skivorna bleknar. En ritad linje ska ligga kvar på samma plats.',()=>hide(backgrounds())+real(false)]],
      proof:()=>real(true)+seq(3,i=>winner!==i?pop(place(px(i),126,path('M-19 -19L19 19M-19 19L19 -19','#ab446b',8)),320+180*i):'')
    };
  }

  // Kaféväggen. En utpekad fog kan också ha en liten riktig lutning eller knäck.
  function bricks({winner,level,v,color}) {
    const a=[0,17,11,7][level], bend=[-a,a,0,0][winner], middle=winner===3?-a*1.5:0;
    const wave=()=>path(`M60 ${150-bend}L300 ${150+middle}L540 ${150+bend}`,'#9b93a9',6);
    const walls=()=>seq(6,r=>{
      const unit=60;
      const row=(r+(v%2))%4;
      const offset=[0,1,2,1][row]*([.4,.5,.57][Math.floor(v/4)])*unit;
      const boundary=i=>(i-1)*unit+offset;
      function y(x,row) {
        const rise=(x-300)/240;
        const dy=rise*bend+middle*(1-Math.abs(rise));
        return 150+40*(row-3)+dy;
      }
      return seq(12,i=>{
        const x1=Math.max(54,boundary(i)), x2=Math.min(546,boundary(i+1));
        if(x2<=x1)return '';
        const xs=x1<300&&300<x2?[x1,300,x2]:[x1,x2];
        const poly=[...xs.map(x=>[x,y(x,r)]),...xs.reverse().map(x=>[x,y(x,r+1)])];
        return path('M'+poly.map(p=>p.join(' ')).join('L')+'Z','#9692a4',2.8,(i+Math.floor(v/2))%2?'#211d37':'#fff');
      });
    });
    const flags=()=>[1,-1].map(s=>place(300+s*240,150+s*bend,path('M0 0L29 -16V16Z',ink,3,color),s===1?0:180)).join('');
    const grid=()=>guide(path('M60 150H540','#d03266',3,'none','9 8'));
    const answers=['Uppåt','Nedåt','Vågrätt','Böjer av'];
    return {
      answers,q:'Följ fogen mellan pilarna åt höger. Hur går den?',
      hint:'Se efter om pilarna är lika högt upp. Kontrollera sedan mitten.',
      why:['Fogen går uppåt åt höger.','Fogen går nedåt åt höger.','Fogen ligger precis vågrätt.','Fogen böjer av på mitten.'][winner]+' Förskjutna plattor kan lura ögat att se en lutning.',
      picture:()=>walls()+wave()+flags(),
      steps:[['Vi tar bort kaklet. Den grå fogen blir kvar.',()=>hide(walls())+wave()+flags()]],
      proof:()=>wave()+flags()+grid()+pop(text(300,73,answers[winner]))
    };
  }

  // Poggendorff. En rak linje fortsätter under en färgad remsa.
  function bridge({winner,level,color,v}) {
    const up=v%2===1, dir=up?-1:1;
    const pitch=[0,45,38,31][level]+Math.floor(v/4);
    const goal=winner===3?1.5:winner;
    const rise=50+(v%4)*5;
    // En gemensam förskjutning håller båda ändarna väl inne i bilden.
    const Y=x=>150+dir*((x-286)*rise/220-(2-goal)*pitch/2);
    const start=Y(190),end=Y(410);
    const candidates=seq(3,i=>{
      const change=(i-goal)*pitch*dir;
      return path(`M410 ${end+change}L506 ${Y(506)+change}`,ink,6)+badge(542,Y(506)+change,i,false,Math.min(20,pitch/2-1));
    });
    const left=path(`M66 ${Y(66)}L190 ${start}`,ink,6);
    const wall=box(190,8,220,284,12,color,3);
    const answer=winner===3?'Inget av spåren passar. Linjen hamnar mellan två spår.':'Linjen möter spår '+(winner+1)+'.';
    const proof=()=>left+candidates+guide(path(`M190 ${start}L410 ${end}`,'#c32861',6,'none','10 8'))+
      pop(dot(410,end,10,winner===3?pink:aqua,3),1380);
    return {
      answers:['1','2','3','Inget'],
      q:'Vilket spår till höger fortsätter det vänstra spåret rakt fram?',
      hint:'Följ lutningen från vänster. Lägg gärna ett rakt papper längs strecket.',
      why:answer+' Remsans kanter gör det knepigt att följa en sned linje.',
      picture:()=>left+candidates+wall,
      steps:[['Låt remsan försvinna och fortsätt i samma riktning med blicken.',()=>left+candidates+hide(wall)]],
      proof
    };
  }


  // Zöllner. De korta strecken lutar åt olika håll även när de långa är parallella.
  function hatches({winner,level,v,rank,is}) {
    const slope=[0,24,16,10][level]*(v%2===0?1:-1);
    const long=done=>seq(3,i=>{
      const y=py(i),dy=i===winner?slope:0;
      return badge(41,y,i,done&&is(i))+path(`M95 ${y-dy}L563 ${y+dy}`,plum,8);
    });
    const short=()=>seq(3,i=>seq(12+level,j=>{
      const t=(j+.5)/(12+level),y=py(i)+(i===winner?(2*t-1)*slope:0);
      const dir=rank(i)===1?-1:1, dx=(20+(v%3)*3)*dir;
      return place(95+468*t,y,path(`M${-dx} -23L${dx} 23`,ink,4));
    }));
    const rule=()=>seq(3,i=>guide(path(`M77 ${py(i)}h503`,pink,3,'none','10 8')));
    return {
      answers:['1','2','3','Inget'],
      q:'Vilket långt lila streck lutar på riktigt?',
      hint:'Jämför höjden på de lila streckens ändar. De små strecken får luta hur de vill.',
      why:(winner===3?'Alla tre är vågräta.':'Nummer '+(winner+1)+' går snett.')+' De små streckens riktning kan lura oss.',
      picture:()=>short()+long(false),
      steps:[['Vi suddar ut de små strecken. Har du ändrat dig?',()=>hide(short())+long(false)]],
      proof:()=>long(true)+rule()
    };
  }

  // Jastrow. Samma vinkel och tjocklek, men ibland olika radier.
  function bends({winner,level,v,color,sizes,is}) {
    const radius=sizes(244,[0,43,29,20][level]);
    const angle=(v%3+34)*Math.PI/180;
    const thickness=36, side=v%2===1?1:-1;
    const arc=(r,fill)=>{
      const s=Math.sin(angle), c=1-Math.cos(angle);
      // Från ytterbågens vänsterkant till höger, sedan tillbaka längs innerbågen.
      const u=r-thickness;
      return path(`M${-r*s} ${-r*c}A${r} ${r} 0 0 0 ${r*s} ${-r*c}L${u*s} ${-thickness-u*c}A${u} ${u} 0 0 1 ${-u*s} ${-thickness-u*c}Z`,ink,3.5,fill);
    };
    const pieces=done=>seq(3,i=>{
      const x=312+(i-1)*30*side, y=102+i*74, offset=312-x;
      const shape=arc(radius[i],done&&is(i)?aqua:color);
      return place(x,y,done?slide(shape,offset,0):shape)+badge(46,y-32,i,done&&is(i));
    });
    const check=()=>pop([-1,1].map(s=>path('M'+(312+s*244*Math.sin(angle))+' 25v240',plum,3,'none','8 7')).join(''),1450);
    return {
      q:'Vilken böjd bit är bredast från vänster till höger?',
      hint:'Jämför de yttersta spetsarna. Ta en bit i taget.',
      why:(winner===3?'Alla tre är lika breda.':'Bara bit '+(winner+1)+' sticker ut på båda sidor.')+' En kort innerkant bredvid en lång ytterkant kan lura ögat.',
      picture:()=>pieces(false),
      steps:[['Vi skjuter bitarna åt sidan så att mitten hamnar på samma lodräta linje.',()=>pieces(true)]],
      proof:()=>pieces(true)+check()
    };
  }

  // Hermann-rutnät. Räkna bara de grå fläckar som verkligen finns kvar när rutorna tas bort.
  function grid({winner,level,v}) {
    const tile=[0,68,61,51][level], gap=[0,16,14,12][level]+Math.floor(v/4);
    const rows=[0,4,4,5][level],cols=[0,8,9,10][level];
    const x=(600-cols*tile+gap)/2,y=(300-rows*tile+gap)/2;
    const count=(rows-1)*(cols-1),index=j=>(v*7+Math.floor(v/4)*3+level+j*11)%count;
    const panels=()=>box(8,6,584,288,14,'white')+
      seq(rows,r=>seq(cols,c=>box(x+c*tile,y+r*tile,tile-gap,tile-gap,1,'#211d36')));
    const points=show=>seq(winner,j=>{
      const i=index(j),a=x+tile*(1+i%(cols-1))-gap/2,b=y+tile*(1+Math.floor(i/(cols-1)))-gap/2;
      return dot(a,b,gap*.47,'#89868f')+(show?pop(path('M'+(a-16)+' '+b+'a16 16 0 1 0 32 0a16 16 0 1 0 -32 0',plum,4),j*330):'');
    });
    const plain=box(8,6,584,288,14,'white');
    return {
      answers:['0','1','2','3'],
      q:'Hur många grå prickar är faktiskt ritade i de vita korsningarna?',
      hint:'Titta rakt på en korsning i taget. En riktig prick stannar kvar.',
      why:(winner===0?'Ingen prick är ritad.':winner===1?'En enda prick är ritad.':winner+' prickar är ritade.')+' I ögonvrån kan det dyka upp grå fläckar som försvinner när du tittar på dem.',
      picture:()=>panels()+points(false),
      steps:[['Nu försvinner de mörka rutorna. Prickarna som verkligen är ritade ligger kvar.',()=>plain+hide(panels())+points(false)]],
      proof:()=>plain+points(true)+(winner===0?pop(text(300,161,'0 prickar',plum,38)):'')
    };
  }

  const types=[
    ['circles',o=>discs(o)], ['arrows',o=>lengths(o,'fins')], ['shade',shades], ['triangles',cuts],
    ['train',o=>lengths(o,'rail')], ['plates',o=>discs(o,true)], ['grid',grid], ['hatch',hatches],
    ['bridge',bridge], ['stripes',o=>lengths(o,'ticks')], ['cafe',bricks], ['arcs',bends]
  ];
  const items=[1,2,3].flatMap(level=>types.map((_,index)=>make(index,level,0)));
  return {items};
})();
;

// changes
// En enda ritning per miljö. Endast en detalj får byta läge mellan bilderna.
// Alla mått och tryckytor är i samma koordinatsystem (640 × 320).
const Changes=(()=>{
  const ink='#241b46',cream='#fff9e8',white='#fff',pink='#ff7e9f',red='#f55663',
    peach='#ffb77f',yellow='#ffda3d',mint='#65e8c1',leaf='#68b769',blue='#71c8ff',
    purple='#ae93ff', sea='#2e9acd',night='#413572',brown='#ad5d4a';
  const times=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  const g=(x,y,s,body)=>`<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`;
  const rotate=(a,x,y,body)=>`<g transform="rotate(${a} ${x} ${y})">${body}</g>`;
  const flip=(on,body)=>on?`<g transform="scale(-1 1)">${body}</g>`:body;
  const r=(x,y,w,h,c,k=4,l=4)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${k}" fill="${c}" stroke-width="${l}"/>`;
  const o=(x,y,rx,ry,c,l=0)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" stroke-width="${l}"/>`;
  const d=(x,y,s,c=ink,l=0)=>o(x,y,s,s,c,l);
  const p=(a,c='none',l=4,stroke=ink)=>`<path d="${a}" fill="${c}" stroke-width="${l}" stroke="${stroke}"/>`;
  const text=(x,y,s,size=23,c=ink)=>`<text x="${x}" y="${y}" font-family="Lilita,Arial,sans-serif" font-weight="bold" text-anchor="middle" fill="${c}" stroke="none" font-size="${size}">${s}</text>`;
  const star=(x,y,s=1,c=yellow)=>g(x,y,s,p('M0-15 5-6 16-4 8 4 10 14 0 9-10 14-8 4-16-4-5-6Z',c,3));
  const shine=(x,y,s=1,c=white)=>g(x,y,s,p('M0-11Q1-1 10 0Q1 2 0 11Q-2 2-10 0Q-1-2 0-11Z',c,0));
  const smile=(x,y,s=1)=>g(x,y,s,d(-14,-4,4)+d(14,-4,4)+p('M-6 3 Q0 12 6 3','none',3)+o(-20,5,5,3,pink)+o(20,5,5,3,pink));
  const cloud=(x,y,s=1)=>g(x,y,s,p('M-44 12C-62 11-56-8-38-5C-34-27-6-27 4-10C18-16 29-8 28 0C53-4 55 14 42 13Z',white,3));
  const badge=(x,y,s=1)=>g(x,y,s,d(0,0,16,mint,3)+p('M-7 0l5 6 10-12','none',5));
  const centers=(n,dx,f)=>times(n,i=>g((i-(n-1)/2)*dx,0,1,f(i)));
  const item=(answer,x,y,w,h,draw,...facts)=>({answer,x,y,w,h,draw,facts});
  const worlds=[];
  function world(id,place,base,objects) { worlds.push({id,place,base,objects}); }

  // Ett bageri med randig markis, ett mjöligt förkläde och en nöjd katt.
  const bun=()=>o(0,4,24,17,peach,3)+p('M-13 6Q-15-6-4-8T11-3Q21 9 6 12Q-5 14-6 5T4 2','none',4,brown);
  const bread=g(0,0,1,p('M-20 40Q-35 5-20-29Q-2-55 12-29Q26-9 20 40Z',peach)+p('M-18-15l20-8M-22 8l23-9M-20 27l20-8','none',7,brown));
  world('bageri','i bageriet', (tone,extra)=>
    r(1,1,638,318,'#ffe9c9',20,0)+times(21,i=>r(8+30*i,14,13,220,'#ffdbb6',1,0))+
    r(8,201,624,112,brown,9)+r(4,202,632,22,peach,8)+r(9,240,622,74,'#fac386',10,0)+
    r(30,54,211,99,mint,10)+r(38,63,195,81,'#7fd8ef',8,2)+p('M138 64v79M42 96h188','none',6,white)+
    p('M56 74L44 88M82 75l-32 44M164 114l22-30','none',5,white)+
    g(64,161,.95,rotate(-19,0,0,bread)+rotate(23,0,0,bread)+p('M-45 0H44L31 43H-31Z',yellow)+p('M-29 12h56M-21 25h42','none',5,brown))+
    r(395,132,226,11,brown)+
    g(318,157,1,p('M-54 44Q-42 6 0 6T53 44Z',tone)+p('M-40-18L-50-64-21-46Q2-54 25-45L49-61 40-17Q52 19 0 22T-40-18Z',peach)+
      p('M-23-40Q-47-58-32-71Q-14-90-4-80Q10-95 24-80Q49-75 34-56L26-40Z',cream)+r(-23,-53,51,14,white,6,3)+
      smile(0,-12,1.3)+o(-35,42,18,11,cream,3)+o(36,42,18,11,cream,3))+
    g(483,227,1,o(0,15,62,12,cream,3)+g(-26,-1,1,bun())+g(26,-1,1,bun())+g(0,-21,1,bun()))+
    times(12,i=>p(`M${2+i*53} 6h53v20q-27 38-53 0Z`,i%2?cream:tone,3))+
    (extra?times(6,i=>star(64+100*i,293,.76,i%2?cream:yellow)):'')+shine(249,79,.9)+shine(575,175,1.3),[
    item('Tårtan',182,187,154,158,(a,b,c)=>
      o(0,47,71,13,cream,4)+r(-56,-11,112,54,'#ffba80',8)+r(-56,14,112,13,c?mint:pink,1,3)+
      p('M-57-11Q-57-26-41-26H42Q56-26 56-11V4Q50 15 38 1Q21-9 9 5Q-4 17-17 1Q-32-7-40 8Q-57 15-57-11Z',a?brown:cream)+
      g(0,-40,1,centers(b?3:2,32,()=>p('M0 1q-2-12 8-16','none',3)+d(0,2,11,red,3)+d(-3,-1,3,white))),
      ['Tårtan hade ljus glasyr.','Tårtan hade chokladglasyr.'],['Två körsbär låg på tårtan.','Tre körsbär låg på tårtan.'],['Tårtan hade rosa fyllning.','Tårtan hade grön fyllning.']),
    item('Burkarna',508,91,224,86,(a,b,c)=>centers(a?3:2,68,i=>
      r(-26,-19,52,59,'#ddf8ff',9,3)+r(-27,-30,54,14,i===0?(b?yellow:red):(i===1?(b?red:yellow):mint),5,3)+
      times(6,j=>d((j%3-1)*15,11+Math.floor(j/3)*16,7,i===0?(c?purple:pink):peach,2))+p('M-18-10v10','none',4,white)),
      ['Två burkar stod på hyllan.','Tre burkar stod på hyllan.'],['Det röda locket låg till vänster.','Det gula locket låg till vänster.'],['Den vänstra burken hade rosa godis.','Den vänstra burken hade lila godis.']),
    item('Koppen',346,259,118,99,(a,b,c)=>flip(b,
      o(0,37,51,9,cream,3)+d(31,4,19,cream,4)+d(32,4,10,brown,3)+
      p('M-38-14H31L25 20Q22 35-3 35T-33 20Z',a?mint:purple)+
      (c?star(-3,9,.9):d(-3,9,11,yellow,3))+p('M-20-24q-7-7 0-14M-1-24q-7-7 0-14M16-24q-7-7 0-14','none',5,white)),
      ['Koppen var lila.','Koppen var mintgrön.'],['Örat satt till höger.','Örat satt till vänster.'],['Koppen hade en gul prick.','Koppen hade en gul stjärna.']),
    item('Prislappen',491,263,148,69,(a,b,c)=>rotate(-4,0,0,
      r(-66,-24,132,48,a?yellow:cream,8)+d(c?51:-51,0,6,peach,3)+text(0,10,b?'25 kr':'15 kr',27)),
      ['Prislappen var vit.','Prislappen var gul.'],['Det stod 15 kr.','Det stod 25 kr.'],['Hålet satt till vänster.','Hålet satt till höger.'])
  ]);

  // På stranden. Bakgrunden förblir helt stilla medan spelaren memorerar.
  const wave=(x,y)=>g(x,y,1,p('M-28 0q14 15 28 0q14 15 28 0','none',5,white));
  const gull=(x,y)=>g(x,y,1,p('M-21-5Q-4-10 0 3Q10-13 22-8','none',4));
  world('strand','på stranden',(tone,extra)=>
    r(1,1,638,318,'#9bdefb',20,0)+r(1,126,638,102,'#51d3cf',1,0)+
    p('M2 204Q109 165 278 191T638 200V300Q638 318 621 318H19Q2 318 2 300Z','#ffde98',0)+
    p('M5 204Q109 165 278 191T635 200','none',8,white)+wave(42,160)+wave(366,157)+wave(552,177)+cloud(270,58,.93)+
    g(520,137,1,p('M-39 4Q-20-35 18-21Q51-53 88 4Z',leaf)+p('M40-30q-11-40 25-63','none',10,brown)+p('M59-91q-26-33-58-4l45 2q-32 10-29 40l42-31 16 32q17-23-8-37l39 10q-13-34-47-12Z',mint))+
    (extra?gull(204,93)+gull(341,81)+wave(231,151)+cloud(509,46,.65):'')+
    times(12,i=>o(35+49*i,301-(i%3)*7,7,3,'#e7b76c'))+
    g(243,239,1,p('M-22-21H28L20 30H-15Z',tone)+r(-26,-23,59,12,cream,6,3)+p('M-22-12Q-22 33 29-8','none',4)+
      rotate(30,52,30,r(47,-28,11,45,cream,3,3)+r(32,0,39,30,yellow,7,3)+r(40,-36,25,15,cream,7,3))),[
    item('Solen',95,72,136,135,(a,b,c)=>times(c?6:9,i=>rotate(i*360/(c?6:9),0,0,p('M0-51v-10','none',8)))+
      d(0,0,44,yellow,4)+smile(0,0,1.3)+(a?p('M-43-13H44M-34-14H-6Q-8 17-28 3ZM6-14H34L29 3Q7 17 6-14Z',ink)+
      p('M-21-8l-5 5M22-8l-5 5','none',4,white):'')+(b?p('M-10 12Q0 16 11 12L9 23Q0 38-9 24Z',red,3):''),
      ['Solen saknade solglasögon.','Solen hade solglasögon.'],['Solen log.','Solen räckte ut tungan.'],['Solen hade nio strålar.','Solen hade sex strålar.']),
    item('Båten',404,100,152,145,(a,b,c)=>flip(b,
      p('M-69 27H68Q54 59 20 59H-35Z',a?red:purple)+p('M-7 27V-57','none',5)+p('M-7-59L24-50-7-41Z',yellow,3)+
      p('M-14-38L-54 18H-14ZM2-36L49 18H2Z',white,3)+g(0,42,1,centers(c?2:3,25,()=>d(0,0,6,cream,3)))),
      ['Båten var lila.','Båten var röd.'],['Vimpeln pekade åt höger.','Vimpeln pekade åt vänster.'],['Båten hade tre runda fönster.','Båten hade två runda fönster.']),
    item('Parasollet',111,218,191,149,(a,b,c)=>
      o(0,61,72,8,'#daa365')+p('M0-50V57','none',8,brown)+
      p('M-88-4Q-63-59 0-58T88-4Q71 18 58-4Q44 18 29-4Q14 18 0-4Q-16 18-29-4Q-44 18-58-4Q-71 18-88-4Z',a?mint:pink)+
      p('M-58-4Q-40-52 0-58Q-25-38-29-4Q-44 18-58-4ZM0-58Q44-52 58-4Q44 18 29-4Q20-45 0-58Z',white,3)+
      (b?d(0,-59,10,red,3):'')+g(c?43:-43,40,1,d(0,0,19,white,3)+p('M-17 0Q-4-10 17 0Q5 15-17 0Z',red,2)),
      ['Parasollet hade rosa ränder.','Parasollet hade gröna ränder.'],['Parasollet hade ingen knopp.','Parasollet hade en röd knopp.'],['Bollen låg till vänster under parasollet.','Bollen låg till höger under parasollet.']),
    item('Krabban',491,246,178,132,(a,b,c)=>a?p('M-44 32l18 5m65-5 17-6','none',5,'#ce9b60'):
      p('M-31-4L-65-24M30-6L65-24M-33 10l-18 17m25-10-13 21m25-14-5 21M33 10l18 17m-25-10 13 21m-25-14 5 21','none',6)+
      times(2,i=>g(i?62:-62,-23,1,p('M-16-15L0-4 14-18Q27 11 1 16Q-24 18-16-15Z',red)))+
      o(0,4,43,27,red,4)+times(2,i=>g(i?18:-18,-21,1,d(0,0,13,white,3)+d(c?6:-6,0,6)))+
      (b?p('M-15 17Q0-6 15 17','none',6):p('M-15 5Q0 34 15 5Z',cream,4)),
      ['Krabban fanns på stranden.','Där fanns ingen krabba.'],['Krabban log.','Krabban såg ledsen ut.'],['Krabban tittade åt vänster.','Krabban tittade åt höger.'])
  ]);


  // Observatoriets långa fönster, ett eget solsystem och en liten besökare.
  const rivet=(x,y)=>d(x,y,5,white,2)+p(`M${x-2} ${y+2}l4-4`,'none',1.8);
  world('rymd','på rymdstationen',(tone,extra)=>
    r(1,1,638,318,'#b8b7e5',20,0)+r(16,16,608,213,night,63,5)+
    [63,261,477,579].map(x=>rivet(x,8)).join('')+
    times(extra?35:18,i=>shine(55+(i*79)%548,35+(i*43)%174,.34+(i%4)*.23,i%3?cream:tone))+
    p('M2 223h636v76q0 19-17 19H17Q2 318 2 299Z','#645d9b')+
    r(21,241,185,59,cream,12)+r(34,253,103,34,night,8,2)+p('M42 271h16l10-10 12 18 14-17 12 9h20','none',4,mint)+
    d(171,270,18,red,4)+d(167,265,6,pink)+
    g(422,225,1,r(-52,-8,104,75,white,20)+r(-37,5,74,45,night,8)+
      d(-12,26,10,mint)+r(8,19,19,13,tone)+r(-59,-101,118,100,cream,40)+r(-48,-89,96,66,'#544675',32)+
      o(-20,-57,8,14,mint)+o(19,-57,8,14,mint)+p('M-8-45q8 11 16 0','none',3,mint)+p('M-34-74l10-6','none',5,cream)+
      p('M51 25q49-7 54-57m-158 57q-18 17-28-18','none',15)+d(106,-32,15,tone,4)+d(-81,7,15,tone,4))+
    r(558,241,58,59,purple,15)+times(4,i=>r(567+i*11,255,5,30,i%2?white:night,3,0)),[
    item('Planeten',123,115,198,157,(a,b,c)=>rotate(b?-23:23,0,0,
      d(0,0,51,a?pink:mint,4)+p('M-36-30q20-16 39-12m27 67 6-7','none',6,white)+
      (c?'':o(2,-23,14,9,night))+
      p('M-51-17C-132-6-100 29 0 29S132-6 51-17V-4C113 12-113 12-51-4Z',yellow,3)),
      ['Planeten var grön.','Planeten var rosa.'],['Ringen lutade nedåt åt höger.','Ringen lutade uppåt åt höger.'],['Planeten hade en mörk fläck.','Planeten saknade den mörka fläcken.']),
    item('Raketen',282,111,113,166,(a,b,c)=>rotate(b?-22:22,0,0,
      p('M-25 27L-40 42V-2L-18-22H18L40-2V42L25 27Z',red)+
      (a?'':p('M-15 33Q-20 61 0 76Q21 61 15 33Z',yellow,3))+
      p('M-20 37Q-38-27 0-71Q38-27 20 37Z',cream)+p('M-17-40Q-11-59 0-71Q11-59 17-40Z',red)+
      d(0,-12,14,blue,3)+d(-4,-16,5,white)+(c?d(0,19,10,night,3):'')),
      ['Det kom eld ur raketen.','Raketen hade ingen låga.'],['Raketen pekade snett åt höger.','Raketen pekade snett åt vänster.'],['Raketen hade ett fönster.','Raketen hade två fönster.']),
    item('Ufot',509,71,187,94,(a,b,c)=>g(0,9,1,
      p('M-48 3Q-48-47 0-47Q48-47 48 3Z',blue)+
      g(0,-16,1,o(0,3,31,20,a?pink:mint,3)+centers(b?3:2,17,()=>d(0,0,8,white,2)+d(0,0,4)))+
      o(0,11,77,20,purple,4)+g(0,12,1,centers(c?3:5,23,()=>d(0,0,7,yellow,2)))),
      ['Piloten var grön.','Piloten var rosa.'],['Piloten hade två ögon.','Piloten hade tre ögon.'],['Ufot hade fem lampor.','Ufot hade tre lampor.']),
    item('Spaken',263,254,109,109,(a,b,c)=>flip(b,
      r(-46,14,92,28,'#dadbf9',10)+p('M0 14L-25-23','none',13)+d(-25,-26,20,a?yellow:red,4)+
      d(-31,-31,6,white)+g(0,28,1,centers(c?2:4,19,()=>d(0,0,7,night)))),
      ['Spaken hade en röd knopp.','Spaken hade en gul knopp.'],['Spaken lutade åt vänster.','Spaken lutade åt höger.'],['Det var fyra prickar under spaken.','Det var två prickar under spaken.'])
  ]);

  const book=(x,y,c,h)=>g(x,y,1,r(-14,-h,28,h,c,3,3)+r(-12,-h+8,24,11,cream,0,2)+p('M-7-11H7','none',4,cream));
  world('skola','i klassrummet',(tone,extra)=>
    r(1,1,638,318,'#ffe8b4',20,0)+r(149,16,348,177,peach,12)+r(161,28,324,153,'#247161',5,3)+
    g(237,103,1,text(0,0,'DAG',37,cream)+p('M-54 25Q-23 32 31 16','none',5,cream))+
    r(458,171,21,8,cream,4,0)+r(419,169,30,10,pink,3,0)+
    (extra?star(219,51,.93)+shine(259,51,.8)+star(460,129,.8)+p('M188 155l12 9 15-21','none',5,mint):'')+
    r(14,266,612,50,brown)+r(4,255,632,22,peach,7)+
    g(83,209,1,book(-34,44,tone,72)+book(-6,44,purple,97)+rotate(-21,32,40,book(39,44,red,85)))+
    g(323,241,1,p('M-41 0Q-48-46-10-49T42 0Z',tone)+
      p('M-31-54L-41-89-17-75Q2-84 19-73L39-91L34-52Q35-22 0-19T-31-54Z',brown)+
      d(-14,-56,15,cream,3)+d(14,-56,15,cream,3)+d(-12,-55,7)+d(16,-55,7)+p('M-6-42H6L0-33Z',yellow,2)+
      p('M-71 2Q-34-15 0-1Q36-15 71 2L58 23Q29 15 0 24Q-29 15-58 23Z',white,3)),
    [
    item('Klockan',77,80,136,135,(a,b,c)=>d(0,0,59,a?red:blue,4)+d(0,0,46,cream,3)+
      times(12,i=>rotate(i*30,0,0,p('M0-41v5','none',3)))+
      p(b?'M-26 0H0V-30':'M26 0H0V-30','none',7)+
      p(c?'M0 0L-26 26':'M0 0L26 26','none',5,red)+d(0,0,5),
      ['Klockan hade blå ram.','Klockan hade röd ram.'],['Klockan visade tre.','Klockan visade nio.'],['Den röda visaren pekade snett ner åt höger.','Den röda visaren pekade snett ner åt vänster.']),
    item('Tavlan',391,87,170,110,(a,b,c)=>
      text(-39,22,a?'6':'5',76,cream)+rotate(b?30:0,38,0,p('M38-40 74 22H2Z',c?pink:yellow,4,cream)),
      ['På tavlan stod en femma.','På tavlan stod en sexa.'],['Triangelns spets pekade rakt upp.','Ett hörn på triangeln pekade rakt åt vänster.'],['Triangeln var gul.','Triangeln var rosa.']),
    item('Pennorna',553,183,150,151,(a,b,c)=>
      times(a?3:2,i=>rotate([-25,22,0][i],0,34,
        r(-8,-43,16,85,[b?red:mint,b?mint:red,purple][i],2,3)+p('M-8-42L0-62 8-42Z',cream,3)+p('M-3-54L0-62 3-54Z',ink,2)))+
      p('M-43-4H43L35 69H-35Z',blue)+r(-46,-5,92,13,purple,4,3)+
      g(0,36,1,c?star(0,0,1.3):smile(0,0,1.4)),
      ['Det fanns två pennor.','Det fanns tre pennor.'],['Den gröna pennan stod till vänster.','Den röda pennan stod till vänster.'],['På pennburken fanns ett leende.','På pennburken fanns en stjärna.']),
    item('Frukterna',206,216,135,100,(a,b,c)=>centers(2,61,i=>
      (i===0)!==b ? p('M0-6Q-39-29-24 18Q-13 46 0 34Q13 46 24 18Q39-29 0-6Z',a?mint:red,3)+
        p('M0-8L-5-26','none',4)+flip(c,p('M-2-17Q-1-37 23-33Q16-14-2-17Z',leaf,3)) :
        p('M0-30C-18-30-13-10-23 0Q-39 39 0 38T23 0C13-10 18-30 0-30Z',yellow,3)+p('M0-30l3-9')),
      ['Äpplet var rött.','Äpplet var grönt.'],['Äpplet låg till vänster om päronet.','Äpplet låg till höger om päronet.'],['Äpplets blad pekade åt höger.','Äpplets blad pekade åt vänster.'])
  ]);


  const bubble=(x,y,n=11)=>d(x,y,n,'#88e0f8',2)+d(x-2,y-2,n*.36,cream);
  const fin=(x,y,c)=>g(x,y,1,p('M-16 0L-34-17V17Z',c,3)+o(1,0,24,16,c,3)+d(12,-2,6,white,2)+d(14,-2,3)+p('M-4-7Q-16 0-5 5','none',3));
  world('rev','vid korallrevet',(tone,extra)=>
    r(1,1,638,318,'#76daef',20,0)+p('M173 3h83L101 270H24ZM325 3h55L225 272H174Z','#a0e9fa',0)+
    p('M2 255Q120 235 220 261T464 254Q532 235 638 270V297Q638 318 618 318H22Q2 318 2 296Z','#ffe8a6',0)+
    times(4,i=>g([34,68,335,596][i],279,1,p('M0 0Q-48-45-18-108Q11-79 0 0Z',leaf,3)+p('M0 0Q3-67 41-74Q47-40 0 0Z',mint,3)))+
    times(extra?12:5,i=>bubble(50+((72*i)%510),25+((69*i)%194),i%2?7:10))+
    g(103,264,1,p('M-32 19Q-52 10-42-9Q-19-28 4-4Q40-24 47 5Q49 22 32 19Z',purple)+star(1,-8,1.3,tone))+
    times(10,i=>o(40+i*61,298-(i%3)*8,8,4,'#d7ad64'))+g(457,286,.87,star(18,2,1.5,pink)+star(57,-8,.9,peach)),[
    item('Fiskarna',116,97,181,137,(a,b,c)=>flip(b,
      fin(-28,-26,a?yellow:peach)+fin(39,7,pink)+(c?'':fin(-26,38,purple))),
      ['Den översta fisken var orange.','Den översta fisken var gul.'],['Fiskarna simmade åt höger.','Fiskarna simmade åt vänster.'],['Tre fiskar simmade tillsammans.','Två fiskar simmade tillsammans.']),
    item('Ubåten',347,95,230,141,(a,b,c)=>flip(b,
      p('M-72-23L-107-44V40L-72 26Z',red)+r(-26,-62,21,54,cream,6)+r(-22,-62,41,20,cream,4)+r(10,-66,12,28,red)+
      r(-85,-36,182,89,a?yellow:mint,44)+g(6,5,1,centers(c?3:2,45,()=>d(0,0,19,cream,3)+d(0,0,12,sea,2)+d(-3,-4,4,white)))+
      p('M-41 41H40','none',5,cream)),
      ['Ubåten var grön.','Ubåten var gul.'],['Den röda fenan satt till vänster.','Den röda fenan satt till höger.'],['Ubåten hade två fönster.','Ubåten hade tre fönster.']),
    item('Maneten',545,136,137,194,(a,b,c)=>g(0,b?26:-26,1,
      centers(c?3:5,c?31:20,i=>p(`M0 0q${i%2?-15:15} 20 0 34t0 26`,'none',7,night))+
      p('M-56 4Q-56-53 0-53Q56-53 56 4Q39 23 22 5Q0 24-19 5Q-39 24-56 4Z',a?pink:purple)+smile(0,-16,1.24)+p('M-29-34l8-5','none',6,white)),
      ['Maneten var lila.','Maneten var rosa.'],['Maneten var högt upp.','Maneten var längre ner.'],['Maneten hade fem trådar.','Maneten hade tre trådar.']),
    item('Snäckan',242,237,162,136,(a,b,c)=>
      p('M-41 13Q-96-31-50-47Q-26-74 0-53Q31-75 51-45Q94-31 45 13Z',b?pink:peach)+
      p('M-50-44L-15 0M50-43L15 0M0-51V0','none',4,cream)+
      o(0,23,67,25,purple,3)+(a?'':d(0,4,31,white,4)+o(7,14,16,11,'#ccddff'))+
      p('M-67 23Q0 42 67 23Q38 70 0 52Q-38 70-67 23Z',b?pink:peach)+g(0,41,1,centers(c?3:2,22,()=>d(0,0,6,cream,2))),
      ['Det låg en pärla i snäckan.','Snäckan var tom.'],['Snäckan var orange.','Snäckan var rosa.'],['Snäckan hade två vita prickar.','Snäckan hade tre vita prickar.'])
  ]);

  const pine=(x,y,s)=>g(x,y,s,r(-7,-8,14,24,brown)+p('M-46 0L-18-43H-36L0-108 36-43H18L46 0Z',leaf)+p('M-25-63L0-108 25-63 7-68 0-60-14-67Z',white,3));
  world('fjall','i skidbacken',(tone,extra)=>
    r(1,1,638,318,'#afe7ff',20,0)+d(281,77,43,yellow,4)+p('M4 175L138 37 232 144 353 42 534 161 636 102V275H4Z','#a8b7ef')+
    p('M88 89L138 37 190 96 151 81 129 111 122 90ZM302 85L353 42 419 85 364 75 342 91 333 73Z',cream,3)+
    p('M2 190Q94 137 277 199Q505 227 638 156V298Q638 318 616 318H21Q2 318 2 296Z','#f4faff',0)+pine(38,171,.72)+pine(334,212,.73)+pine(579,192,.94)+
    (extra?pine(527,178,.45)+pine(621,167,.4)+times(9,i=>shine(53+59*i,38+i%3*34,.83)):'')+
    o(72,293,59,8,'#c7e9ff')+star(37,278,1.3,tone)+star(72,259,.78,tone),[
    item('Stugan',160,126,207,174,(a,b,c)=>
      r(-80,-6,160,79,a?red:brown)+r(b?-60:36,-65,25,48,brown)+r(b?-65:31,-70,35,13,white,5,3)+
      p('M-96 0L0-68 96 0Z',peach)+p('M-97-15L0-80 97-15 93 1 0-59-94 1Z',white)+
      r(-21,9,42,64,yellow)+d(9,43,4)+
      centers(2,106,i=>r(-16,12,32,36,c&&i?night:cream)+p('M-16 30H16M0 12V48','none',3)),
      ['Stugan var brun.','Stugan var röd.'],['Skorstenen stod till höger.','Skorstenen stod till vänster.'],['Båda fönstren lyste.','Det högra fönstret var mörkt.']),
    item('Snögubben',420,210,157,191,(a,b,c)=>
      p('M-26 27L-65-5M27 27L66-4M-56 2l-4-21M57 5l7-21','none',5,brown)+
      d(0,36,49,white,4)+d(0,-32,38,white,4)+r(-42,-83,84,25,a?mint:pink,14)+d(0,-82,12,a?pink:mint,3)+
      flip(b,p('M-6-34L-47-21-5-21Z',peach,3)+d(-14,-42,5)+d(10,-42,5)+p('M-13-15Q0-5 12-15','none',3))+
      r(-35,-5,70,17,a?mint:pink,7)+times(c?3:2,i=>d(0,c?25+i*20:32+i*26,8)),
      ['Snögubben hade rosa mössa och halsduk.','Snögubben hade grön mössa och halsduk.'],['Näsan pekade åt vänster.','Näsan pekade åt höger.'],['Snögubben hade två knappar.','Snögubben hade tre knappar.']),
    item('Pulkan',220,261,218,87,(a,b,c)=>flip(b,
      p('M-98-14Q-83 23-61 23H78Q99 22 100 0','none',9,brown)+
      p('M-84-30V-6Q-84 6-51 6H69V-15H-58Q-68-15-69-30Z',a?red:mint)+
      p('M-41 8v14M45 8v14','none',6)+g(7,-4,1,centers(c?3:1,26,()=>star(0,0,.62,cream)))),
      ['Pulkan var grön.','Pulkan var röd.'],['Den höga kanten var till vänster.','Den höga kanten var till höger.'],['Pulkan hade en stjärna.','Pulkan hade tre stjärnor.']),
    item('Skylten',562,245,126,132,(a,b,c)=>
      r(-8,-27,16,82,brown)+flip(b,p('M-53-49H26L56-19 26 10H-53Z',a?yellow:blue)+
      g(-5,-19,1,centers(c?2:1,29,()=>p('M-15 12L0-15 15 12Z',white,3)))),
      ['Skylten var blå.','Skylten var gul.'],['Skylten pekade åt höger.','Skylten pekade åt vänster.'],['Skylten hade en triangel.','Skylten hade två trianglar.'])
  ]);


  const svg=(label,body)=>`<svg xmlns="http://www.w3.org/2000/svg" class="change-scene" role="img" aria-label="${label}" viewBox="0 0 640 320" stroke="${ink}" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`;
  function mark(spot,i,ok) {
    const {x,y,w,h}=spot, color=ok?mint:yellow;
    return `<g class="ch-frame" style="--ch-at:${i*.32}s">`+
      r(x+4,y+4,w-8,h-8,'none',17,12)+
      `<g stroke="${color}">${r(x+4,y+4,w-8,h-8,'none',17,7)}</g>`+
      (ok?badge(Math.min(605,x+w-8),Math.max(24,y+10)):'')+'</g>';
  }
  function comparison(before,after,focus) {
    // De två förstoringsglasen beskär precis samma utsnitt av båda bilderna.
    const {x,y,w,h}=focus||{x:0,y:0,w:640,h:320};
    const lens=(cx,html,lbl,c)=>g(cx,160,1,
      r(-143,-97,286,234,white,22,4)+r(-133,-130,266,47,c,20)+text(0,-98,lbl,28)+
      `<svg x="-133" y="-75" width="266" height="201" viewBox="${x} ${y} ${w} ${h}" overflow="hidden">${html}</svg>`);
    return r(2,2,636,316,'#ece7ff',21,0)+lens(160,before,'Före',yellow)+
      `<g class="ch-open">${lens(480,after,'Efter',mint)}</g>`+
      d(320,176,26,ink)+text(320,186,focus?'→':'=',32,white);
  }
  function transition(before,after) {
    // De flesta beskrivningar har samma subjekt. Varianter med andra
    // formuleringar har också alltid en entydig läsordning.
    return before.slice(0,-1)+' → '+after[0].toLowerCase()+after.slice(1);
  }
  function make(w,k,level,v) {
    const index=(v+7*k+level*5)%12;
    // Tre frågor per föremål. Två av tolv varianter är helt oförändrade.
    const n=index%4, same=index===5||index===11, omitted=(n+1+Math.floor(index/4))%4;
    const active=w.objects[n];
    const spots=w.objects.filter((_,i)=>i!==omitted).map(({x,y,w,h,answer})=>({x:x-w/2,y:y-h/2,w,h,answer}));
    const target=same?null:spots.find(s=>s.answer===active.answer);
    const correct=target?.answer||'Inget';
    const a=[correct,...[...spots.map(s=>s.answer),'Inget'].filter(label=>label!==correct)];
    // 7–9 år: tydliga färg- och antalsbyten. Sedan mer om riktning,
    // placering och små detaljer. Saker som kan försvinna måste vara synliga
    // när det i stället är deras små detaljer som ändras.
    const mode=level-1;
    const bit=(Math.floor(v/4)+k+level)%2;
    const fixed=w.base([pink,mint,purple,yellow][(index+level)%4],level>1);
    function scene(after) {
      return fixed+w.objects.map(({x,y,draw,answer},j)=>{
        const bits=[0,1,2].map(b=>Boolean((v*11+(k+1)*563+level*137)>>(j*3+b)%7&1));
        if(answer==='Krabban'&&!(n===j&&mode===0))bits[0]=false;
        if(!same&&j===n)bits[mode]=Boolean(after?1-bit:bit);
        return g(x,y,1,draw(...bits));
      }).join('')+r(2,2,636,316,'none',18,4);
    }
    const first=scene(false),last=scene(true);
    const outline=(ok=false)=>target?mark(target,0,ok):spots.map((s,i)=>mark(s,i,ok)).join('');
    const hints=[
      'Tänk på färgerna och på hur många saker du såg. Det kan också vara samma bild.',
      'Tänk på antal, plats och riktning. Ibland är bilderna lika.',
      'Leta efter små detaljer och mönster. Bilderna kan också vara lika.'
    ];
    const clue=same?'Inget ändrades. Alla detaljer är kvar på samma plats.':
      transition(active.facts[mode][bit],active.facts[mode][1-bit]);
    const strategy=[
      'Dela upp bilden i tre delar. Titta från vänster till höger och säg tyst vad du ser.',
      'Ta ett föremål i taget. Ett knep är att jämföra det med något som står still.',
      'När bilden försvinner en stund kan en liten ändring vara svår att märka.',
      'Om vi tittar noga på en sak kan vi missa vad som händer alldeles intill.',
      'Prova att räkna saker i grupper. Då är det lättare att upptäcka om något fattas.',
      'Ge varje sak en kort beskrivning, som ”grön, tre prickar”. Då får minnet lite hjälp.'
    ][(index+k)%6];
    const q=`Vad ändrades ${w.place}?`;
    const step=(caption,body)=>({caption,html:svg(caption,body)});
    function walkthrough(){
      const firstFact=active.facts[mode][bit];
      const secondFact=active.facts[mode][1-bit];
      return [
        step(same?'Här är den första bilden. Titta på de tre markerade delarna.':'Titta i den gula ramen i första bilden. '+firstFact, first+outline()),
        step(same?'Nu lägger vi den andra bilden ovanpå. Ser du något som flyttar sig?':'Här kommer den andra bilden. '+secondFact,
          first+`<g class="ch-overlay">${last}</g>`+outline()),
        step(same?'Bilderna är exakt lika. '+strategy:strategy,comparison(first,last,target))
      ];
    }
    return {id:`change-${w.id}-${level}`,level,stage:Math.floor(k/2),cat:'rum',family:'change-'+w.id,
      title:'Hitta ändringen',change:true,q,hint:hints[mode],why:clue,a,spots,
      before:svg('Första bilden '+w.place,first),picture:svg('Andra bilden '+w.place,last),
      solution:svg(clue,last+outline(true)),walkthrough,vary:code=>make(w,k,level,code)};
  }
  const items=[1,2,3].flatMap(level=>worlds.map((w,k)=>make(w,k,level,0)));
  return {items};
})();
;

const all=[...questions,...Workshop.items,...Optics.items,...Changes.items]
const byId=new Map(all.map(q=>[q.id,q]))
function get(id,variant=0) {
  const q=byId.get(id)
  if (!q) throw Error('Okänd kluring')
  return variant && q.vary ? q.vary(variant) : q
}
return {all,get,board,symbol,Workshop}
})()
if(typeof module!=='undefined') module.exports=KlurBank
