const pages = process.env.npm_lifecycle_event === "build:pages";
const basePath = pages ? "/portfolio" : "";

export default {
  devIndicators: false,
  images: { unoptimized: true },
  basePath,
  ...(pages && { output: "export", trailingSlash: true }),
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
    ...(pages && { SITE_URL: "https://maxinebelle.github.io/portfolio/" }),
  },
};
