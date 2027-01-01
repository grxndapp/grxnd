import type { Post } from "@/components/Blog/types";
import { howToMakeARevisionTimetable } from "@/components/Blog/posts/how-to-make-a-revision-timetable";
import { howToRememberWhatYouStudy } from "@/components/Blog/posts/how-to-remember-what-you-study";
import { howToReviseForMockExams } from "@/components/Blog/posts/how-to-revise-for-mock-exams";
import { howToStopProcrastinating } from "@/components/Blog/posts/how-to-stop-procrastinating";
import { howToStudyFromLectureSlides } from "@/components/Blog/posts/how-to-study-from-lecture-slides";

/** Every blog post. To add one, write it in components/Blog/posts and list it here. */
const posts: Post[] = [
   howToReviseForMockExams,
   howToMakeARevisionTimetable,
   howToStopProcrastinating,
   howToRememberWhatYouStudy,
   howToStudyFromLectureSlides,
];

const newestFirst = (a: Post, b: Post) => b.published.localeCompare(a.published);

export function isPublished (post: Post, now = new Date()) {
   return Date.parse(`${post.published}T00:00:00Z`) <= now.getTime();
}

/** The posts the public can read, newest first. */
export function publishedPosts (now = new Date()) {
   return posts.filter(post => isPublished(post, now)).sort(newestFirst);
}

/** The posts to show on the page. On your own computer this includes ones that aren't live yet, so you can read them first. */
export function readablePosts () {
   return process.env.NODE_ENV === "development" ? [...posts].sort(newestFirst) : publishedPosts();
}

/** e.g. "4 January 2027" */
export function formatPostDay (day: string) {
   return new Date(`${day}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/London" });
}
