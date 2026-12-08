<script setup lang="ts">
import type { Project } from "~/data/projects";

const props = defineProps<{
  project: Project;
  page: HTMLElement | null;
}>();

/* =========================
   TYPES
   ========================= */

type MinimapTile = {
  id: string;
  src: string;
  label: string;
  isVideo: boolean;
  top: number;
  left: number;
  width: number;
  height: number;
};

/* =========================
   STATE
   ========================= */

const rail = ref<HTMLElement | null>(null);

const tiles = ref<MinimapTile[]>([]);

const mapHeight = ref(0);
const pageHeight = ref(0);
const viewportHeight = ref(0);
const scrollOffset = ref(0);

const isDragging = ref(false);
const hasPassedHero = ref(false);

let pageTop = 0;

let observer: ResizeObserver | undefined;
let animationFrame = 0;
let needsMeasure = true;

/* =========================
   COMPUTED VALUES
   ========================= */

const maxScroll = computed(() =>
  Math.max(0, pageHeight.value - viewportHeight.value),
);

const isReady = computed(
  () => mapHeight.value > 0 && maxScroll.value > 0 && tiles.value.length > 0,
);

const isVisible = computed(() => isReady.value && hasPassedHero.value);

const viewportStyle = computed(() => {
  const height = pageHeight.value || 1;

  return {
    top: `${(scrollOffset.value / height) * 100}%`,
    height: `${Math.min(100, (viewportHeight.value / height) * 100)}%`,
  };
});

const scrollProgress = computed(() =>
  maxScroll.value > 0
    ? Math.round((scrollOffset.value / maxScroll.value) * 100)
    : 0,
);

/* =========================
   MEASURE PAGE LAYOUT
   ========================= */

function measureLayout() {
  if (!props.page || !rail.value) return;

  const contentElement =
    props.page.querySelector<HTMLElement>(".project-content");

  if (!contentElement) {
    mapHeight.value = 0;
    return;
  }

  const pageRect = props.page.getBoundingClientRect();

  const contentRect = contentElement.getBoundingClientRect();

  const availableHeight = rail.value.clientHeight;

  const availableWidth = rail.value.clientWidth;

  if (
    !availableHeight ||
    !availableWidth ||
    !pageRect.width ||
    !contentRect.height
  ) {
    mapHeight.value = 0;
    return;
  }

  const navHeight =
    parseFloat(getComputedStyle(props.page).getPropertyValue("--nav-height")) ||
    100;

  // Only measure the media area below the hero.

  pageTop = contentRect.top + window.scrollY - navHeight;

  pageHeight.value = pageRect.bottom - contentRect.top;
  viewportHeight.value = document.documentElement.clientHeight - navHeight;

  // Scale media area to minimap size.

  const naturalHeight = pageHeight.value * (availableWidth / pageRect.width);
  mapHeight.value = Math.min(availableHeight, naturalHeight);

  const newTiles: MinimapTile[] = [];

  function addTile(
    element: HTMLElement,
    id: string,
    src: string,
    label: string,
    isVideo = false,
  ) {
    const rect = element.getBoundingClientRect();

    if (!rect.width || !rect.height) return;

    newTiles.push({
      id,
      src,
      label,
      isVideo,

      top: ((rect.top - contentRect.top) / pageHeight.value) * 100,
      left: ((rect.left - pageRect.left) / pageRect.width) * 100,

      width: (rect.width / pageRect.width) * 100,

      height: (rect.height / pageHeight.value) * 100,
    });
  }

  /* Project media */

  props.project.content.forEach((block, index) => {
    const id = `project-media-${index}`;

    const element = document.getElementById(id);

    if (!element) return;

    if (block.type === "image") {
      addTile(element, id, block.src, block.alt || `Bild ${index + 1}`);
    }

    if (block.type === "youtube") {
      const thumbnail = `https://i.ytimg.com/vi/${encodeURIComponent(
        block.videoId,
      )}/hqdefault.jpg`;

      addTile(element, id, thumbnail, `YouTube-Video ${index + 1}`, true);
    }
  });

  tiles.value = newTiles;
}

/* =========================
   SCROLL SYNCHRONISATION
   ========================= */

function syncScroll() {
  hasPassedHero.value = window.scrollY >= pageTop - 1;

  scrollOffset.value = Math.max(
    0,
    Math.min(window.scrollY - pageTop, maxScroll.value),
  );
}

function queueUpdate(measure = false) {
  if (measure) needsMeasure = true;

  if (animationFrame) return;

  animationFrame = requestAnimationFrame(() => {
    animationFrame = 0;

    if (needsMeasure) {
      needsMeasure = false;
      measureLayout();
    }

    syncScroll();
  });
}

const onScroll = () => queueUpdate();
const onResize = () => queueUpdate(true);

/* =========================
   SCROLL NAVIGATION
   ========================= */

function scrollToOffset(offset: number, smooth = false) {
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  const target = Math.max(0, Math.min(offset, maxScroll.value));

  window.scrollTo({
    top: pageTop + target,

    behavior: smooth && !reducedMotion ? "smooth" : "instant",
  });
}

function goToTile(tile: MinimapTile) {
  const element = document.getElementById(tile.id);

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  element?.scrollIntoView({
    behavior: reducedMotion ? "instant" : "smooth",

    block: "start",
  });
}

/* =========================
   DRAGGING
   ========================= */

let dragStartY = 0;
let dragStartScroll = 0;
let activePointer: number | null = null;

function startDrag(event: PointerEvent) {
  if (event.button !== 0 || activePointer !== null || !isReady.value) return;

  event.preventDefault();

  const target = event.currentTarget as HTMLElement;

  activePointer = event.pointerId;

  dragStartY = event.clientY;
  dragStartScroll = window.scrollY - pageTop;

  isDragging.value = true;

  target.focus({
    preventScroll: true,
  });

  target.setPointerCapture(event.pointerId);
}

function moveDrag(event: PointerEvent) {
  if (!isDragging.value || activePointer !== event.pointerId) return;

  const delta = event.clientY - dragStartY;

  const scale = pageHeight.value / mapHeight.value;

  scrollToOffset(dragStartScroll + delta * scale);
}

function endDrag(event: PointerEvent) {
  if (activePointer !== event.pointerId) return;

  activePointer = null;
  isDragging.value = false;

  const target = event.currentTarget as HTMLElement;

  if (target.hasPointerCapture(event.pointerId)) {
    target.releasePointerCapture(event.pointerId);
  }
}

/* =========================
   KEYBOARD NAVIGATION
   ========================= */

function handleKeydown(event: KeyboardEvent) {
  let target = scrollOffset.value;

  switch (event.key) {
    case "ArrowDown":
      target += 80;
      break;

    case "ArrowUp":
      target -= 80;
      break;

    case "PageDown":
      target += viewportHeight.value * 0.85;
      break;

    case "PageUp":
      target -= viewportHeight.value * 0.85;
      break;

    case "Home":
      target = 0;
      break;

    case "End":
      target = maxScroll.value;
      break;

    default:
      return;
  }

  event.preventDefault();

  scrollToOffset(target, true);
}

/* =========================
   IMAGE FALLBACK
   ========================= */

function hideFailedThumbnail(event: Event) {
  const image = event.currentTarget as HTMLImageElement;

  const fallback = props.project.hero || props.project.thumbnail;

  if (
    image.getAttribute("src")?.startsWith("https://i.ytimg.com/") &&
    fallback &&
    image.dataset.fallbackUsed !== "true"
  ) {
    image.dataset.fallbackUsed = "true";
    image.src = fallback;
    return;
  }

  image.style.visibility = "hidden";
}

/* =========================
   RESIZE OBSERVER
   ========================= */

function observeLayout() {
  if (!observer) return;

  observer.disconnect();

  if (rail.value) {
    observer.observe(rail.value);
  }

  if (props.page) {
    observer.observe(props.page);

    props.page
      .querySelectorAll(".project-hero, .project-media-block")
      .forEach((element) => {
        observer?.observe(element);
      });
  }

  queueUpdate(true);
}

watch(() => props.page, observeLayout, { flush: "post" });

watch(() => props.project.content, observeLayout, {
  flush: "post",
  deep: true,
});

/* =========================
   LIFECYCLE
   ========================= */

onMounted(() => {
  observer = new ResizeObserver(() => {
    queueUpdate(true);
  });

  observeLayout();

  window.addEventListener("scroll", onScroll, { passive: true });

  window.addEventListener("resize", onResize);
});

onBeforeUnmount(() => {
  observer?.disconnect();

  window.removeEventListener("scroll", onScroll);

  window.removeEventListener("resize", onResize);

  if (animationFrame) {
    cancelAnimationFrame(animationFrame);
  }
});
</script>

<template>
  <aside
    ref="rail"
    class="project-minimap"
    :class="{ 'is-ready': isVisible }"
    :aria-hidden="!isVisible"
    :inert="!isVisible"
    aria-label="Projektübersicht"
  >
    <div
      v-if="isReady"
      class="minimap-track"
      :style="{
        height: `${mapHeight}px`,
      }"
    >
      <!-- THUMBNAILS -->

      <button
        v-for="tile in tiles"
        :key="tile.id"
        type="button"
        class="minimap-tile"
        :style="{
          top: `${tile.top}%`,
          left: `${tile.left}%`,
          width: `${tile.width}%`,
          height: `${tile.height}%`,
        }"
        :aria-label="tile.label"
        :title="tile.label"
        @click="goToTile(tile)"
      >
        <img
          v-if="tile.src"
          :key="tile.src"
          :src="tile.src"
          alt=""
          decoding="async"
          @error="hideFailedThumbnail"
        />

        <span v-if="tile.isVideo" class="minimap-video-icon">
          <svg
            width="10"
            height="10"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M8 5L19 12L8 19Z" />
          </svg>
        </span>
      </button>

      <!-- VIEWPORT FRAME -->

      <div
        class="minimap-viewport"
        :class="{
          'is-dragging': isDragging,
        }"
        :style="viewportStyle"
        role="scrollbar"
        tabindex="0"
        aria-label="Projekt-Scrollposition"
        aria-controls="project-page"
        aria-orientation="vertical"
        :aria-valuemin="0"
        :aria-valuemax="100"
        :aria-valuenow="scrollProgress"
        @pointerdown="startDrag"
        @pointermove="moveDrag"
        @pointerup="endDrag"
        @pointercancel="endDrag"
        @lostpointercapture="endDrag"
        @keydown="handleKeydown"
      ></div>
    </div>
  </aside>
</template>

<style scoped>
/* =========================
   MINIMAP POSITION
   ========================= */

.project-minimap {
  display: none;
  position: fixed;

  top: calc(var(--nav-height) + var(--project-minimap-gap));

  right: var(--page-padding);
  bottom: var(--project-minimap-gap);

  width: var(--project-minimap-width);

  z-index: calc(var(--z-navigation) - 1);

  visibility: hidden;
  pointer-events: none;

  opacity: 0;

  transition:
    opacity var(--duration-normal) var(--ease-smooth),
    visibility 0s linear var(--duration-normal);
}

.project-minimap.is-ready {
  visibility: visible;
  opacity: 1;

  transition-delay: 0s;
}

@media (min-width: 1200px) {
  .project-minimap {
    display: block;
  }
}

/* =========================
   TRACK
   ========================= */

.minimap-track {
  position: relative;

  width: 100%;

  pointer-events: none;
}

.project-minimap.is-ready .minimap-track {
  pointer-events: auto;
}

/* =========================
   THUMBNAILS
   ========================= */

.minimap-tile {
  position: absolute;

  display: block;

  padding: 0;
  border: 0;

  overflow: hidden;

  border-radius: var(--project-minimap-radius);

  background: #353535;

  opacity: var(--project-minimap-opacity);

  cursor: pointer;

  transition: opacity var(--duration-fast) var(--ease-smooth);
}

.minimap-tile img {
  display: block;

  width: 100%;
  height: 100%;

  object-fit: cover;

  pointer-events: none;
}

@media (hover: hover) {
  .minimap-tile:hover {
    opacity: 1;
  }
}

/* =========================
   VIDEO ICON
   ========================= */

.minimap-video-icon {
  position: absolute;

  top: 50%;
  left: 50%;

  transform: translate(-50%, -50%);

  display: grid;
  place-items: center;

  width: 18px;
  height: 18px;

  border-radius: 50%;

  background: rgba(24, 24, 24, 0.65);
  color: var(--color-light);

  pointer-events: none;
}

/* =========================
   VIEWPORT FRAME
   ========================= */

.minimap-viewport {
  position: absolute;

  left: -4px;
  right: -4px;

  z-index: 2;

  border: var(--project-minimap-frame-width) solid
    rgba(238, 237, 243, var(--project-minimap-frame-opacity));

  border-radius: var(--project-minimap-frame-radius);

  background: rgba(238, 237, 243, var(--project-minimap-frame-fill));
  cursor: grab;

  touch-action: none;
  user-select: none;

  transition: background var(--duration-fast) var(--ease-smooth);
}

/* Small handle on the right */

.minimap-viewport::after {
  content: "";

  position: absolute;

  right: -5px;
  top: 50%;

  transform: translateY(-50%);

  width: 3px;
  height: 16px;

  border-radius: 3px;

  background: var(--color-light);

  opacity: 0.8;
}

.minimap-viewport.is-dragging {
  cursor: grabbing;

  background: rgba(238, 237, 243, var(--project-minimap-frame-drag-fill));
}

/* =========================
   FOCUS / ACCESSIBILITY
   ========================= */

.minimap-tile:focus-visible,
.minimap-viewport:focus-visible {
  outline: 2px solid var(--color-light);
  outline-offset: 3px;
}

@media (prefers-reduced-motion: reduce) {
  .minimap-tile,
  .minimap-viewport {
    transition: none;
  }
}
</style>
