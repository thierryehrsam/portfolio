<script setup lang="ts">
const props = defineProps<{
  src?: string;
  placeholder: string;
  loading?: "eager" | "lazy";
  fetchPriority?: "high" | "low" | "auto";
}>();

const failed = ref(false);

watch(
  () => props.src,
  () => {
    failed.value = false;
  },
);
</script>

<template>
  <div
    class="thumbnail"
    :style="{ background: placeholder }"
    aria-hidden="true"
  >
    <img
      v-if="src && !failed"
      :src="src"
      :loading="loading ?? 'eager'"
      :fetchpriority="fetchPriority ?? 'auto'"
      alt=""
      draggable="false"
      @error="failed = true"
    />
  </div>
</template>

<style scoped>
.thumbnail {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.thumbnail img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  pointer-events: none;
  user-select: none;
}
</style>
