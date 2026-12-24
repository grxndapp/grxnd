'use client'
import { useRouter } from "next/navigation";
import { useEffect } from "react";

/**
 * Gets pages ready before they're clicked, for buttons that use router.push (a <Link> does this by
 * itself). It only loads each page's code and loading screen, not the user's data, so clicks respond
 * straight away and the data is still fresh. Next.js only does this on the live site, not in npm run dev.
 */
export function usePrefetch (hrefs: string[]) {
   const router = useRouter();
   const list = hrefs.join(" ");

   useEffect(() => {
      list.split(" ").filter(Boolean).forEach(href => router.prefetch(href));
   }, [router, list]);
}
