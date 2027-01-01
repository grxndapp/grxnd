import type { Post } from "../types";

export const howToStudyFromLectureSlides: Post = {
   slug: "how-to-study-from-lecture-slides",
   title: "How to study from lecture slides without losing your mind",
   searchTitle: "How to study from lecture slides",
   description: "84 slides, six bullet points each, exam in a few weeks. Here’s how to turn lecture slides into notes and questions you can actually learn from.",
   published: "2027-01-25",
   topic: "University",
   minutes: 4,
   art: "application",
   tone: "blue",
   image: "/blog/how-to-study-from-lecture-slides.png",
   intro: "Lecture slides were made to help someone talk, not to help you learn. That’s why reading them on their own feels like half a conversation. Here’s how to fill in the other half.",
   short: [
      "Find the three or four big ideas first.",
      "Turn slide titles into questions.",
      "Answer them from memory, then check.",
      "Do it the same week, while you still remember the lecture.",
   ],
   sections: [
      {
         id: "find-the-big-ideas",
         title: "Find the big ideas first",
         blocks: [
            { type: "text", text: "Don’t start at slide 1 and read to the end. Flick through the whole thing in two minutes and ask what the lecture was really about. Most have three or four main points, and the rest is there to explain them." },
            { type: "checklist", title: "Where to look", items: [
               "The learning outcomes, usually near the start",
               "The summary slide at the end",
               "Anything the lecturer repeated or slowed down for",
               "Topics that come up in past exams or coursework",
            ] },
         ],
      },
      {
         id: "turn-titles-into-questions",
         title: "Turn slide titles into questions",
         blocks: [
            { type: "text", text: "This is the quickest way to make slides useful. A title tells you the topic. A question makes you think about it." },
            { type: "compare",
               beforeTitle: "What the slide says", before: ["Causes of inflation", "The cell cycle", "Duty of care"],
               afterTitle: "What you ask", after: ["What makes prices go up?", "What happens in each stage?", "When does someone owe one?"],
            },
            { type: "text", text: "Close the slides and answer each one in a few sentences. Then open them and add what you missed. Those gaps are what you need to study." },
         ],
      },
      {
         id: "how-long-have-you-got",
         title: "How long have you got?",
         blocks: [
            { type: "picker", question: "Pick the time you have per lecture", options: [
               { label: "15 mins", title: "The same day, while it’s fresh", steps: [
                  "Write down the main points without looking.",
                  "Check the slides and fix what’s wrong or missing.",
                  "Put a star next to anything you didn’t understand.",
               ] },
               { label: "45 mins", title: "A proper go at it", steps: [
                  "Turn the slide titles into 8 to 10 questions.",
                  "Answer them from memory, then check.",
                  "Look up your starred parts in the reading or the recording.",
               ] },
               { label: "5 mins", title: "You’re weeks behind", steps: [
                  "Read only the learning outcomes and the summary.",
                  "Give the lecture a colour: red, amber or green.",
                  "Do this for every lecture, then go back to the red ones.",
               ] },
            ] },
         ],
      },
      {
         id: "recordings",
         title: "Be careful with lecture recordings",
         blocks: [
            { type: "text", text: "Watching a two hour lecture again feels productive, but it’s mostly rereading with sound. Use the recording to fix the parts you starred, then close it." },
            { type: "tip", text: "Still lost after that? Take one clear question to your tutor or office hours. “I don’t get why this step happens” is much easier to help with than “I don’t get week 4”." },
         ],
      },
      {
         id: "with-grxnd",
         title: "Or give the slides to Grxnd",
         blocks: [
            { type: "grxnd",
               title: "Slides in, study notes out",
               text: "Create a subject for your module and upload your lecture slides as a PDF. Grxnd turns them into clear notes, then makes quizzes and flashcards so you can check what’s gone in.",
               points: ["Works with your own modules", "Notes, quizzes and flashcards from your slides", "Ask Grxnd Tutor when something doesn’t click"],
               button: "Try it with my slides",
            },
         ],
      },
      {
         id: "quick-test",
         title: "Quick test. What do you remember?",
         blocks: [
            { type: "recall", cards: [
               { question: "How many big ideas does a lecture usually have?", answer: "About three or four. Find those first." },
               { question: "What do you do with slide titles?", answer: "Turn them into questions and answer them from memory." },
               { question: "What’s the recording good for?", answer: "Fixing the parts you starred, not watching it all again." },
            ] },
         ],
      },
      {
         id: "questions",
         title: "Questions people ask about lecture slides",
         blocks: [
            { type: "questions", items: [
               { question: "Should I print my lecture slides?", answer: "Only if you’ll write on them. Typing under each slide works just as well. What matters is adding your own words, not where you write them." },
               { question: "Should I take notes if the slides are online?", answer: "Yes, but don’t copy the slides. Write down what isn’t on them: examples, explanations and anything the lecturer says is important." },
               { question: "How do I catch up on missed lectures?", answer: "Start with the next lecture, so you don’t fall further behind. Then do one missed lecture at a time, beginning with the ones that later weeks build on." },
               { question: "How long should I study for each lecture?", answer: "It depends on your course, but 45 minutes to an hour in the same week is a good start. Then test yourself again a few days later. Here’s [how to make it stick](/blog/how-to-remember-what-you-study)." },
            ] },
         ],
      },
   ],
};
