import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
   title: "Feedback",
   description: "Tell us what you like about Grxnd, what needs fixing and what you want next.",
   path: "/feedback",
});

export default function FeedbackLayout ({ children }: { children: React.ReactNode }) {
   return children;
}
