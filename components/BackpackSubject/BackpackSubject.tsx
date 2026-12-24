'use client'
import "./BackpackSubjectCard.css"
import { SubjectIconBubble } from "@/styles-extra/styles";
import { customSubjectToPastelColor, fullSubjectBreakDown, subjectIcon, subjectPastelBgColors } from "@/utils/subjects";
import { GraduationCap } from "lucide-react";
import { useRouter } from "next/navigation";
import { CombinedActivity } from "@/utils/backpack";
import { timeAgo } from "@/utils/date";
import { usePrefetch } from "@/hooks/usePrefetch";


type BackpackSubjectProps = {
   subject: string;
   subjectLevel: string;
   isCustomSubject: boolean;
   lastActivity: CombinedActivity;
}

export default function BackpackSubject ({ subject, subjectLevel, isCustomSubject, lastActivity }: BackpackSubjectProps) {
   const router = useRouter();
   const subjectFolderName = fullSubjectBreakDown(subject).subject.toLowerCase().replaceAll(" ","-");
   const subjectLevelUrlParam = subjectLevel ? `${subjectLevel.replaceAll(" ","-").toLowerCase()}` : 'none';
   
   const backpackSubjectUrl = `/subject/${subjectLevelUrlParam}/${subjectFolderName}`;
   usePrefetch([backpackSubjectUrl]);
   const subjectProgressBg = isCustomSubject ? customSubjectToPastelColor(subject) : subjectPastelBgColors[fullSubjectBreakDown(subject).subject];

   return (
      <div className="backpack-subject-item" onClick={() => router.push(backpackSubjectUrl)}>
         <div className="backpack-subject-icon">
            <div style={{ ...SubjectIconBubble, background: subjectProgressBg }}>
               {isCustomSubject ? <GraduationCap size={20} /> : subjectIcon[fullSubjectBreakDown(subject).subject]}
            </div>
         </div>
         <div className="backpack-subject-info">
            <div className="text-xs bold-600 full">{subject}</div>
            <div className="text-t full grey-5 pd-05">
               {lastActivity.type == "note" ? (<>
                  Made a note {timeAgo(lastActivity.createdAt.getTime())}
               </>) : (<>
                  {lastActivity.percentage}% on your last quiz {timeAgo(lastActivity.createdAt.getTime())}
               </>)}
            </div>
         </div>
      </div>
   )
}
