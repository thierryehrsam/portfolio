<script setup lang="ts">
import { readCssNumber } from "~/utils/readCssNumber";

/* =========================
   GLOBAL SEO
   ========================= */

const config = useRuntimeConfig();

useSeoMeta({
  robots: () =>
    String(config.public.siteIndexable) === "true"
      ? "index, follow"
      : "noindex, nofollow",

  ogSiteName: "Thierry Ehrsam",
  ogLocale: "de_CH",
});

type LoaderPhase = "waiting" | "revealing" | "done";

const INTRO_KEY = "portfolio-intro-seen";

useHead({
  script: [
    {
      key: "portfolio-intro-bootstrap",
      tagPosition: "head",
      innerHTML: `
        try {
          if (
            window.location.pathname === "/" &&
sessionStorage.getItem(${JSON.stringify(INTRO_KEY)}) !== "1" &&            !window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ) {
            document.documentElement.dataset.portfolioIntro = "first";
          }
        } catch {}
      `,
    },
  ],
});

/* =========================
   STATE
   ========================= */

const nuxtApp = useNuxtApp();
const initialPath = useRoute().path;

const content = ref<HTMLElement | null>(null);

const phase = ref<LoaderPhase>("waiting");

const mounted = ref(false);
const playIntro = ref(false);

let startedAt = 0;

let waitTimer: number | null = null;
let revealTimer: number | null = null;

let removeHydrationHook: (() => void) | undefined;

let disposed = false;

/* =========================
   DESIGN PARAMETERS
   ========================= */

function readVariable(name: string, fallback: number) {
  return readCssNumber(document.documentElement, name, fallback);
}

function clearTimers() {
  if (waitTimer !== null) {
    window.clearTimeout(waitTimer);
    waitTimer = null;
  }

  if (revealTimer !== null) {
    window.clearTimeout(revealTimer);
    revealTimer = null;
  }
}

/* =========================
   LOADER LIFECYCLE
   ========================= */

function finishLoader() {
  if (disposed || phase.value === "done") return;

  clearTimers();

  removeHydrationHook?.();
  removeHydrationHook = undefined;

  // Remember the initial visit for this browser session.
  try {
    sessionStorage.setItem(INTRO_KEY, "1");
  } catch {
    // Storage may be unavailable.
  }

  delete document.documentElement.dataset.portfolioIntro;
  phase.value = "done";
}

function revealPage() {
  if (phase.value !== "waiting" || disposed) return;

  clearTimers();

  const elapsed = performance.now() - startedAt;

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  if (reducedMotion) {
    finishLoader();
    return;
  }

  if (playIntro.value) {
    const minDisplay = readVariable("--loader-min-display", 300);
    const remaining = Math.max(0, minDisplay - elapsed);

    if (remaining > 0) {
      waitTimer = window.setTimeout(revealPage, remaining);
      return;
    }
  } else {
    const loader = document.querySelector<HTMLElement>(".site-loader");

    if (!loader || getComputedStyle(loader).visibility !== "visible") {
      finishLoader();
      return;
    }
  }

  phase.value = "revealing";

  const duration = playIntro.value
    ? readVariable("--loader-reveal-duration", 950)
    : readVariable("--loader-quick-duration", 180);

  revealTimer = window.setTimeout(finishLoader, duration + 60);
}

/* =========================
   INITIAL VIEWPORT IMAGES
   ========================= */

function getCriticalImages() {
  if (!content.value) return [];

  const images = Array.from(
    content.value.querySelectorAll<HTMLImageElement>(
      ".gallery img, .project-hero-image img, .about-portrait img",
    ),
  );

  return images.filter((image) => {
    const rect = image.getBoundingClientRect();
    const style = getComputedStyle(image);

    return (
      style.visibility !== "hidden" &&
      rect.width > 0 &&
      rect.height > 0 &&
      rect.right > 0 &&
      rect.bottom > 0 &&
      rect.left < window.innerWidth &&
      rect.top < window.innerHeight
    );
  });
}

async function waitForImage(image: HTMLImageElement) {
  if (image.loading === "lazy") {
    image.loading = "eager";
  }

  try {
    await image.decode();
  } catch {
    // Failed images must not block the loader.
  }
}

/* =========================
   CRITICAL ASSETS
   ========================= */

async function waitForAssets() {
  await nextTick();

  if (disposed || phase.value !== "waiting") return;

  clearTimers();

  const elapsed = performance.now() - startedAt;

  const maxWait = readVariable("--loader-max-wait", 3000);

  const remaining = Math.max(0, maxWait - elapsed);

  if (remaining === 0) {
    revealPage();
    return;
  }

  waitTimer = window.setTimeout(revealPage, remaining);

  const images = getCriticalImages();

  const tasks = [
    ...images.map(waitForImage),

    ...(document.fonts ? [document.fonts.ready] : []),
  ];

  await Promise.allSettled(tasks);

  revealPage();
}

/* =========================
   INITIAL DOCUMENT LOAD
   ========================= */

onMounted(() => {
  let alreadySeen = false;

  try {
    alreadySeen = sessionStorage.getItem(INTRO_KEY) === "1";
  } catch {
    // Storage may be unavailable.
  }

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  playIntro.value = initialPath === "/" && !alreadySeen && !reducedMotion;

  const firstPaint = performance.getEntriesByName("first-contentful-paint")[0];

  startedAt = firstPaint?.startTime ?? performance.now();

  const failsafe = readVariable("--loader-failsafe", 6000);

  const elapsed = performance.now() - startedAt;

  if (elapsed >= failsafe) {
    finishLoader();
    return;
  }

  mounted.value = true;

  waitTimer = window.setTimeout(finishLoader, Math.max(0, failsafe - elapsed));

  if (nuxtApp.isHydrating) {
    removeHydrationHook = nuxtApp.hook("app:suspense:resolve", () => {
      removeHydrationHook?.();
      removeHydrationHook = undefined;

      void waitForAssets();
    });
  } else {
    void waitForAssets();
  }
});

onBeforeUnmount(() => {
  disposed = true;

  clearTimers();

  removeHydrationHook?.();
  delete document.documentElement.dataset.portfolioIntro;
});
</script>

<template>
  <div
    ref="content"
    class="app-content"
    :class="{
      'is-intro-reveal': phase === 'revealing' && playIntro,
    }"
    :inert="mounted && phase !== 'done'"
  >
    <NuxtPage />
  </div>

  <SiteLoader
    v-if="phase !== 'done'"
    :revealing="phase === 'revealing'"
    :intro="playIntro"
    :controlled="mounted"
    :show-wordmark="initialPath === '/'"
    @finished="finishLoader"
  />
</template>

<style scoped>
.app-content {
  width: 100%;
  min-height: 100dvh;
}

/* =========================
   DESKTOP GALLERY UNFOLDING
   ========================= */

@media (min-width: 768px) and (prefers-reduced-motion: no-preference) {
  .app-content.is-intro-reveal :deep(.gallery-card:not(.is-distant)) {
    --intro-scale: var(--loader-gallery-scale);
    --intro-ease: var(--loader-gallery-ease);

    --intro-delay: min(
      calc(
        var(--loader-gallery-start) + var(--intro-distance, 0) *
          var(--loader-card-stagger)
      ),
      calc(var(--loader-reveal-duration) * 0.4)
    );

    animation: intro-gallery-flight
      calc(var(--loader-reveal-duration) - var(--intro-delay)) var(--intro-ease)
      var(--intro-delay) both;
  }

  /* Larger center project */

  .app-content.is-intro-reveal :deep(.gallery-card.is-intro-center) {
    --intro-scale: var(--loader-center-scale);
    --intro-ease: var(--loader-center-ease);
  }
}

/* Combined flight and unfolding */

@keyframes intro-gallery-flight {
  from {
    transform: translate(-50%, -50%)
      translateX(
        calc(var(--offset) * var(--card-step) * var(--loader-gallery-spread))
      )
      translateY(var(--loader-center-distance)) scale(var(--intro-scale));
  }

  to {
    transform: translate(-50%, -50%)
      translateX(calc(var(--offset) * var(--card-step))) translateY(0) scale(1);
  }
}

/* =========================
   MOBILE GALLERY REVEAL
   ========================= */

@media (max-width: 767px) and (prefers-reduced-motion: no-preference) {
  .app-content.is-intro-reveal :deep(.mobile-card:nth-child(-n + 3)) {
    --intro-delay: min(
      calc(
        var(--loader-gallery-start) + var(--intro-mobile-index, 0) *
          var(--loader-card-stagger)
      ),
      calc(var(--loader-reveal-duration) * 0.45)
    );

    animation: intro-mobile-card
      calc(var(--loader-reveal-duration) - var(--intro-delay))
      var(--loader-gallery-ease) var(--intro-delay) both;
  }

  .app-content.is-intro-reveal :deep(.mobile-card:nth-child(2)) {
    --intro-mobile-index: 1;
  }

  .app-content.is-intro-reveal :deep(.mobile-card:nth-child(3)) {
    --intro-mobile-index: 2;
  }
}

@keyframes intro-mobile-card {
  from {
    opacity: 0;
    transform: translateY(var(--loader-mobile-distance));
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* =========================
   HEADER AND FOOTER REVEAL
   ========================= */

@media (prefers-reduced-motion: no-preference) {
  .app-content.is-intro-reveal :deep(.home-header) {
    --intro-nav-delay: var(--loader-header-delay);
  }

  .app-content.is-intro-reveal :deep(.home-footer) {
    --intro-nav-delay: var(--loader-footer-delay);
  }

  .app-content.is-intro-reveal :deep(.home-header),
  .app-content.is-intro-reveal :deep(.home-footer) {
    --intro-delay: min(
      var(--intro-nav-delay),
      calc(var(--loader-reveal-duration) * 0.6)
    );

    animation: intro-navigation
      calc(var(--loader-reveal-duration) - var(--intro-delay))
      var(--loader-ease) var(--intro-delay) both;
  }
}

@keyframes intro-navigation {
  from {
    opacity: 0;
  }

  to {
    opacity: 1;
  }
}
</style>
