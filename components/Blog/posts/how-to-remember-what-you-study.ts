import type { Post } from "../types";

export const howToRememberWhatYouStudy: Post = {
   slug: "how-to-remember-what-you-study",
   title: "How to remember what you study, not just read it",
   searchTitle: "How to remember what you study",
   description: "Read it three times and still forgot it? Learn how to use active recall and spaced repetition, with a simple routine you can start tonight.",
   published: "2027-01-18",
   topic: "Memory",
   minutes: 4,
   art: "recall",
   tone: "yellow",
   image: "/blog/how-to-remember-what-you-study.png",
   intro: "You read the chapter. It all made sense. The next morning it’s gone. There’s nothing wrong with your memory. You’ve been putting information in, and never practising getting it back out.",
   short: [
      "Close the book and try to remember it. That’s active recall.",
      "Do it again a few days later. That’s spaced repetition.",
      "Struggling to remember is a good sign.",
      "Spend more time on what you get wrong.",
   ],
   sections: [
      {
         id: "why-you-forget",
         title: "Why it disappears",
         blocks: [
            { type: "text", text: "Forgetting is normal. We [forget fastest just after learning something](https://pmc.ncbi.nlm.nih.gov/articles/PMC4492928), and it slows down after that. So the trick is to come back to it before it’s completely gone." },
         ],
      },
      {
         id: "active-recall",
         title: "First, pull it out of your head",
         blocks: [
            { type: "text", text: "Active recall means testing yourself instead of looking at the answer. In [a well known study](https://pubmed.ncbi.nlm.nih.gov/16507066/), rereading came out ahead after five minutes. But days later, the students who’d tested themselves remembered a lot more." },
            { type: "compare",
               beforeTitle: "Putting it in", before: ["Reading it again", "Copying out notes", "Watching the video twice"],
               afterTitle: "Getting it out", after: ["Writing it from memory", "Teaching it to someone", "Flashcards and quizzes"],
            },
            { type: "text", text: "**It should feel a bit hard.** That “ugh, I know this” feeling is your brain doing the work." },
         ],
      },
      {
         id: "spaced-repetition",
         title: "Then do it again, but later",
         blocks: [
            { type: "text", text: "Spaced repetition means leaving a gap before you test yourself again, and making that gap longer each time. Here’s [a simple pattern](https://thrive.arizona.edu/news/adding-spaced-repetition-your-study-toolkit) to follow." },
            { type: "steps", items: [
               { title: "Day 1", text: "Learn it, close the book and write down what you remember." },
               { title: "Day 3", text: "Test yourself again before you look at anything." },
               { title: "Day 7", text: "Do it once more. It should be quicker this time." },
               { title: "Day 14", text: "One last check. If it’s still there, move on." },
            ] },
            { type: "tip", text: "The days don’t have to be perfect. Missed day 3? Do it on day 4." },
         ],
      },
      {
         id: "good-flashcards",
         title: "Make flashcards that work",
         blocks: [
            { type: "checklist", title: "A good flashcard", items: [
               "Asks one question, not five",
               "Has a short answer you can say out loud",
               "Is in your own words",
               "Gets answered before you turn it over",
            ] },
            { type: "text", text: "Sort them as you go, and look at the red pile most often." },
            { type: "lights",
               red: "No idea. Ask me again tomorrow.",
               amber: "Nearly. Ask me in a few days.",
               green: "Easy. Ask me next week.",
            },
         ],
      },
      {
         id: "with-grxnd",
         title: "Or let Grxnd make the cards",
         blocks: [
            { type: "grxnd",
               title: "More remembering, less writing cards",
               text: "Making 60 flashcards can eat a whole evening. Pick a topic in Grxnd, or add your own notes, and it makes the flashcards and quizzes so you can get straight to testing yourself.",
               points: ["Flashcards on the topic you choose", "Quizzes made from your own notes", "A study plan, so it isn’t all left to one night"],
               button: "Make my flashcards",
            },
         ],
      },
      {
         id: "quick-test",
         title: "You knew this was coming",
         blocks: [
            { type: "text", text: "Answer out loud first. Then come back in three days and try again." },
            { type: "recall", cards: [
               { question: "What does active recall mean?", answer: "Testing yourself instead of looking at the answer." },
               { question: "Which days do you come back to a topic?", answer: "Days 1, 3, 7 and 14, or close to them." },
               { question: "Which flashcards do you see most often?", answer: "The ones you get wrong." },
            ] },
         ],
      },
      {
         id: "questions",
         title: "Questions people ask about remembering",
         blocks: [
            { type: "questions", items: [
               { question: "What’s the fastest way to memorise something?", answer: "Read a small part, cover it up, say it back and check. Repeat until you get it right, then test yourself again before bed. Come back to it in a few days, or it won’t last." },
               { question: "Is active recall better than rereading?", answer: "For remembering things days or weeks later, yes. You still need to read and understand it once. After that, testing yourself is a better use of your time." },
               { question: "Does this work for maths?", answer: "Yes, but practise solving problems instead of learning facts. Cover up a worked example, do it yourself, then check your steps." },
               { question: "How many flashcards should I do a day?", answer: "As many as you can do while still really trying. For a lot of people that’s 20 to 40. A few every day beats 200 on Sunday." },
            ] },
         ],
      },
   ],
};
