import "@/styles/global.css"
import "katex/dist/katex.min.css";
import type { Metadata } from "next";
import { MonaSansFont } from "./fonts";
import { ModalProvider } from "@/components/Modal/ModalContext";
import { Toaster } from "sonner";
import { SplashScreenProvider } from "@/components/SplashScreen/SplashScreenContext";
import { UserProvider } from "@/hooks/useUser";
import { Analytics } from "@vercel/analytics/next"
import { StudyActivityProvider } from "@/components/StudyActivity/StudyActivityContext";
import SessionWrapper from "@/components/SessionWrapper/SessionWrapper";
import FontWrapper from "@/components/FontWrapper/FontWrapper";
import { HOME_DESCRIPTION, HOME_TITLE, pageMetadata, SITE_NAME, SITE_URL } from "@/lib/seo";

// Each public page sets its own address with pageMetadata(), so none of them count as a copy of the home page
const { alternates: _, ...defaults } = pageMetadata({ description: HOME_DESCRIPTION, path: "/" });

export const metadata: Metadata = {
  ...defaults,
  metadataBase: new URL(SITE_URL),
  title: { default: HOME_TITLE, template: `%s | ${SITE_NAME}` },
  applicationName: SITE_NAME,
  manifest: "/manifest.json",
  icons: { icon: "/logo-192.png", apple: "/apple-icon-180.png" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <SessionWrapper>
      <ModalProvider>
        <UserProvider>
          <StudyActivityProvider>
            <html lang="en-GB">
              <body className={MonaSansFont.className}>
                <SplashScreenProvider>
                  <FontWrapper font="Mona Sans"> {/* Mona Sans */}
                    <Toaster richColors position="top-center" />
                    {children}
                  </FontWrapper>
                </SplashScreenProvider>
                <Analytics />
              </body>
            </html>
          </StudyActivityProvider>
        </UserProvider>
      </ModalProvider>
    </SessionWrapper>
  );
}
