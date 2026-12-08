<script setup lang="ts">
const view = useState<"gallery" | "list">("portfolio-view", () => "gallery");
</script>

<template>
  <main class="home">
    <SiteHeader class="home-header glass-header-mobile" />
    <div class="home-content">
      <GalleryView v-show="view === 'gallery'" />

      <ProjectList v-show="view === 'list'" :active="view === 'list'" />
    </div>

    <SiteFooter home class="home-footer">
      <ViewSwitch v-model="view" />
    </SiteFooter>
  </main>
</template>

<style scoped>
/* =========================
   BASE LAYOUT
   ========================= */

.home {
  display: grid;

  grid-template-columns: minmax(0, 1fr);

  grid-template-rows:
    var(--nav-height)
    minmax(0, 1fr)
    var(--footer-height);

  width: 100%;
  height: 100dvh;
}

.home-content {
  position: relative;

  width: 100%;
  height: 100%;

  min-width: 0;
  min-height: 0;
}

/* =========================
   MOBILE
   ========================= */

@media (max-width: 767px) {
  .home {
    grid-template-rows:
      minmax(0, 1fr)
      var(--footer-height);
  }

  .home-header {
    grid-area: 1 / 1;
    align-self: start;

    border-radius: 0 0 var(--mobile-header-radius) var(--mobile-header-radius);

    background: transparent;
  }

  .home-content {
    grid-area: 1 / 1;
  }
}
</style>
