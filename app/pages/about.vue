<script setup lang="ts">
import { about } from "~/data/about";

const portraitFailed = ref(false);

const { page, onPointerMove, resetParallax } = useMouseParallax("about");

usePortfolioSeo({
  title: "About",
  description:
    "Ich bin Thierry Ehrsam, studiere Multimedia Production und interessiere mich besonders für Live Communication, audiovisuelles Storytelling und Regie.",
});
usePortfolioSchema("profile");
</script>

<template>
  <main
    ref="page"
    class="about-page"
    @pointermove="onPointerMove"
    @pointerleave="resetParallax"
  >
    <!-- NAVIGATION -->

    <SiteHeader mode="back" class="about-header glass-header" />
    <!-- ABOUT CONTENT -->

    <section class="about-layout">
      <!-- LEFT COLUMN -->

      <div class="about-intro">
        <h1 class="about-title">
          {{ about.title }}
        </h1>

        <p class="about-roles">
          {{ about.roles.join(" × ") }}
        </p>

        <!-- SOCIAL MEDIA -->

        <SocialLinks class="about-socials" />
      </div>

      <!-- CENTER COLUMN -->

      <div class="about-portrait">
        <OptimizedImage
          v-if="about.portrait && !portraitFailed"
          :src="about.portrait"
          :alt="about.portraitAlt"
          sizes="clamp(220px, 25vw, 350px)"
          mode="cover"
          position="var(--about-portrait-position)"
          loading="eager"
          fetch-priority="high"
          class="portrait-image"
          @error="portraitFailed = true"
        />

        <!-- PORTRAIT FALLBACK -->

        <svg
          v-else
          viewBox="0 0 300 300"
          fill="currentColor"
          class="portrait-placeholder"
          aria-hidden="true"
        >
          <circle cx="150" cy="108" r="54" />

          <path d="M35 300v-28c0-65 51-108 115-108s115 43 115 108v28Z" />
        </svg>
      </div>

      <!-- RIGHT COLUMN -->

      <div class="about-description">
        <p v-for="(paragraph, index) in about.description" :key="index">
          {{ paragraph }}
        </p>
      </div>
    </section>
    <SiteFooter />
  </main>
</template>

<style scoped>
/* =========================
   BASE
   ========================= */

.about-page {
  position: relative;

  width: 100%;
  min-height: 100dvh;

  --color-text: var(--about-text-color);

  background: var(--about-background);
  color: var(--about-text-color);

  --selection-background: var(--about-text-color);
  --selection-text: var(--about-background);

  display: flex;
  flex-direction: column;
}

/* =========================
   NAVIGATION
   ========================= */

.about-page > .about-header {
  position: fixed;

  top: 0;
  left: 0;

  width: 100%;

  color: var(--about-text-color);
  background: transparent;

  z-index: var(--z-navigation);
}

/* =========================
   DESKTOP LAYOUT
   ========================= */

.about-layout {
  display: grid;

  grid-template-columns:
    minmax(0, 1fr)
    var(--about-portrait-size)
    minmax(0, 1fr);

  align-items: center;

  column-gap: var(--about-column-gap);

  width: 100%;
  max-width: var(--content-max-width);

  min-height: 0;
  flex: 1 0 auto;
  margin-inline: auto;

  padding: calc(var(--nav-height) + 16px) var(--page-padding)
    max(16px, calc(var(--nav-height) + 16px - var(--footer-secondary-height)));
}

/* =========================
   INTRO / LEFT COLUMN
   ========================= */

.about-intro {
  display: flex;
  flex-direction: column;

  align-items: flex-end;

  gap: var(--about-content-gap);

  min-width: 0;

  text-align: right;
}

.about-title {
  font-family: var(--font-display);
  font-size: var(--about-title-size);
  font-weight: var(--font-weight-medium);

  line-height: 1;
  letter-spacing: -0.025em;
}

.about-roles {
  font-size: var(--about-roles-size);
  font-weight: var(--font-weight-regular);

  line-height: 1.4;

  opacity: var(--about-roles-opacity);
}

/* =========================
   PORTRAIT / CENTER COLUMN
   ========================= */

.about-portrait {
  position: relative;

  width: var(--about-portrait-size);
  aspect-ratio: 1 / 1;

  justify-self: center;

  overflow: hidden;

  border-radius: 50%;

  background: var(--about-portrait-background);
}

.portrait-image {
  width: 100%;
  height: 100%;
}

.portrait-placeholder {
  display: block;

  width: 100%;
  height: 100%;

  opacity: 0.35;
}

/* =========================
   DESCRIPTION / RIGHT COLUMN
   ========================= */

.about-description {
  display: flex;
  flex-direction: column;

  gap: var(--about-paragraph-gap);

  width: 100%;
  max-width: var(--about-description-width);

  font-size: var(--about-description-size);
  line-height: var(--about-description-line-height);

  text-align: left;
  overflow-wrap: anywhere;
}

/* =========================
   MOUSE PARALLAX
   ========================= */

@media (min-width: 960px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) {
  .about-portrait {
    transform: translate3d(
      calc(var(--about-mouse-x, 0) * var(--about-portrait-shift)),
      calc(var(--about-mouse-y, 0) * var(--about-portrait-shift)),
      0
    );
  }

  .about-intro,
  .about-description {
    transform: translate3d(
      calc(var(--about-mouse-x, 0) * var(--about-side-shift)),
      calc(var(--about-mouse-y, 0) * var(--about-side-shift)),
      0
    );
  }

  .about-portrait,
  .about-intro,
  .about-description {
    transition: transform var(--about-motion-duration) var(--ease-smooth);
  }

  .about-layout:focus-within .about-portrait,
  .about-layout:focus-within .about-intro,
  .about-layout:focus-within .about-description {
    transform: none;
  }
}

/* =========================
   TABLET AND MOBILE
   ========================= */

@media (max-width: 959px) {
  .about-layout {
    display: flex;
    flex-direction: column;

    align-items: center;
    justify-content: center;

    gap: var(--about-column-gap);

    padding: calc(var(--nav-height) + 24px) var(--page-padding) 40px;
  }

  .about-portrait {
    order: 0;
  }

  .about-intro {
    order: 1;

    display: grid;
    grid-template-columns: minmax(0, 1fr) auto auto minmax(0, 1fr);

    align-items: center;
    row-gap: var(--about-content-gap);
    column-gap: 0;

    width: 100%;

    text-align: center;
  }

  .about-title {
    grid-column: 2;
    grid-row: 1;

    line-height: 1;
  }

  .about-socials {
    grid-column: 3;
    grid-row: 1;

    margin-left: 12px;
  }

  .about-roles {
    grid-column: 1 / -1;
    grid-row: 2;

    text-align: center;
  }
  .about-description {
    order: 2;

    text-align: center;
  }
}
</style>
