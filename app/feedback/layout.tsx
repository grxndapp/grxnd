import type { Metadata } from "next";

export const metadata: Metadata = {
   title: "Feedback",
   description: "Tell us what you like about Grxnd, what needs fixing and what you want next.",
   alternates: { canonical: "https://grxnd.app/feedback" },
};

export default function FeedbackLayout ({ children }: { children: React.ReactNode }) {
   return children;
}
