import "@/components/LandingPage/landing.css"
import "@/components/Blog/blog.css"
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { publishedPosts, readablePosts } from "@/lib/blog";
import { pageMetadata, SHARE_IMAGE, SITE_URL } from "@/lib/seo";
import { trialIsOn } from "@/lib/proOffer";
import { offers } from "@/components/LandingPage/offer";
import { Tick } from "@/components/LandingPage/Brand";
import PostPicture from "@/components/Blog/PostArt";
import PostBlock from "@/components/Blog/PostBlock";
import PostCard, { PostMeta } from "@/components/Blog/PostCard";
import PostNav from "@/components/Blog/PostNav";
import Header from "@/components/LandingPage/Header";
import FinalCta from "@/components/LandingPage/FinalCta";
import Footer from "@/components/LandingPage/Footer";

type Props = { params: Promise<{ slug: string }> };

// Rebuilt every 10 minutes, so a post opens on its day
export const revalidate = 600;

export function generateStaticParams () {
   return publishedPosts().map(({ slug }) => ({ slug }));
}

const findPost = (slug: string) => readablePosts().find(post => post.slug === slug);

export async function generateMetadata ({ params }: Props): Promise<Metadata> {
   const post = findPost((await params).slug);
   if (!post) return { title: "Post not found" };
   const shared = pageMetadata({ title: post.searchTitle ?? post.title, description: post.description, path: `/blog/${post.slug}` });
   const images = [post.image ? { url: post.image, width: 1200, height: 630, alt: post.title } : SHARE_IMAGE];

   return {
      ...shared,
      openGraph: { ...shared.openGraph, title: post.title, images, type: "article", publishedTime: post.published, modifiedTime: post.updated ?? post.published },
      twitter: { ...shared.twitter, title: post.title, images },
   };
}

export default async function BlogPostPage ({ params }: Props) {
   const post = findPost((await params).slug);
   if (!post) notFound();

   const url = `${SITE_URL}/blog/${post.slug}`;
   const more = readablePosts().filter(({ slug }) => slug !== post.slug).slice(0, 2);
   const grxnd = { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: "Grxnd", url: SITE_URL };
   // What Google reads to show the post with its date and picture
   const articleData = {
      "@context": "https://schema.org",
      "@graph": [
         {
            "@type": "BlogPosting", headline: post.title, description: post.description, url, mainEntityOfPage: url, inLanguage: "en-GB",
            image: SITE_URL + (post.image ?? SHARE_IMAGE.url), datePublished: post.published, dateModified: post.updated ?? post.published,
            author: grxnd, publisher: grxnd,
         },
         {
            "@type": "BreadcrumbList", itemListElement: [
               { "@type": "ListItem", position: 1, name: "Blog", item: `${SITE_URL}/blog` },
               { "@type": "ListItem", position: 2, name: post.title, item: url },
            ],
         },
      ],
   };

   return (
      <main className="lp blog">
         <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleData).replace(/</g, "\\u003c") }} />
         <Header />
         <article id="blog-post">
            <header className="blog-cover blog-post-hero" data-tone={post.tone}>
               <div className="lp-wrap blog-post-hero-grid">
                  <div>
                     <a className="blog-back" href="/blog"><ArrowLeft size={18} aria-hidden="true" /> All posts</a>
                     <h1>{post.title}</h1>
                     <PostMeta post={post} />
                  </div>
                  <PostPicture art={post.art} size={300} />
               </div>
            </header>
            <div className="lp-wrap blog-layout">
               <PostNav sections={post.sections.map(({ id, title }) => ({ id, title }))} />
               <div className="blog-words">
                  <p className="blog-intro">{post.intro}</p>
                  <div className="blog-short">
                     <h2>The short version</h2>
                     <ul>{post.short.map(item => <li key={item}><Tick /> {item}</li>)}</ul>
                  </div>
                  {post.sections.map(({ id, title, blocks }) => <section key={id} id={id}>
                     <h2>{title}</h2>
                     {blocks.map((block, i) => <PostBlock key={i} block={block} />)}
                  </section>)}
               </div>
            </div>
         </article>
         {more.length > 0 && <section className="lp-wrap blog-more">
            <h2 className="lp-title">Read next</h2>
            <div className="blog-older">{more.map(other => <PostCard key={other.slug} post={other} />)}</div>
         </section>}
         <FinalCta offer={trialIsOn() ? offers.freeTrial : offers.firstMonth} />
         <Footer />
      </main>
   )
}
