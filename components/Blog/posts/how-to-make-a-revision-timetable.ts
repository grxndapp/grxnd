import type { Post } from "../types";

export const howToMakeARevisionTimetable: Post = {
   slug: "how-to-make-a-revision-timetable",
   title: "How to make a revision timetable you’ll actually stick to",
   searchTitle: "How to make a revision timetable that works",
   description: "Most revision timetables last about two days. Here’s how to make one that fits your real life, with an example week you can copy.",
   published: "2027-01-04",
   topic: "Planning",
   minutes: 4,
   art: "week",
   tone: "green",
   image: "/blog/how-to-make-a-revision-timetable.png",
   intro: "You know the one. Colour coded, every hour filled, looks amazing. Then you miss Tuesday and never open it again. A good timetable looks a bit boring, has gaps in it, and still works after a bad day.",
   short: [
      "Put in your real life first, then your revision.",
      "Plan small topics, not whole subjects.",
      "Keep sessions short and take proper breaks.",
      "Leave one empty slot a week to catch up.",
   ],
   sections: [
      {
         id: "real-life-first",
         title: "Start with your real life",
         blocks: [
            { type: "text", text: "Before you add any revision, block out the time you don’t have. What’s left is what you can really use, and it’s usually less than you think. That’s fine." },
            { type: "checklist", title: "Put these in first", items: [
               "School, college or lectures",
               "Travel, meals and sleep",
               "Work, clubs and family plans",
               "One evening that’s just for you",
            ] },
         ],
      },
      {
         id: "topics-not-subjects",
         title: "Write topics, not subjects",
         blocks: [
            { type: "text", text: "“Biology, 4pm” doesn’t tell you what to do, so you’ll spend ten minutes deciding and then check your phone. Pick something small enough to finish in one go." },
            { type: "compare",
               beforeTitle: "Hard to start", before: ["Biology", "Revise maths", "English all day"],
               afterTitle: "Easy to start", after: ["10 questions on enzymes", "Quadratics, then mark them", "Plan one essay from memory"],
            },
         ],
      },
      {
         id: "example-week",
         title: "Copy this example week",
         blocks: [
            { type: "text", text: "This one is for a school week. Each block is about 40 minutes, with a 10 minute break after it. Swap in your own subjects." },
            { type: "week", days: [
               { day: "Mon", blocks: ["Maths", "Biology"] },
               { day: "Tue", blocks: ["English"] },
               { day: "Wed", blocks: ["Chemistry", "Maths"] },
               { day: "Thu", blocks: ["Biology"] },
               { day: "Fri", blocks: [], note: "Night off" },
               { day: "Sat", blocks: ["Past paper", "Fix mistakes"] },
               { day: "Sun", blocks: [], note: "Catch up" },
            ] },
            { type: "tip", text: "See how maths and biology come up twice? Going back to a subject a few days later helps it stick better than one long session." },
         ],
      },
      {
         id: "how-much",
         title: "How much should you do?",
         blocks: [
            { type: "picker", question: "When are your exams?", options: [
               { label: "3 months", title: "Small and steady", steps: [
                  "Do **one or two** blocks on most school days.",
                  "Cover your weakest topics now, while there’s no rush.",
                  "Do a few old questions every weekend.",
               ] },
               { label: "1 month", title: "Time to step it up", steps: [
                  "Do **two or three** blocks on school days and a bit more at weekends.",
                  "Give your hardest subjects the most blocks.",
                  "Do at least one full past paper a week.",
               ] },
               { label: "1 week", title: "Practise and patch", steps: [
                  "Plan around your exam order, with the first exam first.",
                  "Spend most of your time on questions, not notes.",
                  "Stop early the night before and get some sleep.",
               ] },
            ] },
            { type: "text", text: "These are starting points, not rules. If you can’t keep it up for two weeks, it’s too much. Take a block out." },
         ],
      },
      {
         id: "when-you-miss-a-day",
         title: "When you miss a day",
         blocks: [
            { type: "text", text: "You will, because everyone does. It’s only a problem if you decide the whole plan is ruined." },
            { type: "steps", items: [
               { title: "Don’t double up tomorrow", text: "Two days of work in one is how people give up." },
               { title: "Use your catch up slot", text: "Move the one thing that matters most and let the rest go." },
               { title: "Carry on from today", text: "Today’s block still counts, whatever happened yesterday." },
            ] },
         ],
      },
      {
         id: "with-grxnd",
         title: "Or skip making it altogether",
         blocks: [
            { type: "grxnd",
               title: "A timetable that knows your topics",
               text: "Making the timetable isn’t the part that gets you marks. Tell Grxnd your subject, your exam date and which days you’re free. It sorts the topics into a plan and gives you something to do each study day.",
               points: ["Pick your own study days", "Choose how long each session is", "Notes, quizzes and flashcards for each topic"],
               button: "Make my study plan",
            },
         ],
      },
      {
         id: "quick-test",
         title: "Quick test. What do you remember?",
         blocks: [
            { type: "recall", cards: [
               { question: "What goes in your timetable first?", answer: "Your real life. Revision goes in the gaps." },
               { question: "What’s better than writing “Biology”?", answer: "One small topic you can finish, like 10 questions on enzymes." },
               { question: "You missed a day. Now what?", answer: "Use your catch up slot and carry on. Don’t double up." },
            ] },
         ],
      },
      {
         id: "questions",
         title: "Questions people ask about timetables",
         blocks: [
            { type: "questions", items: [
               { question: "How long should a revision session be?", answer: "Somewhere between 25 and 45 minutes suits most people. Stop when you’ve finished your small topic, take a break, then decide if you’ve got another one in you." },
               { question: "How many subjects should I revise in a day?", answer: "One to three is plenty. Mixing two subjects can keep things fresh, but five in one evening means you don’t get far with any of them." },
               { question: "Should I revise in the morning or at night?", answer: "Go with the time you’ll really do it. If you can choose, put your hardest topic where you usually feel most awake." },
               { question: "When should I start revising?", answer: "Two to three months before your exams gives you time to cover everything without cramming. If you’ve got less than that, start with your weakest topics. Our guide to [revising when you’ve left it late](/blog/how-to-revise-for-mock-exams) will help." },
            ] },
         ],
      },
   ],
};
