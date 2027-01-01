import type { Post } from "../types";

export const howToReviseForMockExams: Post = {
   slug: "how-to-revise-for-mock-exams",
   title: "How to revise for mocks and prelims, even if you’ve left it late",
   searchTitle: "How to revise for mock exams and prelims",
   description: "Mock exams or prelims coming up and no idea where to start? Here’s a simple revision plan, whether you have three weeks or one night.",
   published: "2027-01-01",
   topic: "Exams",
   minutes: 5,
   art: "timer",
   tone: "blue",
   image: "/blog/how-to-revise-for-mock-exams.png",
   intro: "The holidays are nearly over and your mocks are suddenly very real. (In Scotland you’ll call them prelims. Same thing, same panic.) You don’t need a perfect plan or a 6am alarm. You need to know what’s in the exam, start with what you’re worst at, and test yourself.",
   short: [
      "Find out exactly which topics are in each exam.",
      "Start with the topics you find hardest.",
      "Test yourself instead of rereading your notes.",
      "Do at least one past paper with a timer on.",
   ],
   sections: [
      {
         id: "whats-in-it",
         title: "Find out what’s in it",
         blocks: [
            { type: "text", text: "Mocks often happen before you’ve finished the course, so they may not cover everything. Ten minutes finding out could save you hours." },
            { type: "checklist", title: "Ask your teacher or check your class page", items: [
               "The date and time of each exam",
               "Which topics are in it, and which aren’t",
               "How many papers there are and how long they last",
               "Whether you can use a calculator or a data booklet",
            ] },
         ],
      },
      {
         id: "sort-your-topics",
         title: "Sort your topics into three piles",
         blocks: [
            { type: "text", text: "Write down every topic and give each one a colour. Be honest, because nobody else has to see it." },
            { type: "lights",
               red: "I’d leave this question blank.",
               amber: "I sort of get it, but I’d lose marks.",
               green: "I could teach this to a friend.",
            },
            { type: "text", text: "**Begin with red.** It’s tempting to go over the topics you already like, but the marks you’re missing are in the red and amber piles." },
         ],
      },
      {
         id: "your-plan",
         title: "Pick the plan that fits your time",
         blocks: [
            { type: "picker", question: "How long until your first exam?", options: [
               { label: "3 weeks", title: "You’ve got time to do this properly", steps: [
                  "**Week 1:** work through your red topics, one or two a day.",
                  "**Week 2:** move on to amber, and quickly test yourself on week 1.",
                  "**Week 3:** do past papers with a timer, then fix what went wrong.",
                  "Take one full day off every week. You’ll need it.",
               ] },
               { label: "1 week", title: "Short sessions, every day", steps: [
                  "**Days 1 to 3:** learn your red topics, then answer questions on each one.",
                  "**Days 4 and 5:** do the same with amber.",
                  "**Day 6:** do a past paper with a timer and mark it.",
                  "**Day 7:** go over only the questions you got wrong.",
               ] },
               { label: "2 days", title: "Go for the easiest marks to win", steps: [
                  "**Today:** choose three topics that come up a lot and you can nearly do.",
                  "Learn one, answer questions on it, then move to the next.",
                  "**Tomorrow:** try one past paper, mark it and fix your mistakes.",
                  "Leave the hardest topic alone if it would take the whole day.",
               ] },
               { label: "Tomorrow", title: "Keep calm and keep it small", steps: [
                  "Test yourself on key facts, formulas or quotes for an hour.",
                  "Look at one past paper, so the layout isn’t a surprise.",
                  "Pack your bag with pens, a calculator and water.",
                  "Go to bed. Sleep will help you more than one more chapter.",
               ] },
            ] },
         ],
      },
      {
         id: "test-yourself",
         title: "Stop rereading and start testing",
         blocks: [
            { type: "text", text: "Reading your notes again feels like work because the words look familiar. In the exam, you have to remember them with the page closed, so practise that." },
            { type: "compare",
               beforeTitle: "Feels like revision", before: ["Reading notes again", "Highlighting everything", "Making notes look pretty"],
               afterTitle: "Really is revision", after: ["Answering questions", "Flashcards, out loud", "Writing all you know from memory"],
            },
            { type: "text", text: "This isn’t just our opinion. When researchers compared ten popular ways to study, [testing yourself and spreading out your practice came top](https://www.psychologicalscience.org/news/releases/which-study-strategies-make-the-grade.html). Rereading and highlighting scored low." },
         ],
      },
      {
         id: "past-papers",
         title: "Do a past paper like it’s the real thing",
         blocks: [
            { type: "text", text: "Your exam board puts past papers and mark schemes on its website for free. Here are the pages for [AQA](https://www.aqa.org.uk/find-past-papers-and-mark-schemes) and [Qualifications Scotland](https://www.sqa.org.uk/pastpapers/findpastpaper.htm), which used to be the SQA. Not sure which board you’re with? Ask your teacher." },
            { type: "steps", items: [
               { title: "Put a timer on", text: "Give yourself the time you’d get in the exam, and put your phone in another room." },
               { title: "Mark it yourself", text: "Use the mark scheme. It shows you the words that win the marks." },
               { title: "Make a mistakes list", text: "Write down each mark you lost and why. That list is what you revise next." },
            ] },
            { type: "tip", text: "Not done the whole course yet? Skip the questions on topics you haven’t been taught, and take that time off the timer." },
         ],
      },
      {
         id: "with-grxnd",
         title: "Or let Grxnd do the planning",
         blocks: [
            { type: "grxnd",
               title: "Your exam plan, already made",
               text: "We built Grxnd because working out what to study can take longer than studying. Add your exam date and the days you’re free, and it tells you what to do each day.",
               points: ["A daily plan that leads up to your exam", "Quizzes and flashcards on your exact topic", "Step by step help when you get stuck"],
               button: "Make my study plan",
            },
         ],
      },
      {
         id: "quick-test",
         title: "Quick test. What do you remember?",
         blocks: [
            { type: "text", text: "Say your answer out loud before you tap. That’s all testing yourself is, and you’ve just done it." },
            { type: "recall", cards: [
               { question: "Which pile of topics do you start with?", answer: "Red. That’s where most of your missing marks are." },
               { question: "What beats rereading your notes?", answer: "Testing yourself with the page closed." },
               { question: "What do you do after marking a past paper?", answer: "List each mark you lost and why, then revise that list." },
            ] },
         ],
      },
      {
         id: "questions",
         title: "Questions people ask about mocks",
         blocks: [
            { type: "questions", items: [
               { question: "Are prelims and mocks the same thing?", answer: "Yes, pretty much. Both are practice exams before the real ones. Schools in Scotland say prelims, and most other schools in the UK say mocks." },
               { question: "When are mock exams?", answer: "Each school picks its own dates. Many hold them between November and March, often just before or after the Christmas holidays. Your teacher will have the exact days." },
               { question: "Do mocks count towards your final grade?", answer: "Your mock mark isn’t normally added to your final grade. Your teachers may use it to help predict your grades or decide which paper or level you sit, so it’s worth trying your best." },
               { question: "How many hours should I revise a day?", answer: "There’s no magic number. Two or three focused sessions of 30 to 45 minutes, with breaks, is a good place to start on a school day. Do a bit more at the weekend if you can." },
               { question: "What if my mocks go badly?", answer: "It’s a practice run, and you still have time before the final exams. Ask for your paper back, find the topics that cost you the most marks, and put them at the top of your red pile." },
            ] },
         ],
      },
   ],
};
