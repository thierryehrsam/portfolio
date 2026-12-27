import { about } from "~/data/about";

export function usePortfolioSchema(type: "website" | "profile") {
  const config = useRuntimeConfig();

  const name = "Thierry Ehrsam";

  const homeUrl = new URL("/", config.public.siteUrl).href;

  const aboutUrl = new URL("/about", homeUrl).href;

  const websiteId = `${homeUrl}#website`;
  const personId = `${homeUrl}#person`;

  const schema =
    type === "website"
      ? {
          "@context": "https://schema.org",
          "@type": "WebSite",
          "@id": websiteId,
          name,
          url: homeUrl,
          inLanguage: "de-CH",
          publisher: {
            "@type": "Person",
            "@id": personId,
            name,
          },
        }
      : {
          "@context": "https://schema.org",
          "@type": "ProfilePage",
          "@id": `${aboutUrl}#profile`,
          url: aboutUrl,
          inLanguage: "de-CH",
          isPartOf: {
            "@id": websiteId,
          },
          mainEntity: {
            "@type": "Person",
            "@id": personId,
            name,
            url: homeUrl,
            sameAs: [about.socials.youtube, about.socials.linkedin].filter(
              Boolean,
            ),
          },
        };

  useHead({
    script: [
      {
        key: "portfolio-schema",
        type: "application/ld+json",
        innerHTML: JSON.stringify(schema).replace(/</g, "\\u003c"),
      },
    ],
  });
}
