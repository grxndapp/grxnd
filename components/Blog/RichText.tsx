const pattern = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g;

/** Turns **bold** and [links](…) in a post into the real thing. */
export default function RichText ({ text }: { text: string }) {
   return text.split(pattern).map((part, i) => {
      if (part.startsWith("**")) return <strong key={i}>{part.slice(2, -2)}</strong>
      const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (!link) return part;
      const [, label, href] = link;
      return <a key={i} className="blog-link" href={href} {...(href.startsWith("https") && { target: "_blank", rel: "noopener noreferrer" })}>{label}</a>
   });
}
