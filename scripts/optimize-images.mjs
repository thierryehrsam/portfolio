import sharp from "sharp";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import {
  access,
  mkdir,
  readdir,
  readFile,
  writeFile,
  rename,
} from "node:fs/promises";

/* =========================
   PATHS
   ========================= */

const root = fileURLToPath(new URL("../", import.meta.url));

const sourceRoot = path.join(root, "image-sources");
const outputRoot = path.join(root, "public/media/optimized");

const manifestPath = path.join(root, "app/generated/image-manifest.json");

const publicPath = "/media/optimized";

/* =========================
   IMAGE CONFIGURATION
   ========================= */

const profiles = {
  thumbnail: {
    widths: [480, 960, 1440, 1920],
    quality: 82,
  },

  hero: {
    widths: [768, 1440, 1920, 2560],
    quality: 86,
  },

  content: {
    widths: [240, 640, 1000, 1600, 2000],
    quality: 85,
  },

  portrait: {
    widths: [400, 800, 1200],
    quality: 85,
  },

  poster: {
    widths: [240, 640, 1280, 1920],
    quality: 85,
  },
};

const blurSize = 64;
const blurQuality = 70;
const blurStrength = 8;
const encodingEffort = 4;

const generatorVersion = 1;

const extensions = new Set([".jpg", ".jpeg", ".png", ".webp", ".tif", ".tiff"]);

const validName = /^[a-z0-9][a-z0-9_-]*$/;

/* =========================
   HELPERS
   ========================= */

function getProfile(name) {
  if (name === "thumbnail") return profiles.thumbnail;
  if (name === "hero") return profiles.hero;
  if (name === "portrait") return profiles.portrait;

  if (name.startsWith("youtube-poster") || name.startsWith("poster")) {
    return profiles.poster;
  }

  return profiles.content;
}

function formatSize(bytes) {
  if (bytes >= 1_000_000) {
    return `${(bytes / 1_000_000).toFixed(2)} MB`;
  }

  return `${Math.round(bytes / 1000)} KB`;
}

async function fileExists(file) {
  try {
    await access(file);
    return true;
  } catch {
    return false;
  }
}

async function readManifest() {
  try {
    return JSON.parse(await readFile(manifestPath, "utf8"));
  } catch (error) {
    if (error.code === "ENOENT") return {};

    throw error;
  }
}

function sortEntries(entries) {
  return entries.sort((a, b) => a.name.localeCompare(b.name));
}

/* =========================
   IMAGE PROCESSING
   ========================= */

async function processImage(folder, file, previousManifest) {
  const extension = path.extname(file);
  const name = path.basename(file, extension);

  const id = `${folder}/${name}`;
  const profile = getProfile(name);

  const sourcePath = path.join(sourceRoot, folder, file);

  const outputFolder = path.join(outputRoot, folder);

  await mkdir(outputFolder, { recursive: true });

  const input = await readFile(sourcePath);

  const metadata = await sharp(input).metadata();

  if (
    metadata.format === "tiff" &&
    (metadata.depth === "float" || metadata.space === "scrgb")
  ) {
    throw new Error(`Unsupported HDR TIFF: ${id}. Please export as SDR sRGB.`);
  }

  if (!metadata.width || !metadata.height) {
    throw new Error(`Invalid image dimensions: ${id}`);
  }

  if ((metadata.pages ?? 1) > 1) {
    throw new Error(`Animated or multi-page image not supported: ${id}`);
  }

  // Respect the original EXIF orientation.

  const rotated = [5, 6, 7, 8].includes(metadata.orientation);

  const sourceWidth = rotated ? metadata.height : metadata.width;

  // Never generate images larger than the source.

  const maxWidth = Math.min(sourceWidth, Math.max(...profile.widths));

  const widths = [
    ...new Set([
      ...profile.widths.filter((width) => width <= maxWidth),
      maxWidth,
    ]),
  ].sort((a, b) => a - b);

  // Update filenames when the image or settings change.

  const hash = createHash("sha256")
    .update(input)
    .update(
      JSON.stringify({
        profile,
        blurSize,
        blurQuality,
        blurStrength,
        encodingEffort,
        generatorVersion,
        sharp: sharp.versions,
      }),
    )
    .digest("hex")
    .slice(0, 16);

  /* =========================
   SOCIAL MEDIA IMAGE
   ========================= */

  let socialImage;

  if (name === "hero") {
    const filename = `hero-social-v1-${hash}.jpg`;

    const socialOutput = path.join(outputFolder, filename);

    if (!(await fileExists(socialOutput))) {
      await sharp(input, {
        autoOrient: true,
      })
        .resize({
          width: 1200,
          height: 630,
          fit: "cover",
          position: "centre",
        })
        .flatten({
          background: "#181818",
        })
        .jpeg({
          quality: 85,
        })
        .toFile(socialOutput);
    }

    socialImage = `${publicPath}/${folder}/${filename}`;
  }

  function getFilename(width) {
    return `${name}-${width}-${hash}.webp`;
  }

  const previous = previousManifest[id];

  const existingFiles = await Promise.all(
    widths.map((width) =>
      fileExists(path.join(outputFolder, getFilename(width))),
    ),
  );

  // Skip unchanged images.

  if (
    previous?.hash === hash &&
    previous.variants?.length === widths.length &&
    previous.blurDataUrl &&
    existingFiles.every(Boolean)
  ) {
    console.log(`— ${id}: unchanged`);

    return [
      id,
      {
        ...previous,
        socialImage,
      },
    ];
  }

  const variants = [];

  for (const width of widths) {
    const filename = getFilename(width);

    const info = await sharp(input, {
      autoOrient: true,
    })
      .resize({
        width,
        withoutEnlargement: true,
      })
      .webp({
        quality: profile.quality,
        effort: encodingEffort,
      })
      .toFile(path.join(outputFolder, filename));

    variants.push({
      src: `${publicPath}/${folder}/${filename}`,
      width: info.width,
      height: info.height,
      bytes: info.size,
    });
  }

  /* =========================
     BLUR-UP PLACEHOLDER
     ========================= */

  const blur = await sharp(input, {
    autoOrient: true,
  })
    .resize({
      width: blurSize,
      height: blurSize,
      fit: "inside",
      withoutEnlargement: true,
    })
    .blur(blurStrength)
    .webp({ quality: blurQuality })
    .toBuffer();

  const largest = variants.at(-1);

  const fallback = variants.find((variant) => variant.width >= 960) ?? largest;

  console.log(`✓ ${id}`);
  console.log(`  Original: ${formatSize(input.length)}`);
  console.log(`  Variants: ${variants.length}`);
  console.log(`  Largest: ${formatSize(largest.bytes)}`);

  return [
    id,
    {
      hash,
      src: fallback.src,
      width: largest.width,
      height: largest.height,

      blurDataUrl: `data:image/webp;base64,${blur.toString("base64")}`,

      socialImage,

      variants,
    },
  ];
}

/* =========================
   MAIN
   ========================= */

async function main() {
  await mkdir(sourceRoot, { recursive: true });
  await mkdir(outputRoot, { recursive: true });

  await mkdir(path.dirname(manifestPath), {
    recursive: true,
  });

  const previousManifest = await readManifest();

  const manifest = Object.create(null);
  const seen = new Set();

  const folders = sortEntries(
    await readdir(sourceRoot, {
      withFileTypes: true,
    }),
  );

  console.log("\nOptimizing portfolio images...\n");

  for (const folder of folders) {
    if (!folder.isDirectory()) continue;
    if (folder.name.startsWith(".")) continue;

    if (!validName.test(folder.name)) {
      throw new Error(`Invalid folder name: ${folder.name}`);
    }

    const files = sortEntries(
      await readdir(path.join(sourceRoot, folder.name), {
        withFileTypes: true,
      }),
    );

    for (const file of files) {
      if (!file.isFile()) continue;

      const extension = path.extname(file.name).toLowerCase();

      if (!extensions.has(extension)) continue;

      const name = path.basename(file.name, path.extname(file.name));

      if (!validName.test(name)) {
        throw new Error(`Invalid image name: ${file.name}`);
      }

      const id = `${folder.name}/${name}`;

      if (seen.has(id)) {
        throw new Error(`Duplicate image name: ${id}`);
      }

      seen.add(id);

      const [key, image] = await processImage(
        folder.name,
        file.name,
        previousManifest,
      );

      manifest[key] = image;
    }
  }

  if (
    Object.keys(manifest).length === 0 &&
    Object.keys(previousManifest).length > 0
  ) {
    throw new Error("No source images found. Existing manifest preserved.");
  }

  // Replace the manifest only after processing succeeds.

  const temporaryManifest = `${manifestPath}.tmp`;

  await writeFile(temporaryManifest, JSON.stringify(manifest, null, 2), "utf8");

  await rename(temporaryManifest, manifestPath);

  console.log(`\nDone. ${Object.keys(manifest).length} images available.`);
}

main().catch((error) => {
  console.error("\nImage optimization failed:");
  console.error(error.message);

  process.exitCode = 1;
});
