const pages = process.env.npm_lifecycle_event === "build:pages";
const basePath = pages ? "/portfolio" : "";
const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const siteUrl = pages
  ? "https://maxinebelle.github.io/portfolio/"
  : process.env.SITE_URL || (productionHost && `https://${productionHost}/`);

export default {
  devIndicators: false,
  images: { unoptimized: true },
  basePath,
  trailingSlash: true,
  ...(pages && { output: "export" }),
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
    ...(siteUrl && { SITE_URL: siteUrl }),
  },
};
