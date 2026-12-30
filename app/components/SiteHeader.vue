<script setup lang="ts">
withDefaults(
  defineProps<{
    mode?: "home" | "back";
  }>(),
  {
    mode: "home",
  },
);

const router = useRouter();
const emit = defineEmits<{
  "show-gallery": [];
}>();

function goBack() {
  const previousPage = window.history.state?.back;

  if (previousPage) {
    router.back();
  } else {
    router.replace("/");
  }
}
</script>

<template>
  <header class="site-header">
    <h1 v-if="mode === 'home'" class="site-heading" aria-label="Thierry Ehrsam">
      <button
        type="button"
        class="wordmark-button"
        aria-label="Thierry Ehrsam – zur Galerie"
        @click="emit('show-gallery')"
      >
        <SiteWordmark full-name-mobile />
      </button>
    </h1>
    <NuxtLink v-else to="/" data-page-back aria-label="Zur Startseite">
      <SiteWordmark full-name-mobile />
    </NuxtLink>

    <nav v-if="mode === 'home'" class="site-nav" aria-label="Hauptnavigation">
      <NuxtLink to="/contact" class="nav-link"> Contact </NuxtLink>

      <NuxtLink to="/about" class="nav-link"> About </NuxtLink>
    </nav>

    <button
      v-if="mode === 'back'"
      type="button"
      class="nav-link"
      data-page-back
      @click="goBack"
    >
      Back
    </button>
  </header>
</template>

<style scoped>
.site-heading {
  margin: 0;
  font: inherit;
}

.wordmark-button {
  display: block;

  appearance: none;

  padding: 0;
  border: 0;
  background: none;

  color: inherit;
  font: inherit;
  text-align: left;

  cursor: pointer;
}

.wordmark-button:focus-visible {
  outline: 1px solid currentColor;
  outline-offset: 5px;
}

.site-header {
  position: relative;

  display: flex;
  align-items: center;
  justify-content: space-between;

  width: 100%;
  height: var(--nav-height);

  padding-inline: var(--page-padding);

  z-index: var(--z-navigation);
}

.nav-link {
  font-family: var(--font-body);
  font-size: var(--font-size-nav);
  font-weight: var(--font-weight-medium);

  transition: opacity var(--duration-fast) var(--ease-smooth);
}

.site-nav {
  display: flex;
  align-items: center;

  gap: var(--nav-link-gap);
}

@media (hover: hover) {
  .nav-link:hover {
    opacity: var(--nav-hover-opacity);
  }
}

@media (max-width: 767px) {
  .site-header {
    gap: 16px;
  }

  .site-nav {
    flex-shrink: 0;
  }

  .nav-link {
    white-space: nowrap;
  }
}
</style>
