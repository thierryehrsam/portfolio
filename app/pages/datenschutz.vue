<script setup lang="ts">
import { legal } from "~/data/legal";

usePortfolioSeo({
  title: "Datenschutz",
  description:
    "Informationen zum Datenschutz auf der Webseite von Thierry Ehrsam.",
});
</script>

<template>
  <LegalPage title="Datenschutz" :last-updated="legal.lastUpdated">
    <!-- RESPONSIBILITY -->

    <section>
      <h2>Verantwortliche Person</h2>

      <p>
        Verantwortlich für die Bearbeitung von Personendaten auf dieser Website
        ist {{ legal.name }}. Die Kontaktangaben befinden sich im
        <NuxtLink to="/impressum">Impressum</NuxtLink>.
      </p>

      <p>
        Die Bearbeitung von Personendaten erfolgt nach dem geltenden Schweizer
        Datenschutzrecht.
      </p>
    </section>

    <!-- HOSTING -->

    <section>
      <h2>Hosting und Serverprotokolle</h2>

      <p>
        Diese Website wird bei der Infomaniak Network SA in der Schweiz
        gehostet. Beim Aufruf der Website werden technisch bedingte
        Zugriffsdaten wie IP-Adresse, Zugriffszeitpunkt, aufgerufene Inhalte und
        Browserinformationen verarbeitet.
      </p>

      <p>
        Diese Daten dienen dem sicheren und zuverlässigen Betrieb der Website
        sowie der Fehleranalyse. Sie werden gemäss den Aufbewahrungsfristen des
        Hostinganbieters gespeichert.
      </p>

      <p>
        Weitere Informationen:
        <a
          href="https://www.infomaniak.com/de/agb/datenschutzrichtlinien"
          target="_blank"
          rel="noopener noreferrer"
        >
          Datenschutz bei Infomaniak </a
        >.
      </p>
    </section>

    <!-- CONTACT -->

    <section>
      <h2>Kontaktaufnahme</h2>

      <p>
        Bei einer Kontaktaufnahme per E-Mail oder Kontaktformular werden die
        angegebenen Daten, insbesondere Name, E-Mail-Adresse und
        Nachrichteninhalt, zur Bearbeitung und Beantwortung der Anfrage
        verwendet.
      </p>

      <p>
        Anfragen über das Kontaktformular werden per E-Mail an mich übermittelt.
        Dabei werden die eingesetzten Hosting- und E-Mail-Dienstleister
        einbezogen.
      </p>

      <p>
        Die Daten werden so lange aufbewahrt, wie dies für die Bearbeitung der
        Anfrage, die weitere Kommunikation oder aufgrund gesetzlicher
        Verpflichtungen erforderlich ist.
      </p>
    </section>

    <!-- YOUTUBE -->

    <section>
      <h2>YouTube-Videos</h2>

      <p>
        Auf dieser Website sind Videos der Plattform YouTube eingebunden.
        Hierfür wird der erweiterte Datenschutzmodus über youtube-nocookie.com
        verwendet.
      </p>

      <p>
        Bereits beim Laden von Videos und YouTube-Vorschaubildern können
        Personendaten, insbesondere IP-Adressen, Geräteinformationen und
        Nutzungsdaten, an Google übermittelt werden. YouTube kann dabei Cookies
        und ähnliche Technologien einsetzen.
      </p>

      <p>
        Eine Datenbearbeitung kann insbesondere in Irland und den USA sowie in
        weiteren Ländern erfolgen. Google stützt internationale
        Datenübermittlungen nach eigenen Angaben unter anderem auf
        Angemessenheitsbeschlüsse, das Swiss–US Data Privacy Framework und
        Standardvertragsklauseln.
      </p>

      <p>
        Weitere Informationen:
        <a
          href="https://policies.google.com/privacy?hl=de"
          target="_blank"
          rel="noopener noreferrer"
        >
          Datenschutzerklärung von Google
        </a>
        und
        <a
          href="https://policies.google.com/privacy/frameworks?hl=de"
          target="_blank"
          rel="noopener noreferrer"
        >
          internationale Datenübermittlungen </a
        >.
      </p>
    </section>

    <!-- COOKIES AND EXTERNAL SERVICES -->

    <section>
      <h2>Cookies und externe Dienste</h2>

      <p>
        Diese Website verwendet keine eigenen Analyse- oder
        Werbetracking-Dienste. Eingebettete Drittanbieterinhalte können jedoch
        Cookies oder ähnliche Technologien einsetzen.
      </p>

      <p>
        Bei der Nutzung externer Links, beispielsweise zu YouTube oder LinkedIn,
        gelten die Datenschutzbestimmungen der jeweiligen Anbieter.
      </p>

      <p>
        Im Sitzungsspeicher des Browsers wird gespeichert, ob die Startanimation
        bereits angezeigt wurde. Diese Information dient ausschliesslich der
        Darstellung der Website und wird nicht für Analyse- oder Werbezwecke
        verwendet.
      </p>

      <p>
        Du kannst die Speicherung von Website-Daten über die Einstellungen
        deines Browsers einschränken oder gespeicherte Daten löschen.
      </p>
    </section>

    <!-- DATA PROTECTION RIGHTS -->

    <section>
      <h2>Deine Rechte</h2>

      <p>
        Du hast im Rahmen des geltenden Datenschutzrechts insbesondere das Recht
        auf Auskunft über deine Personendaten sowie auf deren Berichtigung oder
        Löschung, sofern die gesetzlichen Voraussetzungen erfüllt sind.
      </p>

      <p>
        Entsprechende Anfragen kannst du über die im
        <NuxtLink to="/impressum">Impressum</NuxtLink>
        angegebenen Kontaktdaten stellen.
      </p>
    </section>
  </LegalPage>
</template>
