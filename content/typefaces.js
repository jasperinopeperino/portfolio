/* ============================================================
   FREEBIES — TYPEFACES
   ------------------------------------------------------------
   Een nieuwe typeface toevoegen:
   1. Zet het fontbestand (.otf / .ttf / .woff2) in /Freebies
   2. Kopieer één blok hieronder en pas het aan.
   De font wordt automatisch ingeladen; er is geen CSS nodig.

   Velden:
   - name        Naam van de typeface
   - about       Korte uitleg (verschijnt bij "About")
   - styles      Eén of meer stijlen: { label, file }
                 Alle stijlen zijn ook downloadbaar.
   - sample      De tekst waarmee de tester start
   - samples     Zinnetjes voor de "Shuffle"-knop
   - size        Startgrootte van de tekst in px
   - charset     Alle tekens in de font (voor de Glyphs-weergave)
   - features    (optioneel) OpenType-features als aan/uit-knopjes.
                 Eén knop kan meerdere features tegelijk schakelen:
                 { tags: ["liga", "dlig"], label: "Ligatures", on: true }
   - wordmark    false = niet gebruiken in de intro-animatie van je naam
   - nudgeY      (optioneel) schuift de tekst omhoog/omlaag in em,
                 voor fonts met een rare verticale maat

   Speciale gedragingen (optioneel, één per typeface):
   - mixed       Hoofdletters in de ene stijl, de rest in de andere:
                 { upper: 0, lower: 1 } (nummers = positie in styles)
                 Geeft de knoppen Mixed / Regular / Rounded.
   - twist       Mengt per letter de gewone en de alternatieve vorm:
                 { features: ["ss01", "ss02"], plain: "Sans", alt: "Twist" }
                 Geeft de knoppen Mix / Sans / Twist.
   - toppings    true = hoofdletters zijn ornamenten die over de vorige
                 kleine letter vallen (a + A, b + B). Geeft de knop
                 "Dress up", die zo letters in de tekst aankleedt.
   ============================================================ */

window.TYPEFACES = [

  {
    name: "Space as Script",
    about: "One of the things that stuck around from my graduation project. At the time, the project was called Space as Script, exploring the idea that space and people are constantly shaping each other: how we move, behave, and position ourselves. Built from 5 shapes.",
    styles: [
      { label: "Regular", file: "Freebies/SpaceasScript-Regular.otf" },
      { label: "Rounded", file: "Freebies/SpaceasScript-Rounded.otf" },
    ],
    mixed: { upper: 0, lower: 1 },
    sample: "Space as Script",
    samples: [
      "Space shapes People",
      "People shape Space",
      "Move, Behave, Position",
      "Mind the Gap",
      "Five Shapes, Two Weights",
      "Read the Room",
      "Common Ground",
      "Take a Seat",
    ],
    size: 160,
    charset: "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!\"#%&()*,-./:;?@[\\]_{|}",
  },

  {
    name: "Twist Sans",
    about: "A typeface inspired by the iconic dance; every character dances to its own rhythm. One weight, two variables: a plain sans and a twisted version of every letter, to mix however you like. Guided by Peter Verheul.",
    styles: [
      { label: "Regular", file: "Freebies/TwistSans_Regular.otf" },
    ],
    twist: { features: ["ss01", "ss02"], plain: "Sans", alt: "Twist" },
    features: [
      { tags: ["dlig"], label: "Ligatures", on: false },
    ],
    sample: "Let's Twist Again",
    samples: [
      "Let's Twist Again",
      "Twist and Shout",
      "Dance to your own rhythm",
      "Round and round",
      "Shake it up, baby",
      "Every letter dances",
      "Hips don't lie",
      "Twist, turn, repeat",
    ],
    size: 150,
    charset: "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz!\"',-./:;?",
  },

  {
    name: "Whip Cream",
    about: "A (very) WIP typeface I made during Letterstudio, inspired by whip cream (or anything fluffy for that matter ☁️🐑🍦). Write in lowercase, then switch on caps lock to dress the letters up: every capital is a costume for its own lowercase letter, so type a and then A. Display led by Peter Verheul and Typographical Ornaments led by Marina Chaccur.",
    styles: [
      { label: "Regular", file: "Freebies/WhipCream-Regular.otf" },
    ],
    wordmark: false,     // niet in de intro-animatie van je naam
    toppings: true,
    features: [
      { tags: ["liga", "dlig"], label: "Ligatures", on: true },
    ],
    sample: "whip cream",
    samples: [
      "fluffy butter",
      "cherry on top",
      "soft serve",
      "extra sprinkles",
      "hot chocolate",
      "marshmallow",
      "sweet dreams",
      "pancakes",
      "sheep in the clouds",
    ],
    size: 170,
    charset: "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz",
  },

  {
    name: "Hidden In Plain Touch",
    about: "Every surface carries a history: scratches, imprints and reliefs that often go unnoticed. Tracing reveals what's always been there, hidden in plain touch.",
    styles: [
      { label: "Regular", file: "Freebies/HiddenInPlainTouch-Regular.otf" },
    ],
    sample: "Hidden",
    samples: [
      "Hidden in plain touch",
      "Scratches",
      "Imprints and reliefs",
      "Trace the surface",
      "Every surface has a history",
      "Look closer",
      "Rubbing",
    ],
    size: 150,
    nudgeY: -0.12,
    charset: "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz",
  },

];
