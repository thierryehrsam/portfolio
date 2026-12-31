// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  devtools: { enabled: false },
  experimental: {
    viewTransition: true,
  },
  css: ["~/assets/css/main.css"],
  routeRules: {
    "/**": {
      headers: {
        "X-Content-Type-Options": "nosniff",
        "X-Frame-Options": "DENY",
        "Referrer-Policy": "strict-origin-when-cross-origin",
        "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
        "Content-Security-Policy":
          "frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'",
        "Strict-Transport-Security": "max-age=16000000",
      },
    },
  },
  runtimeConfig: {
    smtpHost: "mail.infomaniak.com",
    smtpPort: 587,
    smtpUser: "",
    smtpPassword: "",
    contactRecipient: "",

    public: {
      siteUrl: "https://thierryehrsam.ch",
      siteIndexable: false,
      siteSocialImage: "/media/social/portfolio.jpg",
    },
  },
  app: {
    head: {
      title: "Thierry Ehrsam",

      htmlAttrs: {
        lang: "de-CH",
      },

      meta: [
        {
          name: "description",
          content: "Portfolio von Thierry Ehrsam.",
        },
      ],

      link: [
        {
          rel: "preload",
          href: "/fonts/ClashDisplay-Variable.woff2",
          as: "font",
          type: "font/woff2",
          crossorigin: "anonymous",
        },
        {
          rel: "icon",
          type: "image/png",
          sizes: "180x180",
          href: "/favicon.png",
        },
        {
          rel: "apple-touch-icon",
          sizes: "180x180",
          href: "/apple-touch-icon.png",
        },
      ],
    },
  },
});
