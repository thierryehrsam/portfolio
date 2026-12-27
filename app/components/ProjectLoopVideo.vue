<script setup lang="ts">
import type { ProjectLoopContent } from "~/data/projects";
import { resolvePortfolioImage } from "~/utils/portfolioImages";

const props = defineProps<{
  block: ProjectLoopContent;
}>();

const emit = defineEmits<{
  error: [];
}>();

/* =========================
   STATE
   ========================= */

const frame = ref<HTMLElement | null>(null);
const video = ref<HTMLVideoElement | null>(null);

const isPlaying = ref(false);
const hasFrame = ref(false);

const videoAspectRatio = ref<string | null>(null);

const frameAspectRatio = computed(() => {
  if (videoAspectRatio.value) {
    return videoAspectRatio.value;
  }

  if (props.block.width && props.block.height) {
    return `${props.block.width} / ${props.block.height}`;
  }

  const poster = resolvePortfolioImage(props.block.poster);

  if (poster?.width && poster?.height) {
    return `${poster.width} / ${poster.height}`;
  }

  return "16 / 9";
});

function updateVideoAspectRatio() {
  const element = video.value;

  if (element?.videoWidth && element.videoHeight) {
    videoAspectRatio.value = `${element.videoWidth} / ${element.videoHeight}`;
  }
}

let isInView = false;
let pausedByUser = false;
let manualPlayback = false;

let observer: IntersectionObserver | undefined;
let motionPreference: MediaQueryList | undefined;

/* =========================
   PLAYBACK
   ========================= */

function syncPlayback(manual = false) {
  const element = video.value;

  if (!element || !props.block.src) return;

  if (
    document.hidden ||
    (!manual && !isInView) ||
    pausedByUser ||
    (motionPreference?.matches && !manualPlayback)
  ) {
    element.pause();
    return;
  }

  // Only load the video when playback is needed.

  if (element.getAttribute("src") !== props.block.src) {
    element.src = props.block.src;
  }

  element.muted = true;

  if (element.paused) {
    element.play().catch(() => {
      // Autoplay may be blocked by the browser.
      // Manual playback remains available.

      isPlaying.value = !element.paused;
    });
  }
}

function togglePlayback() {
  const element = video.value;

  if (!element) return;

  if (!element.paused) {
    pausedByUser = true;
    element.pause();
  } else {
    pausedByUser = false;
    manualPlayback = true;

    syncPlayback(true);
  }
}

function handleError() {
  if (video.value?.getAttribute("src")) {
    emit("error");
  }
}

function handleMotionChange() {
  manualPlayback = false;
  syncPlayback();
}

const handleVisibilityChange = () => syncPlayback();

watch(
  () => props.block.src,
  () => {
    hasFrame.value = false;
    videoAspectRatio.value = null;
    isPlaying.value = false;

    pausedByUser = false;
    manualPlayback = false;

    syncPlayback();
  },
  { flush: "post" },
);

/* =========================
   LIFECYCLE
   ========================= */

onMounted(() => {
  motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");

  motionPreference.addEventListener("change", handleMotionChange);

  document.addEventListener("visibilitychange", handleVisibilityChange);

  if ("IntersectionObserver" in window && frame.value) {
    observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;

        isInView = entry.isIntersecting && entry.intersectionRatio >= 0.1;

        syncPlayback();
      },
      {
        threshold: [0, 0.1],
      },
    );

    observer.observe(frame.value);
  } else {
    isInView = true;
    syncPlayback();
  }
});

onBeforeUnmount(() => {
  observer?.disconnect();

  motionPreference?.removeEventListener("change", handleMotionChange);

  document.removeEventListener("visibilitychange", handleVisibilityChange);

  video.value?.pause();
});
</script>

<template>
  <div
    ref="frame"
    class="loop-frame"
    :style="{
      aspectRatio: frameAspectRatio,
    }"
  >
    <!-- POSTER -->

    <OptimizedImage
      v-if="block.poster"
      :src="block.poster"
      :alt="block.src ? '' : block.label || ''"
      sizes="(max-width: 767px) calc(100vw - 28px), (min-width: 1429px) 1000px, 70vw"
      mode="cover"
      loading="lazy"
      class="loop-poster"
    />

    <!-- VIDEO -->

    <video
      v-if="block.src"
      :key="block.src"
      ref="video"
      class="loop-video"
      :class="{ 'is-visible': hasFrame }"
      :width="block.width"
      :height="block.height"
      :aria-label="block.label || 'Animation'"
      muted
      loop
      playsinline
      preload="none"
      @loadeddata="hasFrame = true"
      @playing="hasFrame = true"
      @play="isPlaying = true"
      @pause="isPlaying = false"
      @loadedmetadata="updateVideoAspectRatio"
      @error="handleError"
    ></video>

    <!-- PLAY / PAUSE -->

    <button
      v-if="block.src"
      type="button"
      class="loop-control"
      :aria-label="isPlaying ? 'Animation pausieren' : 'Animation abspielen'"
      @click="togglePlayback"
    >
      <svg
        v-if="isPlaying"
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M7 5H10V19H7Z M14 5H17V19H14Z" />
      </svg>

      <svg
        v-else
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M8 5L19 12L8 19Z" />
      </svg>
    </button>
  </div>
</template>

<style scoped>
/* =========================
   MEDIA FRAME
   ========================= */

.loop-frame {
  position: relative;

  width: 100%;
  overflow: hidden;

  border-radius: var(--project-media-radius);

  background: var(--color-dark);
}

.loop-frame > .loop-poster {
  position: absolute;
  inset: 0;

  width: 100%;
  height: 100%;
}

.loop-video {
  position: absolute;
  inset: 0;

  display: block;

  width: 100%;
  height: 100%;

  object-fit: contain;

  opacity: 0;
}

.loop-video.is-visible {
  opacity: 1;
}

/* =========================
   PLAYBACK CONTROL
   ========================= */

.loop-control {
  position: absolute;

  right: 12px;
  bottom: 12px;

  z-index: 2;

  display: grid;
  place-items: center;

  width: 44px;
  height: 44px;

  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 50%;

  background: rgba(24, 24, 24, 0.7);
  color: var(--color-light);

  backdrop-filter: blur(12px);

  cursor: pointer;
}

.loop-control:focus-visible {
  outline: 2px solid var(--color-light);
  outline-offset: 3px;
}

@media (hover: hover) {
  .loop-control:hover {
    background: rgba(24, 24, 24, 0.9);
  }
}
</style>
