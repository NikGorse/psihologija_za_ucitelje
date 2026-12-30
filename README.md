# Psihologija za učitelje

Interaktivna stran za učenje predmeta Psihologija za učitelje.

- **Poglavja:** 15 povzetkov snovi z iskanjem
- **Kartice:** ponavljanje v razmikih (1, 3, 7, 14 in 30 dni), načrt do datuma izpita
- **Kviz:** vadba z razlagami, hitri preizkus z mejo 55 %, popravljanje napak, odprta vprašanja
- **Izpit:** štirje testni izpiti in mešani izpit, 12 nalog in 36 točk
- **Vaje:** test spomina, atribucije, diagrami, prepoznavanje pojmov v primerih

Stran je navaden HTML, CSS in JavaScript brez gradnje. Odpri `index.html` v brskalniku.

## Objava

Settings → Pages → Deploy from a branch → `main`, mapa `/ (root)`.

## Kje kaj popraviš

| Datoteka | Vsebina |
| --- | --- |
| `js/poglavja.js` | razlage |
| `js/domace.js` | razlage po domače pod zvezdicami, s primeri |
| `js/kartice.js` | kartice |
| `js/kviz.js` | kviz in odprta vprašanja |
| `js/izpiti.js` | štirje testni izpiti (12 nalog, 36 točk) |
| `js/nacela.js` | dvajset načel: razlage, ravnanje učitelja, merila |
| `js/slike.js` | sličice poglavij in prizor na domači strani |
| `js/meni.js` | spustni meni za izbiro poglavja |
| `js/vaje.js` | vaje in diagrami |
| `js/app.js` | delovanje strani |

Študijski pripomoček, ni uradno gradivo predmeta. Napredek se shranjuje samo v brskalniku.

Ko spremeniš datoteko v `css/` ali `js/`, v `index.html` povečaj številko `?v=`, da brskalniki naložijo novo različico.
