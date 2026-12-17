# Chihuahua Run · Stockholm Ultra 3.2

Separat grafikdemo i Three.js r160. Den innehåller en spelbar bana på 480 meter och en automatisk visning. Den har en enda grafikprofil, Ultra. Startskärmen och automatisk visning använder samma 3D-scen som loppet.

## Start

Packa upp och ladda upp hela innehållet till samma GitHub Pages-katalog som tidigare Ultra. Ersätt äldre filer och kontrollera att den nya filen dog.js ligger bredvid index.html. Uppdatera även sw.js. Kontrollera efter publicering att startmenyn visar Ultra 3.2. Om en gammal version visas, stäng spelets alla flikar och öppna igen. Sparade rekord ligger kvar i samma webbläsare på samma webbursprung. Ingen serverkod, extern datatjänst eller installation av paket behövs. Vid lokal utveckling kan du köra python -m http.server 8000 i den uppackade katalogen och öppna http://localhost:8000/. För direktstart från disk finns en separat fristående HTML-version med inbäddade resurser.

Använd en modern webbläsare med WebGL 2 och hårdvaruacceleration. Detaljerade reflektioner och efterbehandling gör banan grafiskt krävande. Stående och liggande skärm stöds. Rotation ändrar kameran. Ingen automatisk sänkning av detaljnivån under loppet.

## Hunden i 3.2

Den nya chihuahuan använder ett skelett med 26 ben och ett 3D-nät för päls och kropp som följer skelettets rörelser. Benställningen beräknas utifrån tassarnas målpositioner. Hopp, landning och galopp styr ryggrad, bogar, svans och öron. Hunden andas, flåsar, blinkar och tittar omkring. Modellen är en konstnärlig tolkning.

Champagne är standard. Välj röd sobel eller trefärgad med färgknapparna. Dra i sidled i startmenyn för att granska hunden från olika vinklar. Färgvalet sparas lokalt om lagring är tillåten.

## Styrning

Välj Visa banan för att låta en automatisk spelare springa från start till mål. Starta loppet ger manuell styrning. Varje mynt ger 25 poäng och varje hel meter ger fem. Vid målgång får du 300 poäng per återstående liv samt en tidsbonus. Följ mynten och byt spår med svep, pilar eller WASD. Svep upp för hopp och igen för dubbelhopp. Svep ned för att glida. Hoppa över röda hinder, glid under blå och byt spår vid lådor. Vid 20 insamlade mynt fylls sprinten. E, Skift eller sprintknappen ger 4,2 sekunders snabbare löpning med skydd. Esc pausar. Rekord för fullföljda manuella lopp sparas lokalt om lagring är tillåten. Automatisk visning påverkar inte rekord. Den här testbanan läser och ändrar inte sparningen för version 2.

## Teknik och källor

Gamla stan är en konstnärlig tolkning. Gator och vatten följer en fiktiv sträckning. Hus, gatmöbler, fartyg, hund, hinder, vegetation och väder är byggda med geometri och partiklar. Fasadmaterial och fjärrvy är AI-genererade illustrationer. Spegelkameran renderar en extra vy varje bildruta. En shader kombinerar speglingen med gatsten och vågor. Skuggor är förenklade kontaktskuggor.

Three.js levereras med MIT-licensen i LICENSE-three.txt. Två texturer används under CC0 från Poly Haven.
- https://polyhaven.com/a/cobblestone_floor_05
- https://polyhaven.com/a/plastered_wall_02
