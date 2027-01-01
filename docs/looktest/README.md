# Looktest: kanonrummet

Ett utkast till looken i rymdspelet, ritat som 2D-pixelkonst i 320 × 180 utan Three.js. Kanonstationen går att spela. De andra rummen är skisser. TV-bild och telefon ligger på samma sida och är inte kopplade till ett rum.

Kör `python3 -m http.server 8000` från roten och öppna `http://localhost:8000/docs/looktest/kanonrum.html`.

- `pixel2d.js`: färgskalor, ljus och skuggor
- `skepp2d.js`: skrov, rum och lampor
- `kanonrum.js`: kanonen, besättningen och stenarna
- `kanonrum.html`, `telefon.css`: telefonens kontroller

Kvar: en FTL-variant av samma skepp och telefonvyer för de andra stationerna med flera saker att göra på varje. Besättningen ska inte vara gullig. Ingen look är vald än.
