<script setup lang="ts">
const view = defineModel<"gallery" | "list">({
  required: true,
});
</script>

<template>
  <nav class="view-switch" aria-label="Projektansicht wechseln">
    <button
      :class="{ active: view === 'gallery' }"
      :aria-pressed="view === 'gallery'"
      @click="view = 'gallery'"
    >
      Galerie
    </button>

    <span class="separator">/</span>

    <button
      :class="{ active: view === 'list' }"
      :aria-pressed="view === 'list'"
      @click="view = 'list'"
    >
      Alle Projekte
    </button>
  </nav>
</template>

<style scoped>
.view-switch {
  display: flex;
  align-items: center;
  gap: 8px;

  font-size: var(--font-size-nav);
  font-weight: var(--font-weight-medium);
}

.view-switch button {
  color: var(--color-muted);

  transition:
    color var(--duration-fast) var(--ease-smooth),
    background var(--duration-normal) var(--ease-smooth);
}

.view-switch button.active {
  color: var(--color-text);
}

.separator {
  color: var(--color-muted);
}

@media (hover: hover) {
  .view-switch button:hover {
    color: var(--color-text);
  }
}

/* =========================
   MOBILE GLASS SWITCH
   ========================= */

@media (max-width: 767px) {
  .view-switch {
    gap: 2px;
    padding: var(--switch-padding);

    border: 1px solid var(--glass-border);
    border-radius: var(--switch-radius);

    background: var(--glass-background);
    backdrop-filter: blur(var(--glass-blur));
    -webkit-backdrop-filter: blur(var(--glass-blur));
  }

  .view-switch button {
    padding: 9px 18px;
    border-radius: var(--switch-radius);
  }

  .view-switch button.active {
    background: var(--switch-active-background);
  }

  .separator {
    display: none;
  }
}
</style>
