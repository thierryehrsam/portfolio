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
}

/* =========================
   PROJECTS
   ========================= */

export const projects: Project[] = [
  {
    slug: "nachhall",
    title: "Nachhall",
    year: 2026,
    roles: ["Regie", "Licht", "Webentwicklung"],
    award:
      "Multimedia Award 2026:\nGewinner in der Kategorie «Special Projects»",
    description:
      "Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat, sed diam voluptua. At vero eos et accusam et justo duo dolores et ea rebum. Stet clita kasd gubergren, no sea takimata sanctus est Lorem ipsum dolor sit amet. Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat, sed diam voluptua. At vero eos et accusam et justo duo dolores et ea rebum. Stet clita kasd gubergren, no sea takimata sanctus est Lorem ipsum dolor sit amet.",
    link: "https://nachhall-film.ch/",

    thumbnail: "nachhall/thumbnail",
    hero: "nachhall/hero",
    placeholder: "linear-gradient(135deg, #162c38, #7ca5a0)",

    heroOverlay: 0.65,
    heroTextColor: "light",
    heroImagePosition: "center",

    seoDescription: "",
    // socialImage: "",

    content: [
      { type: "image", src: "nachhall/bild-01", alt: "" },
      { type: "image", src: "nachhall/bild-02", alt: "" },
      { type: "image", src: "nachhall/bild-03", alt: "" },
      { type: "image", src: "nachhall/bild-04", alt: "" },
      { type: "image", src: "nachhall/bild-05", alt: "" },
      { type: "image", src: "nachhall/bild-06", alt: "" },
      { type: "image", src: "nachhall/bild-07", alt: "" },
      { type: "image", src: "nachhall/bild-08", alt: "" },
    ],
  },

  {
    slug: "multimedia-award",
    title: "Multimedia Award",
    year: 2026,
    roles: ["Showplanung", "Produktionsleitung"],
    description:
      "Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat, sed diam voluptua. At vero eos et accusam et justo duo dolores et ea rebum. Stet clita kasd gubergren, no sea takimata sanctus est Lorem ipsum dolor sit amet. Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat, sed diam voluptua. At vero eos et accusam et justo duo dolores et ea rebum. Stet clita kasd gubergren, no sea takimata sanctus est Lorem ipsum dolor sit amet.",
    link: "https://www.multimedia-award.ch/",

    thumbnail: "multimedia-award/thumbnail",
    hero: "multimedia-award/hero",
    placeholder: "linear-gradient(135deg, #241a42, #a67cb4)",

    heroOverlay: 0.85,
    heroTextColor: "light",
    heroImagePosition: "center",

    seoDescription: "",
    // socialImage: "",

    content: [
      {
        type: "youtube",
        videoId: "9Kf0YDMcO-k",
        poster: "multimedia-award/thumbnail",
      },
      { type: "image", src: "multimedia-award/bild-01", alt: "" },
      { type: "image", src: "multimedia-award/bild-02", alt: "" },
      { type: "image", src: "multimedia-award/bild-03", alt: "" },
      { type: "image", src: "multimedia-award/bild-04", alt: "" },
      { type: "image", src: "multimedia-award/bild-05", alt: "" },
      { type: "image", src: "multimedia-award/bild-06", alt: "" },
      { type: "image", src: "multimedia-award/bild-07", alt: "" },
      { type: "image", src: "multimedia-award/bild-08", alt: "" },
      { type: "image", src: "multimedia-award/bild-09", alt: "" },
      { type: "image", src: "multimedia-award/bild-10", alt: "" },
    ],
  },

  {
    slug: "wir-sind-curry",
    title: "Wir sind Curry. Wir sind Berlin.",
    year: 2025,
    roles: ["Konzeption", "Realisation"],
    description: "",

    thumbnail: "wir-sind-curry/thumbnail",
    hero: "wir-sind-curry/hero",
    placeholder: "linear-gradient(135deg, #683221, #e9ad63)",

    heroOverlay: 0,
    heroTextColor: "light",
    heroImagePosition: "center",

    seoDescription: "",
    // socialImage: "",

    content: [
      {
        type: "youtube",
        videoId: "RFhi1HcEXQ4",
        poster: "wir-sind-curry/thumbnail",
      },
      { type: "image", src: "wir-sind-curry/bild-01", alt: "" },
      { type: "image", src: "wir-sind-curry/bild-02", alt: "" },
      { type: "image", src: "wir-sind-curry/bild-03", alt: "" },
      { type: "image", src: "wir-sind-curry/bild-04", alt: "" },
      { type: "image", src: "wir-sind-curry/bild-05", alt: "" },
    ],
  },

  {
    slug: "baernhunt-2025",
    title: "Bärnhunt 2025",
    year: 2025,
    roles: ["Konzeption", "Postproduktion"],
    description:
      "Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat, sed diam voluptua. At vero eos et accusam et justo duo dolores et ea rebum. Stet clita kasd gubergren, no sea takimata sanctus est Lorem ipsum dolor sit amet. Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat, sed diam voluptua. At vero eos et accusam et justo duo dolores et ea rebum. Stet clita kasd gubergren, no sea takimata sanctus est Lorem ipsum dolor sit amet.",
    link: "https://baernhunt.thierryehrsam.ch/",

    thumbnail: "baernhunt-2025/thumbnail",
    hero: "baernhunt-2025/hero",
    placeholder: "linear-gradient(135deg, #203e46, #88ad9e)",

    heroOverlay: 0.65,
    heroTextColor: "light",
    heroImagePosition: "center",

    seoDescription: "",
    // socialImage: "",

    content: [
      {
        type: "youtube",
        videoId: "VO-C7UUGyck",
        poster: "baernhunt-2025/thumbnail",
      },
      { type: "image", src: "baernhunt-2025/bild-01", alt: "" },
      { type: "image", src: "baernhunt-2025/bild-02", alt: "" },
    ],
  },

  {
    slug: "livestream",
    title: "Livestream",
    year: 2026,
    roles: ["Regie"],
    description: "",

    thumbnail: "livestream/thumbnail",
    hero: "livestream/hero",
    placeholder: "linear-gradient(135deg, #192e4e, #7196c1)",

    heroOverlay: 0.65,
    heroTextColor: "light",
    heroImagePosition: "center",

    seoDescription: "",
    // socialImage: "",

    content: [
      {
        type: "youtube",
        videoId: "BbwrNj7v0hI",
        poster: "livestream/thumbnail",
      },
      { type: "image", src: "livestream/bild-01", alt: "" },
      { type: "image", src: "livestream/bild-02", alt: "" },
      { type: "image", src: "livestream/bild-03", alt: "" },
      { type: "image", src: "livestream/bild-04", alt: "" },
    ],
  },

  {
    slug: "fracture",
    title: "Fracture",
    year: 2026,
    roles: ["Kamera", "Postproduktion"],
    description: "",

    thumbnail: "fracture/thumbnail",
    hero: "fracture/hero",
    placeholder: "linear-gradient(135deg, #372b34, #c48775)",

    heroOverlay: 0.65,
    heroTextColor: "light",
    heroImagePosition: "center",

    seoDescription: "",
    // socialImage: "",

    content: [
      {
        type: "youtube",
        videoId: "",
        poster: "fracture/fracture",
      },
      { type: "image", src: "fracture/bild-01", alt: "" },
      { type: "image", src: "fracture/bild-02", alt: "" },
      { type: "image", src: "fracture/bild-03", alt: "" },
    ],
  },

  {
    slug: "alternate-realities",
    title: "Alternate Realities",
    year: 2025,
    roles: ["3D-Animation"],
    description:
      "Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat, sed diam voluptua. At vero eos et accusam et justo duo dolores et ea rebum. Stet clita kasd gubergren, no sea takimata sanctus est Lorem ipsum dolor sit amet. Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat, sed diam voluptua. At vero eos et accusam et justo duo dolores et ea rebum. Stet clita kasd gubergren, no sea takimata sanctus est Lorem ipsum dolor sit amet.",

    thumbnail: "alternate-realities/thumbnail",
    hero: "alternate-realities/hero",
    placeholder: "linear-gradient(135deg, #dce7e9, #f4e8db)",

    heroOverlay: 0,
    heroTextColor: "light",
    heroImagePosition: "center",

    seoDescription: "",
    // socialImage: "",

    content: [
      {
        type: "loop",
        src: "/media/videos/alternate-realities/alternate-realities.mp4",
        poster: "alternate-realities/hero",
        label: "3D-Animation – Alternate Realities",
      },
      { type: "image", src: "alternate-realities/bild-01", alt: "" },
      { type: "image", src: "alternate-realities/bild-02", alt: "" },
      { type: "image", src: "alternate-realities/bild-03", alt: "" },
      { type: "image", src: "alternate-realities/bild-04", alt: "" },
    ],
  },
];
