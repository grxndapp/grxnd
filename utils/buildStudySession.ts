export type UserSubjects = Record<string, Record<string, number | null>[]>;

type Source = { id: string; name: string };
export type Task = {
   id: string; source: Source; type: "notes" | "quiz" | "flashcards";
   minutes: number; resourceId: string | null; done: boolean; score: number | null;
};

type Plan = {
   active: boolean; days: number[]; minutes: number; startDate: string;
   examDate: string | null; selectedIds: string[] | null; blocker?: string | null;
};

type Session = { day: string; tasks: Pick<Task,"source"|"type"|"done"|"score">[] };

const key = (s: string) => s.normalize("NFKC").trim().replace(/\s+/g," ").toLowerCase();
const valid = (n: unknown): n is number => typeof n === "number" && Number.isFinite(n) && n >= 0 && n <= 100;
const DAY = 86400000;

// Both dates are local YYYY-MM-DD. The exam date is the exclusive end of scheduling.
export function remainingSlots(today: string, plan: Plan) {
   if (!plan.examDate) return null;
   const start = Date.parse(today > plan.startDate ? today : plan.startDate);
   const days = Math.max(0,(Date.parse(plan.examDate)-start)/DAY);
   const weekdays = new Set(plan.days);
   let slots = Math.floor(days/7)*weekdays.size;
   for(let i=0;i<days%7;i++) if(weekdays.has(new Date(start+i*DAY).getUTCDay())) slots++;
   return slots;
}

export function buildDailySession (input: {
  plan: Plan; today: string; subjectName: string; userSubjects: UserSubjects;
  sources: Source[]; history: Session[]; personality?: { studyBlocker?: string };
}) {
   const {plan,today,subjectName,userSubjects,history} = input;
   const slots = remainingSlots(today,plan);
   const tasks: Task[] = [];
   if (!Number.isSafeInteger(plan.minutes) || plan.minutes < 1) throw Error("Invalid session minutes");
   if (!plan.active || today < plan.startDate || (plan.examDate && today >= plan.examDate)
      || (today !== plan.startDate && !plan.days.includes(new Date(today).getUTCDay()))) return {tasks,slots,assignedMinutes:0,remainingMinutes:plan.minutes};
   const best = new Map<string,number>();
   for(const [subject,rows] of Object.entries(userSubjects)) {
      if(key(subject)!==key(subjectName)) continue;
      for(const row of rows) for(const [title,score] of Object.entries(row)) {
         if(valid(score)) best.set(key(title),Math.max(best.get(key(title))??0,score));
      }
   }
   const live = [...new Map(input.sources.map(s=>[s.id,s])).values()];
   const titles = new Map<string,number>();
   for(const s of live) titles.set(key(s.name),(titles.get(key(s.name))??0)+1);
   const sources = live.filter(s=>plan.selectedIds===null || plan.selectedIds.includes(s.id));
   const latest = new Map<string,{score:number;day:string}>();
   for(const session of [...history].filter(s=>s.day<=today).sort((a,b)=>a.day.localeCompare(b.day))) {
      for(const t of session.tasks) if(t.type==="quiz" && t.done && valid(t.score))
         latest.set(t.source.id,{score:t.score,day:session.day});
   }
   const ranked = sources.map(source=>{
      const recent = latest.get(source.id);
      const baseline = titles.get(key(source.name))===1 ? best.get(key(source.name)) : undefined;
      const score = recent?.score ?? baseline ?? null;
      // No matched numeric result yet. Zero is a completed quiz score.
      const diagnostic = score === null;
      return {source,score,diagnostic,day:recent?.day??""};
   });

   // const sort = (a:typeof ranked[number],b:typeof ranked[number]) =>
   //    Number(a.day===today)-Number(b.day===today) || (a.score??0)-(b.score??0)
   //    || a.day.localeCompare(b.day) || a.source.id.localeCompare(b.source.id);
   // const assessed = ranked.filter(r=>!r.diagnostic).sort(sort);
   // const unknown = ranked.filter(r=>r.diagnostic).sort(sort);
   type RankedSource = (typeof ranked)[number];

   function compareAssessed(a: RankedSource, b: RankedSource) {
      return (
         Number(a.day === today) - Number(b.day === today) ||
         (a.score ?? 0) - (b.score ?? 0) ||
         a.day.localeCompare(b.day)
      );
   }

   const assessed = ranked.filter(item => !item.diagnostic).sort(compareAssessed);
   const unknown = ranked.filter(item => item.diagnostic);

   // Mix weak material with uncovered material. In the final two slots, lead with a known weakness.
   const picks: typeof ranked = [];
   const finalReview = slots!==null && slots<=2;
   while(assessed.length || unknown.length) {
      const first = assessed[0];
      const practice = first && (first.score??100)<80;
      if(first && (practice || !unknown.length || finalReview)) picks.push(assessed.shift()!);
      if(unknown.length) picks.push(unknown.shift()!);
   }
   const quick = (plan.blocker ?? input.personality?.studyBlocker) === "procrastination";
   let remainingMinutes = plan.minutes;

   function assign(source: Source, type: Task["type"], minutes: number) {
      tasks.push({ id: crypto.randomUUID(), source, type, minutes, resourceId: null, done: false, score: null });
      remainingMinutes -= minutes;
   }

   for (const topic of picks) {
      if (remainingMinutes === 0 || (tasks.length > 0 && remainingMinutes < 5)) break;

      if (topic.diagnostic) {
         assign(topic.source, "quiz", Math.min(remainingMinutes, quick ? 5 : 10));
         continue;
      }

      const reviewType = (topic.score ?? 0) < 80 ? "notes" : "flashcards";
      if (remainingMinutes >= 15) {
         const reviewMinutes = quick ? 5 : Math.min(10, Math.floor(remainingMinutes / 3));
         assign(topic.source, reviewType, reviewMinutes);
      }
      assign(topic.source, "quiz", Math.min(remainingMinutes, 20));
   }

   return { tasks, slots, assignedMinutes: plan.minutes - remainingMinutes, remainingMinutes };
}

