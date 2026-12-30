<script setup lang="ts">
import { readCssNumber } from "~/utils/readCssNumber";
type View = "gallery" | "list";

type MotionPose = {
  transform: string;
  opacity: number;
};

/* =========================
   STATE
   ========================= */

const view = useState<View>("portfolio-view", () => "gallery");

const galleryLayer = ref<HTMLElement | null>(null);
const listLayer = ref<HTMLElement | null>(null);

const isSwitching = ref(false);

let animations: Animation[] = [];
let animationVersion = 0;
let disposed = false;

/* =========================
   DESIGN PARAMETERS
   ========================= */

function readVariable(name: string, fallback: number) {
  return readCssNumber(galleryLayer.value, name, fallback);
}

/* =========================
   ANIMATION HELPERS
   ========================= */

function createTrack(
  from: Keyframe,
  to: Keyframe,
  start: number,
  end: number,
  easing: string,
): Keyframe[] {
  return [
    {
      ...from,
      offset: 0,
      easing: start === 0 ? easing : "linear",
    },

    ...(start > 0
      ? [
          {
            ...from,
            offset: start,
            easing,
          },
        ]
      : []),

    {
      ...to,
      offset: end,
    },

    ...(end < 1
      ? [
          {
            ...to,
            offset: 1,
          },
        ]
      : []),
  ];
}

function createKeyframes(
  from: MotionPose,
  to: MotionPose,
  start: number,
  end: number,
  easing: string,
): Keyframe[] {
  const span = end - start;

  const fadePortion = Math.min(
    0.9,
    Math.max(0.1, readVariable("--view-switch-fade-portion", 0.6)),
  );

  const entering = to.opacity > from.opacity;

  const fadeStart = start + span * (entering ? 0.08 : 0.92 - fadePortion);

  const fadeEnd = start + span * (entering ? 0.08 + fadePortion : 0.92);

  const movement = createTrack(
    { transform: from.transform },
    { transform: to.transform },
    start,
    end,
    easing,
  );

  const fade = createTrack(
    { opacity: from.opacity },
    { opacity: to.opacity },
    fadeStart,
    fadeEnd,
    "ease-in-out",
  );

  const blur = Math.max(0, readVariable("--view-switch-blur", 0));

  const focus =
    blur > 0
      ? createTrack(
          {
            filter: entering ? `blur(${blur}px)` : "blur(0px)",
          },
          {
            filter: entering ? "blur(0px)" : `blur(${blur}px)`,
          },
          fadeStart,
          fadeEnd,
          "ease-in-out",
        )
      : [];

  return [...movement, ...fade, ...focus].sort(
    (a, b) => Number(a.offset) - Number(b.offset),
  );
}

function clearAnimations() {
  animationVersion++;

  for (const animation of animations) {
    animation.cancel();
  }

  animations = [];
}

function finishSwitch() {
  isSwitching.value = false;
  clearAnimations();
}

/* =========================
   CREATE ANIMATIONS
   ========================= */

function prepareAnimations(from: View) {
  const gallery = galleryLayer.value;
  const list = listLayer.value;

  if (!gallery || !list) return;

  const duration = Math.max(1, readVariable("--view-switch-duration", 650));

  const galleryScale = readVariable("--view-switch-gallery-scale", 0.15);

  const titleScale = readVariable("--view-switch-title-scale", 2);

  const mobile = window.matchMedia("(max-width: 767px)").matches;

  const distance = readVariable(
    mobile ? "--view-switch-mobile-distance" : "--view-switch-distance",
    mobile ? 90 : 180,
  );

  const stagger = Math.max(0, readVariable("--view-switch-stagger", 15));

  const easing =
    getComputedStyle(gallery).getPropertyValue("--view-switch-ease").trim() ||
    "ease-in-out";

  const initialTime = from === "gallery" ? 0 : duration;

  function addAnimation(element: HTMLElement, keyframes: Keyframe[]) {
    const effect = new KeyframeEffect(element, keyframes, {
      duration,
      fill: "both",
    });

    const animation = new Animation(effect, document.timeline);

    animation.currentTime = initialTime;

    animations.push(animation);
  }

  /* Gallery collapses towards the center */

  addAnimation(
    gallery,
    createKeyframes(
      {
        transform: "scale(1)",
        opacity: 1,
      },
      {
        transform: `scale(${galleryScale})`,
        opacity: 0,
      },
      0,
      0.82,
      easing,
    ),
  );

  /* Project titles move in from different directions */

  const links = Array.from(list.querySelectorAll<HTMLElement>(".project-link"));

  const bounds = list.getBoundingClientRect();

  const centerX = bounds.left + bounds.width / 2;
  const centerY = bounds.top + bounds.height / 2;

  const maxStagger = Math.min(
    Math.max(0, links.length - 1) * stagger,
    duration * 0.18,
  );

  const step = maxStagger / Math.max(1, links.length - 1);

  links.forEach((link, index) => {
    const rect = link.getBoundingClientRect();

    let x = rect.left + rect.width / 2 - centerX;
    let y = rect.top + rect.height / 2 - centerY;

    // Additional horizontal movement on mobile.
    if (mobile) {
      x += index % 2 === 0 ? -120 : 120;
    }

    // Titles directly in the center need a direction too.
    if (Math.hypot(x, y) < 12) {
      x = index % 2 === 0 ? -1 : 1;
      y = -1;
    }

    const length = Math.hypot(x, y);

    const offsetX = (x / length) * distance;
    const offsetY = (y / length) * distance;

    const delay = (index * step) / duration;

    addAnimation(
      link,
      createKeyframes(
        {
          transform: `
            translate3d(${offsetX}px, ${offsetY}px, 0)
            scale(${titleScale})
          `,
          opacity: 0,
        },
        {
          transform: "translate3d(0, 0, 0) scale(1)",
          opacity: 1,
        },
        0.08 + delay,
        1 - maxStagger / duration + delay,
        easing,
      ),
    );
  });
}

/* =========================
   PLAY / REVERSE
   ========================= */

async function playAnimations(target: View) {
  const version = ++animationVersion;

  const direction = target === "list" ? 1 : -1;
  const batch = [...animations];

  try {
    for (const animation of batch) {
      animation.updatePlaybackRate(direction);
      animation.play();
    }

    // Wait until the new playback direction is synchronized.
    await Promise.all(batch.map((animation) => animation.ready));

    if (version !== animationVersion || disposed) return;

    await Promise.all(batch.map((animation) => animation.finished));

    if (version !== animationVersion || disposed) return;

    finishSwitch();
  } catch {
    if (version === animationVersion && !disposed) {
      finishSwitch();
    }
  }
}

/* =========================
   SWITCH VIEW
   ========================= */

async function switchView(nextView: View) {
  if (nextView === view.value) return;

  const previousView = view.value;

  view.value = nextView;

  if (
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    typeof Animation === "undefined" ||
    typeof KeyframeEffect === "undefined"
  ) {
    finishSwitch();
    return;
  }

  // Reverse an existing animation.
  if (animations.length) {
    playAnimations(nextView);
    return;
  }

  // Wait for an animation that is currently being prepared.
  if (isSwitching.value) return;

  isSwitching.value = true;

  await nextTick();

  if (disposed) return;

  if (view.value === previousView) {
    finishSwitch();
    return;
  }

  try {
    prepareAnimations(previousView);

    if (!animations.length) {
      finishSwitch();
      return;
    }

    playAnimations(view.value);
  } catch {
    finishSwitch();
  }
}

onBeforeUnmount(() => {
  disposed = true;
  clearAnimations();
});

usePortfolioSeo({
  description:
    "Thierry Ehrsam: Multimedia Production, Film und Live Communication.",
});
usePortfolioSchema("website");
</script>

<template>
  <main class="home">
    <SiteHeader
      class="home-header glass-header-mobile"
      @show-gallery="switchView('gallery')"
    />
    <div class="home-content" :class="{ 'is-switching': isSwitching }">
      <!-- GALLERY LAYER -->

      <div
        ref="galleryLayer"
        class="view-layer gallery-layer"
        :class="{
          'is-inactive': view !== 'gallery' && !isSwitching,
        }"
        :inert="view !== 'gallery' || isSwitching"
        :aria-hidden="view !== 'gallery' || isSwitching"
      >
        <GalleryView />
      </div>

      <!-- PROJECT LIST LAYER -->

      <div
        ref="listLayer"
        class="view-layer list-layer"
        :class="{
          'is-inactive': view !== 'list' && !isSwitching,
        }"
        :inert="view !== 'list' || isSwitching"
        :aria-hidden="view !== 'list' || isSwitching"
      >
        <ProjectList :active="view === 'list' && !isSwitching" />
      </div>
    </div>

    <SiteFooter home class="home-footer">
      <ViewSwitch :model-value="view" @update:model-value="switchView" />
    </SiteFooter>
  </main>
</template>

<style scoped>
/* =========================
   BASE LAYOUT
   ========================= */

.home {
  display: grid;

  grid-template-columns: minmax(0, 1fr);

  grid-template-rows:
    var(--nav-height)
    minmax(0, 1fr)
    var(--footer-height);

  width: 100%;
  height: 100dvh;
}

.home-content {
  position: relative;

  width: 100%;
  height: 100%;

  min-width: 0;
  min-height: 0;
}

/* =========================
   ANIMATED VIEW LAYERS
   ========================= */

.view-layer {
  position: absolute;
  inset: 0;

  width: 100%;
  height: 100%;

  min-width: 0;
  min-height: 0;

  transform-origin: center center;
}

.view-layer.is-inactive {
  visibility: hidden;
  pointer-events: none;
}

.home-content.is-switching {
  overflow: clip;
}

.home-content.is-switching .view-layer {
  pointer-events: none;
}

.home-content.is-switching :deep(.project-list) {
  overflow: hidden;
}

/* =========================
   MOBILE
   ========================= */

@media (max-width: 767px) {
  .home {
    grid-template-rows:
      minmax(0, 1fr)
      var(--footer-height);
  }

  .home-header {
    grid-area: 1 / 1;
    align-self: start;

    border-radius: 0 0 var(--mobile-header-radius) var(--mobile-header-radius);

    background: transparent;
  }

  .home-content {
    grid-area: 1 / 1;
  }
}
</style>
