<script setup lang="ts">
import type { NuxtError } from "#app";

const props = defineProps<{
  error: NuxtError;
}>();

const statusCode = computed(() => props.error.statusCode ?? 500);

const isNotFound = computed(() => statusCode.value === 404);

const title = computed(() =>
  isNotFound.value ? "Seite nicht gefunden" : "Etwas ist schiefgelaufen",
);

const description = computed(() =>
  isNotFound.value
    ? "Diese Seite existiert nicht oder wurde verschoben."
    : "Ein unerwarteter Fehler ist aufgetreten. Bitte versuche es erneut.",
);

function goHome() {
  clearError({ redirect: "/" });
}

useSeoMeta({
  title: () => `${statusCode.value} | Thierry Ehrsam`,
  description: () => description.value,
  robots: "noindex, nofollow",
});
</script>

<template>
  <div class="error-page">
    <header class="error-header">
      <SiteWordmark />
    </header>

    <main class="error-content">
      <p class="error-code">
        {{ statusCode }}
      </p>

      <h1 class="error-title">
        {{ title }}
      </h1>

      <p class="error-description">
        {{ description }}
      </p>

      <button type="button" class="error-button" @click="goHome">
        Zur Startseite
      </button>
    </main>
  </div>
</template>

<style scoped>
.error-page {
  display: grid;
  grid-template-rows: var(--nav-height) 1fr;

  width: 100%;
  min-height: 100dvh;

  padding-inline: var(--page-padding);

  background: var(--color-dark);
  color: var(--color-light);
}

.error-header {
  display: flex;
  align-items: center;
}

.error-content {
  display: flex;
  flex-direction: column;

  align-items: center;
  justify-content: center;

  gap: 16px;

  padding-block: 32px;

  text-align: center;
}

.error-code {
  font-family: var(--font-display);
  font-size: clamp(100px, 14vw, 220px);
  font-weight: var(--font-weight-medium);

  line-height: 0.9;
  letter-spacing: -0.04em;
}

.error-title {
  font-family: var(--font-display);
  font-size: clamp(24px, 3vw, 42px);
  font-weight: var(--font-weight-medium);
}

.error-description {
  max-width: 380px;

  color: var(--color-muted);
  line-height: 1.5;
}

.error-button {
  margin-top: 16px;

  padding: 12px 24px;

  border: 1px solid currentColor;
  border-radius: var(--switch-radius);

  background: transparent;
  color: inherit;

  cursor: pointer;

  transition: opacity var(--duration-fast) var(--ease-smooth);
}

.error-button:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 4px;
}

@media (hover: hover) {
  .error-button:hover {
    opacity: var(--nav-hover-opacity);
  }
}

@media (prefers-reduced-motion: reduce) {
  .error-button {
    transition: none;
  }
}
</style>
