import { projects } from "./content";
export const dynamic = "force-static";
export default function sitemap() {
  return process.env.SITE_URL
    ? ["", ...projects.map((p) => p.slug + "/")].map((s) => ({
        url: new URL(s, process.env.SITE_URL).href,
      }))
    : [];
}
