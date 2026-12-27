// TEMPORÄRE TESTDATEN – nicht als echte Projektinhalte veröffentlichen.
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
    };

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
}

export const projects: Project[] = [
  {
    slug: "nachhall",
    title: "Nachhall",
    year: 2026,
    roles: ["Konzeption", "Produktion", "Postproduktion"],
    description:
      "Temporäre Testbeschreibung für Nachhall. Diese Inhalte dienen ausschliesslich zur Überprüfung der Typografie, der Medienabstände und der Scrollnavigation.",
    thumbnail: "test/teamfoto",
    hero: "test/teamfoto",
    placeholder: "linear-gradient(135deg, #162c38, #7ca5a0)",
    heroOverlay: 0.65,
    heroTextColor: "light",
    heroImagePosition: "center",
    content: [
      {
        type: "youtube",
        videoId: "aqz-KE-bpKQ",
        poster: "/media/_dummy/nachhall/youtube-poster.svg",
      },
      {
        type: "image",
        src: "/media/_dummy/nachhall/bild-01.svg",
        alt: "Testbild 1 – Nachhall",
        width: 1600,
        height: 900,
      },
      {
        type: "image",
        src: "/media/_dummy/nachhall/bild-02.svg",
        alt: "Testbild 2 – Nachhall",
        width: 1200,
        height: 900,
      },
      {
        type: "image",
        src: "/media/_dummy/nachhall/bild-03.svg",
        alt: "Testbild 3 – Nachhall",
        width: 1600,
        height: 700,
      },
    ],
    link: "https://example.com",
  },
  {
    slug: "wir-sind-curry",
    title: "Wir sind Curry",
    year: 2026,
    roles: ["Konzeption", "Produktion", "Postproduktion"],
    description:
      "Temporäre Testbeschreibung für Wir sind Curry. Diese Inhalte dienen ausschliesslich zur Überprüfung der Typografie, der Medienabstände und der Scrollnavigation.",
    thumbnail: "/media/_dummy/wir-sind-curry/thumbnail.svg",
    hero: "/media/_dummy/wir-sind-curry/hero.svg",
    placeholder: "linear-gradient(135deg, #683221, #e9ad63)",
    heroOverlay: 0,
    heroTextColor: "dark",
    heroImagePosition: "center",
    content: [
      {
        type: "image",
        src: "/media/_dummy/wir-sind-curry/bild-01.svg",
        alt: "Testbild 1 – Wir sind Curry",
        width: 1600,
        height: 900,
      },
      {
        type: "image",
        src: "/media/_dummy/wir-sind-curry/bild-02.svg",
        alt: "Testbild 2 – Wir sind Curry",
        width: 900,
        height: 1200,
      },
      {
        type: "image",
        src: "/media/_dummy/wir-sind-curry/bild-03.svg",
        alt: "Testbild 3 – Wir sind Curry",
        width: 1600,
        height: 700,
      },
    ],
  },
  {
    slug: "baernhunt-2026",
    title: "Bärnhunt 2026",
    year: 2026,
    roles: ["Konzeption", "Produktion", "Postproduktion"],
    description:
      "Temporäre Testbeschreibung für Bärnhunt 2026. Diese Inhalte dienen ausschliesslich zur Überprüfung der Typografie, der Medienabstände und der Scrollnavigation.",
    thumbnail: "/media/_dummy/baernhunt-2026/thumbnail.svg",
    hero: "/media/_dummy/baernhunt-2026/hero.svg",
    placeholder: "linear-gradient(135deg, #233d32, #78a18b)",
    heroOverlay: 0.65,
    heroTextColor: "light",
    heroImagePosition: "75% center",
    content: [
      {
        type: "youtube",
        videoId: "aqz-KE-bpKQ",
        poster: "/media/_dummy/baernhunt-2026/youtube-poster.svg",
      },
      {
        type: "image",
        src: "/media/_dummy/baernhunt-2026/bild-01.svg",
        alt: "Testbild 1 – Bärnhunt 2026",
        width: 1600,
        height: 900,
      },
      {
        type: "image",
        src: "/media/_dummy/baernhunt-2026/bild-02.svg",
        alt: "Testbild 2 – Bärnhunt 2026",
        width: 1200,
        height: 900,
      },
      {
        type: "image",
        src: "/media/_dummy/baernhunt-2026/bild-03.svg",
        alt: "Testbild 3 – Bärnhunt 2026",
        width: 1600,
        height: 700,
      },
      {
        type: "image",
        src: "/media/_dummy/baernhunt-2026/bild-04.svg",
        alt: "Testbild 4 – Bärnhunt 2026",
        width: 1600,
        height: 1000,
      },
      {
        type: "image",
        src: "/media/_dummy/baernhunt-2026/bild-05.svg",
        alt: "Testbild 5 – Bärnhunt 2026",
        width: 1600,
        height: 900,
      },
      {
        type: "image",
        src: "/media/_dummy/baernhunt-2026/bild-06.svg",
        alt: "Testbild 6 – Bärnhunt 2026",
        width: 1200,
        height: 900,
      },
    ],
    link: "https://example.com",
  },
  {
    slug: "multimedia-award",
    title: "Multimedia Award",
    year: 2026,
    roles: ["Konzeption", "Produktion", "Postproduktion"],
    description:
      "Temporäre Testbeschreibung für Multimedia Award. Diese Inhalte dienen ausschliesslich zur Überprüfung der Typografie, der Medienabstände und der Scrollnavigation.",
    thumbnail: "/media/_dummy/multimedia-award/thumbnail.svg",
    hero: "/media/_dummy/multimedia-award/hero.svg",
    placeholder: "linear-gradient(135deg, #241a42, #a67cb4)",
    heroOverlay: 0.85,
    heroTextColor: "light",
    heroImagePosition: "center",
    content: [
      {
        type: "youtube",
        videoId: "eRsGyueVLvQ",
        poster: "/media/_dummy/multimedia-award/youtube-poster.svg",
      },
      {
        type: "image",
        src: "/media/_dummy/multimedia-award/bild-01.svg",
        alt: "Testbild 1 – Multimedia Award",
        width: 1600,
        height: 900,
      },
      {
        type: "image",
        src: "/media/_dummy/multimedia-award/bild-02.svg",
        alt: "Testbild 2 – Multimedia Award",
        width: 1200,
        height: 900,
      },
      {
        type: "image",
        src: "/media/_dummy/multimedia-award/bild-03.svg",
        alt: "Testbild 3 – Multimedia Award",
        width: 1600,
        height: 700,
      },
    ],
    link: "https://example.com",
  },
  {
    slug: "alternate-realities",
    title: "Alternate Realities",
    year: 2026,
    roles: ["Konzeption", "Produktion", "Postproduktion"],
    description:
      "Temporäre Testbeschreibung für Alternate Realities. Diese Inhalte dienen ausschliesslich zur Überprüfung der Typografie, der Medienabstände und der Scrollnavigation.",
    thumbnail: "/media/_dummy/alternate-realities/thumbnail.svg",
    hero: "/media/_dummy/alternate-realities/hero.svg",
    placeholder: "linear-gradient(135deg, #dce7e9, #f4e8db)",
    heroOverlay: 0,
    heroTextColor: "dark",
    heroImagePosition: "center",
    content: [
      {
        type: "image",
        src: "/media/_dummy/alternate-realities/bild-01.svg",
        alt: "Testbild 1 – Alternate Realities",
        width: 1600,
        height: 900,
      },
      {
        type: "image",
        src: "/media/_dummy/alternate-realities/bild-02.svg",
        alt: "Testbild 2 – Alternate Realities",
        width: 900,
        height: 1200,
      },
      {
        type: "image",
        src: "/media/_dummy/alternate-realities/bild-03.svg",
        alt: "Testbild 3 – Alternate Realities",
        width: 1600,
        height: 700,
      },
    ],
  },
  {
    slug: "livestream",
    title: "Livestream",
    year: 2026,
    roles: ["Konzeption", "Produktion", "Postproduktion"],
    description:
      "Temporäre Testbeschreibung für Livestream. Diese Inhalte dienen ausschliesslich zur Überprüfung der Typografie, der Medienabstände und der Scrollnavigation.",
    thumbnail: "/media/_dummy/livestream/thumbnail.svg",
    hero: "/media/_dummy/livestream/hero.svg",
    placeholder: "linear-gradient(135deg, #192e4e, #7196c1)",
    heroOverlay: 0.65,
    heroTextColor: "light",
    heroImagePosition: "center",
    content: [
      {
        type: "youtube",
        videoId: "eRsGyueVLvQ",
        poster: "/media/_dummy/livestream/youtube-poster.svg",
      },
      {
        type: "image",
        src: "/media/_dummy/livestream/bild-01.svg",
        alt: "Testbild 1 – Livestream",
        width: 1600,
        height: 900,
      },
      {
        type: "image",
        src: "/media/_dummy/livestream/bild-02.svg",
        alt: "Testbild 2 – Livestream",
        width: 1200,
        height: 900,
      },
      {
        type: "image",
        src: "/media/_dummy/livestream/bild-03.svg",
        alt: "Testbild 3 – Livestream",
        width: 1600,
        height: 700,
      },
    ],
  },
  {
    slug: "fractured",
    title: "Fractured",
    year: 2026,
    roles: ["Konzeption", "Produktion", "Postproduktion"],
    description:
      "Temporäre Testbeschreibung für Fractured. Diese Inhalte dienen ausschliesslich zur Überprüfung der Typografie, der Medienabstände und der Scrollnavigation.",
    thumbnail: "/media/_dummy/fractured/thumbnail.svg",
    hero: "/media/_dummy/fractured/hero.svg",
    placeholder: "linear-gradient(135deg, #372b34, #c48775)",
    heroOverlay: 0.65,
    heroTextColor: "light",
    heroImagePosition: "center",
    content: [
      {
        type: "image",
        src: "/media/_dummy/fractured/bild-01.svg",
        alt: "Testbild 1 – Fractured",
        width: 1600,
        height: 900,
      },
      {
        type: "image",
        src: "/media/_dummy/fractured/bild-02.svg",
        alt: "Testbild 2 – Fractured",
        width: 900,
        height: 1200,
      },
      {
        type: "image",
        src: "/media/_dummy/fractured/bild-03.svg",
        alt: "Testbild 3 – Fractured",
        width: 1600,
        height: 700,
      },
    ],
  },
  {
    slug: "baernhunt-2025",
    title: "Bärnhunt 2025",
    year: 2025,
    roles: ["Konzeption", "Produktion", "Postproduktion"],
    description:
      "Temporäre Testbeschreibung für Bärnhunt 2025. Diese Inhalte dienen ausschliesslich zur Überprüfung der Typografie, der Medienabstände und der Scrollnavigation.",
    thumbnail: "/media/_dummy/baernhunt-2025/thumbnail.svg",
    hero: "/media/_dummy/baernhunt-2025/hero.svg",
    placeholder: "linear-gradient(135deg, #203e46, #88ad9e)",
    heroOverlay: 0.65,
    heroTextColor: "light",
    heroImagePosition: "center",
    content: [
      {
        type: "youtube",
        videoId: "eRsGyueVLvQ",
        poster: "/media/_dummy/baernhunt-2025/youtube-poster.svg",
      },
      {
        type: "image",
        src: "/media/_dummy/baernhunt-2025/bild-01.svg",
        alt: "Testbild 1 – Bärnhunt 2025",
        width: 1600,
        height: 900,
      },
      {
        type: "image",
        src: "/media/_dummy/baernhunt-2025/bild-02.svg",
        alt: "Testbild 2 – Bärnhunt 2025",
        width: 1200,
        height: 900,
      },
      {
        type: "image",
        src: "/media/_dummy/baernhunt-2025/bild-03.svg",
        alt: "Testbild 3 – Bärnhunt 2025",
        width: 1600,
        height: 700,
      },
    ],
  },
];
