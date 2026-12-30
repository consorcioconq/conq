import type { MetadataRoute } from "next";
import { endereco } from "@/lib/endereco";

// Só o que deve aparecer no Google: o diagnóstico e o admin ficam de fora.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${endereco}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${endereco}/lp`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${endereco}/contempladas`, changeFrequency: "daily", priority: 0.8 },
    { url: `${endereco}/privacidade`, changeFrequency: "yearly", priority: 0.3 },
  ];
}
