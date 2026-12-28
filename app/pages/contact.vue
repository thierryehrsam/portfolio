<script setup lang="ts">
import { legal } from "~/data/legal";

/* =========================
   FORMULAR
   ========================= */

const form = reactive({
  name: "",
  email: "",
  message: "",
  website: "",
});

const status = ref("");
const statusType = ref<"success" | "error" | null>(null);
const isSubmitting = ref(false);

const fieldNames = ["name", "email", "message"] as const;

type ContactField = (typeof fieldNames)[number];

const errors = reactive<Record<ContactField, string>>({
  name: "",
  email: "",
  message: "",
});

const requiredMessages = {
  name: "Bitte gib deinen Namen ein.",
  email: "Bitte gib deine E-Mail-Adresse ein.",
  message: "Bitte gib eine Nachricht ein.",
};

function validateField(
  field: ContactField,
  input: HTMLInputElement | HTMLTextAreaElement,
) {
  let error = "";

  if (!input.value.trim()) {
    error = requiredMessages[field];
  } else if (field === "email" && input.validity.typeMismatch) {
    error = "Bitte gib eine gültige E-Mail-Adresse ein.";
  } else if (input.maxLength > 0 && input.value.length > input.maxLength) {
    error = "Deine Eingabe ist zu lang.";
  }

  errors[field] = error;

  return !error;
}

function onFormInput(event: Event) {
  status.value = "";
  statusType.value = null;

  const input = event.target;

  if (
    !(input instanceof HTMLInputElement) &&
    !(input instanceof HTMLTextAreaElement)
  ) {
    return;
  }

  const field = input.name as ContactField;

  if (fieldNames.includes(field) && errors[field]) {
    validateField(field, input);
  }
}

async function submitForm(event: Event) {
  // Prevent duplicate submissions.
  if (isSubmitting.value) return;

  status.value = "";
  statusType.value = null;

  const formElement = event.currentTarget as HTMLFormElement;

  let firstInvalid: HTMLInputElement | HTMLTextAreaElement | null = null;

  /* =========================
     CLIENT VALIDATION
     ========================= */

  for (const field of fieldNames) {
    const input = formElement.elements.namedItem(field) as
      | HTMLInputElement
      | HTMLTextAreaElement
      | null;

    if (!input) continue;

    if (!validateField(field, input) && !firstInvalid) {
      firstInvalid = input;
    }
  }

  if (firstInvalid) {
    statusType.value = "error";
    status.value = "Bitte überprüfe die markierten Felder.";

    await nextTick();

    firstInvalid.focus();

    return;
  }

  /* =========================
     SEND MESSAGE
     ========================= */

  isSubmitting.value = true;

  try {
    const result = await $fetch<{ success: boolean }>("/api/contact", {
      method: "POST",

      body: {
        name: form.name.trim(),
        email: form.email.trim(),
        message: form.message.trim(),
        website: form.website,
      },

      retry: 0,
    });

    if (!result.success) {
      throw new Error("Mail delivery could not be confirmed");
    }

    /* =========================
       SUCCESS
       ========================= */

    form.name = "";
    form.email = "";
    form.message = "";
    form.website = "";

    statusType.value = "success";

    status.value = "Danke für deine Nachricht! Ich melde mich bei dir.";
  } catch (error) {
    /* =========================
       SERVER ERRORS
       ========================= */

    statusType.value = "error";

    const apiError = error as {
      statusCode?: number;
      response?: {
        status?: number;
      };
      data?: {
        data?: {
          fieldErrors?: Partial<Record<ContactField, string>>;
        };
      };
    };

    const code = apiError.statusCode ?? apiError.response?.status;

    const serverErrors = apiError.data?.data?.fieldErrors;

    if (code === 400 && serverErrors) {
      for (const field of fieldNames) {
        const message = serverErrors[field];

        if (typeof message === "string") {
          errors[field] = message;

          if (!firstInvalid) {
            firstInvalid = formElement.elements.namedItem(field) as
              | HTMLInputElement
              | HTMLTextAreaElement
              | null;
          }
        }
      }

      status.value = "Bitte überprüfe die markierten Felder.";
    } else if (code === 429) {
      status.value =
        "Zu viele Anfragen. Bitte versuche es später erneut oder schreib mir direkt per E-Mail.";
    } else {
      status.value =
        "Der Versand konnte nicht bestätigt werden. Bitte versuche es später erneut oder schreib mir direkt per E-Mail.";
    }
  } finally {
    isSubmitting.value = false;
  }

  if (firstInvalid) {
    await nextTick();

    firstInvalid.focus();
  }
}

/* =========================
   MOUSE PARALLAX
   ========================= */

const { page, onPointerMove, resetParallax } = useMouseParallax("contact");

usePortfolioSeo({
  title: "Contact",
  description:
    "Kontakt zu Thierry Ehrsam für gemeinsame Projekte, Ideen und Anfragen rund um Live Communication, Film und Regie.",
});
</script>

<template>
  <main
    ref="page"
    class="contact-page"
    @pointermove="onPointerMove"
    @pointerleave="resetParallax"
  >
    <!-- NAVIGATION -->

    <SiteHeader mode="back" class="contact-header glass-header" />

    <!-- CONTACT LAYOUT -->

    <section class="contact-layout">
      <!-- LEFT COLUMN -->

      <div class="contact-intro">
        <div class="contact-side-inner">
          <h1 class="contact-heading">Let's talk.</h1>

          <p>
            Eine Idee, ein gemeinsames Projekt oder einfach eine Frage? Ich
            freue mich, von dir zu hören.
          </p>
        </div>
      </div>

      <!-- CENTER COLUMN -->

      <div class="contact-form-area">
        <form
          class="contact-form"
          aria-label="Kontaktformular"
          novalidate
          @submit.prevent="submitForm"
          @input="onFormInput"
        >
          <!-- NAME -->

          <div class="contact-field">
            <label for="contact-name">Dein Name</label>

            <input
              id="contact-name"
              v-model="form.name"
              name="name"
              type="text"
              autocomplete="name"
              placeholder="Wie heisst du?"
              maxlength="120"
              :readonly="isSubmitting"
              :aria-invalid="Boolean(errors.name)"
              :aria-describedby="errors.name ? 'contact-name-error' : undefined"
              required
            />

            <Transition name="contact-error">
              <div v-if="errors.name" class="contact-error-collapse">
                <p id="contact-name-error" class="contact-field-error">
                  <span>{{ errors.name }}</span>
                </p>
              </div>
            </Transition>
          </div>

          <!-- EMAIL -->

          <div class="contact-field">
            <label for="contact-email">Deine E-Mail</label>

            <input
              id="contact-email"
              v-model="form.email"
              name="email"
              type="email"
              autocomplete="email"
              placeholder="name@example.com"
              maxlength="254"
              :readonly="isSubmitting"
              :aria-invalid="Boolean(errors.email)"
              :aria-describedby="
                errors.email ? 'contact-email-error' : undefined
              "
              required
            />

            <Transition name="contact-error">
              <div v-if="errors.email" class="contact-error-collapse">
                <p id="contact-email-error" class="contact-field-error">
                  <span>{{ errors.email }}</span>
                </p>
              </div>
            </Transition>
          </div>

          <!-- MESSAGE -->

          <div class="contact-field">
            <label for="contact-message">Deine Nachricht</label>

            <textarea
              id="contact-message"
              v-model="form.message"
              name="message"
              placeholder="Erzähl mir von deiner Idee …"
              maxlength="5000"
              :readonly="isSubmitting"
              :aria-invalid="Boolean(errors.message)"
              :aria-describedby="
                errors.message ? 'contact-message-error' : undefined
              "
              required
            ></textarea>

            <Transition name="contact-error">
              <div v-if="errors.message" class="contact-error-collapse">
                <p id="contact-message-error" class="contact-field-error">
                  <span>{{ errors.message }}</span>
                </p>
              </div>
            </Transition>
          </div>

          <!-- HONEYPOT -->

          <div class="contact-honeypot" aria-hidden="true">
            <label for="contact-website"> Dieses Feld bitte leer lassen </label>

            <input
              id="contact-website"
              v-model="form.website"
              name="website"
              type="text"
              tabindex="-1"
              autocomplete="off"
            />
          </div>

          <!-- SUBMIT -->

          <div class="contact-actions">
            <button
              type="submit"
              class="contact-submit"
              :disabled="isSubmitting"
              :aria-busy="isSubmitting"
            >
              <span
                class="contact-submit-label"
                :class="{ 'is-hidden': isSubmitting }"
                :aria-hidden="isSubmitting"
              >
                Nachricht senden
              </span>

              <span
                class="contact-submit-label"
                :class="{ 'is-hidden': !isSubmitting }"
                :aria-hidden="!isSubmitting"
              >
                <span class="contact-spinner" aria-hidden="true"></span>
                Wird gesendet
              </span>
            </button>

            <p class="contact-privacy">
              <NuxtLink to="/datenschutz"> Hinweise zum Datenschutz </NuxtLink>
            </p>

            <Transition name="contact-error">
              <div
                v-if="status"
                class="contact-error-collapse contact-status-collapse"
                aria-hidden="true"
              >
                <p
                  class="contact-status"
                  :class="{
                    'is-success': statusType === 'success',
                    'is-error': statusType === 'error',
                  }"
                >
                  <span>
                    <svg
                      v-if="statusType === 'success'"
                      class="contact-status-icon"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="1.8"
                      aria-hidden="true"
                    >
                      <circle cx="12" cy="12" r="9" />
                      <path d="m8 12 3 3 5-6" />
                    </svg>

                    {{ status }}
                  </span>
                </p>
              </div>
            </Transition>

            <p
              class="contact-status-announcement"
              role="status"
              aria-live="polite"
            >
              {{ isSubmitting ? "Nachricht wird gesendet." : status }}
            </p>
          </div>
        </form>
      </div>

      <!-- RIGHT COLUMN -->

      <div class="contact-direct">
        <div class="contact-side-inner contact-direct-content">
          <h2 class="contact-heading">Lieber direkt?</h2>

          <div class="contact-direct-links">
            <a :href="`mailto:${legal.email}`" class="contact-email">
              E-Mail
            </a>

            <SocialLinks />
          </div>
        </div>
      </div>
    </section>

    <SiteFooter />
  </main>
</template>

<style scoped>
/* =========================
   BASE
   ========================= */

.contact-page {
  position: relative;

  display: flex;
  flex-direction: column;

  width: 100%;
  min-height: 100dvh;

  background: var(--contact-background);
  color: var(--contact-text-color);

  --color-text: var(--contact-text-color);

  --selection-background: var(--contact-text-color);
  --selection-text: var(--contact-background);

  --contact-mouse-x: 0;
  --contact-mouse-y: 0;
}

/* =========================
   NAVIGATION
   ========================= */

.contact-header {
  position: fixed;

  top: 0;
  left: 0;

  width: 100%;

  z-index: var(--z-navigation);
}

/* =========================
   DESKTOP LAYOUT
   ========================= */

.contact-layout {
  display: grid;

  grid-template-columns:
    minmax(0, 1fr)
    minmax(0, var(--contact-form-width))
    minmax(0, 1fr);

  align-items: center;

  column-gap: var(--contact-column-gap);

  flex: 1 0 auto;

  width: 100%;
  max-width: var(--content-max-width);

  margin-inline: auto;

  padding: calc(var(--nav-height) + 16px) var(--page-padding)
    max(
      16px,
      calc(
        var(--nav-height) + 16px -
          var(--footer-secondary-height, var(--footer-height))
      )
    );
}

/* =========================
   SIDE CONTENT
   ========================= */

.contact-heading {
  font-family: var(--font-display);
  font-size: var(--contact-heading-size);
  font-weight: var(--font-weight-medium);

  line-height: 1;
  letter-spacing: -0.025em;
}

.contact-intro {
  justify-self: end;

  text-align: right;
}

.contact-intro p {
  max-width: 28ch;

  margin-top: var(--contact-content-gap);

  font-size: var(--font-size-body);
  line-height: 1.45;
}

.contact-direct-content,
.contact-direct-links {
  display: flex;
  flex-direction: column;

  align-items: flex-start;

  gap: var(--contact-content-gap);
}

.contact-email {
  font-size: var(--font-size-body);

  text-decoration: underline;
  text-underline-offset: 4px;

  transition: opacity var(--duration-fast) var(--ease-smooth);
}

/* =========================
   CONTACT FORM
   ========================= */

.contact-form-area {
  min-width: 0;
}

.contact-form {
  position: relative;

  display: flex;
  flex-direction: column;

  gap: var(--contact-field-gap);

  width: 100%;

  padding: var(--contact-form-padding);

  background: var(--contact-form-background);
  color: var(--contact-form-text);

  border-radius: var(--contact-form-radius);

  --color-text: var(--contact-form-text);

  --selection-background: var(--contact-form-text);
  --selection-text: var(--contact-form-background);
}

/* =========================
   FORM FIELDS
   ========================= */

.contact-field {
  display: flex;
  flex-direction: column;

  gap: 0;
}

.contact-field label {
  font-size: var(--contact-label-size);
  font-weight: var(--font-weight-medium);

  color: var(--contact-form-muted);

  transition:
    color var(--duration-normal) var(--ease-smooth),
    text-shadow var(--duration-normal) var(--ease-smooth);
  margin-bottom: 4px;
}

.contact-field:focus-within label {
  color: var(--contact-form-text);

  text-shadow: var(--contact-label-glow);
}

.contact-field input,
.contact-field textarea {
  display: block;

  width: 100%;
  min-width: 0;

  padding: 6px 0 10px;

  background: transparent;
  color: inherit;

  border: none;
  border-bottom: 1px solid var(--contact-field-border);

  border-radius: 0;

  font-family: var(--font-body);
  font-size: var(--contact-field-size);
  font-weight: var(--font-weight-regular);
  line-height: 1.4;

  transition:
    border-color var(--duration-fast) var(--ease-smooth),
    box-shadow var(--duration-fast) var(--ease-smooth);
}

.contact-field input::placeholder,
.contact-field textarea::placeholder {
  color: var(--contact-form-muted);
  opacity: 1;
}

.contact-field input:focus,
.contact-field textarea:focus {
  outline: none;

  border-color: var(--contact-form-text);

  box-shadow: 0 2px 0 var(--contact-form-text);
}

@media (forced-colors: active) {
  .contact-field input:focus-visible,
  .contact-field textarea:focus-visible {
    outline: 2px solid Highlight;
    outline-offset: 3px;
  }
}

.contact-field textarea {
  min-height: var(--contact-message-height);

  resize: vertical;
}

/* =========================
   FORM VALIDATION
   ========================= */

.contact-field-error {
  color: var(--contact-error-color);

  font-size: 12px;
  line-height: 1.4;

  margin-top: 2px;
}

.contact-field input[aria-invalid="true"],
.contact-field textarea[aria-invalid="true"] {
  border-color: var(--contact-error-color);
}

.contact-field input[aria-invalid="true"]:focus,
.contact-field textarea[aria-invalid="true"]:focus {
  box-shadow: 0 2px 0 var(--contact-error-color);
}

/* =========================
   ERROR ANIMATION
   ========================= */

.contact-error-collapse {
  display: grid;

  grid-template-rows: 1fr;

  width: 100%;

  opacity: 1;
}

.contact-error-collapse > p {
  min-height: 0;

  overflow: hidden;

  margin: 0;
}

.contact-error-collapse > p > span {
  display: block;

  padding-top: 6px;
}

.contact-status-collapse > p > span {
  padding-top: 12px;
}

.contact-error-enter-active,
.contact-error-leave-active {
  transition:
    grid-template-rows var(--contact-error-duration) var(--ease-standard),
    opacity var(--contact-error-duration) var(--ease-smooth);
}

.contact-error-enter-from,
.contact-error-leave-to {
  grid-template-rows: 0fr;

  opacity: 0;
}

/* =========================
   HONEYPOT
   ========================= */

.contact-honeypot,
.contact-status-announcement {
  position: absolute;

  width: 1px;
  height: 1px;

  overflow: hidden;

  clip-path: inset(50%);

  white-space: nowrap;

  pointer-events: none;
}

/* =========================
   SUBMIT BUTTON
   ========================= */

.contact-actions {
  display: flex;
  flex-direction: column;

  align-items: flex-start;

  margin-top: 6px;
}

.contact-submit {
  padding: var(--contact-button-padding);

  background: var(--contact-form-text);
  color: var(--contact-form-background);

  border: 1px solid transparent;
  border-radius: var(--contact-button-radius);

  font-family: var(--font-display);
  font-size: var(--contact-button-size);
  font-weight: var(--font-weight-medium);

  line-height: 1.2;
  letter-spacing: -0.02em;

  display: inline-grid;
  place-items: center;

  transition:
    transform var(--duration-normal) var(--ease-smooth),
    background var(--duration-normal) var(--ease-smooth),
    box-shadow var(--duration-normal) var(--ease-smooth);
}

.contact-submit-label {
  grid-area: 1 / 1;

  display: inline-flex;
  align-items: center;
  justify-content: center;

  gap: 8px;

  transition: opacity var(--duration-fast) var(--ease-smooth);
}

.contact-submit-label.is-hidden {
  opacity: 0;
}

.contact-submit:disabled {
  cursor: wait;

  opacity: var(--contact-loading-opacity);

  transform: none;
  box-shadow: none;
}

.contact-spinner {
  display: block;

  width: 0.8em;
  height: 0.8em;

  border: 1.5px solid currentColor;
  border-right-color: transparent;

  border-radius: 50%;
}

.contact-submit:disabled .contact-spinner {
  animation: contact-spin var(--contact-spinner-duration) linear infinite;
}

@keyframes contact-spin {
  to {
    transform: rotate(360deg);
  }
}

@media (hover: hover) {
  .contact-submit:hover {
    transform: translateY(-2px) scale(1.02);

    background: color-mix(in srgb, var(--contact-form-text) 92%, transparent);

    box-shadow: 0 4px 18px rgba(255, 255, 255, 0.1);
  }

  .contact-email:hover {
    opacity: var(--nav-hover-opacity);
  }
}

.contact-submit:active {
  transform: scale(0.98);
}

/* =========================
   PRIVACY AND STATUS
   ========================= */

.contact-privacy,
.contact-status {
  font-size: 12px;

  line-height: 1.5;
}

.contact-privacy {
  margin-top: 12px;

  color: var(--contact-form-muted);
}

.contact-privacy a {
  text-decoration: underline;
  text-underline-offset: 3px;
}

.contact-status.is-success {
  color: var(--contact-success-color);
}

.contact-status.is-error {
  color: var(--contact-error-color);
}

.contact-status-icon {
  display: inline-block;

  width: 1.1em;
  height: 1.1em;

  margin-right: 4px;

  vertical-align: -0.2em;
}

/* =========================
   MOUSE PARALLAX
   ========================= */

@media (min-width: 960px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) {
  .contact-form {
    transform: translate3d(
      calc(var(--contact-mouse-x) * var(--contact-form-shift)),
      calc(var(--contact-mouse-y) * var(--contact-form-shift)),
      0
    );
  }

  .contact-side-inner {
    transform: translate3d(
      calc(var(--contact-mouse-x) * var(--contact-side-shift)),
      calc(var(--contact-mouse-y) * var(--contact-side-shift)),
      0
    );
  }

  .contact-form,
  .contact-side-inner {
    transition: transform var(--contact-motion-duration) var(--ease-smooth);
  }

  /* Keep interactive elements stable */

  .contact-layout:focus-within .contact-form,
  .contact-layout:focus-within .contact-side-inner {
    transform: none;
  }
}

/* =========================
   TABLET AND MOBILE
   ========================= */

@media (max-width: 959px) {
  .contact-layout {
    display: flex;
    flex-direction: column;

    align-items: stretch;
    justify-content: center;

    gap: var(--contact-column-gap);

    max-width: calc(var(--contact-form-width) + var(--page-padding) * 2);

    padding: calc(var(--nav-height) + 24px) var(--page-padding) 40px;
  }

  .contact-intro {
    text-align: left;
  }

  .contact-intro p {
    max-width: 42ch;
  }

  .contact-direct-links {
    flex-direction: row;

    align-items: center;

    gap: var(--contact-content-gap);
  }

  .contact-direct .contact-heading {
    font-size: clamp(26px, 6vw, 34px);
  }
}

@media (max-width: 767px) {
  .contact-submit {
    width: 100%;

    text-align: center;
  }

  .contact-privacy {
    align-self: center;
  }
}

/* =========================
   REDUCED MOTION
   ========================= */

@media (prefers-reduced-motion: reduce) {
  .contact-submit,
  .contact-submit:hover,
  .contact-submit:active {
    transform: none;
    transition: none;
  }

  .contact-field label {
    transition: none;
  }

  .contact-error-enter-active,
  .contact-error-leave-active {
    transition: none;
  }

  .contact-submit:disabled .contact-spinner {
    animation: none;
  }

  .contact-submit-label {
    transition: none;
  }
}

button[type="submit"]:focus-visible {
  outline: 2px solid var(--contact-form-text);
  outline-offset: 4px;
}
</style>
