<template>
  <main class="home">
    <header class="home-header">
      <SiteWordmark />
    </header>

    <GalleryView />

    <footer class="home-footer">
      <div class="view-navigation">
        <span class="active">Galerie</span>
      </div>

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

/* =========================
   HEADER
   ========================= */

.home-header {
  position: relative;

  display: flex;
  align-items: center;
  justify-content: space-between;

  height: var(--nav-height);
  padding-inline: var(--page-padding);

  z-index: var(--z-navigation);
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

.view-navigation {
  font-size: var(--font-size-nav);
  color: var(--color-muted);
}

.view-navigation .active {
  color: var(--color-text);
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

  .home > .gallery {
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
