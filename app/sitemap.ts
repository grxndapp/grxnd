import type { MetadataRoute } from "next";
import { publishedPosts } from "@/lib/blog";
import { SITE_URL } from "@/lib/seo";

// Checked every hour, so a new Monday post is added by itself
export const revalidate = 3600;

const pages = ["", "/download", "/pricing", "/feedback", "/privacy", "/terms"];

export default function sitemap (): MetadataRoute.Sitemap {
   const posts = publishedPosts();
   return [
      ...pages.map(path => ({ url: `${SITE_URL}${path}` })),
      { url: `${SITE_URL}/blog`, lastModified: posts[0]?.published },
      ...posts.map(post => ({ url: `${SITE_URL}/blog/${post.slug}`, lastModified: post.updated ?? post.published })),
   ];
}
