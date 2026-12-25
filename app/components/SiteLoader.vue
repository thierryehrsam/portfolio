<script setup lang="ts">
const props = defineProps<{
  revealing: boolean;
  intro: boolean;
  controlled: boolean;
  showWordmark: boolean;
}>();

const emit = defineEmits<{
  finished: [];
}>();

function onAnimationEnd(event: AnimationEvent) {
  if (!props.revealing) return;

  if (
    !event.animationName.startsWith("loader-reveal") &&
    !event.animationName.startsWith("loader-quick-reveal")
  ) {
    return;
  }

  emit("finished");
}
</script>

<template>
  <div
    class="site-loader"
    :class="{
      'is-controlled': controlled,
      'is-first-intro': intro,
      'is-revealing': revealing,
      'is-quick-reveal': revealing && !intro,
    }"
    role="status"
    @animationend.self="onAnimationEnd"
    @wheel.prevent
  >
    <span class="loader-announcement"> Portfolio wird geladen. </span>

    <div class="loader-identity" aria-hidden="true">
      <div class="loader-content">
        <div v-if="showWordmark" class="loader-wordmark">
          <SiteWordmark />
        </div>

        <div class="loader-track">
          <span class="loader-progress"></span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* =========================
   BASE
   ========================= */

.site-loader {
  position: fixed;
  inset: 0;

  z-index: var(--z-loader);

  display: grid;
  place-items: center;

  overflow: hidden;

  background: var(--loader-background);
  color: var(--loader-text);

  touch-action: none;

  /* Fallback if initialization fails. */

  opacity: 0;
  visibility: hidden;

  animation:
    loader-show 1ms step-end var(--loader-show-delay) forwards,
    loader-failsafe 1ms linear var(--loader-failsafe) forwards;
}

/* =========================
   IDENTITY
   ========================= */

.loader-content {
  display: flex;
  flex-direction: column;
  align-items: center;

  gap: 24px;
  animation: loader-content-in var(--duration-fast) var(--loader-ease) both;
}

.loader-wordmark {
  --font-size-logo: var(--loader-logo-size);
}

/* =========================
   LOADING INDICATOR
   ========================= */

.loader-track {
  position: relative;

  width: var(--loader-line-width);
  height: var(--loader-line-height);

  overflow: hidden;

  border-radius: 20px;

  background: color-mix(
    in srgb,
    currentColor calc(var(--loader-line-opacity) * 100%),
    transparent
  );
}

.loader-progress {
  position: absolute;

  top: 0;
  bottom: 0;
  left: 0;

  width: 45%;

  border-radius: inherit;

  background: currentColor;

  animation: loader-progress var(--loader-line-duration) ease-in-out infinite;
}

/* =========================
   REVEAL
   ========================= */

.site-loader.is-controlled {
  animation: loader-show 1ms step-end var(--loader-show-delay) forwards;
}

/* Show the first intro immediately */

.site-loader.is-first-intro:not(.is-revealing),
:global(html[data-portfolio-intro="first"] .site-loader:not(.is-revealing)) {
  opacity: 1;
  visibility: visible;
}

/* Full intro reveal */

.site-loader.is-revealing {
  visibility: visible;

  animation: loader-reveal var(--loader-reveal-duration) var(--loader-ease) both;
}

/* Short functional loader reveal */

.site-loader.is-quick-reveal {
  animation: loader-quick-reveal var(--loader-quick-duration) ease-out both;
}

.is-revealing .loader-identity {
  animation: loader-content-out calc(var(--loader-reveal-duration) * 0.45)
    var(--loader-ease) both;
}

.is-quick-reveal .loader-identity {
  animation-duration: var(--loader-quick-duration);
}

/* =========================
   KEYFRAMES
   ========================= */

@keyframes loader-content-in {
  from {
    opacity: 0;
    transform: translateY(4px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes loader-content-out {
  from {
    opacity: 1;
    transform: scale(1);
  }

  to {
    opacity: 0;
    transform: scale(0.9);
  }
}

@keyframes loader-progress {
  from {
    transform: translateX(-100%);
  }

  to {
    transform: translateX(325%);
  }
}

@keyframes loader-reveal {
  0% {
    opacity: 1;
  }

  40%,
  100% {
    opacity: 0;
  }
}

@media (min-width: 768px) {
  @keyframes loader-reveal {
    0% {
      opacity: 1;
    }

    30%,
    100% {
      opacity: 0;
    }
  }
}

@keyframes loader-quick-reveal {
  from {
    opacity: 1;
  }

  to {
    opacity: 0;
  }
}

@keyframes loader-failsafe {
  to {
    visibility: hidden;
    pointer-events: none;
  }
}

@keyframes loader-show {
  to {
    opacity: 1;
    visibility: visible;
  }
}

/* =========================
   ACCESSIBILITY
   ========================= */

.loader-announcement {
  position: absolute;

  width: 1px;
  height: 1px;

  overflow: hidden;

  clip-path: inset(50%);
  white-space: nowrap;
}

@media (prefers-reduced-motion: reduce) {
  .loader-content,
  .loader-progress {
    animation: none;
  }
}
</style>
