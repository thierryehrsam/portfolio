<script setup lang="ts">
import { projects } from "~/data/projects";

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
  if (!list.value) return fallback;

  const value = parseFloat(getComputedStyle(list.value).getPropertyValue(name));

  return Number.isFinite(value) ? value : fallback;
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

watch(
  () => props.active,
  (active) => {
    if (!active) {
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
});
</script>

<template>
  <section ref="list" class="project-list" aria-label="Alle Projekte">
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
