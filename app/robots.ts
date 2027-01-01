import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

// Private pages are not listed here on purpose: Google has to open them to see that they ask not to be listed.
export default function robots (): MetadataRoute.Robots {
   return {
      rules: { userAgent: "*", allow: "/", disallow: "/api/" },
      sitemap: `${SITE_URL}/sitemap.xml`,
   };
}
