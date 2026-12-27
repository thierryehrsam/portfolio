import { resolvePortfolioImage } from "~/utils/portfolioImages";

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

export async function getSelectionColors(src: string) {
  const asset = resolvePortfolioImage(src);

  if (!asset) return null;

  const image = new Image();

  image.src = asset.blurDataUrl ?? asset.src;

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

  let dominant: ColorBucket | undefined;

  for (const bucket of buckets.values()) {
    if (!dominant || bucket.count > dominant.count) {
      dominant = bucket;
    }
  }

  if (!dominant) return null;

  const color: RGB = {
    r: Math.round(dominant.r / dominant.count),
    g: Math.round(dominant.g / dominant.count),
    b: Math.round(dominant.b / dominant.count),
  };

  /* Improve visibility on dark pages */

  while (getLuminance(color) < 0.14) {
    color.r = Math.ceil(color.r + (255 - color.r) * 0.1);
    color.g = Math.ceil(color.g + (255 - color.g) * 0.1);
    color.b = Math.ceil(color.b + (255 - color.b) * 0.1);
  }

  return {
    background: `rgb(${color.r}, ${color.g}, ${color.b})`,
    text: getReadableTextColor(color),
  };
}
