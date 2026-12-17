/* ============================================================
   PROJECTEN
   ------------------------------------------------------------
   Een nieuw project toevoegen:
   1. Zet de beelden in een eigen map in /Work, bijv. Work/MijnProject/
   2. Kopieer één blok hieronder (van { tot en met },) en pas het aan.
   3. Klaar. De volgorde hier = de volgorde op de site.

   Velden:
   - title        Naam van het project
   - column       "left" of "right": in welke kolom het project staat
   - tags         Disciplines, bijv. ["Identity", "Lettering"]
   - description  Korte tekst. <em>cursief</em> en <br> mogen.
   - media        Beelden/video's in volgorde. .jpg .png .webp .mp4 werken.
                  Het eerste bestand is de "cover".
   - alt          (optioneel) beschrijving van het beeld voor schermlezers
   ============================================================ */

window.PROJECTS = [

  /* ---------- LINKER KOLOM ---------- */

  {
    title: "Carol's Big Adventure",
    column: "left",
    tags: ["Editorial", "Typography"],
    description: "A shared journey between Carol Seajay and me, inspired by her stories and activism.",
    media: [
      "Work/Carol/Carol1.jpg",
      "Work/Carol/Carol2.jpg",
      "Work/Carol/Typography-Book.mp4",
    ],
  },

  {
    title: "TeamNL Sixes",
    column: "left",
    tags: ["Identity", "Lettering", "Kit design"],
    description: "Home and away kit design with custom lettering and numbering for the Dutch national lacrosse team, built around <em>Engineered Landscape</em>. Inspired by the canals, roads and infrastructure that shape the Dutch landscape.",
    media: [
      "Work/Sixes/Sixes1.webp",
      "Work/Sixes/Sixes2.webp",
      "Work/Sixes/Sixes3.webp",
      "Work/Sixes/Sixes4.webp",
    ],
    alt: "TeamNL Sixes home and away kit design",
  },

  {
    title: "De Groep Over Het Hek",
    column: "left",
    tags: ["Editorial"],
    description: "A booklet that explores community within a football team through four conversations.",
    media: [
      "Work/Groep/Groep1.jpg",
      "Work/Groep/Groep2.jpg",
      "Work/Groep/Groep3.jpg",
    ],
  },

  {
    title: "The Work of Representation",
    column: "left",
    tags: ["Editorial", "Redesign"],
    description: "A redesign of Stuart Hall's 'The Work of Representation'. Collaborated with Alain Wohlgemuth.",
    media: [
      "Work/Representation/IMG_1288.jpg",
      "Work/Representation/5.jpg",
    ],
  },

  {
    title: "Instant Compositions",
    column: "left",
    tags: ["Drawing", "Publication"],
    description: "A visual reportage of associative drawings made with various black drawing and painting materials. In collaboration with Simcha van der Veen.",
    media: [
      "Work/Style/Stylevid.mp4",
      "Work/Style/Style1.jpg",
      "Work/Style/Style2.jpg",
    ],
  },

  {
    title: "Space as Script",
    column: "left",
    tags: ["Type design"],
    description: "A modular typeface exploring how space and people shape each other through movement, behaviour and positioning. Built from 5 shapes in 2 weights: Regular and Rounded.",
    media: [
      "Work/Space as Script/SpaceAsScript1.jpg",
      "Work/Space as Script/SpaceAsScript2.jpg",
      "Work/Space as Script/SpaceAsScript3.jpg",
      "Work/Space as Script/SpaceAsScript4.jpg",
      "Work/Space as Script/SpaceAsScript5.mp4",
    ],
  },

  /* ---------- RECHTER KOLOM ---------- */

  {
    title: "Twist Sans",
    column: "right",
    tags: ["Type design"],
    description: "A typeface inspired by the iconic dance; every character dances to its own rhythm. One weight, two variables. Guided by Peter Verheul.",
    media: [
      "Work/Twist/Twist1.jpg",
      "Work/Twist/Twistsansboekje.mp4",
      "Work/Twist/Twist2.jpg",
    ],
  },

  {
    title: "Verkeer(t)punt",
    column: "right",
    tags: ["Workshop", "Public space", "Graduation"],
    description: "A collective workshop in which eleven participants reimagined public space through three rounds of drawing: structuring, overwriting and activating. Together, they developed a proposal for a city intersection designed for people, not traffic. Exhibited at the KABK Graduation Show.",
    media: [
      "Work/Verkeertpunt/Verkeertpunt1.webp",
      "Work/Verkeertpunt/Verkeertpunt2.webp",
      "Work/Verkeertpunt/Verkeertpunt3.webp",
      "Work/Verkeertpunt/Verkeertpunt4.webp",
      "Work/Verkeertpunt/Verkeertpunt5.webp",
    ],
    alt: "Verkeer(t)punt / Common Ground graduation project",
  },

  {
    title: "The Jungle Book",
    column: "right",
    tags: ["Editorial", "Redesign"],
    description: "A redesign of The Jungle Book by Rudyard Kipling, inspired by my little nephew; a book about forgotten morals.",
    media: [
      "Work/Jungle/IMG_0738.JPG",
      "Work/Jungle/02. Boenkie Insta.png",
    ],
  },

  {
    title: "Typical Dutch",
    column: "right",
    tags: ["Editorial", "Photography"],
    description: "A publication about the Dutch street scene and its uniqueness.",
    media: [
      "Work/Typical/Typical-Dutch2.jpg",
      "Work/Typical/Scan-1-Dutchies.jpg",
      "Work/Typical/Scan-3-Dutchies.jpg",
    ],
  },

  {
    title: "Drawing Workshop",
    column: "right",
    tags: ["Workshop", "Playbook"],
    description: "A workshop I hosted where we practised looking differently, which resulted in a playbook. To feel before we understand; the act itself is the outcome.",
    media: [
      "Work/Workshop/Workshop2.jpg",
      "Work/Workshop/Workshop1.jpg",
      "Work/Workshop/Workshop3.jpg",
      "Work/Workshop/Workshop4.jpg",
    ],
  },

];

