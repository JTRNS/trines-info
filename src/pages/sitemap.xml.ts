import type { APIRoute } from "astro";
import { getCollection } from "astro:content";

const SITE = "https://trines.info";

const escapeXML = (value: string) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");

export const GET: APIRoute = async () => {
  const posts = await getCollection("blog");

  const entries = [
    { path: "/", changefreq: "monthly", priority: "1.0" },
    { path: "/feed/", changefreq: "weekly", priority: "0.5" },
    ...posts.map((post) => ({
      path: `/blog/${post.id}/`,
      lastmod: post.data.pubDate.toISOString(),
      changefreq: "yearly",
      priority: "0.7",
    })),
  ];

  const urls = entries
    .map((entry) => {
      const loc = escapeXML(new URL(entry.path, SITE).href);
      const lastmod = entry.lastmod
        ? `<lastmod>${escapeXML(entry.lastmod)}</lastmod>`
        : "";
      return `<url><loc>${loc}</loc>${lastmod}<changefreq>${entry.changefreq}</changefreq><priority>${entry.priority}</priority></url>`;
    })
    .join("");

  const xml = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`;

  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
};
