export default defineEventHandler((event) => {
  const config = useRuntimeConfig(event);

  const indexable = String(config.public.siteIndexable) === "true";

  setHeader(event, "Content-Type", "text/plain; charset=utf-8");

  const lines = ["User-agent: *", "Disallow:"];

  if (indexable) {
    const sitemap = new URL("/sitemap.xml", config.public.siteUrl).href;

    lines.push(`Sitemap: ${sitemap}`);
  }

  return lines.join("\n") + "\n";
});
