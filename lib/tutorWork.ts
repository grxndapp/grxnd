import { z } from "zod";

const words = z.string().max(5000);

/** A marked essay or lab report, as it's kept in the diary. Server actions can be called by anyone, so it's checked. */
export const tutorWorkShape = z.discriminatedUnion("kind", [
   z.object({
      kind: z.literal("essay"), title: z.string().transform(text => text.slice(0, 600)), essay: z.string().max(20000),
      result: z.object({
         grade: z.number(), comments: words, strengths: z.array(words), weaknesses: z.array(words),
         improvements: z.array(z.object({ quote: words, improvement: words, possible_replacement: words })),
      }),
   }),
   z.object({
      kind: z.literal("lab"), title: z.string().transform(text => text.slice(0, 600)),
      result: z.object({
         overall_score: z.number(), comments: words, strengths: z.array(words),
         improvements: z.array(z.object({ title: words, improvement: words })),
      }),
   }),
]);

export type TutorWork = z.infer<typeof tutorWorkShape>;
