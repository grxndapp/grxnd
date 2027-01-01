import { formatPostDay, isPublished } from "@/lib/blog";
import { Arrow } from "../LandingPage/Brand";
import PostPicture from "./PostArt";
import type { Post } from "./types";

export function PostMeta ({ post }: { post: Post }) {
   return <p className="blog-meta">
      <span className="blog-topic">{post.topic}</span>
      <time dateTime={post.published}>{isPublished(post) ? "" : "Goes live "}{formatPostDay(post.published)}</time>
      <span>{post.minutes} min read</span>
   </p>
}

/** A post on the blog page. The newest one is shown big. */
export default function PostCard ({ post, big = false }: { post: Post, big?: boolean }) {
   return <a className="blog-post-card" data-big={big} href={`/blog/${post.slug}`}>
      <div className="blog-cover" data-tone={post.tone}><PostPicture art={post.art} size={big ? 300 : 190} /></div>
      <div className="blog-post-card-words">
         <PostMeta post={post} />
         <h2>{post.title}</h2>
         <p>{post.description}</p>
         {big && <span className="blog-read">Read it <Arrow /></span>}
      </div>
   </a>
}
