/* =========================
   TYPES
   ========================= */

export type ProjectLoopContent = {
  type: "loop";
  src: string;
  poster: string;
  width?: number;
  height?: number;
  label?: string;
};

export type ProjectContent =
  | {
      type: "image";
      src: string;
      alt?: string;
      width?: number;
      height?: number;
    }
  | {
      type: "youtube";
      videoId: string;
      poster?: string;
      title?: string;
    }
  | ProjectLoopContent;

export interface Project {
  slug: string;
  title: string;
  year: number;
  roles: string[];
  description: string;
  thumbnail: string;
  hero: string;
  placeholder: string;
  link?: string;
  heroOverlay?: number;
  heroTextColor?: "light" | "dark";
  heroImagePosition?: string;
  content: ProjectContent[];
  seoTitle?: string;
  seoDescription?: string;
  socialImage?: string;
  award?: string;
  selectionColor?: string;
}

/* =========================
   PROJECTS
   ========================= */

export const projects: Project[] = [
  {
    slug: "nachhall",
    title: "Nachhall",
    year: 2026,
    roles: ["Co-Regie", "Co-Projektleitung", "Licht", "Webentwicklung"],
    award:
      "Multimedia Award 2026:\nGewinner in der Kategorie «Special Projects»",
    description:
      "Nachhall ist ein interaktiver Kurzfilm, der sich mit Verlust, Schuldgefühlen und der Verarbeitung von Trauer auseinandersetzt. Das Publikum begleitet die Protagonistin Lexie und beeinflusst durch eigene Entscheidungen den Verlauf der Geschichte. So entsteht ein persönliches Filmerlebnis mit unterschiedlichen Erzählwegen und Enden.\n\nBei diesem Projekt war ich für die Co-Regie, Co-Projektleitung, Lichtgestaltung sowie die Konzeption und technische Umsetzung der interaktiven Webseite verantwortlich. Nachhall wurde 2026 mit einem Multimedia Award ausgezeichnet.",
    link: "https://nachhall-film.ch/",

    thumbnail: "nachhall/thumbnail",
    hero: "nachhall/hero",
    placeholder: "linear-gradient(135deg, #162c38, #7ca5a0)",

    heroOverlay: 0.65,
    heroTextColor: "light",
    heroImagePosition: "center",

    selectionColor: "#A30D21",

    seoDescription:
      "Ein interaktiver Kurzfilm über Verlust, Schuldgefühle und Trauer. Co-Regie, Lichtgestaltung und Webentwicklung.",
    // socialImage: "",

    content: [
      {
        type: "image",
        src: "nachhall/bild-01",
        alt: "Filmcrew und Schauspielerinnen auf einer Strasse mit einer Filmklappe in der Mitte",
      },
      {
        type: "image",
        src: "nachhall/bild-02",
        alt: "Nachhall-Team bei der Preisverleihung auf der Bühne mit Award und Scheck",
      },
      {
        type: "image",
        src: "nachhall/bild-03",
        alt: "Gruppenporträt der vier Schauspielenden in blau-roter Lichtstimmung",
      },
      {
        type: "image",
        src: "nachhall/bild-04",
        alt: "Dreharbeiten im Grünen mit Schauspielerin, Kamera, Lichtreflektor und Tonangel",
      },
      {
        type: "image",
        src: "nachhall/bild-05",
        alt: "Dreharbeiten in einem grünen Treppenhaus mit Kamera, Beleuchtung und Tonangel",
      },
      {
        type: "image",
        src: "nachhall/bild-06",
        alt: "Thierry Ehrsam beim Betrachten eines Tablets vor unscharfem Waldhintergrund",
      },
      {
        type: "image",
        src: "nachhall/bild-07",
        alt: "Dreharbeiten auf einer Strasse mit Lichtreflektor und Kamera, während die Co-Regie das Kamerabild auf einem Tablet kontrolliert",
      },
      {
        type: "image",
        src: "nachhall/bild-08",
        alt: "Filmteam bei der Kontrolle einer Szene auf einem Tablet in einer Wohnung, mit Tonangel im Hintergrund",
      },
    ],
  },

  {
    slug: "multimedia-award",
    title: "Multimedia Award",
    year: 2026,
    roles: ["Showplanung", "Produktionsleitung"],
    description:
      "Beim jährlich stattfindenden Multimedia Award werden die besten Projekte des Studiengangs Multimedia Production aus dem vergangenen Jahr ausgezeichnet. Die Ausgabe 2026 stand unter dem Motto «Once upon a time» und verband die Preisverleihung mit einer vom Märchenwald inspirierten Show für rund 280 Zuschauende.\n\nGemeinsam mit der Regie war ich für die inhaltliche und dramaturgische Planung der Show zuständig. Als Produktionsleitung war ich zudem für die Organisation und Koordination der Bühnenabläufe während der Veranstaltung verantwortlich.",
    link: "https://www.multimedia-award.ch/",

    thumbnail: "multimedia-award/thumbnail",
    hero: "multimedia-award/hero",
    placeholder: "linear-gradient(135deg, #241a42, #a67cb4)",

    heroOverlay: 0.65,
    heroTextColor: "light",
    heroImagePosition: "center",

    seoDescription:
      "Einblicke in meine Arbeit in der Showplanung und Produktionsleitung beim Multimedia Award 2026 unter dem Motto «Once upon a time».",
    // socialImage: "",

    content: [
      {
        type: "youtube",
        videoId: "9Kf0YDMcO-k",
        poster: "multimedia-award/thumbnail",
      },
      {
        type: "image",
        src: "multimedia-award/bild-01",
        alt: "Mitwirkende des Multimedia Awards auf der Bühne vor der LED-Wand mit Abspann, Publikum im Vordergrund",
      },
      {
        type: "image",
        src: "multimedia-award/bild-02",
        alt: "Blick aus dem Publikum auf die grün beleuchtete Bühne mit Waldmotiv auf der LED-Wand",
      },
      {
        type: "image",
        src: "multimedia-award/bild-03",
        alt: "Zwei Moderatorinnen auf der Bühne vor einem nächtlichen Waldmotiv mit Glühwürmchen",
      },
      {
        type: "image",
        src: "multimedia-award/bild-04",
        alt: "Thierry Ehrsam mit Blick zur Bühne neben einer grünen Wand mit Pflanzenranken",
      },
      {
        type: "image",
        src: "multimedia-award/bild-05",
        alt: "Applaudierendes Publikum in grün-blauer Lichtstimmung",
      },
      {
        type: "image",
        src: "multimedia-award/bild-06",
        alt: "Vertikaltuch-Akrobatin in der Luft vor blau-violettem Gegenlicht",
      },
      {
        type: "image",
        src: "multimedia-award/bild-07",
        alt: "Barbereich mit Kerzen, Flaschen und Gästen in grüner Lichtstimmung",
      },
      {
        type: "image",
        src: "multimedia-award/bild-08",
        alt: "Fotobooth mit Kamera auf einem Stativ und einer Gruppe vor der Fotowand",
      },
      {
        type: "image",
        src: "multimedia-award/bild-09",
        alt: "Öffnung des Gewinnercouverts auf der Bühne mit Award und Scheck vor einer LED-Wand mit den nominierten Projekten",
      },
      {
        type: "image",
        src: "multimedia-award/bild-10",
        alt: "Übergabe des Couverts mit den Gewinnernamen an die Moderation auf der Bühne",
      },
    ],
  },

  {
    slug: "wir-sind-curry",
    title: "Wir sind Curry. Wir sind Berlin.",
    year: 2025,
    roles: ["Konzeption", "Realisation"],
    description:
      "Wir sind Curry. Wir sind Berlin. ist ein zehnminütiger Kurzdokumentarfilm, der drei Berliner Currywurststände im Verlauf eines Tages porträtiert. Von morgens bis spät in die Nacht erzählen die Menschen vor Ort aus ihrem Leben und teilen persönliche Geschichten und Anekdoten. Im Mittelpunkt stehen die Currywurststände als Treffpunkte und verbindende Orte der Berliner:innen.\n\nDas Projekt entstand im Rahmen einer Studienreise im Modul Audiovisuelles Erzählen. In einem vierköpfigen Team übernahmen wir gemeinsam die Konzeption, Organisation, Interviewführung, Kamera, Ton und den Schnitt.",

    thumbnail: "wir-sind-curry/thumbnail",
    hero: "wir-sind-curry/hero",
    placeholder: "linear-gradient(135deg, #683221, #e9ad63)",

    heroOverlay: 1,
    heroTextColor: "light",
    heroImagePosition: "center",

    seoDescription:
      "Ein zehnminütiger Kurzdokumentarfilm über Berliner Currywurststände als Treffpunkte der Stadt. Konzeption und Realisation im vierköpfigen Filmteam.",
    // socialImage: "",

    content: [
      {
        type: "youtube",
        videoId: "RFhi1HcEXQ4",
        poster: "wir-sind-curry/thumbnail",
      },
      {
        type: "image",
        src: "wir-sind-curry/bild-01",
        alt: "Vierköpfiges Filmteam in Winterjacken auf einer Bank im Abendlicht, mit Kameraausrüstung im Vordergrund",
      },
      {
        type: "image",
        src: "wir-sind-curry/bild-02",
        alt: "Dreharbeiten vor einem Berliner Currywurststand mit roten Sonnenstoren, zwei Kameras und Tonangel",
      },
      {
        type: "image",
        src: "wir-sind-curry/bild-03",
        alt: "Drei Mitglieder des Filmteams vor einer grauen Wand mit Kamera, Tonangel und Audiorekorder",
      },
      {
        type: "image",
        src: "wir-sind-curry/bild-04",
        alt: "Smartphone an der Kamera mit einer Aufnahme des Brandenburger Tors, Thierry Ehrsam unscharf im Vordergrund",
      },
      {
        type: "image",
        src: "wir-sind-curry/bild-05",
        alt: "Thierry Ehrsam bei der Bedienung einer Handkamera vor unscharfem Berliner Stadthintergrund",
      },
    ],
  },

  {
    slug: "baernhunt-2025",
    title: "Bärnhunt 2025",
    year: 2025,
    roles: ["Konzeption", "Spielleitung", "Postproduktion"],
    description:
      "Inspiriert vom YouTube-Format Manhunt entstand mit Bärnhunt eine eigene Adaption des Verfolgungsspiels für die Stadt Bern. Sieben Player versuchen während 24 Stunden innerhalb festgelegter Zonen von fünf Huntern zu entkommen. In regelmässigen Abständen werden ihre Standorte an die Hunter weitergegeben. Challenges und Joker ergänzen das Spiel. Die Teilnehmenden dokumentierten das Geschehen selbst, wodurch ein Film im Vlog-Stil entstand, der die Verfolgungsjagd aus verschiedenen Perspektiven zeigt.\n\nBei diesem Projekt war ich für die Konzeption und Planung verantwortlich und übernahm während der Durchführung die Spielleitung. Anschliessend setzte ich die gesamte Postproduktion des Films selbst um.",
    link: "https://baernhunt.thierryehrsam.ch/",

    thumbnail: "baernhunt-2025/thumbnail",
    hero: "baernhunt-2025/hero",
    placeholder: "linear-gradient(135deg, #203e46, #88ad9e)",

    heroOverlay: 0.65,
    heroTextColor: "light",
    heroImagePosition: "center",

    seoDescription:
      "Eine Berner Adaption des YouTube-Formats Manhunt mit sieben Playern, fünf Huntern und einer 24-stündigen Verfolgungsjagd. Konzeption, Spielleitung und Postproduktion.",
    // socialImage: "",

    content: [
      {
        type: "youtube",
        videoId: "VO-C7UUGyck",
        poster: "baernhunt-2025/thumbnail",
      },
      {
        type: "image",
        src: "baernhunt-2025/bild-01",
        alt: "Player vor Spielbeginn unter dem Baldachin am Bahnhof Bern im goldenen Licht",
      },
      {
        type: "image",
        src: "baernhunt-2025/bild-02",
        alt: "Karte der Stadt Bern mit den eingezeichneten Spielzonen von Bärnhunt 2025",
      },
    ],
  },

  {
    slug: "livestream",
    title: "Livestream",
    year: 2026,
    roles: ["Regie"],
    description:
      "Im Rahmen des Majors Live Communication entstand ein Livestream für den Energiepark Grischa mit dem Ziel, dessen Bekanntheit in der Region zu steigern und die neuen Stationen vorzustellen. Zwei Moderator:innen führten durch die Sendung, die Einspieler mit dem Besitzer sowie ein interaktives Quiz beinhaltete. Schulklassen nahmen online am Quiz teil und konnten dabei ihr Wissen erweitern. Die Sendung wurde mit drei Kameras aus einem provisorischen Studio live auf YouTube übertragen.\n\nBei diesem Projekt übernahm ich die Regie. Neben der Durchführung des Livestreams war ich für die Erstellung des Regieplans verantwortlich und erarbeitete gemeinsam mit dem Team den dramaturgischen Ablauf der Sendung.",

    thumbnail: "livestream/thumbnail",
    hero: "livestream/hero",
    placeholder: "linear-gradient(135deg, #192e4e, #7196c1)",

    heroOverlay: 3,
    heroTextColor: "light",
    heroImagePosition: "center",

    seoDescription:
      "Interaktiver Livestream für den Energiepark Grischa mit Moderation, Einspielern und einem Quiz für Schulklassen. Regie und Planung des Sendungsablaufs.",
    // socialImage: "",

    content: [
      {
        type: "youtube",
        videoId: "BbwrNj7v0hI",
        poster: "livestream/thumbnail",
      },
      {
        type: "image",
        src: "livestream/bild-01",
        alt: "Aufgebautes Livestream-Studio mit Moderation, Kameras und Team am Regiepult",
      },
      {
        type: "image",
        src: "livestream/bild-02",
        alt: "Gruppenbild des Projektteams im Studio neben einem Holzstamm mit rotem Quizbuzzer",
      },
      {
        type: "image",
        src: "livestream/bild-03",
        alt: "Besitzer des Energieparks Grischa mit zwei grau-braunen Kühen im Stall",
      },
      {
        type: "image",
        src: "livestream/bild-04",
        alt: "Grün-weisser Container des Energieparks Grischa mit Logo und Photovoltaikmodulen auf dem Dach",
      },
    ],
  },

  {
    slug: "fracture",
    title: "Fracture",
    year: 2026,
    roles: ["Kamera", "Postproduktion"],
    description:
      "Fracture ist ein Serienintro für eine fiktive Serie über Parallelwelten. Spiegelungseffekte ziehen sich durch die gesamte Sequenz und verfremden die gefilmten Motive. In Kombination mit dem Color Grading entsteht eine mysteriöse Bildwelt, in der nicht immer unmittelbar erkennbar ist, was man gerade sieht.\n\nDas Projekt entstand im Rahmen des Minors Video Postproduction. Von der Auswahl der Motive und den Dreharbeiten bis zum Schnitt, den visuellen Effekten und dem Color Grading habe ich das Projekt eigenständig umgesetzt.",

    thumbnail: "fracture/thumbnail",
    hero: "fracture/hero",
    placeholder: "linear-gradient(135deg, #372b34, #c48775)",

    heroOverlay: 0.65,
    heroTextColor: "light",
    heroImagePosition: "center",

    seoDescription:
      "Serienintro für eine fiktive Serie über Parallelwelten mit Spiegelungseffekten und Color Grading. Eigenständige Umsetzung im Minor Video Postproduction.",
    // socialImage: "",

    content: [
      {
        type: "youtube",
        videoId: "I6tzlMXefu8",
        poster: "fracture/fracture",
      },
      {
        type: "image",
        src: "fracture/bild-01",
        alt: "Symmetrisch gespiegelte Silhouette eines Baumes in einer dunklen Bildkomposition",
      },
      {
        type: "image",
        src: "fracture/bild-02",
        alt: "Gedrehte und gespiegelte Nahaufnahme eines geöffneten Auges in Gelbtönen mit bläulicher Iris",
      },
      {
        type: "image",
        src: "fracture/bild-03",
        alt: "Gespiegeltes, gelb beleuchtetes Gebäude vor schwarzem Nachthimmel in einer X-förmigen Komposition",
      },
    ],
  },

  {
    slug: "alternate-realities",
    title: "Alternate Realities",
    year: 2025,
    roles: ["3D-Gestaltung"],
    description:
      "Alternate Realities entstand im Rahmen des Moduls Mediengestaltung, in dem wir die Grundlagen von Blender erlernten. In Anlehnung an eine 3D-Challenge bestand die Aufgabe darin, ausgehend von einer vorgegebenen Laufanimation und gemeinsamen Grundelementen eine eigene alternative Realität zu gestalten.\n\nFür meine fünfsekündige Animation entwarf ich eine Science-Fiction-Welt mit Kristallen und postapokalyptischen Elementen. Durch die Kombination bestehender 3D-Modelle mit eigener Szenengestaltung, Materialien und Beleuchtung wollte ich eine bedrohliche und zugleich faszinierende Atmosphäre schaffen.",

    thumbnail: "alternate-realities/thumbnail",
    hero: "alternate-realities/hero",
    placeholder: "linear-gradient(135deg, #dce7e9, #f4e8db)",

    heroOverlay: 0.65,
    heroTextColor: "light",
    heroImagePosition: "center",

    seoDescription:
      "Fünfsekündige 3D-Animation in einer postapokalyptischen Science-Fiction-Welt. Szenengestaltung mit Blender im Rahmen des Moduls Mediengestaltung.",
    // socialImage: "",

    content: [
      {
        type: "loop",
        src: "/media/videos/alternate-realities/alternate-realities.mp4",
        poster: "alternate-realities/hero",
        label:
          "Laufanimation einer Figur durch eine futuristische Kristalllandschaft",
      },
      {
        type: "image",
        src: "alternate-realities/bild-01",
        alt: "Erster Szenenentwurf in Blender mit grauer Berglandschaft, Figur, violettem Kristall und rot-weiss karierter Kugel",
      },
      {
        type: "image",
        src: "alternate-realities/bild-02",
        alt: "Dunkle Kristalllandschaft mit violetten Kristallen, einer silhouettenartigen Figur und einem schwarzen Loch am Himmel",
      },
      {
        type: "image",
        src: "alternate-realities/bild-03",
        alt: "Farbige Gewichtungskarte in Blender zur gezielten Verteilung der Kristalle in der Landschaft",
      },
      {
        type: "image",
        src: "alternate-realities/bild-04",
        alt: "Modell von Raumschifftrümmern in der grauen 3D-Ansicht von Blender",
      },
    ],
  },
];
