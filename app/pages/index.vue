<script setup lang="ts">
const view = useState<"gallery" | "list">("portfolio-view", () => "gallery");
</script>

<template>
  <main class="home">
    <SiteHeader class="home-header" />

    <div class="home-content">
      <GalleryView v-show="view === 'gallery'" />

      <ProjectList v-show="view === 'list'" :active="view === 'list'" />
    </div>

    <footer class="home-footer">
      <ViewSwitch v-model="view" />

      <div class="copyright">
        © {{ new Date().getFullYear() }} Thierry Ehrsam
      </div>
    </footer>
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
   FOOTER
   ========================= */

.home-footer {
  position: relative;

  display: flex;
  align-items: center;

  padding-inline: var(--page-padding);

  z-index: var(--z-navigation);
}

.copyright {
  position: absolute;

  left: 50%;
  transform: translateX(-50%);

  font-size: 12px;
  color: var(--color-muted);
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

    background: var(--glass-background);
    backdrop-filter: blur(var(--glass-blur));
    -webkit-backdrop-filter: blur(var(--glass-blur));
  }

  .home-content {
    grid-area: 1 / 1;
  }

  .home-footer {
    grid-area: 2 / 1;

    justify-content: center;
  }

  .copyright {
    display: none;
  }
}
</style>
