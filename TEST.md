# Chihuahua Run | Stockholm Ultra 3.4

17 december 2026. Utgår från det lokala 3.3-paketet. Publiceras av projektägaren.

## Ljud och styrning

Hopp har en stigande ton med luftljud. Dubbelhopp har en högre tvådelad accent. Duckning kombinerar ett fallande sus med skrap mot sten. Nedåt i luften ger en snabbare tonförändring. Landning har ett kort dubbelt tassljud. En tredje hopptryckning ger ingen falsk signal. Rörelseljuden hörs även i automatisk visning. Ljudknappen i menyn styr alla ljud. Ljudprovet använder samma funktion i effects.js, utan stadsljud eller mynt.

## Bana och kamera

- Köpmangatan stiger till 5,4 meter över starten. På Österlånggatan bär det utför mot Skeppsbron. Slottsbacken når 4,2 meter innan vägen vänder ner till Strömmen.
- Fyra trappor med tio steg om 16 cm vardera. Uppför vid 90 och 340 meter, nedför vid 180 och 390. Spelaren följer dem automatiskt. Mässingsräcken, kantsten och ljus markerar trapporna.
- Två täckta, upplysta valvgångar vid 110 till 120 och 200 till 210 meter. Fem nya böjar längs gatorna.
- Kameran förutser höjdskillnader och lutar försiktigt i kurvor. Avstånd, höjd och synfält reagerar på valv, hopp, landning, glidning och sprint. Systeminställningen för minskad rörelse dämpar extraeffekterna.
- Distansen mäts fortfarande längs banans 480 meter. Reglerna räknar höjd relativt vägbanan. Hunden följer en utjämnad lutning och tassarnas mål anpassas till trappstegen. Inga nya knapptryckningar krävs. Rekord och tidigare poängregler behålls.

## Lokala tester

Kör node test.mjs med Node 24 för regeltestet. Övriga tester gjordes i automatiserad Chromium 158 med SwiftShader.

| Prov | Resultat |
|---|---|
| 10, 30, 60, 90, 120 och 144 bilder/s i regellogiken | Alla nådde 480 m, 125 mynt, tre liv, 8 651 poäng på cirka 44,93 s. |
| Rörelsehändelser i demon | 11 hopp, 11 landningar och 7 duckningar. Separat test av dubbelhopp, ignorerat tredje hopp och snabb nedgång. |
| Simulerade svep i 375 × 812 | Ljudkurvor registrerades i Web Audio vid hopp, dubbelhopp, snabb nedgång, landning och duckning. Inga rörelsetoner med ljudet avstängt. |
| Ljudprov | Fem sekunder, 44,1 kHz mono. Högsta absoluta amplitud 0,315 av 1,0 avrundat uppåt. Avser isolerade effekter. |
| 3D-visning | Hela loppet i 360 × 202 med 400 ms styrda bildintervall gav 125 mynt och 8 651 poäng. Därefter kompletterades fasaderna vid valven och de nya vyerna kontrollerades separat. |
| Kameraspårning | I stående 375 × 812 vid simulerade 30 bilder/s låg hundens centrala mätpunkt inom bilden under hela demon. Positionsprov utan GPU-ritning mellan mätpunkterna. |
| Automatiska tangenttryck i manuellt läge | 8 651 poäng. Rekordet kvar efter omladdning och förlust vid 64 m. GPU-ritning avstängd under dessa regelflöden. |
| Versionsbyte | Lokal uppgradering 3.3 till 3.4 med röd sobel och rekord 4 321. Båda bevarades vid offlineomladdning och demon startade offline. |
| Direktstart | Fristående HTML öppnades från disk i stående mobilformat. Meny och start av automatisk visning fungerade. |

## Inför publicering

Lägg ZIP-paketets innehåll direkt i katalogen för /vavvarun/. Kontrollera särskilt att effects.js och sw.js följer med. Öppna sidan online, stäng gamla spelflikar och kontrollera Ultra 3.4. Den fristående HTML-filen och ljudprovet behöver inte laddas upp.

Fysisk iPhone och Android återstår. Bedöm ljudnivåerna mot mynten, hur kameran känns vid snabba spårbyten, tasskontakt på trappsteg, eventuella skärningar i kurvor och prestanda efter längre spel. Reflektioner i backar är en approximation med ett lokalt spegelplan.
