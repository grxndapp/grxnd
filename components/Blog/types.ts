import type { PostArt } from "./PostArt";

/**
 * Words in a post can use **bold** and [links](https://…). Links inside Grxnd start with a slash.
 */
export type Block =
   | { type: "text", text: string }
   | { type: "checklist", title: string, items: string[] }
   | { type: "lights", red: string, amber: string, green: string }
   /** Tabs: the reader picks the one that fits them. */
   | { type: "picker", question: string, options: { label: string, title: string, steps: string[] }[] }
   | { type: "compare", beforeTitle: string, before: string[], afterTitle: string, after: string[] }
   | { type: "steps", items: { title: string, text: string }[] }
   /** An example timetable, Monday to Sunday. A day with nothing to do has a note instead. */
   | { type: "week", days: { day: string, blocks: string[], note?: string }[] }
   | { type: "tip", text: string }
   /** Cards that flip open to show the answer. */
   | { type: "recall", cards: { question: string, answer: string }[] }
   | { type: "questions", items: { question: string, answer: string }[] }
   /** How Grxnd helps with what this post is about. */
   | { type: "grxnd", title: string, text: string, points: string[], button: string };

export type Post = {
   /** The end of the web address. Never change it once the post is live. */
   slug: string;
   title: string;
   /** A shorter title for Google and the browser tab, under 50 characters. */
   searchTitle?: string;
   /** What Google shows under the title. Keep it under 155 characters. */
   description: string;
   /** The day it goes live, as YYYY-MM-DD. Until then only your own computer shows it. */
   published: string;
   /** The day it was last changed in a way readers would notice. */
   updated?: string;
   topic: string;
   minutes: number;
   art: PostArt;
   tone: "blue" | "yellow" | "green" | "pink";
   /** A 1200x630 picture in /public, used when someone shares the post. */
   image?: string;
   intro: string;
   short: string[];
   sections: { id: string, title: string, blocks: Block[] }[];
};
