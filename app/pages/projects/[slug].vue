<script setup lang="ts">
import { projects } from "~/data/projects";

const route = useRoute();

const project = computed(() =>
  projects.find((item) => item.slug === route.params.slug),
);

if (!project.value) {
  throw createError({
    statusCode: 404,
    statusMessage: "Project not found",
  });
}
</script>

<template>
  <main v-if="project" class="project-page">
    <ProjectThumbnail
      class="hero-image"
      :src="project.hero || project.thumbnail"
      :placeholder="project.placeholder"
    />

    <header class="project-header">
      <NuxtLink to="/" aria-label="Zur Startseite">
        <SiteWordmark />
      </NuxtLink>

      <NuxtLink to="/">Back</NuxtLink>
    </header>

    <div class="project-title">
      <h1>{{ project.title }}</h1>
      <p>{{ project.description }}</p>
    </div>
  </main>
</template>

<style scoped>
.project-page {
  position: relative;
  min-height: 100dvh;

  display: grid;
  place-items: center;
}

.hero-image {
  position: absolute;
  inset: 0;
}

.project-header {
  position: fixed;

  top: 0;
  left: 0;
  right: 0;

  display: flex;
  align-items: center;
  justify-content: space-between;

  height: var(--nav-height);
  padding-inline: var(--page-padding);

  z-index: var(--z-navigation);
}

.project-title {
  position: relative;

  padding: var(--page-padding);
  text-align: center;
}

h1 {
  font-size: var(--font-size-heading);
}

p {
  margin-top: 16px;
}
</style>
