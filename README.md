# Chihuahua Run · Stockholm Ultra 3.5.2

Tre spelbara Stockholmsbanor i Three.js r160 med en enda grafikprofil, Ultra.

| Bana | Miljö | Meter | Mynt | Hindergrupper |
|---|---|---:|---:|---:|
| Gamla stan | Skymning, regn och valvgångar | 480 | 125 | 25 |
| Monteliusvägen | Morgonsol, trästaket, utsikt och sex trappor | 540 | 155 | 31 |
| Strandvägen | Sommar, båtar, uteserveringar och folkliv | 620 | 195 | 39 |

## Bankarta och belöningar

Välj bana öppnar kartan. Tryck på ett nummer eller ett namn. Visa banan kör en automatisk förhandsvisning, även av låsta banor. Starta loppet på hemskärmen startar banan som visas där. När du klarar en bana kan du fortsätta direkt till nästa.

Varje manuell målgång ger alla insamlade mynt till saldot, även vid omspel. Du får en stjärna vid målgång, en för minst 80 procent av mynten och en för noll träffar. De två sista kan tas på skilda målgångar. På banorna krävs minst 100, 124 respektive 156 mynt för myntstjärnan. Nästa bana kräver bara målgång. Förlust och avbrutna lopp ger inga mynt eller stjärnor. Butiken ingår ännu inte.

Ett positivt heltalsrekord i sthlmUltra räknas som tidigare målgång på Gamla stan. Det ger första stjärnan och tillgång till Monteliusvägen. Äldre resultat saknar uppgifter om träffar och mynt. Inga extra mynt eller övriga stjärnor läggs till retroaktivt. Tre banrekord, avklarade mål och saldo sparas i sthlmAdventure.v1. Högsta Gamla stan-poäng speglas i den äldre nyckeln. Päls och ljud använder samma nycklar som förut. Ingen kontosynkning. Spela i en flik åt gången.

## Start

Packa upp och ladda upp hela innehållet till samma GitHub Pages-katalog som tidigare Ultra. Ersätt äldre filer och kontrollera att alla resurser, inklusive profile.js och sommar.png, ligger bredvid index.html. Uppdatera även sw.js. Kontrollera efter publicering att startmenyn visar Ultra 3.5.2. Om en gammal version visas, stäng spelets alla flikar och öppna igen. Sparade rekord ligger kvar i samma webbläsare på samma webbursprung. Ingen serverkod, extern datatjänst eller installation av paket behövs. Vid lokal utveckling kan du köra python -m http.server 8000 i den uppackade katalogen och öppna http://localhost:8000/. För direktstart från disk finns en separat fristående HTML-version med inbäddade resurser.

Använd en modern webbläsare med WebGL 2 och hårdvaruacceleration. Detaljerade reflektioner och efterbehandling gör banan grafiskt krävande. Stående och liggande skärm stöds. Rotation ändrar kameran. Ingen automatisk sänkning av detaljnivån under loppet.

## Miljöer i 3.5.2

Lövverk, vind, skuggor, material och belysning beskrivs i TEST.md. Lövtexturen ritas lokalt när banan laddas. Spelet behöver inga nya nätverksanrop.

## Hunden i 3.5.2

Chihuahuan använder ett skelett med 26 ben och ett 3D-nät för päls och kropp som följer skelettets rörelser. Benställningen beräknas utifrån tassarnas målpositioner. Hopp, landning och galopp styr ryggrad, bogar, svans och öron. Hunden andas, flåsar, blinkar och tittar omkring. Modellen är en konstnärlig tolkning.

Champagne är standard. Välj röd sobel eller trefärgad med färgknapparna. Dra i sidled i startmenyn för att granska hunden från olika vinklar. Färgvalet sparas lokalt om lagring är tillåten.

## Styrning

Välj Visa banan för att låta en automatisk spelare springa från start till mål. Starta loppet ger manuell styrning. Varje mynt ger 25 poäng och varje hel meter ger fem. Vid målgång får du 300 poäng per återstående liv samt en tidsbonus. Följ mynten och byt spår med svep, pilar eller WASD. Svep upp för hopp och igen för dubbelhopp. Svep ned för att glida. Hoppa över röda hinder, glid under blå och byt spår vid lådor. Vid 20 insamlade mynt fylls sprinten. E, Skift eller sprintknappen ger 4,2 sekunders snabbare löpning med skydd. Esc pausar. Rekord för fullföljda manuella lopp sparas lokalt om lagring är tillåten. Automatisk visning påverkar inte rekord. Spelet läser och ändrar inte sparningen för version 2.

## Teknik och källor

Kartan och banorna är konstnärliga tolkningar av Stockholm. Gator och vatten följer en fiktiv sträckning. Hus, gatmöbler, fartyg, hund, hinder, vegetation och väder är byggda med geometri och partiklar. Fasadmaterial och fjärrvy är AI-genererade illustrationer. Spegelkameran renderar en extra vy varje bildruta. En shader kombinerar speglingen med gatsten och vågor. Skuggor i dagsljus kombinerar förenklade kontaktskuggor med en djupkarta för solbelysta ytor.

Three.js levereras med MIT-licensen i LICENSE-three.txt. Två texturer används under CC0 från Poly Haven.
- https://polyhaven.com/a/cobblestone_floor_05
- https://polyhaven.com/a/plastered_wall_02
