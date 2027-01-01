import "@/components/LandingPage/landing.css"
import "@/components/Blog/blog.css"
import { readablePosts } from "@/lib/blog";
import { pageMetadata } from "@/lib/seo";
import { trialIsOn } from "@/lib/proOffer";
import { offers } from "@/components/LandingPage/offer";
import PostCard from "@/components/Blog/PostCard";
import Header from "@/components/LandingPage/Header";
import FinalCta from "@/components/LandingPage/FinalCta";
import Footer from "@/components/LandingPage/Footer";

export const metadata = pageMetadata({
   title: "Study tips and revision guides",
   description: "Short, simple guides to revising, planning and sitting your exams. For school, college and university students. New every Monday.",
   path: "/blog",
});

// Rebuilt every 10 minutes, so a new post shows up on its day
export const revalidate = 600;

export default function BlogPage () {
   const [newest, ...older] = readablePosts();

   return (
      <main className="lp blog">
         <Header />
         <section className="blog-hero">
            <div className="lp-wrap">
               <h1>Studying, <em>made simpler.</em></h1>
               <p className="lp-lead">Short guides to the things students get stuck on. There’s a new one every Monday.</p>
               {newest && <PostCard post={newest} big />}
            </div>
         </section>
         {older.length > 0 && <section className="lp-wrap blog-older" aria-label="More posts">
            {older.map(post => <PostCard key={post.slug} post={post} />)}
         </section>}
         <FinalCta offer={trialIsOn() ? offers.freeTrial : offers.firstMonth} />
         <Footer />
      </main>
   )
}
