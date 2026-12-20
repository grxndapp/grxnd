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

export const metadata: Metadata = {
  title: {
    default: "Grxnd | AI Study Helper",
    template: "%s | Grxnd AI Study Helper"
  },
  description:
    "Get instant AI-powered help with SQA past papers, personalized revision plans, and essay feedback. Built for UK students preparing for GCSE, A-Levels, National 5, Higher, and Advanced Higher exams.",
  keywords: [
    "SQA",
    "Scottish exams",
    "National 5",
    "Higher",
    "Advanced Higher",
    "Scottish curriculum",
    "revision planner",
    "AI tutor",
    "AI study helper",
    "past paper solutions",
    "exam preparation Scotland",
    "Scottish education",
    "GCSE revision",
    "A level revision",
    "AS level revision",
    "National 5 revision",
    "Scottish Higher revision",
    "Advanced Higher revision",
    "AQA GCSE revision",
    "Edexcel GCSE revision",
    "OCR A level revision",
    "WJEC GCSE revision",
    "CCEA GCSE revision",
    "GCSE revision timetable",
    "GCSE maths practice questions",
    "GCSE English essay feedback",
    "A level biology flashcards",
    "A level chemistry revision notes",
    "mock exam revision planner",
    "AI flashcard maker from notes",
    "lecture notes to quiz",
    "university exam revision planner",
  ],
  icons: "https://grxnd.app/logo.png",
  openGraph: {
    title: "Grxnd | AI Study Helper",
    description:
      "AI homework help, personalized revision plans, past paper solutions, and essay feedback. Tailored for UK students in GCSE, A-Levels, National 5, Higher, and Advanced Higher.",
    url: "https://grxnd.app",
    siteName: "Grxnd | AI Study Helper",
    images: [
      {
        url: "https://grxnd.app/logo.png",
        width: 500,
        height: 500,
        alt: "AI Study Helper for UK Students",
      },
    ],
    locale: "en_GB",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Grxnd | AI Study Helper",
    description:
      "AI-powered revision help for GCSE, A-Levels, National 5, Higher, and Advanced Higher exams. Get study plans, past paper solutions, and essay feedback.",
    images: ["https://grxnd.app/logo.png"],
  },
  alternates: {
    canonical: "https://grxnd.app",
  },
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
            <html lang="en">
              <head>
                <link rel="shortcut icon" href="favicon.ico" type="image/x-icon" />
                <link rel="manifest" href="/manifest.json" />
                <link rel="apple-touch-icon" href="/favicon.ico" />
                <script 
                  defer data-web-identifier="ayom" 
                  data-party="visora" 
                  data-website-id="a1367ce6-4581-4686-a061-eae57659d191" 
                  src="https://visora.vercel.app/cdn/track.js" 
                />
              </head>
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
