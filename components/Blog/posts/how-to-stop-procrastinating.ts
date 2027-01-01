import type { Post } from "../types";

export const howToStopProcrastinating: Post = {
   slug: "how-to-stop-procrastinating-and-study",
   title: "How to stop procrastinating and just start studying",
   searchTitle: "How to stop procrastinating and start studying",
   description: "You’re not lazy. Here’s why you keep putting off studying, and how to get going in the next five minutes, even if you really don’t feel like it.",
   published: "2027-01-11",
   topic: "Motivation",
   minutes: 4,
   art: "procrastination",
   tone: "pink",
   image: "/blog/how-to-stop-procrastinating-and-study.png",
   intro: "If you’re reading this instead of studying, hello. No judgement. Let’s make it the last thing you read before you start.",
   short: [
      "Putting things off is about feelings, not laziness.",
      "Shrink the first step until it feels silly.",
      "Promise yourself five minutes, not an hour.",
      "Move your phone out of reach before you sit down.",
   ],
   sections: [
      {
         id: "why-you-do-it",
         title: "Why you keep putting it off",
         blocks: [
            { type: "text", text: "Psychologists who study this say [procrastination isn’t laziness or bad time management](https://www.apa.org/news/podcasts/speaking-of-psychology/procrastinate). We’re avoiding the bad feeling that comes with the task, like being bored, confused or scared of getting it wrong." },
            { type: "text", text: "The good news from the same research is that we expect the work to feel worse than it does. **Starting is often the hardest bit.**" },
         ],
      },
      {
         id: "whats-stopping-you",
         title: "So what’s stopping you?",
         blocks: [
            { type: "picker", question: "Pick the one that sounds like you", options: [
               { label: "Too much", title: "“I don’t know where to start”", steps: [
                  "Write down everything in your head. Messy is fine.",
                  "Circle **one** thing that would take under 20 minutes.",
                  "Put the list away and do only that.",
               ] },
               { label: "Too hard", title: "“I don’t get it”", steps: [
                  "Go back to the last part you did understand.",
                  "Look at one worked example and copy out each step.",
                  "Still stuck? Write down exactly where, then ask someone.",
               ] },
               { label: "Too dull", title: "“It’s so boring”", steps: [
                  "Swap reading for doing. Try a quiz or explain it out loud.",
                  "Set a timer and see how many questions you can do.",
                  "Plan something nice for straight after.",
               ] },
               { label: "Too tired", title: "“I’ve got nothing left”", steps: [
                  "Eat something, drink some water and go for a ten minute walk.",
                  "Do one small, easy task so the day isn’t a zero.",
                  "If you’re truly done, go to bed. Start fresh tomorrow.",
               ] },
            ] },
         ],
      },
      {
         id: "five-minutes",
         title: "Try the five minute deal",
         blocks: [
            { type: "text", text: "Tell yourself you’ll do five minutes, and that you’re allowed to stop after that. An hour sounds awful. Anyone can do five minutes." },
            { type: "steps", items: [
               { title: "Choose something tiny", text: "Answer one question. Make three flashcards. Open the book and write the title." },
               { title: "Set a timer for five minutes", text: "Don’t tidy your desk first. Go now." },
               { title: "When it rings, choose", text: "Stop if you want to, and mean it. You’ll often find you’d rather keep going." },
            ] },
         ],
      },
      {
         id: "make-it-easy",
         title: "Make starting easier next time",
         blocks: [
            { type: "checklist", title: "Two minutes to set up", items: [
               "Phone in another room, or at least in a bag",
               "Only the tabs you need are open",
               "The first task is written on a sticky note",
               "Water’s on the desk",
            ] },
            { type: "text", text: "Then decide exactly when you’ll start, using “when” and “I’ll”. For example: **when I finish dinner, I’ll do five maths questions.** It sounds too simple, but when researchers put [94 studies together](https://cancercontrol.cancer.gov/brp/research/constructs/implementation-intentions), people who made plans like this were more likely to reach their goals." },
            { type: "tip", text: "Finish each session by choosing the first task for the next one. Tomorrow you won’t have to think about it." },
         ],
      },
      {
         id: "with-grxnd",
         title: "Or let Grxnd pick the first step",
         blocks: [
            { type: "grxnd",
               title: "Open it and start",
               text: "“What should I even do?” is a great excuse, so we took it away. Grxnd has today’s task waiting for you, and when something’s too hard it goes through it with you one step at a time.",
               points: ["Today’s task is already chosen", "Short quizzes instead of long chapters", "Grxnd Tutor for when you’re stuck"],
               button: "Get today’s task",
            },
         ],
      },
      {
         id: "quick-test",
         title: "Quick test. What do you remember?",
         blocks: [
            { type: "recall", cards: [
               { question: "What are you really avoiding when you put things off?", answer: "The bad feeling, not the work itself." },
               { question: "What’s the five minute deal?", answer: "Do five minutes, then you’re allowed to stop." },
               { question: "Finish this: “When I finish dinner…”", answer: "“…I’ll do” one small, clear task." },
            ] },
         ],
      },
      {
         id: "questions",
         title: "Questions people ask about procrastinating",
         blocks: [
            { type: "questions", items: [
               { question: "Is procrastinating the same as being lazy?", answer: "No. If you’re lazy, you don’t mind not doing it. If you’re procrastinating, you usually want to do it and feel bad that you aren’t." },
               { question: "How do I study when I’m not motivated?", answer: "Don’t wait to feel motivated. Do something tiny, and the motivation often turns up once you’ve begun." },
               { question: "How do I stop checking my phone?", answer: "Make it a hassle to reach. Another room works best. If you need it for studying, turn on focus mode and put your social apps somewhere you’d have to search for them." },
               { question: "What if I put everything off, all the time?", answer: "If it’s making you anxious or you feel low most days, talk to someone you trust, like a parent, a teacher, your university’s support team or your doctor. Lots of people need a hand with this." },
            ] },
         ],
      },
   ],
};
