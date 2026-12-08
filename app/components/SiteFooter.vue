<script setup lang="ts">
import { legal } from "~/data/legal";

defineProps<{
  home?: boolean;
}>();

const year = new Date().getFullYear();
</script>

<template>
  <footer class="site-footer" :class="{ 'is-home': home }">
    <!-- OPTIONAL LEFT CONTENT -->

    <div v-if="$slots.default" class="footer-left">
      <slot />
    </div>

    <!-- COPYRIGHT -->

    <p class="footer-copyright">© {{ year }} {{ legal.name }}</p>

    <!-- LEGAL LINKS -->

    <nav class="footer-legal" aria-label="Rechtliche Informationen">
      <NuxtLink to="/impressum"> Impressum </NuxtLink>

      <NuxtLink to="/datenschutz"> Datenschutz </NuxtLink>
    </nav>
  </footer>
</template>

<style scoped>
/* =========================
   FOOTER
   ========================= */

.site-footer {
  display: grid;

  grid-template-columns:
    minmax(0, 1fr)
    auto
    minmax(0, 1fr);

  align-items: center;

  width: 100%;
  min-height: var(--footer-secondary-height);

  padding-inline: var(--page-padding);

  flex-shrink: 0;

  color: inherit;
}

.site-footer.is-home {
  min-height: var(--footer-height);
}

/* =========================
   LEFT CONTENT
   ========================= */

.footer-left {
  grid-column: 1;
  grid-row: 1;

  justify-self: start;
}

/* =========================
   COPYRIGHT
   ========================= */

.footer-copyright {
  grid-column: 2;
  grid-row: 1;

  justify-self: center;

  font-size: var(--footer-text-size);
  opacity: var(--footer-text-opacity);

  white-space: nowrap;
}

/* =========================
   LEGAL LINKS
   ========================= */

.footer-legal {
  grid-column: 3;
  grid-row: 1;

  display: flex;

  align-items: center;
  justify-self: end;

  gap: var(--footer-link-gap);

  font-size: var(--footer-text-size);
}

.footer-legal a {
  display: inline-flex;
  align-items: center;

  min-height: 24px;

  color: inherit;
  opacity: var(--footer-text-opacity);

  transition: opacity var(--duration-fast) var(--ease-smooth);
}

@media (hover: hover) {
  .footer-legal a:hover {
    opacity: 1;
  }
}

.footer-legal a:focus-visible {
  opacity: 1;

  outline: 1px solid currentColor;
  outline-offset: 4px;
}

/* =========================
   MOBILE
   ========================= */

@media (max-width: 767px) {
  .site-footer {
    grid-template-columns: 1fr;
    grid-template-rows: auto auto;

    justify-items: center;
    align-content: center;

    gap: 5px;

    padding-block: 6px;
  }

  .footer-left,
  .footer-legal,
  .footer-copyright {
    grid-column: 1;
    justify-self: center;
  }

  .footer-legal {
    grid-row: 1;
  }

  .footer-copyright {
    grid-row: 2;
  }

  /* Homepage with view switch */

  .site-footer.is-home {
    grid-template-rows: auto auto auto;
  }

  .site-footer.is-home .footer-left {
    grid-row: 1;
  }

  .site-footer.is-home .footer-legal {
    grid-row: 2;
  }

  .site-footer.is-home .footer-copyright {
    grid-row: 3;
  }
}

@media (prefers-reduced-motion: reduce) {
  .footer-legal a {
    transition: none;
  }
}
</style>
