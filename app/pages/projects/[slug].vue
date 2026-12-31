<script setup lang="ts">
import { projects } from "~/data/projects";
import { getSelectionColors } from "~/utils/selectionColor";
import { resolvePortfolioImage } from "~/utils/portfolioImages";

/* =========================
   PROJECT DATA
   ========================= */

const route = useRoute();

const project = computed(() => {
  const result = projects.find((item) => item.slug === route.params.slug);

  if (!result) {
    throw createError({
      statusCode: 404,
      statusMessage: "Project not found",
      fatal: true,
    });
  }

  return result;
});

/* =========================
   MEDIA FALLBACK
   ========================= */

const failedMedia = ref<Set<number>>(new Set());

const visibleMedia = computed(() =>
  project.value.content
    .map((block, index) => ({
      block,
      index,
    }))
    .filter(({ index }) => !failedMedia.value.has(index)),
);

function hideMediaBlock(index: number) {
  failedMedia.value.add(index);
}

watch(
  () => route.params.slug,
  () => {
    failedMedia.value.clear();
  },
  { flush: "sync" },
);

usePortfolioSeo({
  title: () => project.value.seoTitle ?? project.value.title,

  description: () => project.value.seoDescription ?? project.value.description,

  image: () =>
    project.value.socialImage ||
    resolvePortfolioImage(project.value.hero || project.value.thumbnail)
      ?.socialImage,
});

/* =========================
   HERO CONFIGURATION
   ========================= */

const hero = ref<HTMLElement | null>(null);
const page = ref<HTMLElement | null>(null);

const isDarkHero = computed(() => project.value.heroTextColor === "dark");

const heroStyle = computed(() => ({
  "--project-hero-shade": String(
    project.value.heroOverlay ?? (isDarkHero.value ? 0 : 0.65),
  ),

  "--project-hero-image-position": project.value.heroImagePosition ?? "center",
}));

const heroSizes = computed(() => {
  const image = resolvePortfolioImage(
    project.value.hero || project.value.thumbnail,
  );

  const ratio =
    image?.width && image?.height ? image.width / image.height : 1.6;

  const mobileFactor = Math.max(1, ratio / 1.6);

  return `
    (max-width: 767px)
    calc(${(mobileFactor * 100).toFixed(2)}vw - ${(mobileFactor * 28).toFixed(2)}px),
    max(100vw, ${(ratio * 100).toFixed(2)}vh)
  `;
});

/* =========================
   PROJECT SELECTION COLOR
   ========================= */

const selectionStyle = ref<Record<string, string>>({});

watch(
  () =>
    [
      project.value.hero || project.value.thumbnail,
      project.value.selectionColor,
    ] as const,

  async ([src, manualColor], _previous, onCleanup) => {
    if (!import.meta.client) return;

    selectionStyle.value = {};

    if (!src && !manualColor) return;

    let cancelled = false;

    onCleanup(() => {
      cancelled = true;
    });

    try {
      const colors = await getSelectionColors(src, manualColor);

      if (!colors || cancelled) return;

      selectionStyle.value = {
        "--selection-background": colors.background,
        "--selection-text": colors.text,
      };
    } catch {
      // Keep the default selection colors.
    }
  },

  { immediate: true },
);

/* =========================
   NAVIGATION COLOR
   ========================= */

const headerOverHero = ref(true);

function updateHeader() {
  if (!hero.value) return;

  const styles = getComputedStyle(hero.value);
  const rect = hero.value.getBoundingClientRect();

  const navHeight = parseFloat(styles.getPropertyValue("--nav-height")) || 100;

  headerOverHero.value = rect.bottom > navHeight;

  // Parallax effect
  const strength = parseFloat(
    styles.getPropertyValue("--project-parallax-strength"),
  );

  const parallaxStrength = Number.isFinite(strength) ? strength : 0.25;

  const scrollDistance = Math.max(0, Math.min(-rect.top, rect.height));

  hero.value.style.setProperty(
    "--project-parallax-offset",
    `${scrollDistance * parallaxStrength}px`,
  );
}

onMounted(() => {
  updateHeader();

  window.addEventListener("scroll", updateHeader, {
    passive: true,
  });

  window.addEventListener("resize", updateHeader);
});

onBeforeUnmount(() => {
  window.removeEventListener("scroll", updateHeader);
  window.removeEventListener("resize", updateHeader);
});

function scrollToContent() {
  const content = document.getElementById("project-content");

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  content?.scrollIntoView({
    behavior: reducedMotion ? "instant" : "smooth",
    block: "start",
  });
}
</script>

<template>
  <main
    id="project-page"
    ref="page"
    class="project-page"
    :style="[heroStyle, selectionStyle]"
  >
    <!-- Navigation -->

    <SiteHeader
      mode="back"
      class="project-header glass-header"
      :class="{ 'is-dark-hero': isDarkHero && headerOverHero }"
    />

    <!-- Fullscreen hero -->

    <section
      ref="hero"
      class="project-hero"
      :class="{ 'is-dark-hero': isDarkHero }"
    >
      <div class="project-hero-image">
        <ProjectThumbnail
          :src="project.hero || project.thumbnail"
          :placeholder="project.placeholder"
          :sizes="heroSizes"
          position="var(--project-hero-image-position, center)"
          loading="eager"
          fetch-priority="high"
        />
      </div>

      <div class="project-hero-overlay"></div>

      <!-- Project information -->

      <div class="project-hero-content">
        <div class="project-title-group">
          <div v-if="project.award" class="project-award">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.5"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="8" r="5" />
              <path d="m8 11-3 10 7-3 7 3-3-10" />
            </svg>

            <span>{{ project.award }}</span>
          </div>

          <h1 class="project-title">
            {{ project.title }}
          </h1>
        </div>

        <!-- Project metadata -->

        <div class="project-metadata">
          <span v-if="project.roles.length" class="project-pill project-roles">
            <span class="project-roles-content">
              <template v-for="(role, index) in project.roles" :key="index">
                <span v-if="index" class="project-role-separator"> / </span>
                <span class="project-role">{{ role }}</span>
              </template>
            </span>
          </span>

          <span v-if="project.year" class="project-pill">
            {{ project.year }}
          </span>

          <a
            v-if="project.link"
            :href="project.link"
            target="_blank"
            rel="noopener noreferrer"
            class="project-external-link radial-hover"
            aria-label="Projekt in neuem Tab öffnen"
            title="Zum Projekt"
          >
            <span
              v-for="layer in ['base', 'hover']"
              :key="layer"
              class="project-external-link-layer"
              :class="{ 'radial-hover-fill': layer === 'hover' }"
              aria-hidden="true"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path
                  d="M3 13L13 3M3 3H13V13"
                  stroke="currentColor"
                  stroke-width="1.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
            </span>
          </a>
        </div>

        <p v-if="project.description" class="project-description">
          {{ project.description }}
        </p>
      </div>

      <!-- Scroll indicator -->

      <a
        v-if="visibleMedia.length"
        href="#project-content"
        class="scroll-down"
        @click.prevent="scrollToContent"
      >
        <span>Scroll down</span>

        <svg
          width="16"
          height="20"
          viewBox="0 0 16 20"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M8 1V18M2 12L8 18L14 12"
            stroke="currentColor"
            stroke-width="1.5"
          />
        </svg>
      </a>
    </section>

    <!-- Project media -->

    <!-- Project media -->

    <section
      v-if="visibleMedia.length"
      id="project-content"
      class="project-content"
    >
      <div
        v-for="{ block, index } in visibleMedia"
        :id="`project-media-${index}`"
        :key="`${project.slug}-${index}`"
        class="project-media-block"
      >
        <ProjectMediaBlock
          :block="block"
          :project-title="project.title"
          @error="hideMediaBlock(index)"
        />
      </div>
    </section>

    <ProjectMinimap
      v-if="visibleMedia.length"
      :key="`${project.slug}-${visibleMedia.length}`"
      :project="project"
      :page="page"
    />
    <SiteFooter />
  </main>
</template>

<style scoped>
/* =========================
   BASE
   ========================= */

.project-page {
  width: 100%;
  min-height: 100dvh;

  background: var(--color-dark);
  color: var(--color-light);
}

/* =========================
   FIXED NAVIGATION
   ========================= */

.project-page > .project-header {
  position: fixed;

  top: 0;
  left: 0;

  width: 100%;

  background: transparent;

  z-index: var(--z-navigation);

  transition: color var(--duration-fast) var(--ease-smooth);
}

/* =========================
   FULLSCREEN HERO
   ========================= */

.project-hero {
  position: relative;
  isolation: isolate;

  display: flex;
  flex-direction: column;
  justify-content: flex-end;

  width: 100%;
  min-height: 100dvh;

  padding: calc(var(--nav-height) + 24px) var(--page-padding)
    var(--project-hero-bottom-padding);

  gap: 32px;
}

.project-hero-image {
  position: absolute;
  inset: 0;

  z-index: -2;
}

.project-hero-image :deep(img) {
  object-position: var(--project-hero-image-position);
}

.project-hero-overlay {
  position: absolute;
  inset: 0;

  background: linear-gradient(
    to bottom,
    rgba(24, 24, 24, calc(var(--project-hero-shade, 0.65) * 0.35)) 0%,
    transparent 30%,
    rgba(24, 24, 24, calc(var(--project-hero-shade, 0.65) * 0.2)) 50%,
    rgba(24, 24, 24, var(--project-hero-shade, 0.65)) 100%
  );

  z-index: -1;
}

/* =========================
   PROJECT INFORMATION
   ========================= */

.project-hero-content {
  display: flex;
  flex-direction: column;
  align-items: flex-start;

  gap: var(--project-hero-content-gap);

  width: 100%;
}

/* =========================
   PROJECT AWARD
   ========================= */

.project-title-group {
  display: flex;
  flex-direction: column;
  align-items: flex-start;

  gap: 8px;

  width: 100%;
  min-width: 0;
}

.project-award {
  display: flex;
  align-items: center;

  gap: 8px;

  color: #e6c990;

  font-size: clamp(12px, 1.2vw, 15px);
  font-weight: var(--font-weight-medium);
  line-height: 1.3;
}

.project-award svg {
  flex-shrink: 0;
}

.project-award span {
  white-space: pre-line;
}

@media (min-width: 768px) {
  .project-hero.is-dark-hero .project-award {
    color: #73531e;
  }
}

.project-title {
  font-family: var(--font-display);
  font-size: var(--project-title-size);
  font-weight: var(--font-weight-medium);

  line-height: 0.95;
  letter-spacing: -0.03em;

  overflow-wrap: anywhere;
}

.project-description {
  width: 100%;
  max-width: var(--project-description-width);

  font-size: var(--project-description-size);
  line-height: 1.5;

  white-space: pre-line;
}

/* =========================
   PROJECT METADATA
   ========================= */

.project-metadata {
  display: flex;
  flex-wrap: wrap;
  align-items: center;

  gap: var(--project-pill-gap);
}

.project-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;

  padding: var(--project-pill-padding);

  background: color-mix(
    in srgb,
    currentColor var(--project-pill-background-opacity),
    transparent
  );

  backdrop-filter: blur(var(--project-pill-blur));
  -webkit-backdrop-filter: blur(var(--project-pill-blur));

  border: 1px solid
    color-mix(
      in srgb,
      currentColor var(--project-pill-border-opacity),
      transparent
    );

  border-radius: var(--project-pill-radius);

  font-size: var(--project-pill-font-size);
  font-weight: var(--font-weight-medium);
  line-height: 1.25;
}

.project-role-separator {
  white-space: pre;
}

/* =========================
   EXTERNAL PROJECT LINK
   ========================= */

.project-external-link {
  display: grid;
  place-items: center;

  width: var(--project-link-size);
  height: var(--project-link-size);

  flex-shrink: 0;

  border-radius: 50%;

  background: var(--color-light);
  color: var(--color-dark);
}

.project-external-link-layer {
  grid-area: 1 / 1;

  display: grid;
  place-items: center;

  width: 100%;
  height: 100%;

  border-radius: inherit;
}

.project-external-link-layer.radial-hover-fill {
  background: var(--selection-background);
  color: var(--selection-text);
}

/* =========================
   SCROLL INDICATOR
   ========================= */

.scroll-down {
  display: flex;
  flex-direction: column;
  align-items: center;
  align-self: center;

  gap: 8px;

  font-size: 12px;
  font-weight: var(--font-weight-medium);

  transition: opacity var(--duration-fast) var(--ease-smooth);
}

@media (hover: hover) {
  .scroll-down:hover {
    opacity: var(--nav-hover-opacity);
  }
}

/* =========================
   LIGHT HERO / DARK TEXT
   ========================= */

@media (min-width: 768px) {
  .project-hero.is-dark-hero {
    color: var(--color-dark);
    --color-text: var(--color-dark);
  }

  .project-page > .project-header.is-dark-hero {
    color: var(--color-dark);
    --color-text: var(--color-dark);
  }

  .project-hero.is-dark-hero .project-external-link {
    background: var(--color-dark);
    color: var(--color-light);
  }
}
/* =========================
   CENTERED PROJECT CONTENT
   ========================= */

.project-content {
  --side-space: var(--page-padding);

  display: flex;
  flex-direction: column;

  gap: var(--project-media-gap);

  width: min(70vw, calc(100% - var(--side-space) - var(--side-space)));

  max-width: var(--project-media-max-width);

  margin-inline: auto;

  padding-block: var(--project-media-gap);

  scroll-margin-top: var(--nav-height);
}

.project-media-block {
  width: 100%;
  min-width: 0;

  scroll-margin-top: calc(var(--nav-height) + var(--project-media-gap));
}

/* =========================
   DESKTOP MINIMAP SPACE
   ========================= */

@media (min-width: 800px) {
  .project-content {
    --side-space: calc(
      var(--page-padding) + var(--project-minimap-width) +
        var(--project-minimap-gap)
    );
  }
}

/* =========================
   HERO PARALLAX
   ========================= */

@media (min-width: 768px) and (prefers-reduced-motion: no-preference) {
  .project-hero {
    overflow: hidden;
  }

  .project-hero-image {
    transform: translate3d(0, var(--project-parallax-offset, 0px), 0);

    will-change: transform;
  }
}

/* =========================
   MOBILE
   ========================= */

@media (max-width: 767px) {
  .project-page > .project-header {
    border-radius: 0 0 var(--mobile-header-radius) var(--mobile-header-radius);
  }

  .project-hero {
    min-height: 0;

    padding: calc(var(--nav-height) + 12px) 0 0;

    gap: 20px;
  }

  .project-hero-content {
    display: contents;
  }

  .project-title-group,
  .project-metadata,
  .project-description {
    width: calc(100% - var(--page-padding) * 2);

    margin-inline: var(--page-padding);
  }

  .project-title-group {
    order: 0;
  }

  .project-metadata {
    order: 2;

    display: grid;
    grid-template-columns: max-content minmax(0, 1fr);

    align-items: center;
    gap: 8px;
  }

  .project-external-link {
    justify-self: start;
  }

  .project-description {
    order: 3;
  }

  .project-roles {
    display: block;

    grid-column: 1 / -1;
    min-width: 0;

    padding: 0;

    background: transparent;
    border: none;
    border-radius: 0;

    backdrop-filter: none;
    -webkit-backdrop-filter: none;
  }

  .project-roles-content {
    display: flex;
    flex-wrap: wrap;

    gap: 6px;
    min-width: 0;
  }

  .project-role {
    min-width: 0;
    max-width: 100%;

    padding: 5px 10px;

    border: 1px solid color-mix(in srgb, currentColor 30%, transparent);

    border-radius: var(--project-pill-radius);

    font-size: 13px;
    line-height: 1.3;

    overflow-wrap: anywhere;
  }

  .project-role-separator {
    display: none;
  }

  .project-title {
    line-height: 1.05;
  }

  .project-hero-image {
    order: 1;

    position: relative;
    inset: auto;

    z-index: auto;

    width: calc(100% - var(--project-mobile-media-inset) * 2);

    aspect-ratio: var(--project-mobile-hero-ratio);

    margin-inline: auto;

    overflow: hidden;
    border-radius: var(--project-media-radius);
  }

  .project-hero-overlay,
  .scroll-down {
    display: none;
  }

  .project-content {
    width: calc(100% - var(--project-mobile-media-inset) * 2);

    max-width: none;

    padding-top: var(--project-media-gap);
  }
}

@media (prefers-reduced-motion: reduce) {
  .project-header,
  .project-external-link,
  .scroll-down {
    transition: none;
  }
}
</style>
