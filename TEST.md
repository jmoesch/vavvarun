# Stockholm Ultra 3.3 | Ändringar och testprotokoll

17 december 2026. Lokal version för egen publicering på GitHub Pages. Alla 14 filer i den uppladdade 3.2-versionen verifierades mot överlämningens SHA-256-värden innan arbetet började.

## Ändringar

- Stortorget och Skeppsbron har fått sammantaget elva fotgängare och två cyklister med rörliga leder. En motorbåt med stiliserat svall passerar på vattnet. Figurerna tillhör miljön och påverkar inte kollisionerna.
- Korta syntetiska ljud för tassar, vind och vatten kompletterar mynt och målgång. Samma ljudknapp styr allt.
- Klockan räknar aktiva bildintervall i fysiksteg om högst 10 ms. Målgången räknas vid passagen av mållinjen. Ett enskilt avbrott över 500 ms utlöser paus och hela avbrottet undantas. Paus och nedräkning ingår inte. Mycket långsamma enheter kan därför behöva fortsätta manuellt.
- Meny under ett pausat manuellt lopp kräver bekräftelse. Visningen kan avslutas direkt. Lagrade rekord läses om vid målgång och skrivningen kontrolleras. Samma poängregler och lagringsnycklar som tidigare.
- Vid laddningsfel, tappad WebGL-kontext eller 45 sekunders väntan visas ett felmeddelande. Försök igen laddar om sidan och återställer inte ett pågående lopp.
- Distans, myntantal och stadsdelar hämtas från race.js. Återkommande ytor i staden ritas i grupper. Cacheversionen är 3.3.0. Hunden, dess pälsfärger, myntresponsen och den spelbara banan är kvar.

## Testresultat

Kör `node test.mjs` i den uppackade katalogen med Node 24 för att upprepa regeltestet. Övriga tester utfördes separat i automatiserad Chromium med SwiftShader på lokal HTTP-server och från disk.

| Test | Utfall |
|---|---|
| Ursprungligt demo vid 10 bilder/s | 50,00 sekunder till sista bilden. Spelet rapporterade 44,93. |
| 3.3 vid 10, 30, 60, 90, 120 och 144 bilder/s | 44,9259 till 44,9263 sekunder aktiv tid. Sista bilden vid 45,00 s för 10 bilder/s. Samtliga nådde 480 m, 125 mynt, tre liv, noll träffar och 8 651 poäng. |
| Dubbel sprintorder med full energi | En sprint på 4,2 s. Tre liv och 25 ny energi efter 4,2 s. |
| Hela 3D-visningen | 360 × 202, styrda bildintervall om 499 ms, alla renderingspass aktiva. 125 mynt och 8 651 poäng. |
| Manuellt läge med automatiserade tangenttryckningar | 480 m, 44,93 s, 125 mynt, rekord 8 651. Omladdning följd av förlust utan styrning gav 64 m, 6,83 s, 10 mynt och oförändrat rekord. Separat demo sparade inget rekord. I dessa flödestester hoppades GPU-ritningen över under själva loppen. |
| Paus och meny | 600 ms avbrott pausade vid 0 m. Meny gav bekräftelse. Fortsätt, nedräkning och bekräftad omstart provades. |
| Startfel | Blockerad fasader.png, blockerad race.js samt simulerad WebGL-förlust visade fel och knappen Försök igen. Webbläsaren kan ange huvudmodulens adress när en underliggande modul saknas. |
| Uppdatering lokalt | 3.2 till 3.3 på samma adress. Gammal versionscache försvann. Röd sobel och rekord 4 321 bevarades online och efter offlineomladdning. Visningen startade offline. |
| Fristående HTML | Öppnad från disk i 375 × 812 med simulerad pekskärm. Menyn visades och visningen startade. |

## Ritkommandon

Samma 3.3-scen före och efter gruppering av fasader, skyltar och skuggor. Samtliga renderingspass ingår. Vid 4 m minskade antalet från 837 till 550, vid 255 m från 621 till 539 och vid 283 m från 643 till 519. Räknarna mäter ritkommandon, inte verklig bildfrekvens.

## Återstår

Prova på iPhone med Safari och Android med Chrome. Kontrollera svep, sprint, skärmlås, ljudbalans och ryckighet. Mät starttid, median och 95:e percentilen för bildtid, minne och temperatur efter tio minuter. Bedöm särskilt fotsteg, paraplyer, cyklisternas passager och båtens svall i normal hastighet. Figurerna är stiliserade och enstaka överlappningar med gatmöbler kan förekomma. Kampanjen från 2.0 har ännu inte införts.

## Publicering

Packa upp ZIP-filen och lägg innehållet direkt under /vavvarun/ i den publicerade grenen. Ersätt alla spelfiler samtidigt. Öppna sidan online, stäng gamla spelflikar och öppna igen. Kontrollera Ultra 3.3, valt pälsalternativ och eventuellt rekord. Prova därefter rotadressen offline. Den fristående HTML-filen används separat för lokal testning.
