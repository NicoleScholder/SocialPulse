import type { MetadataRoute } from "next";

// Internes Tool: Suchmaschinen sollen nichts davon aufnehmen.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: "/" } };
}
