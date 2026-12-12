import type { MetadataRoute } from "next";

const BASE_URL = "https://summafund.co.id";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = ["", "/about", "/assets", "/projects", "/board", "/foreword"];

  return routes.map((route) => ({
    url: `${BASE_URL}${route}`,
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority: route === "" ? 1 : 0.8,
  }));
}
