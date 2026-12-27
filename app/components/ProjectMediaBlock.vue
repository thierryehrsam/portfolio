<script setup lang="ts">
import type { ProjectContent } from "~/data/projects";

defineProps<{
  block: ProjectContent;
}>();

const emit = defineEmits<{
  error: [];
}>();
</script>

<template>
  <div class="media-block">
    <!-- IMAGE -->

    <OptimizedImage
      v-if="block.type === 'image'"
      :src="block.src"
      :alt="block.alt || ''"
      :width="block.width"
      :height="block.height"
      sizes="(max-width: 767px) calc(100vw - 28px), (min-width: 1429px) 1000px, 70vw"
      loading="lazy"
      mode="natural"
      class="media-image"
      @error="emit('error')"
    />

    <!-- YOUTUBE -->

    <div v-else-if="block.type === 'youtube'" class="media-youtube">
      <iframe
        :src="`https://www.youtube-nocookie.com/embed/${block.videoId}`"
        title="YouTube-Video"
        loading="lazy"
        referrerpolicy="strict-origin-when-cross-origin"
        allow="
          accelerometer;
          autoplay;
          clipboard-write;
          encrypted-media;
          gyroscope;
          picture-in-picture;
          web-share;
        "
        allowfullscreen
      ></iframe>
    </div>
  </div>
</template>

<style scoped>
/* =========================
   BASE
   ========================= */

.media-block {
  width: 100%;
  min-width: 0;
}

/* =========================
   IMAGE
   ========================= */

.media-image {
  display: block;

  width: 100%;
  height: auto;

  border-radius: var(--project-media-radius);
}

/* =========================
   YOUTUBE
   ========================= */

.media-youtube {
  position: relative;

  width: 100%;
  aspect-ratio: 16 / 9;

  overflow: hidden;
  border-radius: var(--project-media-radius);

  background: var(--color-dark);
}

.media-youtube iframe {
  position: absolute;
  inset: 0;

  display: block;

  width: 100%;
  height: 100%;

  border: 0;
}
</style>
