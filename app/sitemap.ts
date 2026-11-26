import type { MetadataRoute } from "next";
import { getUsernamesByIds } from "@/db/user.db";
import { getPublishedProfiles } from "@/db/user_data.db";
import { getUserIdsWithPlatform } from "@/db/social_channel.db";

export const revalidate = 86400; // regenerate once per day

const BASE = (process.env.NEXT_PUBLIC_APP_URL ?? "https://kloot.io").replace(/\/$/, "");

const STATIC: MetadataRoute.Sitemap = [
  { url: BASE,                   changeFrequency: "monthly", priority: 1.0 },
  { url: `${BASE}/o/pricing`,    changeFrequency: "weekly",  priority: 0.7 },
  { url: `${BASE}/o/about`,      changeFrequency: "monthly", priority: 0.5 },
  { url: `${BASE}/o/privacy`,    changeFrequency: "yearly",  priority: 0.3 },
  { url: `${BASE}/o/terms`,      changeFrequency: "yearly",  priority: 0.3 },
];

/**
 * Only profiles that render as a real, indexable page are listed:
 * the user has published at least once AND has Instagram connected.
 * Unpublished / disconnected profiles are noindex or a placeholder page.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [published, connectedIds] = await Promise.all([
    getPublishedProfiles(),
    getUserIdsWithPlatform("instagram"),
  ]);

  const connected = new Set(connectedIds.map(String));
  const publishedAt = new Map<string, Date | undefined>();
  for (const p of published) {
    const id = String(p.user_id);
    if (connected.has(id)) publishedAt.set(id, p.updated_at);
  }

  const users = await getUsernamesByIds([...publishedAt.keys()]);

  const profileUrls: MetadataRoute.Sitemap = users.map((user) => ({
    url: `${BASE}/${user.username}`,
    lastModified: publishedAt.get(String(user._id)) ?? user.updatedAt ?? new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  return [...STATIC, ...profileUrls];
}
