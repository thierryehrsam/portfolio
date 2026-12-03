<template>
  <div class="wordmark">
    <span class="wordmark-desktop">
      Thierry<br />
      Ehrsam.
    </span>

    <span class="wordmark-mobile">TE</span>
  </div>
</template>

<style scoped>
.wordmark {
  font-family: var(--font-display);
  font-size: var(--font-size-logo);
  font-weight: var(--font-weight-semibold);
  line-height: 0.9;
  letter-spacing: -0.04em;
}

.wordmark-mobile {
  display: none;
}

@media (max-width: 767px) {
  .wordmark-desktop {
    display: none;
  }

  .wordmark-mobile {
    display: inline;
  }
}
</style>
