<script setup lang="ts">
defineProps<{
  fullNameMobile?: boolean;
}>();
</script>

<template>
  <span class="wordmark">
    <span class="wordmark-desktop">
      Thierry<br />
      Ehrsam
    </span>

    <span class="wordmark-mobile" :class="{ 'is-full-name': fullNameMobile }">
      {{ fullNameMobile ? "Thierry Ehrsam" : "TE" }}
    </span>
  </span>
</template>

<style scoped>
.wordmark {
  font-family: var(--font-display);
  font-size: var(--font-size-logo);
  font-weight: var(--font-weight-semibold);
  line-height: 0.9;
  letter-spacing: -0.04em;
  display: block;
}

.wordmark-mobile {
  display: none;
}

@media (max-width: 767px) {
  .wordmark-desktop {
    display: none;
  }

  .wordmark-mobile {
    display: inline;
  }

  .wordmark-mobile.is-full-name {
    font-size: clamp(16px, 5.5vw, var(--font-size-logo));
    white-space: nowrap;
  }
}
</style>
