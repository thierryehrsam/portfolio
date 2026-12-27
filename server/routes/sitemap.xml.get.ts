import { projects } from "#shared/data/projects";

export default defineEventHandler((event) => {
  const config = useRuntimeConfig(event);

  if (String(config.public.siteIndexable) !== "true") {
    throw createError({
      statusCode: 404,
      statusMessage: "Sitemap not available",
    });
  }

  const paths = [
    "/",
    "/about",
    "/contact",
    ...projects.map(
      (project) => `/projects/${encodeURIComponent(project.slug)}`,
    ),
  ];

  const urls = paths.map((path) => {
    const url = new URL(path, config.public.siteUrl).href;

    return `  <url>
    <loc>${url.replace(/&/g, "&amp;")}</loc>
  </url>`;
  });

  setHeader(event, "Content-Type", "application/xml; charset=utf-8");

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>`;
});
