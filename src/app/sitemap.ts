import type { MetadataRoute } from "next";
import { SITE_URL } from "@/modules/site/url";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const languages = { "pt-BR": `${SITE_URL}/pt-BR`, en: `${SITE_URL}/en` };
  const paths = ["", "/privacy", "/subprocessors", "/terms"];
  return ["pt-BR", "en"].flatMap((locale) =>
    paths.map((path) => ({
      url: `${SITE_URL}/${locale}${path}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: path === "" ? 1 : 0.3,
      ...(path === "" ? { alternates: { languages } } : {}),
    })),
  );
}
