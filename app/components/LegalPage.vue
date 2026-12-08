<script setup lang="ts">
defineProps<{
  title: string;
  lastUpdated?: string;
}>();
</script>

<template>
  <main class="legal-page">
    <SiteHeader mode="back" class="legal-header glass-header" />
    <article class="legal-content">
      <header class="legal-title-block">
        <h1>{{ title }}</h1>

        <p v-if="lastUpdated" class="legal-date">Stand: {{ lastUpdated }}</p>
      </header>

      <div class="legal-body">
        <slot />
      </div>
    </article>
    <SiteFooter />
  </main>
</template>

<style scoped>
/* =========================
   BASE
   ========================= */

.legal-page {
  width: 100%;
  min-height: 100dvh;

  --color-text: var(--legal-text-color);

  --selection-background: var(--legal-text-color);
  --selection-text: var(--legal-background);

  background: var(--legal-background);
  color: var(--legal-text-color);

  display: flex;
  flex-direction: column;
}

/* =========================
   NAVIGATION
   ========================= */

.legal-page > .legal-header {
  position: fixed;

  top: 0;
  left: 0;

  width: 100%;

  color: inherit;
  background: transparent;

  z-index: var(--z-navigation);
}

@media (max-width: 767px) {
  .legal-page > .legal-header {
    border-radius: 0 0 var(--mobile-header-radius) var(--mobile-header-radius);
  }
}

/* =========================
   CONTENT
   ========================= */

.legal-content {
  width: calc(100% - var(--page-padding) * 2);
  max-width: var(--legal-content-width);

  margin-inline: auto;

  padding-top: calc(var(--nav-height) + var(--legal-top-padding));
  padding-bottom: var(--legal-bottom-padding);

  flex: 1 0 auto;
}

/* =========================
   PAGE TITLE
   ========================= */

.legal-title-block {
  display: flex;
  flex-direction: column;

  gap: 12px;

  margin-bottom: var(--legal-title-gap);
}

.legal-title-block h1 {
  font-family: var(--font-display);
  font-size: var(--legal-title-size);
  font-weight: var(--font-weight-medium);

  line-height: 1.05;
  letter-spacing: -0.03em;

  overflow-wrap: anywhere;
}

.legal-date {
  font-size: 13px;
  opacity: 0.7;
}

/* =========================
   LEGAL TEXT
   ========================= */

.legal-body {
  display: flex;
  flex-direction: column;

  gap: var(--legal-section-gap);

  font-size: var(--legal-body-size);
  line-height: var(--legal-line-height);
}

.legal-body :deep(section) {
  display: flex;
  flex-direction: column;

  gap: var(--legal-paragraph-gap);
}

.legal-body :deep(h2) {
  font-family: var(--font-body);
  font-size: var(--legal-heading-size);
  font-weight: var(--font-weight-semibold);

  line-height: 1.3;
}

.legal-body :deep(p) {
  overflow-wrap: anywhere;
}

/* =========================
   LINKS
   ========================= */

.legal-body :deep(a) {
  color: inherit;

  text-decoration: underline;
  text-underline-offset: 3px;
  text-decoration-thickness: 1px;

  overflow-wrap: anywhere;

  transition: opacity var(--duration-fast) var(--ease-smooth);
}

@media (hover: hover) {
  .legal-body :deep(a:hover) {
    opacity: var(--nav-hover-opacity);
  }
}

.legal-body :deep(a:focus-visible) {
  outline: 1px solid currentColor;
  outline-offset: 4px;
}

@media (prefers-reduced-motion: reduce) {
  .legal-body :deep(a) {
    transition: none;
  }
}
</style>
