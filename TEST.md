# Stockholm Ultra 3.5.2 | Ljus och material

Bilderna visar spelet åtta meter från start med spelpanelen dold. Dra i reglaget för att växla mellan samma kameravy i de två versionerna.

## Vad som har ändrats

- Träden har avsmalnande stammar och grenar. Skikt av löv och småkvistar släpper igenom ljus. Löven rör sig i vinden när enheten tillåter rörelse.
- Puts, sten och trä har olika struktur och mörknar nära marken. På Strandvägen har husen fått socklar, relief och fönsteröverstycken. Glaset speglar en förenklad himmelsbild utifrån blickvinkeln.
- I Gamla stan lyser de närmaste gatlyktorna upp omgivande 3D-objekt. Dagsbanorna använder lövens konturer för markskuggor. Hundens kontaktskugga tonas ned när den hoppar. Solskuggorna för träden uppdateras efter sju meters förflyttning och följer inte varje vindpust.

## Kontroller

- Tre banor vid 10, 30, 60, 90, 120 och 144 simulerade bilder per sekund i Node. Alla 18 kombinationer kom i mål med tre liv och samtliga mynt. Det här testar spellogiken, inte grafikkortets bildfrekvens.
- Chromium med SwiftShader för spelbilder. En separat kampanjkörning med automatisk tangentstyrning och avstängd 3D-ritning gav 475 mynt, nio stjärnor och tre sparade rekord.
- Lokal uppgradering från 3.5.1 med sparat rekord och pälsval. Offlineprov av Monteliusvägen och Strandvägen.
- Banornas sträckning, hinder, poäng, ljud och sparformat är oförändrade. Miljöerna är konstnärliga tolkningar av Stockholm. Prestanda på fysiska telefoner och på den publicerade adressen har inte mätts.
