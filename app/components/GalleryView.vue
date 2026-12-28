<script setup lang="ts">
import { projects } from "~/data/projects";
import { readCssNumber } from "~/utils/readCssNumber";

const desktopProjects = [
  ...projects.slice(0, 2),
  ...projects.slice(3),
  ...projects.slice(2, 3),
];

/* =========================
   STATE
   ========================= */

const stage = ref<HTMLElement | null>(null);

const savedPosition = useState<number>("gallery-position", () => 0);

const position = ref(savedPosition.value);
const isDragging = ref(false);

const geometry = ref({
  width: 600,
  falloff: 0.2,
  minHeight: 0.62,
});

const mobileGallery = ref<HTMLElement | null>(null);

const savedMobileScroll = useState<number>("gallery-mobile-scroll", () => 0);

let resizeObserver: ResizeObserver | null = null;

let target = position.value;
let frame: number | null = null;
let lastFrame = 0;
let snapTimer: number | null = null;
let isSnapping = false;
let wheelStartPosition = 0;
let wheelMovement = 0;

let wheelAxis: "horizontal" | "vertical" = "vertical";

let horizontalReverseMovement = 0;

let pointerId: number | null = null;
let startX = 0;
let lastX = 0;
let lastMove = 0;
let velocity = 0;

let suppressClickUntil = 0;

let desktopQuery: MediaQueryList;
let reducedMotion: MediaQueryList;

/* =========================
   GALLERY ITEMS
   ========================= */

function modulo(value: number, length: number) {
  return ((value % length) + length) % length;
}

function getWarp(offset: number) {
  const { width, falloff, minHeight } = geometry.value;

  function edgeHeight(edge: number) {
    return Math.max(minHeight, 1 - Math.max(0, Math.abs(edge) - 0.5) * falloff);
  }

  const left = edgeHeight(offset - 0.5);
  const right = edgeHeight(offset + 0.5);

  const k = (2 * (left - right)) / ((left + right) * width);
  const scale = (2 * left * right) / (left + right);
  const shift = (k * width * width) / 4;

  return `matrix3d(
    1, 0, 0, ${k},
    0, ${scale}, 0, 0,
    0, 0, 1, 0,
    ${shift}, 0, 0, 1
  )`;
}

const slots = computed(() => {
  if (!desktopProjects.length) return [];

  const center = Math.floor(position.value);

  const indices =
    desktopProjects.length === 1
      ? [0]
      : Array.from({ length: 7 }, (_, i) => center + i - 3);

  return indices.map((index) => {
    const offset = index - position.value;
    const distance = Math.abs(offset);

    return {
      key: index,
      project: desktopProjects[modulo(index, desktopProjects.length)]!,
      distance,
      style: {
        "--offset": offset,
        "--warp": getWarp(offset),
        "--intro-distance": Math.min(distance, 2),

        zIndex: Math.round(1000 - distance * 100),

        opacity: Math.max(0, Math.min(1, (2.8 - distance) * 2)),
      },
    };
  });
});

/* =========================
   DESIGN PARAMETERS
   ========================= */

function readVariable(name: string, fallback: number) {
  return readCssNumber(stage.value, name, fallback);
}

function measureGallery() {
  const card = stage.value?.querySelector<HTMLElement>(".gallery-card");

  if (!card || !card.offsetWidth) return;

  const width = parseFloat(getComputedStyle(card).width);

  if (!Number.isFinite(width) || width <= 0) return;

  geometry.value = {
    width,
    falloff: readVariable("--gallery-scale-loss", 0.2),
    minHeight: readVariable("--gallery-min-height", 0.62),
  };
}

function getCardStep() {
  const gap = readVariable("--gallery-gap", 18);
  return geometry.value.width + gap;
}

/* =========================
   SMOOTH MOVEMENT
   ========================= */

function animate(time: number) {
  const delta = Math.min(time - lastFrame, 64);
  lastFrame = time;

  const smoothing = Math.max(
    1,
    isSnapping
      ? readVariable("--gallery-snap-smoothing", 180)
      : readVariable("--gallery-smoothing", 100),
  );
  const difference = target - position.value;

  if (Math.abs(difference) < 0.0001) {
    position.value = target;
    frame = null;
    return;
  }

  const factor = 1 - Math.exp(-delta / smoothing);

  position.value += difference * factor;

  frame = requestAnimationFrame(animate);
}

function startAnimation() {
  if (reducedMotion?.matches) {
    position.value = target;
    return;
  }

  if (frame !== null) return;

  lastFrame = performance.now();
  frame = requestAnimationFrame(animate);
}

function moveBy(amount: number) {
  if (desktopProjects.length < 2) return;

  clearSnapTimer();
  wheelMovement = 0;

  isSnapping = true;

  target = Math.round(target) + amount;

  startAnimation();
}

function onKeyDown(event: KeyboardEvent) {
  if (!desktopQuery?.matches) return;
  if (!stage.value) return;

  // Ignore keyboard navigation while the gallery is inactive.
  if (stage.value.closest("[inert]")) return;

  if (
    event.defaultPrevented ||
    event.ctrlKey ||
    event.metaKey ||
    event.altKey ||
    event.shiftKey
  ) {
    return;
  }

  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") {
    return;
  }

  // Do not interfere with editable elements.
  if (
    event.target instanceof Element &&
    event.target.closest("input, textarea, select, [contenteditable]")
  ) {
    return;
  }

  event.preventDefault();

  if (event.repeat) return;

  moveBy(event.key === "ArrowLeft" ? -1 : 1);
}

function clearSnapTimer() {
  if (snapTimer !== null) {
    window.clearTimeout(snapTimer);
    snapTimer = null;
  }
}

function snapToNearest() {
  isSnapping = true;
  target = Math.round(target);
  startAnimation();
}

function scheduleSnap() {
  clearSnapTimer();

  const delay = readVariable("--gallery-snap-delay", 240);

  snapTimer = window.setTimeout(() => {
    snapTimer = null;
    wheelMovement = 0;
  }, delay);
}

/* =========================
   WHEEL / TRACKPAD
   ========================= */

function onWheel(event: WheelEvent) {
  if (!desktopQuery?.matches) return;

  // Do not interfere with browser zoom.
  if (event.ctrlKey || event.metaKey) return;
  if (desktopProjects.length < 2) return;

  event.preventDefault();

  const newGesture = snapTimer === null;

  // Keep the scroll axis stable throughout the gesture.
  if (newGesture) {
    wheelAxis =
      Math.abs(event.deltaX) > Math.abs(event.deltaY)
        ? "horizontal"
        : "vertical";

    horizontalReverseMovement = 0;
  }

  const horizontal = wheelAxis === "horizontal";

  // Invert horizontal trackpad direction.
  const delta = horizontal ? -event.deltaX : event.deltaY;

  const multiplier =
    event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1;

  const speed = horizontal
    ? readVariable("--gallery-horizontal-speed", 1.35)
    : readVariable("--gallery-wheel-speed", 1.35);

  let movement = (delta * multiplier * speed) / getCardStep();

  if (movement === 0 || isDragging.value) return;

  // Ignore small accidental horizontal reversals.
  if (
    horizontal &&
    !newGesture &&
    wheelMovement !== 0 &&
    Math.sign(movement) !== Math.sign(wheelMovement)
  ) {
    horizontalReverseMovement += movement;

    const threshold = readVariable(
      "--gallery-horizontal-reverse-threshold",
      0.03,
    );

    if (Math.abs(horizontalReverseMovement) < threshold) {
      scheduleSnap();
      return;
    }

    movement = horizontalReverseMovement;
    horizontalReverseMovement = 0;
  } else {
    horizontalReverseMovement = 0;
  }

  // Detect a new gesture or change of direction.
  const directionChanged =
    wheelMovement !== 0 && Math.sign(movement) !== Math.sign(wheelMovement);

  if (newGesture || directionChanged) {
    wheelStartPosition = Math.round(target);
    wheelMovement = 0;
  }

  wheelMovement += movement;

  const direction = Math.sign(wheelMovement);
  const distance = Math.abs(wheelMovement);

  const step = Math.max(
    0.1,
    horizontal
      ? readVariable("--gallery-horizontal-wheel-step", 1)
      : readVariable("--gallery-wheel-step", 1),
  );

  // Determine the final centered position immediately.
  const projectSteps = Math.max(1, Math.ceil(distance / step - 0.000001));

  target = wheelStartPosition + direction * projectSteps;

  isSnapping = true;

  startAnimation();
  scheduleSnap();
}

/* =========================
   MOUSE DRAG
   ========================= */

function onPointerDown(event: PointerEvent) {
  if (!desktopQuery?.matches) return;
  if (event.pointerType !== "mouse") return;
  if (event.button !== 0) return;
  if (desktopProjects.length < 2) return;
  if (pointerId !== null) return;

  pointerId = event.pointerId;

  startX = event.clientX;
  lastX = event.clientX;
  lastMove = performance.now();

  velocity = 0;
  suppressClickUntil = 0;
}

function onPointerMove(event: PointerEvent) {
  if (event.pointerId !== pointerId) return;

  if (!isDragging.value) {
    const distance = Math.abs(event.clientX - startX);

    // Distinguish a click from a drag.
    if (distance < 5) return;

    isDragging.value = true;
    clearSnapTimer();
    isSnapping = false;
    target = position.value;

    stage.value?.setPointerCapture(event.pointerId);
  }

  event.preventDefault();

  const now = performance.now();

  const delta = lastX - event.clientX;
  const elapsed = Math.max(now - lastMove, 1);

  const speed = readVariable("--gallery-drag-speed", 1.75);

  const movement = (delta * speed) / getCardStep();

  velocity = velocity * 0.3 + (movement / elapsed) * 0.7;

  target += movement;

  lastX = event.clientX;
  lastMove = now;

  startAnimation();
}

function finishDrag(withInertia: boolean) {
  if (isDragging.value) {
    if (
      withInertia &&
      !reducedMotion?.matches &&
      performance.now() - lastMove < 100
    ) {
      const inertia = readVariable("--gallery-inertia", 480);
      const momentum = Math.max(-1.5, Math.min(1.5, velocity * inertia));

      target += momentum;
    }

    snapToNearest();

    suppressClickUntil = performance.now() + 250;
  }

  isDragging.value = false;
  pointerId = null;
  velocity = 0;
}

function onPointerUp(event: PointerEvent) {
  if (event.pointerId !== pointerId) return;
  finishDrag(true);
}

function onPointerCancel(event: PointerEvent) {
  if (event.pointerId !== pointerId) return;
  finishDrag(false);
}

function onBlur() {
  finishDrag(false);
}

/* =========================
   PROJECT SELECTION
   ========================= */

function guardClick(event: MouseEvent) {
  if (
    event.detail > 0 &&
    (isDragging.value || performance.now() < suppressClickUntil)
  ) {
    event.preventDefault();
    event.stopPropagation();
    return;
  }

  // Remember the gallery position.
  target = position.value;
  savedPosition.value = position.value;
}

function rememberMobileScroll() {
  if (mobileGallery.value?.clientHeight) {
    savedMobileScroll.value = mobileGallery.value.scrollTop;
  }
}

/* =========================
   LIFECYCLE
   ========================= */

onMounted(() => {
  if (mobileGallery.value?.clientHeight) {
    mobileGallery.value.scrollTop = savedMobileScroll.value;
  }

  window.addEventListener("keydown", onKeyDown);
  measureGallery();

  resizeObserver = new ResizeObserver(measureGallery);

  if (stage.value) {
    resizeObserver.observe(stage.value);
  }
  desktopQuery = window.matchMedia("(min-width: 768px)");

  reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  stage.value?.addEventListener("wheel", onWheel, {
    passive: false,
  });

  window.addEventListener("pointermove", onPointerMove);
  window.addEventListener("pointerup", onPointerUp);
  window.addEventListener("pointercancel", onPointerCancel);
  window.addEventListener("blur", onBlur);
});

onBeforeUnmount(() => {
  rememberMobileScroll();
  window.removeEventListener("keydown", onKeyDown);
  clearSnapTimer();
  resizeObserver?.disconnect();
  savedPosition.value = position.value;

  if (frame !== null) {
    cancelAnimationFrame(frame);
  }

  stage.value?.removeEventListener("wheel", onWheel);

  window.removeEventListener("pointermove", onPointerMove);
  window.removeEventListener("pointerup", onPointerUp);
  window.removeEventListener("pointercancel", onPointerCancel);
  window.removeEventListener("blur", onBlur);
});
</script>

<template>
  <section class="gallery" aria-label="Projektgalerie">
    <!-- Desktop gallery -->

    <div
      ref="stage"
      class="desktop-gallery"
      :class="{ 'is-dragging': isDragging }"
      tabindex="0"
      aria-label="Galerie mit Pfeiltasten, Maus oder Mausrad bewegen"
      @pointerdown="onPointerDown"
      @click.capture="guardClick"
      @dragstart.prevent
    >
      <NuxtLink
        v-for="slot in slots"
        :key="slot.key"
        :to="`/projects/${slot.project.slug}`"
        :style="slot.style"
        :aria-label="slot.project.title"
        :tabindex="slot.distance < 1.6 ? 0 : -1"
        :class="{
          'is-distant': slot.distance >= 2.8,
          'is-intro-center': slot.distance < 0.5,
        }"
        class="gallery-card"
        :prefetch="false"
        draggable="false"
      >
        <div class="gallery-card-image">
          <ProjectThumbnail
            :src="slot.project.thumbnail"
            :placeholder="slot.project.placeholder"
            :fallback-title="slot.project.title"
            sizes="(max-width: 767px) calc(100vw - 40px), 48vw"
            :loading="slot.distance < 2.8 ? 'eager' : 'lazy'"
            :fetch-priority="slot.distance < 0.5 ? 'high' : 'auto'"
          />
        </div>
      </NuxtLink>
    </div>

    <!-- Mobile gallery -->

    <div
      ref="mobileGallery"
      class="mobile-gallery"
      @scroll.passive="rememberMobileScroll"
    >
      <NuxtLink
        v-for="(project, index) in projects"
        :key="project.slug"
        :to="`/projects/${project.slug}`"
        :aria-label="project.title"
        class="mobile-card"
        :prefetch="false"
      >
        <ProjectThumbnail
          :src="project.thumbnail"
          :placeholder="project.placeholder"
          :fallback-title="project.title"
          sizes="(max-width: 767px) calc(100vw - 40px), 48vw"
          :loading="index < 2 ? 'eager' : 'lazy'"
          :fetch-priority="index === 0 ? 'high' : 'auto'"
        />
      </NuxtLink>
    </div>
  </section>
</template>

<style scoped>
/* =========================
   BASE
   ========================= */

.gallery {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 0;
  min-width: 0;
}

/* =========================
   DESKTOP GALLERY
   ========================= */

.desktop-gallery {
  position: relative;

  width: 100%;
  height: 100%;

  container-type: size;
  isolation: isolate;

  overflow: clip;

  cursor: grab;
  user-select: none;

  --card-width: min(
    var(--gallery-card-width),
    calc(100cqh * var(--gallery-card-ratio))
  );

  --card-step: calc(var(--card-width) + var(--gallery-gap));
}

.gallery-card {
  position: absolute;

  top: 50%;
  left: 50%;

  width: var(--card-width);
  aspect-ratio: var(--gallery-card-ratio);

  transform: translate(-50%, -50%)
    translateX(calc(var(--offset) * var(--card-step)));

  cursor: pointer;
  will-change: transform;
}

.gallery-card-image {
  width: 100%;
  height: 100%;

  overflow: hidden;
  border-radius: var(--gallery-radius);

  transform: var(--warp, none);
  transform-origin: center center;

  will-change: transform;
}

.gallery-card.is-distant {
  visibility: hidden;
  pointer-events: none;
}

.is-dragging,
.is-dragging .gallery-card {
  cursor: grabbing;
}

/* =========================
   MOBILE GALLERY
   ========================= */

.mobile-gallery {
  display: none;
}

@media (max-width: 767px) {
  .desktop-gallery {
    display: none;
  }

  .mobile-gallery {
    display: flex;
    flex-direction: column;
    gap: var(--gallery-gap);

    width: 100%;
    height: 100%;
    min-height: 0;

    padding: calc(var(--nav-height) + 12px) var(--page-padding) 12px;

    overflow-y: auto;
  }

  .mobile-card {
    display: block;

    flex: 0 0 auto;
    width: 100%;
    aspect-ratio: var(--gallery-card-ratio);

    overflow: hidden;
    border-radius: var(--gallery-radius);
  }
}
</style>
