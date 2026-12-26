import type { MetadataRoute } from "next";
import { endereco } from "@/lib/endereco";

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api"] }, sitemap: `${endereco}/sitemap.xml` };
}
