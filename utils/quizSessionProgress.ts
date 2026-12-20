type Task = { id: string; type: string; done: boolean; source: { id: string } };

export function quizSessionProgress<T extends Task>(tasks: readonly T[]) {
   const quizzes = tasks.filter(t => t.type === "quiz");
   const pending = quizzes.filter(t => !t.done);
   const completed = quizzes.length - pending.length;
   const nextQuiz = pending[0] ?? null;

   const suggestion = nextQuiz
      ? tasks.find(t => !t.done && t.source.id === nextQuiz.source.id &&
         (t.id === nextQuiz.id || t.type === "notes" || t.type === "flashcards")) ?? nextQuiz
      : null;
   
   return {
      completed,
      total: quizzes.length,
      nextQuiz,
      suggestion,
      complete: quizzes.length > 0 && pending.length === 0,
      percent: quizzes.length ? Math.round(100 * completed / quizzes.length) : null
   };
}