<script setup lang="ts">
import { projects } from "~/data/projects";
import { readCssNumber } from "~/utils/readCssNumber";

/* =========================
   STATE
   ========================= */

const props = withDefaults(
  defineProps<{
    active?: boolean;
  }>(),
  {
    active: true,
  },
);

type Project = (typeof projects)[number];

const list = ref<HTMLElement | null>(null);
let parallaxQuery: MediaQueryList | null = null;
let parallaxFrame: number | null = null;

let parallaxPointerX = 0;
let parallaxPointerY = 0;

const hoveredProject = shallowRef<Project | null>(null);
const previewProject = shallowRef<Project | null>(null);

const mouseX = ref(0);
const mouseY = ref(0);

let targetX = 0;
let targetY = 0;

let frame: number | null = null;
let lastFrame = 0;
let lastLeave = -Infinity;

let hideTimer: number | null = null;

function clearHideTimer() {
  if (hideTimer !== null) {
    window.clearTimeout(hideTimer);
    hideTimer = null;
  }
}

/* =========================
   DESIGN PARAMETERS
   ========================= */

function readVariable(name: string, fallback: number) {
  return readCssNumber(list.value, name, fallback);
}

/* =========================
   SMOOTH MOUSE MOVEMENT
   ========================= */

function animate(time: number) {
  const delta = Math.min(time - lastFrame, 64);
  lastFrame = time;

  const smoothing = Math.max(1, readVariable("--list-preview-smoothing", 90));

  const differenceX = targetX - mouseX.value;
  const differenceY = targetY - mouseY.value;

  if (Math.abs(differenceX) < 0.5 && Math.abs(differenceY) < 0.5) {
    mouseX.value = targetX;
    mouseY.value = targetY;

    frame = null;
    return;
  }

  const factor = 1 - Math.exp(-delta / smoothing);

  mouseX.value += differenceX * factor;
  mouseY.value += differenceY * factor;

  frame = requestAnimationFrame(animate);
}

function startAnimation() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    stopAnimation();

    mouseX.value = targetX;
    mouseY.value = targetY;

    return;
  }

  if (frame !== null) return;

  lastFrame = performance.now();
  frame = requestAnimationFrame(animate);
}

function stopAnimation() {
  if (frame !== null) {
    cancelAnimationFrame(frame);
    frame = null;
  }
}

/* =========================
   TITLE PARALLAX
   ========================= */

function updateParallax() {
  parallaxFrame = null;

  const element = list.value;

  if (!props.active || !element) return;
  if (!parallaxQuery?.matches) return;

  const x = (parallaxPointerX / window.innerWidth) * 2 - 1;
  const y = (parallaxPointerY / window.innerHeight) * 2 - 1;

  const radius = Math.max(1, readVariable("--list-magnet-radius", 140));

  const maxShift = Math.max(0, readVariable("--list-magnet-shift", 3));

  // Read all title positions before updating styles.

  const titles = Array.from(
    element.querySelectorAll<HTMLElement>(".project-link"),
  ).map((link) => ({
    link,
    rect: link.getBoundingClientRect(),
  }));

  /* Global movement */

  element.style.setProperty("--list-parallax-x", String(x));
  element.style.setProperty("--list-parallax-y", String(y));

  /* Local magnetic attraction */

  for (const { link, rect } of titles) {
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const dx = parallaxPointerX - centerX;
    const dy = parallaxPointerY - centerY;

    const distance = Math.hypot(dx, dy);

    const proximity = Math.hypot(
      Math.max(rect.left - parallaxPointerX, 0, parallaxPointerX - rect.right),
      Math.max(rect.top - parallaxPointerY, 0, parallaxPointerY - rect.bottom),
    );

    const influence = Math.max(0, 1 - proximity / radius) ** 2;

    const shift = Math.min(distance, maxShift) * influence;

    const magnetX = distance > 0 ? (dx / distance) * shift : 0;

    const magnetY = distance > 0 ? (dy / distance) * shift : 0;

    link.style.setProperty("--list-magnet-x", `${magnetX}px`);
    link.style.setProperty("--list-magnet-y", `${magnetY}px`);
  }
}

function onParallaxMove(event: PointerEvent) {
  if (!props.active || !list.value) return;
  if (event.pointerType !== "mouse") return;
  if (!parallaxQuery?.matches) return;

  parallaxPointerX = event.clientX;
  parallaxPointerY = event.clientY;

  if (parallaxFrame === null) {
    parallaxFrame = requestAnimationFrame(updateParallax);
  }
}

function resetParallax() {
  if (parallaxFrame !== null) {
    cancelAnimationFrame(parallaxFrame);
    parallaxFrame = null;
  }

  const element = list.value;

  if (!element) return;

  element.style.setProperty("--list-parallax-x", "0");
  element.style.setProperty("--list-parallax-y", "0");

  element.querySelectorAll<HTMLElement>(".project-link").forEach((link) => {
    link.style.removeProperty("--list-magnet-x");
    link.style.removeProperty("--list-magnet-y");
  });
}

/* =========================
   HOVER INTERACTION
   ========================= */

function onProjectEnter(project: Project, event: PointerEvent) {
  if (!props.active) return;
  if (event.pointerType !== "mouse") return;

  if (!window.matchMedia("(min-width: 768px) and (hover: hover)").matches) {
    return;
  }

  clearHideTimer();
  targetX = event.clientX;
  targetY = event.clientY;

  // Start directly at the cursor after a longer pause.
  if (!previewProject.value || performance.now() - lastLeave > 200) {
    mouseX.value = targetX;
    mouseY.value = targetY;
  }

  previewProject.value = project;
  hoveredProject.value = project;

  startAnimation();
}

function onProjectMove(event: PointerEvent) {
  if (!hoveredProject.value) return;

  targetX = event.clientX;
  targetY = event.clientY;

  startAnimation();
}

function onProjectLeave() {
  clearHideTimer();

  lastLeave = performance.now();

  const delay = readVariable("--list-preview-hide-delay", 180);

  hideTimer = window.setTimeout(() => {
    hoveredProject.value = null;
    hideTimer = null;
  }, delay);
}

onMounted(() => {
  parallaxQuery = window.matchMedia(
    "(min-width: 768px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
  );

  parallaxQuery.addEventListener("change", resetParallax);
});

watch(
  () => props.active,
  (active) => {
    if (!active) {
      resetParallax();
      clearHideTimer();

      hoveredProject.value = null;
      previewProject.value = null;

      stopAnimation();
    }
  },
);

onBeforeUnmount(() => {
  clearHideTimer();
  stopAnimation();
  resetParallax();

  parallaxQuery?.removeEventListener("change", resetParallax);
});
</script>

<template>
  <section
    ref="list"
    class="project-list"
    aria-label="Alle Projekte"
    @pointermove="onParallaxMove"
    @pointerleave="resetParallax"
  >
    <div class="project-list-inner" @pointermove="onProjectMove">
      <NuxtLink
        v-for="project in projects"
        :key="project.slug"
        :to="`/projects/${project.slug}`"
        class="project-link"
        :class="{
          'is-hovered': hoveredProject?.slug === project.slug,
        }"
        :prefetch="false"
        @pointerenter="onProjectEnter(project, $event)"
        @pointerleave="onProjectLeave"
      >
        <span class="project-title-base">
          {{ project.title }}
        </span>

        <span class="project-title-overlay" aria-hidden="true">
          {{ project.title }}
        </span>
      </NuxtLink>
    </div>

    <!-- Mouse-following thumbnail -->
    <div
      class="list-preview"
      :class="{ 'is-visible': hoveredProject !== null }"
      :style="{
        transform: `translate3d(${mouseX}px, ${mouseY}px, 0)
      translate(-50%, -50%)`,
      }"
      aria-hidden="true"
    >
      <Transition name="preview-image">
        <div
          v-if="previewProject"
          :key="previewProject.slug"
          class="list-preview-image"
        >
          <ProjectThumbnail
            :src="previewProject.thumbnail"
            :placeholder="previewProject.placeholder"
            sizes="clamp(150px, 17.5vw, 295px)"
          />
        </div>
      </Transition>
    </div>
  </section>
</template>

<style scoped>
/* =========================
   BASE LAYOUT
   ========================= */

.project-list {
  position: relative;
  isolation: isolate;

  display: flex;

  width: 100%;
  height: 100%;
  min-height: 0;

  padding: var(--page-padding);

  overflow-y: auto;
}

.project-list-inner {
  display: flex;
  flex-wrap: wrap;

  justify-content: center;
  align-items: center;

  column-gap: var(--list-column-gap);
  row-gap: var(--list-row-gap);

  width: 100%;
  max-width: var(--list-max-width);

  margin: auto;
}

/* =========================
   PROJECT TITLES
   ========================= */

.project-link {
  position: relative;

  font-family: var(--font-display);
  font-size: var(--font-size-project-list);
  font-weight: var(--list-font-weight);
  line-height: var(--list-line-height);

  letter-spacing: -0.03em;
}

.project-title-base {
  position: relative;
  z-index: 1;

  display: block;
}

.project-title-overlay {
  position: absolute;
  inset: 0;

  z-index: 3;

  pointer-events: none;
  opacity: 0;

  transition: opacity var(--list-text-hover-duration) ease-in-out;
}

.project-link.is-hovered .project-title-overlay {
  opacity: 1;
}

/* =========================
   THUMBNAIL PREVIEW
   ========================= */

.list-preview {
  position: fixed;

  top: 0;
  left: 0;

  z-index: 2;

  width: var(--list-preview-width);
  aspect-ratio: var(--list-preview-ratio);

  border-radius: var(--list-preview-radius);
  overflow: hidden;

  pointer-events: none;
  opacity: 0;

  transition: opacity var(--list-preview-duration) var(--ease-smooth);

  will-change: transform, opacity;
}

.list-preview.is-visible {
  opacity: var(--list-preview-opacity);
}

.list-preview-image {
  position: absolute;
  inset: 0;
}

/* =========================
   THUMBNAIL CROSSFADE
   ========================= */

.preview-image-enter-active {
  z-index: 1;

  transition: opacity var(--list-preview-image-duration) ease-in-out;
}

.preview-image-leave-active {
  z-index: 0;

  transition: opacity 1ms linear var(--list-preview-image-duration);
}

.preview-image-enter-from,
.preview-image-leave-to {
  opacity: 0;
}

/* =========================
   TITLE PARALLAX
   ========================= */

@media (min-width: 768px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) {
  .project-list {
    --list-parallax-x: 0;
    --list-parallax-y: 0;
  }

  .project-title-base,
  .project-title-overlay {
    transform: translate3d(
      calc(
        var(--list-parallax-x) * var(--list-parallax-shift) +
          var(--list-magnet-x, 0px)
      ),
      calc(
        var(--list-parallax-y) * var(--list-parallax-shift) +
          var(--list-magnet-y, 0px)
      ),
      0
    );
  }

  .project-title-base {
    transition: transform var(--list-parallax-duration) var(--ease-smooth);
  }

  .project-title-overlay {
    transition:
      opacity var(--list-text-hover-duration) ease-in-out,
      transform var(--list-parallax-duration) var(--ease-smooth);
  }
}

/* =========================
   MOBILE
   ========================= */

@media (max-width: 767px) {
  .project-list {
    padding: calc(var(--nav-height) + 24px) var(--page-padding) 24px;
  }

  .project-list-inner {
    flex-direction: column;
    flex-wrap: nowrap;

    gap: var(--list-row-gap);

    text-align: center;
  }

  .list-preview {
    display: none;
  }
}

@media (hover: none) {
  .list-preview {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .list-preview,
  .project-title-overlay,
  .preview-image-enter-active,
  .preview-image-leave-active {
    transition: none;
  }
}
</style>
