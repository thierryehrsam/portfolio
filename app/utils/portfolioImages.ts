import imageManifest from "~/generated/image-manifest.json";

/* =========================
   TYPES
   ========================= */

type ImageVariant = {
  src: string;
  width: number;
  height: number;
  bytes: number;
};

type GeneratedImage = {
  hash: string;
  src: string;
  width: number;
  height: number;
  blurDataUrl: string;
  variants: ImageVariant[];
  socialImage?: string;
};

type PortfolioImage = {
  src: string;
  width?: number;
  height?: number;
  blurDataUrl?: string;
  srcset?: string;
  variants: ImageVariant[];
  socialImage?: string;
};

const manifest = imageManifest as Record<string, GeneratedImage>;

/* =========================
   IMAGE RESOLUTION
   ========================= */

export function resolvePortfolioImage(src?: string): PortfolioImage | null {
  if (!src) return null;

  const generated = Object.prototype.hasOwnProperty.call(manifest, src)
    ? manifest[src]
    : undefined;

  // Generated responsive image.

  if (generated) {
    return {
      ...generated,

      srcset: generated.variants
        .map((variant) => `${variant.src} ${variant.width}w`)
        .join(", "),
    };
  }

  // Existing local image paths, including dummy images.

  if (src.startsWith("/") && !src.startsWith("//")) {
    return {
      src,
      variants: [],
    };
  }

  return null;
}

/* =========================
   SMALL IMAGE VARIANT
   ========================= */

export function getSmallImageSrc(src?: string): string {
  const image = resolvePortfolioImage(src);

  return image?.variants[0]?.src ?? image?.src ?? "";
}
