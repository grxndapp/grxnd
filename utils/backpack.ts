import { titleCase } from "@/lib/str";
import { fullSubjectBreakDown, isAmongstDefaultSubjects, retrieveSubjectTopic } from "./subjects";
import { subjectCombinator } from "@/app/subject/[level]/[subjectName]/clientHelper";

export function noteSourcesQn (notes: Note[], subjectFilter?: string) {
   const noteSourcesReduced = notes.reduce((agg: any, note) => {
      const fullBreakdown = fullSubjectBreakDown(note.folderCodeName);
      const isDefaultSubject = isAmongstDefaultSubjects(note.folderCodeName);
      const subjectFullName = titleCase(`${fullBreakdown.subjectLevel} ${fullBreakdown.subject}`.trim());
      if (isDefaultSubject) return agg; 
      if (subjectFilter && note.folderCodeName !== subjectFilter.toLowerCase()) return agg;
      if (!agg[subjectFullName]) {
         agg[subjectFullName] = [ { noteid: note.noteid, topic: JSON.parse(note.noteJson).title.trim() } ]
         return agg;
      }
      agg[subjectFullName].push({ noteid: note.noteid, topic: JSON.parse(note.noteJson).title.trim() });
      return agg;
   }, {})

   const subjects = Object.keys(noteSourcesReduced);
   const subjectNotes: any[] = [];
   subjects.forEach((subject) => {
      subjectNotes.push(...noteSourcesReduced[subject])
   })

   return subjectNotes;
}

// export function userSubjectsFromQn (quizzes: QuizT[], notes: Note[], formatted?: boolean, subjectFilter?: string) {
//    const subjectProgressQuizzes = quizzes.reduce((agg: any, quiz) => {
//       if (quiz.topic == '') return agg;
//       if (!quiz.subjectLevel) {
//          const subjectKey = quiz.subject.trim();
//          const quizTopic = quiz.topic.trim();
//          if (!agg[subjectKey]) {
//             agg[subjectKey] = [ { [quizTopic]: quiz.scorePercentage } ];
//             return agg;
//          }

//          const quizScoreRegistered = agg[subjectKey].find((ts: any) => Object.keys(ts)[0].toLowerCase() == quizTopic.toLowerCase());
//          const currentQuizScore = quizScoreRegistered
//             ? Number(quizScoreRegistered[`${Object.keys(quizScoreRegistered)[0]}`]) ?? 0
//             : 0;
         
//          agg[subjectKey] = [
//             ...agg[subjectKey].filter((i: any) => Object.keys(i)[0].trim().toLowerCase() !== quizTopic.toLowerCase()),
//             { [quizTopic]: Math.max(quiz.scorePercentage, currentQuizScore) }
//          ]

//          return agg;
//       }


//       const subjectKey = `${quiz.subjectLevel} ${quiz.subject}`.trim();
//       if (!agg[subjectKey]) {
//          agg[subjectKey] = [];

//          const subjectTopics = retrieveSubjectTopic(quiz.subjectLevel, quiz.subject);
//          agg[subjectKey] = subjectTopics ? subjectTopics.map(subjectTopic => ({
//             [subjectTopic]: (subjectTopic == quiz.topic) ? quiz.scorePercentage : (agg[subjectKey][subjectTopic] ?? null)
//          })) : []

//          return agg;
//       }
      

//       agg[subjectKey] = agg[subjectKey].map((i: any) => {
//          if (Object.keys(i)[0] == quiz.topic) {
//             return {
//                [quiz.topic]: (quiz.scorePercentage > i[quiz.topic]) ? (quiz.scorePercentage) : i[quiz.topic]
//             }
//          }
//          return i;
//       })

//       return agg;
//    }, {})
   
//    notes.forEach(note => {
//       const subjectInfo = fullSubjectBreakDown(note.folderCodeName);
//       const subjectInfoCombo = subjectCombinator(subjectInfo.subject, subjectInfo.subjectLevel);
//       const subjectKeys = Object.keys(subjectProgressQuizzes);
//       const subjectTopic = JSON.parse(note.noteJson).title.trim();
      
//       if (subjectInfoCombo.isDefaultSubject) {
//          const subjectKey = titleCase(`${subjectInfo.subjectLevel} ${subjectInfo.subject}`.trim())
//          if (!subjectKeys.includes(subjectKey)) {
//             const subjectTopics = retrieveSubjectTopic(subjectInfo.subjectLevel, subjectInfo.subject);
//             subjectProgressQuizzes[subjectKey] = subjectTopics
//                ? subjectTopics.map(subjectTopic => ({ [subjectTopic]: null }) )
//                : [];
//          }
//       } else {
//          const subjectKey = titleCase(`${subjectInfo.subject}`.trim());
//          if (subjectKeys.includes(subjectKey)) {
//             const topicsWithScores = subjectProgressQuizzes[subjectKey].map((k: any) => Object.keys(k)[0].trim().toLowerCase());
//             if (!topicsWithScores.includes(subjectTopic.toLowerCase())) {
//                subjectProgressQuizzes[subjectKey].push({ [subjectTopic]: null })
//             }
//          }
//       }

//    })

//    if (subjectFilter) {
//       const subjectKeys = Object.keys(subjectProgressQuizzes).sort((a,b) => a.localeCompare(b));
//       if (!subjectKeys.includes(subjectFilter)) return [];
//       return subjectProgressQuizzes[subjectFilter];
//    }

//    return formatted
//       ? Object.keys(subjectProgressQuizzes).sort((a,b) => a.localeCompare(b))
//       : subjectProgressQuizzes;
// }

export function userSubjectsFromQn(quizzes: QuizT[], notes: Note[], formatted?: boolean, subjectFilter?: string): any {
   type TopicRow = Record<string, number | null>;

   const normalise = (value: string) => value.trim().toLowerCase();
   const subjects = new Map<string, {
      name: string;
      topics: Map<string, string>;
      scores: Map<string, number>;
   }>();

   function getSubject(name: string) {
      const key = normalise(name);
      let subject = subjects.get(key);

      if (!subject) {
         subject = {
            name: titleCase(name.trim()),
            topics: new Map(),
            scores: new Map(),
         };
         subjects.set(key, subject);
      }

      return subject;
   }

   function addTopic(topics: Map<string, string>, title: string) {
      const key = normalise(title);
      if (key && !topics.has(key)) topics.set(key, title.trim());
   }

   function addCurriculum(level: string, name: string) {
      const subject = getSubject(`${level} ${name}`);
      if (subject.topics.size === 0) {
         for (const topic of retrieveSubjectTopic(level, name) ?? []) {
            addTopic(subject.topics, topic);
         }
      }
      return subject;
   }

   // Establish the order before reading any quiz scores.
   for (const note of notes) {
      const { subject, subjectLevel } = fullSubjectBreakDown(note.folderCodeName);

      if (isAmongstDefaultSubjects(note.folderCodeName)) {
         addCurriculum(subjectLevel, subject);
      } else {
         const entry = getSubject(subject);
         addTopic(entry.topics, JSON.parse(note.noteJson).title);
      }
   }

   for (const quiz of quizzes) {
      const topicKey = normalise(quiz.topic);
      if (!topicKey) continue;

      const entry = quiz.subjectLevel
         ? addCurriculum(quiz.subjectLevel, quiz.subject)
         : getSubject(quiz.subject);

      // Preserve custom quiz-only topics, after the ordered notes.
      if (!quiz.subjectLevel) addTopic(entry.topics, quiz.topic);

      const previous = entry.scores.get(topicKey);
      if (previous === undefined || quiz.scorePercentage > previous) {
         entry.scores.set(topicKey, quiz.scorePercentage);
      }
   }

   function rows(entry: ReturnType<typeof getSubject>): TopicRow[] {
      return Array.from(entry.topics, ([key, title]) => ({
         [title]: entry.scores.get(key) ?? null,
      }));
   }

   if (subjectFilter) {
      const entry = subjects.get(normalise(subjectFilter));
      return entry ? rows(entry) : [];
   }

   const entries = [...subjects.values()];

   if (formatted) {
      return entries.map(entry => entry.name).sort((a, b) => a.localeCompare(b));
   }

   return Object.fromEntries(entries.map(entry => [entry.name, rows(entry)]));
}

export type CombinedActivity = {
   id: string;
   type: "quiz" | "note";
   percentage: number | undefined;
   createdAt: Date;
}
export type CombinedActivities = CombinedActivity[];

export function lastStudyActivity (subjectRaw: string, quizzes: QuizT[], notes: Note[]): CombinedActivity {
   const fullBd = fullSubjectBreakDown(subjectRaw);
   const subjectInfo = subjectCombinator(fullBd.subject, fullBd.subjectLevel);
   const combinedActivities: CombinedActivities = []

   combinedActivities.push(
      ...quizzes
         .filter(quiz => (quiz.subject === fullBd.subject && quiz.subjectLevel === fullBd.subjectLevel))
         .map(quiz => ({
            id: quiz.quizId,
            type: "quiz",
            percentage: quiz.scorePercentage,
            createdAt: new Date(quiz.createdAt)
         } as any))
   )

   combinedActivities.push(
      ...notes
         .filter(note => (note.folderCodeName === subjectInfo.subjectFullName.toLowerCase()))
         .map(note => ({
            id: note.noteid,
            type: "note",
            percentage: undefined,
            createdAt: new Date(note.createdAt)
         } as any))
   )

   return combinedActivities
      .sort((a,b) => {
         const aDate = a.createdAt.getTime();
         const bDate = b.createdAt.getTime();
         return bDate - aDate;
      })[0]
}