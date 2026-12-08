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
    <SiteWordmark v-if="mode === 'home'" />

    <NuxtLink v-else to="/" aria-label="Zur Startseite">
      <SiteWordmark />
    </NuxtLink>

    <NuxtLink v-if="mode === 'home'" to="/about" class="nav-link">
      About
    </NuxtLink>

    <button
      v-if="mode === 'back'"
      type="button"
      class="nav-link"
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

@media (hover: hover) {
  .nav-link:hover {
    opacity: var(--nav-hover-opacity);
  }
}
</style>
