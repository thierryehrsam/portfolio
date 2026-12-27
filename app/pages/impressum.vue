<script setup lang="ts">
import { legal } from "~/data/legal";

useSeoMeta({
  title: "Impressum – Thierry Ehrsam",
});

usePortfolioSeo({
  title: "Impressum",
  description: "Impressum und Angaben zur Webseite von Thierry Ehrsam.",
});
</script>

<template>
  <LegalPage title="Impressum">
    <section>
      <h2>Verantwortlich für diese Website</h2>

      <p>
        {{ legal.name }}<br />
        {{ legal.country }}
      </p>

      <p>
        E-Mail:
        <a :href="`mailto:${legal.email}`">
          {{ legal.email }}
        </a>
      </p>
    </section>

    <section>
      <h2>Inhalte und externe Links</h2>

      <p>
        Diese Website dient der Präsentation eigener und gemeinschaftlich
        realisierter Projekte. Für die Inhalte verlinkter externer Websites sind
        deren jeweilige Betreiber verantwortlich.
      </p>
    </section>

    <section>
      <h2>Urheberrechte</h2>

      <p>
        Die veröffentlichten Texte, Bilder, Videos und Gestaltungselemente
        unterliegen dem Urheberrecht. Die Rechte liegen bei
        {{ legal.name }} oder den jeweiligen Rechteinhabenden. Eine
        Weiterverwendung ist nur im gesetzlich zulässigen Rahmen oder mit
        entsprechender Genehmigung gestattet.
      </p>
    </section>
  </LegalPage>
</template>
