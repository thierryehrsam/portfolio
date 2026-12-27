<script setup lang="ts">
defineProps<{
  src?: string;
  placeholder: string;

  sizes?: string;
  position?: string;

  loading?: "eager" | "lazy";
  fetchPriority?: "high" | "low" | "auto";
}>();
</script>

<template>
  <OptimizedImage
    class="thumbnail"
    :src="src"
    :placeholder="placeholder"
    :sizes="sizes"
    :position="position"
    :loading="loading"
    :fetch-priority="fetchPriority"
    mode="cover"
    alt=""
    aria-hidden="true"
  />
</template>

<style scoped>
.thumbnail {
  width: 100%;
  height: 100%;

  pointer-events: none;
  user-select: none;
}
</style>
