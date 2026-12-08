<script setup lang="ts">
import { about } from "~/data/about";

const portraitFailed = ref(false);
</script>

<template>
  <main class="about-page">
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

        <div
          v-if="about.socials.youtube || about.socials.linkedin"
          class="about-socials"
        >
          <!-- YOUTUBE -->

          <a
            v-if="about.socials.youtube"
            :href="about.socials.youtube"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="YouTube"
            title="YouTube"
            class="social-link social-youtube"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path
                fill-rule="evenodd"
                d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8ZM9.6 15.6 15.8 12 9.6 8.4v7.2Z"
              />
            </svg>
          </a>

          <!-- LINKEDIN -->

          <a
            v-if="about.socials.linkedin"
            :href="about.socials.linkedin"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
            title="LinkedIn"
            class="social-link social-linkedin"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path
                d="M2.7 0a2.7 2.7 0 1 1 0 5.4 2.7 2.7 0 0 1 0-5.4ZM.4 7H5v17H.4ZM8 7h4.5v2.3c1.3-1.8 2.9-2.8 5.3-2.8C22.5 6.5 24 9.4 24 14v10h-5v-9.2c0-2.5-.7-4-3-4-2.3 0-3 1.7-3 4V24H8Z"
              />
            </svg>
          </a>
        </div>
      </div>

      <!-- CENTER COLUMN -->

      <div class="about-portrait">
        <img
          v-if="about.portrait && !portraitFailed"
          :src="about.portrait"
          :alt="about.portraitAlt"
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
   SOCIAL MEDIA
   ========================= */

.about-socials {
  display: flex;
  align-items: center;

  gap: var(--about-social-gap);
}

.social-link {
  display: grid;
  place-items: center;

  width: var(--about-social-size);
  height: var(--about-social-size);

  color: inherit;

  transition:
    opacity var(--duration-fast) var(--ease-smooth),
    transform var(--duration-normal) var(--ease-smooth);
}

.social-link svg {
  display: block;

  width: 100%;
  height: 100%;

  fill: currentColor;
}

.social-youtube svg {
  transform: scale(var(--about-youtube-scale));
}

.social-linkedin svg {
  transform: scale(var(--about-linkedin-scale));
}

@media (hover: hover) {
  .social-link:hover {
    opacity: var(--about-social-hover-opacity);
    transform: translateY(-2px);
  }
}

.social-link:focus-visible {
  outline: 1px solid currentColor;
  outline-offset: 5px;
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
  display: block;

  width: 100%;
  height: 100%;

  object-fit: cover;
  object-position: var(--about-portrait-position);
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

/* =========================
   REDUCED MOTION
   ========================= */

@media (prefers-reduced-motion: reduce) {
  .social-link {
    transition: none;
  }

  .social-link:hover {
    transform: none;
  }
}
</style>
