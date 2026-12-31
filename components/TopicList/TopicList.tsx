import "./TopicList.css"
import type { PlanOverview } from "@/lib/planPage";

// The app shows the same list: src/features/studyPlans/TopicList.tsx. Keep the wording the same.

const statusColors: Record<string, string> = {
   Excellent: "#12833a", Strong: "#2c8f2f", Progressing: "#b05e00", Struggling: "#c93030", Unknown: "#5d6079",
};

/** Every topic in the plan and how well they know it. */
export default function TopicList ({ topics, passMark }: { topics: PlanOverview["topics"]; passMark: number }) {
   return (
      <div className="topic-list">
         <div className="box full">
            <div className="text-m full bold-700 accent-color-gradient-dark-text">Your Topics</div>
            <div className="text-xxs full grey-5 line-height-14">
               Scores come from your quizzes, and {passMark}% is your target. Topics you remember for longer come up less often.
            </div>
         </div>
         <div className="box full dfb column">
            {topics.map(topic => (
               <div key={topic.id} className="topic-list-row">
                  <div className="box full">
                     <div className="text-xs full bold-500 break-word line-height-13">{topic.name}</div>
                     <div className="text-xxxs full" style={{ color: statusColors[topic.status] }}>
                        {topic.mastery === null ? "Not tested yet" : topic.lasting ? `${topic.status}, and it's sticking` : topic.status}
                     </div>
                     {topic.mastery !== null && (
                        <div className="topic-list-bar">
                           <div style={{ width: `${topic.mastery}%`, background: statusColors[topic.status] }} />
                        </div>
                     )}
                  </div>
                  {topic.mastery !== null && <div className="text-s fit bold-700">{topic.mastery}%</div>}
               </div>
            ))}
         </div>
      </div>
   )
}
