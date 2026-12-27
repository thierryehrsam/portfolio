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
    <SiteWordmark v-if="mode === 'home'" full-name-mobile />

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
