<template>
  <main class="setup">
    <SiteWordmark />

    <div class="setup-content">
      <h1>Selected Work.</h1>
      <p>Multimedia Production & Creative Direction</p>
    </div>

    <footer>© {{ new Date().getFullYear() }} Thierry Ehrsam</footer>
  </main>
</template>

<style scoped>
.setup {
  height: 100dvh;
  width: 100%;
  padding: var(--page-padding);

  display: grid;
  grid-template-rows: auto minmax(0, 1fr) auto;
}

.setup-content {
  align-self: center;
  text-align: center;
}

h1 {
  font-size: var(--font-size-heading);
  letter-spacing: -0.03em;
}

p {
  margin-top: 16px;
  color: var(--color-muted);
}

footer {
  font-size: 12px;
  text-align: center;
  color: var(--color-muted);
}
</style>
