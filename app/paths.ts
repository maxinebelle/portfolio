// Use the exported HTML pages directly, without prefetching Next server data.
export const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
export const projectPath = (slug: string) =>
  basePath + "/" + slug + (basePath ? "/" : "");
