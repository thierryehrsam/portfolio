import nodemailer from "nodemailer";

/* =========================
   SPAM PROTECTION SETTINGS
   ========================= */

const REQUEST_WINDOW = 10 * 60 * 1000;
const REQUEST_LIMIT = 10;

const MAIL_WINDOW = 60 * 60 * 1000;
const MAIL_LIMIT = 30;

const MAX_BODY_SIZE = 32 * 1024;
const MAX_TRACKED_IPS = 2000;

/* =========================
   TEMPORARY RATE LIMITS
   ========================= */

const requests = new Map<
  string,
  {
    count: number;
    expiresAt: number;
  }
>();

const mailAttempts: number[] = [];

/* =========================
   CONTACT API
   ========================= */

export default defineEventHandler(async (event) => {
  setResponseHeader(event, "Cache-Control", "no-store");

  const now = Date.now();

  /* =========================
     RATE LIMITING
     ========================= */

  // Remove expired entries.
  for (const [ip, entry] of requests) {
    if (entry.expiresAt <= now) {
      requests.delete(ip);
    }
  }

  // Do not trust unverified forwarded IP headers.
  const ip =
    getRequestIP(event, {
      xForwardedFor: false,
    }) ?? "unknown";

  const existing = requests.get(ip);

  if (existing && existing.count >= REQUEST_LIMIT) {
    setResponseHeader(
      event,
      "Retry-After",
      Math.ceil((existing.expiresAt - now) / 1000),
    );

    throw createError({
      statusCode: 429,
      statusMessage: "Too many requests",
    });
  }

  if (existing) {
    existing.count++;
  } else {
    if (requests.size >= MAX_TRACKED_IPS) {
      throw createError({
        statusCode: 429,
        statusMessage: "Too many requests",
      });
    }

    requests.set(ip, {
      count: 1,
      expiresAt: now + REQUEST_WINDOW,
    });
  }

  /* =========================
     REQUEST VALIDATION
     ========================= */

  const contentType = getRequestHeader(event, "content-type")
    ?.split(";")[0]
    ?.trim()
    .toLowerCase();

  if (contentType !== "application/json") {
    throw createError({
      statusCode: 415,
      statusMessage: "Unsupported content type",
    });
  }

  const declaredSize = Number(getRequestHeader(event, "content-length") ?? 0);

  if (declaredSize > MAX_BODY_SIZE) {
    throw createError({
      statusCode: 413,
      statusMessage: "Request too large",
    });
  }

  // Read the request with a maximum size.
  const chunks: Buffer[] = [];
  let size = 0;

  const request = event.node.req;

  for await (const chunk of request.iterator({
    destroyOnReturn: false,
  })) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);

    size += buffer.length;

    if (size > MAX_BODY_SIZE) {
      request.resume();

      throw createError({
        statusCode: 413,
        statusMessage: "Request too large",
      });
    }

    chunks.push(buffer);
  }

  let body: unknown;

  try {
    body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw createError({
      statusCode: 400,
      statusMessage: "Invalid request",
    });
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw createError({
      statusCode: 400,
      statusMessage: "Invalid request",
    });
  }

  const data = body as Record<string, unknown>;

  /* =========================
     HONEYPOT
     ========================= */

  if (typeof data.website !== "string" || data.website !== "") {
    throw createError({
      statusCode: 400,
      statusMessage: "Invalid request",
    });
  }

  /* =========================
     FORM VALIDATION
     ========================= */

  const name = typeof data.name === "string" ? data.name.trim() : "";

  const email = typeof data.email === "string" ? data.email.trim() : "";

  const message = typeof data.message === "string" ? data.message.trim() : "";

  const fieldErrors: Record<string, string> = {};

  if (!name) {
    fieldErrors.name = "Bitte gib deinen Namen ein.";
  } else if (name.length > 120) {
    fieldErrors.name = "Dein Name ist zu lang.";
  }

  const emailPattern =
    /^[a-z0-9.!#$%&'*+\/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i;

  if (!email) {
    fieldErrors.email = "Bitte gib deine E-Mail-Adresse ein.";
  } else if (email.length > 254 || !emailPattern.test(email)) {
    fieldErrors.email = "Bitte gib eine gültige E-Mail-Adresse ein.";
  }

  if (!message) {
    fieldErrors.message = "Bitte gib eine Nachricht ein.";
  } else if (message.length > 5000) {
    fieldErrors.message = "Deine Nachricht ist zu lang.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    throw createError({
      statusCode: 400,
      statusMessage: "Invalid contact data",
      data: { fieldErrors },
    });
  }

  /* =========================
     SMTP CONFIGURATION
     ========================= */

  const config = useRuntimeConfig(event);

  if (!config.smtpUser || !config.smtpPassword || !config.contactRecipient) {
    console.error("Contact API: Missing SMTP configuration");

    throw createError({
      statusCode: 503,
      statusMessage: "Mail service unavailable",
    });
  }

  /* =========================
     GLOBAL MAIL LIMIT
     ========================= */

  while (mailAttempts.length > 0 && mailAttempts[0]! <= now - MAIL_WINDOW) {
    mailAttempts.shift();
  }

  if (mailAttempts.length >= MAIL_LIMIT) {
    throw createError({
      statusCode: 429,
      statusMessage: "Mail limit reached",
    });
  }

  mailAttempts.push(now);

  /* =========================
     SEND EMAIL
     ========================= */

  try {
    const transporter = nodemailer.createTransport({
      host: config.smtpHost,
      port: Number(config.smtpPort),

      secure: false,
      requireTLS: true,

      auth: {
        user: config.smtpUser,
        pass: config.smtpPassword,
      },

      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
      disableFileAccess: true,
      disableUrlAccess: true,
    });

    const result = await transporter.sendMail({
      from: {
        name: "Thierry Ehrsam – Portfolio",
        address: config.smtpUser,
      },

      to: config.contactRecipient,

      replyTo: {
        name: "",
        address: email,
      },

      subject: "Neue Kontaktanfrage – Portfolio",

      text: [
        "Du hast eine neue Kontaktanfrage erhalten.",
        "",
        `Name: ${name}`,
        `E-Mail: ${email}`,
        "",
        "Nachricht:",
        message,
      ].join("\n"),
    });

    if (!result.accepted.length) {
      throw new Error("Recipient not accepted");
    }
  } catch (error) {
    const code = (error as { code?: string })?.code;

    console.error("Contact API: Mail delivery failed", code ?? "UNKNOWN");

    throw createError({
      statusCode: 502,
      statusMessage: "Mail delivery failed",
    });
  }

  return {
    success: true,
  };
});
