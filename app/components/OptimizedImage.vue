<script setup lang="ts">
import { resolvePortfolioImage } from "~/utils/portfolioImages";

/* =========================
   PROPS
   ========================= */

const props = withDefaults(
  defineProps<{
    src?: string;
    alt?: string;

    width?: number;
    height?: number;

    sizes?: string;

    mode?: "natural" | "cover";
    position?: string;
    placeholder?: string;

    loading?: "eager" | "lazy";
    fetchPriority?: "high" | "low" | "auto";
    fallbackTitle?: string;
  }>(),
  {
    alt: "",
    sizes: "100vw",
    mode: "natural",
    position: "center",
    loading: "eager",
    fetchPriority: "auto",
  },
);

const emit = defineEmits<{
  error: [];
}>();

/* =========================
   IMAGE DATA
   ========================= */

const asset = computed(() => resolvePortfolioImage(props.src));

const imageWidth = computed(() => asset.value?.width ?? props.width);

const imageHeight = computed(() => asset.value?.height ?? props.height);

const frameStyle = computed(() => ({
  background: props.placeholder,

  "--image-position": props.position,

  aspectRatio:
    props.mode === "natural" && imageWidth.value && imageHeight.value
      ? `${imageWidth.value} / ${imageHeight.value}`
      : undefined,
}));

/* =========================
   LOADING STATE
   ========================= */

const image = ref<HTMLImageElement | null>(null);

const ready = ref(false);
const failed = ref(false);
const animateReveal = ref(false);

function markFailed() {
  if (failed.value) return;

  failed.value = true;
  ready.value = false;
  animateReveal.value = false;

  emit("error");
}

function checkCachedImage() {
  if (props.src && !asset.value) {
    markFailed();
    return;
  }

  const element = image.value;

  if (!element?.complete) return;

  if (element.naturalWidth > 0) {
    ready.value = true;
    animateReveal.value = false;
  } else if (element.currentSrc) {
    markFailed();
  }
}

async function onImageLoad(event: Event) {
  const element = event.currentTarget as HTMLImageElement;

  if (element !== image.value || ready.value) return;

  try {
    await element.decode();
  } catch {
    // The browser may already have decoded the image
    // or changed to another responsive source.
  }

  if (element !== image.value || !element.naturalWidth || ready.value) {
    return;
  }

  failed.value = false;
  animateReveal.value = true;
  ready.value = true;
}

function onImageError(event: Event) {
  if (event.currentTarget !== image.value) return;

  markFailed();
}

watch(
  () => props.src,
  () => {
    ready.value = false;
    failed.value = false;
    animateReveal.value = false;
  },
  { flush: "sync" },
);

watch(image, checkCachedImage, {
  flush: "post",
});

onMounted(checkCachedImage);
</script>

<template>
  <div
    class="optimized-image"
    :class="{
      'is-cover': mode === 'cover',
      'is-ready': ready,
      'is-failed': failed,
      'has-preview': asset?.blurDataUrl,
      'can-fade': animateReveal,
      'has-fallback-title': !!fallbackTitle,
    }"
    :style="frameStyle"
  >
    <!-- Low-resolution placeholder -->

    <div
      v-if="asset?.blurDataUrl"
      class="image-blur"
      :style="{
        backgroundImage: `url('${asset.blurDataUrl}')`,
      }"
      aria-hidden="true"
    />

    <!-- Actual image -->

    <img
      v-if="asset"
      :key="src"
      ref="image"
      class="image-full"
      :src="asset.src"
      :srcset="asset.srcset"
      :sizes="asset.srcset ? sizes : undefined"
      :width="imageWidth"
      :height="imageHeight"
      :alt="alt"
      :loading="loading"
      :fetchpriority="fetchPriority"
      decoding="async"
      draggable="false"
      @load="onImageLoad"
      @error="onImageError"
    />
    <!-- Fallback title -->

    <div
      v-if="failed && fallbackTitle"
      class="image-fallback-title"
      aria-hidden="true"
    >
      <span>{{ fallbackTitle }}</span>
    </div>
  </div>
</template>

<style scoped>
/* =========================
   BASE
   ========================= */

.optimized-image {
  position: relative;

  width: 100%;

  overflow: hidden;
}

.optimized-image.is-cover {
  height: 100%;
}

/* =========================
   PLACEHOLDER
   ========================= */

.image-blur {
  position: absolute;
  inset: 0;

  background-size: cover;
  background-position: var(--image-position);

  pointer-events: none;

  opacity: 1;
}

/* =========================
   FULL IMAGE
   ========================= */

.image-full {
  position: relative;

  display: block;

  width: 100%;
  height: auto;

  object-position: var(--image-position);
}

.is-cover .image-full {
  height: 100%;

  object-fit: cover;
}

.has-preview:not(.is-ready) .image-full {
  opacity: 0;
}

/* =========================
   IMAGE REVEAL
   ========================= */

.has-preview.is-ready .image-full {
  opacity: 1;

  transition: opacity var(--image-reveal-duration, 450ms) var(--ease-smooth);
}

.is-ready .image-blur {
  opacity: 0;

  transition: opacity 100ms ease var(--image-reveal-duration, 450ms);
}

.is-failed .image-full {
  opacity: 0;
}

/* =========================
   ERROR FALLBACK
   ========================= */

.optimized-image.has-fallback-title {
  container-type: inline-size;
}

.image-fallback-title {
  position: absolute;
  inset: 0;

  display: grid;
  place-items: center;

  padding: clamp(12px, 4cqw, 32px);

  background: rgba(24, 24, 24, 0.35);
  color: var(--color-light);

  text-align: center;

  pointer-events: none;
}

.image-fallback-title span {
  max-width: 100%;

  font-family: var(--font-display);
  font-size: clamp(18px, 7cqw, 60px);
  font-weight: var(--font-weight-medium);

  line-height: 1.1;
  letter-spacing: -0.03em;

  overflow-wrap: anywhere;
}

/* =========================
   ACCESSIBILITY
   ========================= */

@media (prefers-reduced-motion: reduce) {
  .has-preview.is-ready .image-full,
  .is-ready .image-blur {
    transition: none;
  }
}

@media (scripting: none) {
  .optimized-image .image-full {
    opacity: 1;
  }

  .image-blur {
    display: none;
  }
}
</style>
