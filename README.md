# jaspernaus.com — v2 (2026)

## Waar staat wat?

| Wat | Bestand |
| --- | --- |
| **Project toevoegen / volgorde aanpassen** | `content/projects.js` |
| **Typeface toevoegen** (Freebies) | `content/typefaces.js` |
| **Shuffle-zinnetjes** van de type tester | `content/typefaces.js` → `samples` per typeface |
| About-tekst, CV, contact, license | `index.html` |
| Kleuren, maten, lettergroottes | `css/style.css` → blok *02 VARIABELEN* |
| Gedrag aan/uit (intro, idle drift, scroll-gevoel) | `js/main.js` → `SETTINGS` bovenaan |
| Type tester (de logica) | `js/typetester.js` |
| Beelden en video's | `Work/<projectnaam>/` |
| Fontbestanden voor download | `Freebies/` |

## Een project toevoegen

1. Maak een map `Work/MijnProject/` en zet je beelden erin (`.jpg`, `.png`, `.webp`, `.mp4`).
2. Kopieer in `content/projects.js` één blok `{ ... },` en pas het aan:

```js
{
  title: "Mijn Project",
  column: "left",                 // of "right"
  tags: ["Identity", "Lettering"],
  description: "Korte tekst over het project.",
  media: [
    "Work/MijnProject/01.jpg",    // eerste = cover
    "Work/MijnProject/02.jpg",
    "Work/MijnProject/film.mp4",
  ],
},
```

De cursor-teller (1/3) en de hover-beschrijving worden automatisch gemaakt.

## Een typeface toevoegen

1. Zet het fontbestand in `Freebies/`.
2. Kopieer in `content/typefaces.js` één blok en pas naam, `styles`, `sample`, `size` en `charset` aan.
   Optioneel: `features` (OpenType-knopjes zoals ss01), `mixed` (twee stijlen door elkaar), `case`.

De font wordt automatisch ingeladen. Je hoeft geen CSS te schrijven.

## Lokaal bekijken

Dubbelklikken op `index.html` werkt, maar een lokaal servertje lijkt meer op de echte site:

```bash
cd "/Users/jasper/Documents/∙ Database/∙ Website Redesign 2026/Redesign Website 2026/jaspernaus-v2" && python3 -m http.server 8000
```

Open daarna http://localhost:8000. De intro zie je één keer per tabblad; open een nieuw tabblad om hem opnieuw te zien.

## Naar GitHub

Kopieer de inhoud van deze map naar je repo-map (`Untitled`). De oude `style.css` en `script.js`
in de hoofdmap zijn dan niet meer nodig (de nieuwe staan in `css/` en `js/`). `CNAME` staat er al in.

## Sneltoetsen

- Scrollen: per kolom, onder je muis. Pijltjes ↑ ↓ werken ook.
- Klik of ← → op een project: volgende/vorige beeld. Horizontaal swipen op je trackpad kan ook.
- `Esc`: overlay sluiten.
