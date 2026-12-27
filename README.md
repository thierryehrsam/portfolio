# Thierry Ehrsam – Portfolio

Persönliche Portfolio-Webseite, umgesetzt mit Nuxt 4, Vue und TypeScript.

## Setup

```bash
npm install
npm run images
npm run dev
```

Der Entwicklungsserver läuft standardmässig auf `http://localhost:3000`.

## Inhalte

- `shared/data/projects.ts` – Projekte und Projektinhalte
- `app/data/about.ts` – About-Seite
- `app/data/legal.ts` – Kontaktangaben und rechtliche Informationen
- `app/assets/css/` – Globale Styles und Designvariablen

## Bilder

Die Originalbilder werden projektweise in `image-sources/` abgelegt.

```text
image-sources/
├── nachhall/
│   ├── thumbnail.jpg
│   ├── hero.jpg
│   ├── bild-01.jpg
│   └── bild-02.jpg
└── about/
    └── portrait.jpg
```

Ordner- und Dateinamen bestehen aus Kleinbuchstaben, Zahlen, Bindestrichen
oder Unterstrichen. Unterstützt werden JPG, PNG, WebP und TIFF.

Die Bilder werden in den Projektdaten ohne Dateiendung referenziert,
beispielsweise `nachhall/thumbnail` oder `nachhall/bild-01`.

```bash
npm run images
```

Das Script erstellt automatisch responsive WebP-Varianten und Blur-Platzhalter.
Die Benennung als `thumbnail`, `hero`, `portrait` oder `poster` bestimmt
das Optimierungsprofil. Unveränderte Bilder werden übersprungen.

Generierte Dateien:

- `public/media/optimized/`
- `app/generated/image-manifest.json`

Bestehende statische Bilder können weiterhin über ihren öffentlichen Pfad
referenziert werden, beispielsweise `/media/_dummy/nachhall/hero.svg`.

Originalbilder, öffentliche Medien, das generierte Manifest und die Favicons
sind von Git ausgeschlossen und müssen separat gesichert werden.

## Umgebungsvariablen

Die lokale Konfiguration erfolgt über `.env`.

```dotenv
NUXT_SMTP_HOST=mail.infomaniak.com
NUXT_SMTP_PORT=587
NUXT_SMTP_USER=
NUXT_SMTP_PASSWORD=
NUXT_CONTACT_RECIPIENT=

NUXT_PUBLIC_SITE_URL=https://thierryehrsam.ch
NUXT_PUBLIC_SITE_INDEXABLE=false
NUXT_PUBLIC_SITE_SOCIAL_IMAGE=
```

SMTP-Zugangsdaten dürfen nicht im Repository gespeichert werden.
Die Indexierung bleibt bis zur Veröffentlichung deaktiviert.

## Build und Prüfung

```bash
npm run typecheck
npm run build
npm run preview
```

Abhängigkeiten können mit `npm audit` auf bekannte Sicherheitslücken
überprüft werden.

## Deployment

Das Projekt wird als Nuxt-Node-Anwendung betrieben.

```bash
npm run build
NODE_ENV=production node .output/server/index.mjs
```

Die generierten Medien und das Bildmanifest müssen vor dem Build vorhanden
sein. Die Umgebungsvariablen werden auf dem Hosting separat konfiguriert.
