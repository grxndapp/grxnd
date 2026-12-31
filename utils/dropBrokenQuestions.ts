const isText = (value: unknown): value is string => typeof value === "string" && value.trim() !== "";

/**
 * Takes out quiz questions, flashcards and fill in the blanks that can't be answered, such as a quiz
 * question whose right answer isn't one of its options. Throws if that leaves nothing.
 */
export function dropBrokenQuestions (answer: any): any {
   const checks: Record<string, (item: any) => boolean> = {
      quiz: q => isText(q?.question) && Array.isArray(q.options) && q.options.length > 1 && q.options.every(isText)
         && Number.isInteger(q.answerIndex) && q.answerIndex >= 0 && q.answerIndex < q.options.length,
      flashcards: card => isText(card?.question) && isText(card.answer),
      questions: q => Array.isArray(q?.sentences) && Array.isArray(q.missingWords) && q.missingWords.length > 0
         && q.missingWords.every(isText) && q.sentences.length >= q.missingWords.length,
   };

   for (const [key, isGood] of Object.entries(checks)) {
      if (!Array.isArray(answer?.[key])) continue;
      const good = answer[key].filter(isGood);
      if (good.length === 0) throw new Error(`The AI's ${key} couldn't be used`);
      answer = { ...answer, [key]: good };
   }
   return answer;
}
