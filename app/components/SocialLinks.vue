<script setup lang="ts">
import { about } from "~/data/about";
</script>

<template>
  <div
    v-if="about.socials.youtube || about.socials.linkedin"
    class="social-links"
  >
    <!-- YOUTUBE -->

    <a
      v-if="about.socials.youtube"
      :href="about.socials.youtube"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="YouTube"
      title="YouTube"
      class="social-link social-youtube radial-hover"
    >
      <svg
        v-for="layer in ['base', 'hover']"
        :key="layer"
        :class="{ 'radial-hover-fill': layer === 'hover' }"
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        <path
          fill-rule="evenodd"
          d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8ZM9.6 15.6 15.8 12 9.6 8.4v7.2Z"
        />
      </svg>
    </a>

    <!-- LINKEDIN -->

    <a
      v-if="about.socials.linkedin"
      :href="about.socials.linkedin"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="LinkedIn"
      title="LinkedIn"
      class="social-link social-linkedin radial-hover"
    >
      <svg
        v-for="layer in ['base', 'hover']"
        :key="layer"
        :class="{ 'radial-hover-fill': layer === 'hover' }"
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        <path
          d="M2.7 0a2.7 2.7 0 1 1 0 5.4 2.7 2.7 0 0 1 0-5.4ZM.4 7H5v17H.4ZM8 7h4.5v2.3c1.3-1.8 2.9-2.8 5.3-2.8C22.5 6.5 24 9.4 24 14v10h-5v-9.2c0-2.5-.7-4-3-4-2.3 0-3 1.7-3 4V24H8Z"
        />
      </svg>
    </a>
  </div>
</template>

<style scoped>
.social-links {
  display: flex;
  align-items: center;

  gap: var(--about-social-gap);
}

.social-link {
  display: grid;
  place-items: center;

  width: var(--about-social-size);
  height: var(--about-social-size);

  color: inherit;
}

.social-link svg {
  grid-area: 1 / 1;

  display: block;

  width: 100%;
  height: 100%;

  fill: currentColor;
}

.social-link .radial-hover-fill {
  color: color-mix(
    in srgb,
    var(--color-text) calc(var(--about-social-hover-opacity) * 100%),
    var(--about-background)
  );
}

.social-youtube svg {
  transform: scale(var(--about-youtube-scale));
}

.social-linkedin svg {
  transform: scale(var(--about-linkedin-scale));
}

.social-link:focus-visible {
  outline: 1px solid currentColor;
  outline-offset: 5px;
}
</style>
