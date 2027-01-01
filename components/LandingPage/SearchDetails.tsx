import { HOME_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/seo";
import { links } from "./Brand";

const organization = { "@id": `${SITE_URL}/#organization` };

const details = {
   "@context": "https://schema.org",
   "@graph": [
      {
         "@type": "Organization", ...organization, name: SITE_NAME, url: `${SITE_URL}/`,
         logo: `${SITE_URL}/logo-512.png`, email: "grxndapp@gmail.com",
         sameAs: ["https://www.instagram.com/grxndapp/", links.appStore],
      },
      { "@type": "WebSite", "@id": `${SITE_URL}/#website`, name: SITE_NAME, url: `${SITE_URL}/`, inLanguage: "en-GB", publisher: organization },
      {
         "@type": "SoftwareApplication", name: SITE_NAME, url: `${SITE_URL}/`, description: HOME_DESCRIPTION,
         applicationCategory: "EducationalApplication", operatingSystem: "Web, iOS", downloadUrl: links.appStore,
         // The free plan. Pro is a paid extra on top of it.
         offers: { "@type": "Offer", price: "0", priceCurrency: "GBP" }, publisher: organization,
      },
   ],
};

/** Tells search engines what Grxnd is. Nothing shows on the page. */
export default function SearchDetails () {
   return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(details).replace(/</g, "\\u003c") }} />
}
