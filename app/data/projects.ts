export type ProjectContent =
  | {
      type: "image";
      src: string;
      alt?: string;
    }
  | {
      type: "youtube";
      videoId: string;
    }
  | {
      type: "video";
      src: string;
    }
  | {
      type: "text";
      text: string;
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
  content: ProjectContent[];
}

export const projects: Project[] = [
  {
    slug: "nachhall",
    title: "Nachhall",
    year: 2026,
    roles: ["Regie", "Licht", "Webseite"],
    description: "Hier folgt die Beschreibung des Projekts.",
    thumbnail: "",
    hero: "",
    placeholder: "linear-gradient(135deg, #383056, #764c65)",
    content: [],
  },
  {
    slug: "wir-sind-curry",
    title: "Wir sind Curry.",
    year: 2026,
    roles: [],
    description: "Hier folgt die Beschreibung des Projekts.",
    thumbnail: "",
    hero: "",
    placeholder: "linear-gradient(135deg, #846335, #c09a59)",
    content: [],
  },
  {
    slug: "baernhunt-2026",
    title: "Bärnhunt 2026",
    year: 2026,
    roles: [],
    description: "",
    thumbnail: "",
    hero: "",
    placeholder: "linear-gradient(135deg, #334b40, #75876a)",
    content: [],
  },
  {
    slug: "multimedia-award",
    title: "Multimedia Award",
    year: 2026,
    roles: [],
    description: "",
    thumbnail: "",
    hero: "",
    placeholder: "linear-gradient(135deg, #252d4b, #64628f)",
    content: [],
  },
  {
    slug: "alternate-realities",
    title: "Alternate Realities",
    year: 2026,
    roles: [],
    description: "",
    thumbnail: "",
    hero: "",
    placeholder: "linear-gradient(135deg, #353c45, #72818c)",
    content: [],
  },
  {
    slug: "livestream",
    title: "Livestream",
    year: 2026,
    roles: [],
    description: "",
    thumbnail: "",
    hero: "",
    placeholder: "linear-gradient(135deg, #553830, #966856)",
    content: [],
  },
  {
    slug: "fractured",
    title: "Fractured",
    year: 2025,
    roles: [],
    description: "",
    thumbnail: "",
    hero: "",
    placeholder: "linear-gradient(135deg, #322e38, #817580)",
    content: [],
  },
  {
    slug: "baernhunt-2025",
    title: "Bärnhunt 2025",
    year: 2025,
    roles: [],
    description: "",
    thumbnail: "",
    hero: "",
    placeholder: "linear-gradient(135deg, #304451, #547b89)",
    content: [],
  },
];
