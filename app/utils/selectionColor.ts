import { resolvePortfolioImage } from "~/utils/portfolioImages";
import { getSmallImageSrc } from "~/utils/portfolioImages";

type RGB = {
  r: number;
  g: number;
  b: number;
};

type ColorBucket = RGB & {
  count: number;
};

/* =========================
   RELATIVE LUMINANCE
   ========================= */

function getLuminance(color: RGB): number {
  const linearize = (value: number) => {
    const channel = value / 255;

    return channel <= 0.04045
      ? channel / 12.92
      : Math.pow((channel + 0.055) / 1.055, 2.4);
  };

  return (
    0.2126 * linearize(color.r) +
    0.7152 * linearize(color.g) +
    0.0722 * linearize(color.b)
  );
}

/* =========================
   CONTRAST
   ========================= */

function getReadableTextColor(color: RGB): string {
  const luminance = getLuminance(color);

  const blackContrast = (luminance + 0.05) / 0.05;

  const whiteContrast = 1.05 / (luminance + 0.05);

  return blackContrast >= whiteContrast ? "#000000" : "#ffffff";
}

/* =========================
   DOMINANT COLOR
   ========================= */

export async function getSelectionColors(src: string, manualColor?: string) {
  /* Manual color override */

  const customColor = manualColor?.trim();

  if (customColor && /^#[0-9a-f]{6}$/i.test(customColor)) {
    const color: RGB = {
      r: parseInt(customColor.slice(1, 3), 16),
      g: parseInt(customColor.slice(3, 5), 16),
      b: parseInt(customColor.slice(5, 7), 16),
    };

    return {
      background: customColor,
      text: getReadableTextColor(color),
    };
  }

  /* Automatic color detection */

  const asset = resolvePortfolioImage(src);

  if (!asset) return null;

  const imageSrc = getSmallImageSrc(src);

  if (!imageSrc) return null;

  const image = new Image();

  image.src = imageSrc;

  await image.decode();

  const canvas = document.createElement("canvas");

  const scale = Math.min(
    1,
    64 / Math.max(image.naturalWidth, image.naturalHeight),
  );

  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));

  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));

  const context = canvas.getContext("2d");

  if (!context) return null;

  context.drawImage(image, 0, 0, canvas.width, canvas.height);

  const { data } = context.getImageData(0, 0, canvas.width, canvas.height);

  const buckets = new Map<string, ColorBucket>();

  /* Group similar colors */

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i]!;
    const g = data[i + 1]!;
    const b = data[i + 2]!;
    const alpha = data[i + 3]!;

    // Ignore transparent pixels.

    if (alpha < 200) continue;

    const key = [
      Math.floor(r / 32),
      Math.floor(g / 32),
      Math.floor(b / 32),
    ].join("-");

    const bucket = buckets.get(key) ?? {
      r: 0,
      g: 0,
      b: 0,
      count: 0,
    };

    bucket.r += r;
    bucket.g += g;
    bucket.b += b;
    bucket.count++;

    buckets.set(key, bucket);
  }

  /* Find the most common color group */

  /* =========================
   DOMINANT ACCENT COLOR
   ========================= */

  let dominant: ColorBucket | undefined;
  let accent: ColorBucket | undefined;

  let bestScore = 0;

  const pixelCount = Array.from(buckets.values()).reduce(
    (total, bucket) => total + bucket.count,
    0,
  );

  const minimumCount = Math.max(3, Math.ceil(pixelCount * 0.01));

  for (const bucket of buckets.values()) {
    // Keep the dominant color as a neutral fallback.

    if (!dominant || bucket.count > dominant.count) {
      dominant = bucket;
    }

    // Ignore colors that occur only in small areas.

    if (bucket.count < minimumCount) continue;

    const r = bucket.r / bucket.count;
    const g = bucket.g / bucket.count;
    const b = bucket.b / bucket.count;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);

    const chroma = max - min;
    const saturation = max > 0 ? chroma / max : 0;

    // Ignore very dark and nearly neutral colors.

    if (max < 48 || chroma < 25 || saturation < 0.2) {
      continue;
    }

    // Prefer frequent and saturated colors.

    const score = bucket.count * (1 + saturation * 2) * (1 + chroma / 255);

    if (score > bestScore) {
      bestScore = score;
      accent = bucket;
    }
  }

  dominant = accent ?? dominant;

  if (!dominant) return null;

  const color: RGB = {
    r: Math.round(dominant.r / dominant.count),
    g: Math.round(dominant.g / dominant.count),
    b: Math.round(dominant.b / dominant.count),
  };

  /* =========================
   ACCENT COLOR ENHANCEMENT
   ========================= */

  if (accent) {
    const max = Math.max(color.r, color.g, color.b);
    const min = Math.min(color.r, color.g, color.b);
    const range = max - min;

    if (range > 0) {
      // Preserve the original hue.

      const hue = {
        r: (color.r - min) / range,
        g: (color.g - min) / range,
        b: (color.b - min) / range,
      };

      const saturation = 0.6;
      let lightness = 0.3;

      function applyColor() {
        const chroma = (1 - Math.abs(2 * lightness - 1)) * saturation;

        const base = lightness - chroma / 2;

        color.r = Math.round((base + hue.r * chroma) * 255);
        color.g = Math.round((base + hue.g * chroma) * 255);
        color.b = Math.round((base + hue.b * chroma) * 255);
      }

      applyColor();

      // Increase brightness without reducing saturation.

      while (getLuminance(color) < 0.14 && lightness < 0.75) {
        lightness = Math.min(0.75, lightness + 0.025);

        applyColor();
      }
    }
  } else {
    // Keep neutral colors for monochrome images.

    while (getLuminance(color) < 0.14) {
      color.r = Math.ceil(color.r + (255 - color.r) * 0.1);
      color.g = Math.ceil(color.g + (255 - color.g) * 0.1);
      color.b = Math.ceil(color.b + (255 - color.b) * 0.1);
    }
  }

  return {
    background: `rgb(${color.r}, ${color.g}, ${color.b})`,
    text: getReadableTextColor(color),
  };
}
