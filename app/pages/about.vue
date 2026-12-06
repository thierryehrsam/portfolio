<template>
  <main class="about-page">
    <SiteHeader mode="back" />

    <div class="about-content">
      <h1>About</h1>
      <p>Thierry Ehrsam</p>
    </div>
  </main>
</template>

<style scoped>
.about-page {
  display: grid;

  grid-template-rows:
    var(--nav-height)
    minmax(0, 1fr);

  width: 100%;
  height: 100dvh;

  background: var(--color-light);
  color: var(--color-dark);
}

.about-content {
  align-self: center;
  text-align: center;

  padding: var(--page-padding);
}

h1 {
  font-size: var(--font-size-heading);
}
</style>
