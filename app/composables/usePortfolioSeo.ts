import { toValue, type MaybeRefOrGetter } from "vue";

/* =========================
   TYPES
   ========================= */

type PortfolioSeoOptions = {
  title?: MaybeRefOrGetter<string>;
  description?: MaybeRefOrGetter<string>;
  image?: MaybeRefOrGetter<string | undefined>;
};

/* =========================
   PORTFOLIO SEO
   ========================= */

export function usePortfolioSeo(options: PortfolioSeoOptions = {}) {
  const route = useRoute();
  const config = useRuntimeConfig();

  const siteName = "Thierry Ehrsam";

  const title = computed(() => {
    const pageTitle = toValue(options.title);

    return pageTitle ? `${pageTitle} | ${siteName}` : siteName;
  });

  const description = computed(
    () => toValue(options.description) || "Portfolio von Thierry Ehrsam.",
  );

  const canonical = computed(() => {
    const pathname = route.path.replace(/\/+$/, "") || "/";

    return new URL(pathname, config.public.siteUrl).href;
  });

  const socialImage = computed(() => {
    const image = toValue(options.image) || config.public.siteSocialImage;

    return image ? new URL(image, config.public.siteUrl).href : undefined;
  });

  /* =========================
     META TAGS
     ========================= */

  useSeoMeta({
    title: () => title.value,
    description: () => description.value,

    ogTitle: () => title.value,
    ogDescription: () => description.value,
    ogUrl: () => canonical.value,
    ogType: "website",
    ogImage: () => socialImage.value,

    twitterTitle: () => title.value,
    twitterDescription: () => description.value,
    twitterImage: () => socialImage.value,

    twitterCard: () => (socialImage.value ? "summary_large_image" : "summary"),
  });

  /* =========================
     CANONICAL URL
     ========================= */

  useHead(() => ({
    link: [
      {
        key: "canonical",
        rel: "canonical",
        href: canonical.value,
      },
    ],
  }));
}
