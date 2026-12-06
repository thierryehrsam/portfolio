<script setup lang="ts">
import { projects } from "~/data/projects";
</script>

<template>
  <section class="project-list" aria-label="Alle Projekte">
    <div class="project-list-inner">
      <NuxtLink
        v-for="project in projects"
        :key="project.slug"
        :to="`/projects/${project.slug}`"
        class="project-link"
        :prefetch="false"
      >
        {{ project.title }}
      </NuxtLink>
    </div>
  </section>
</template>

<style scoped>
.project-list {
  display: flex;

  width: 100%;
  height: 100%;
  min-height: 0;

  padding: var(--page-padding);

  overflow-y: auto;
}

.project-list-inner {
  display: flex;
  flex-wrap: wrap;

  justify-content: center;
  align-items: center;

  column-gap: var(--list-column-gap);
  row-gap: var(--list-row-gap);

  width: 100%;
  max-width: var(--list-max-width);

  margin: auto;
}

.project-link {
  position: relative;

  font-family: var(--font-display);
  font-size: var(--font-size-project-list);
  font-weight: var(--list-font-weight);
  line-height: var(--list-line-height);

  letter-spacing: -0.03em;

  transition: opacity var(--duration-fast) var(--ease-smooth);
}

@media (hover: hover) {
  .project-link:hover {
    opacity: var(--nav-hover-opacity);
  }
}

/* =========================
   MOBILE
   ========================= */

@media (max-width: 767px) {
  .project-list {
    padding: calc(var(--nav-height) + 24px) var(--page-padding) 24px;
  }

  .project-list-inner {
    flex-direction: column;
    flex-wrap: nowrap;

    gap: var(--list-row-gap);

    text-align: center;
  }
}
</style>
