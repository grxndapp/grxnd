'use client'
import "@/styles/study-plan.css"
import { useEffect, useState } from "react";
import { useUser } from "@/hooks/useUser";
import { fullSubjectBreakDown, subjectIcon, subjectPastelBgColors, customSubjectToPastelColor } from "@/utils/subjects";
import { subjectCombinator } from "@/app/subject/[level]/[subjectName]/clientHelper";
import { HomePageCardStyles, SubjectIconBubble } from "@/styles-extra/styles";
import { ArrowLeft, ArrowRight, GraduationCap } from "lucide-react";
import { userSubjectsFromQn } from "@/utils/backpack";
import { scrollAllToTop } from "@/utils/ui";
import { StudyPlannerLoader } from "@/components/SubjectLoaders/SubjectLoaders";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import { StudyPlanIllustration } from "@/components/StudyMethodIcons/StudyMethodIcons";
import { formatDuration, formatMilliseconds } from "@/utils/date";
import { pluralSuffixer } from "@/lib/str";
import { createStudyPlan } from "@/app/actions/study-plan";
import { useRouter } from "next/navigation";
import { getExamDate } from "@/components/Onboarding/getExamDate";
import { gradeOf } from "@/utils/studyEngine";
import ChooseGrade from "@/components/ChooseGrade/ChooseGrade";
import AppWrapper from "@/components/AppWrapper/AppWrapper";
import Spacing from "@/components/Spacing/Spacing";
import Calendar from "@/components/Calendar/Calendar";
import Card from "@/components/Card/Card";
import AwaitButton from "@/components/AwaitButton/AwaitButton";
import ChooseDays from "@/components/Calendar/ChooseDays";
import StudyDurationSlider from "@/components/Calendar/StudyDurationSlider";
import SwipeChange from "@/components/UI/SwipeChange/SwipeChange";
import NewUserNoActivityCta from "@/app/home/NewUserNoActivityCta";

type CreateStudyPlanPageProps = {
   quizzes: QuizT[];
   notes: Note[];
}

type StudyPlanStepSections = "subjects" | "exam-date" | "days" | "daily-duration" | "target-grade" | "review"

/** The day they tapped, as midnight UTC like the official dates. Midnight in British Summer Time is still the day before on the server. */
const calendarDay = (date: Date) => new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));

export default function CreateStudyPlanPage({ quizzes, notes }: CreateStudyPlanPageProps) {
   const { user, userPersonality } = useUser();
   const router = useRouter();
   
   const userSubjects = userSubjectsFromQn(quizzes, notes);
   const userSubjectsFormatted = userSubjectsFromQn(quizzes, notes, true);

   const [stepSection, setStepSection] = useState<StudyPlanStepSections>("subjects");
   const [subjectChosen, setSubjectChosen] = useState<string | null>(null);
   const [studyDays, setStudyDays] = useState<string[] | null>(null);
   const [dailyStudyDurationMins, setDailyStudyDurationMins] = useState(60);
   const [examDate, setExamDate] = useState<Date | null>(null);
   const [targetGrade, setTargetGrade] = useState<string | null>(null);
   // What they said in onboarding is the starting point.
   const grade = targetGrade ?? gradeOf(userPersonality?.targetGrade);

   function getSubjectInfo () {
      if (!subjectChosen) return;
      const fullSubInfo = fullSubjectBreakDown(subjectChosen);
      return subjectCombinator(fullSubInfo.subject, fullSubInfo.subjectLevel);
   }

   function handleChooseSubject () {
      setTimeout(() => setStepSection("exam-date"), 300);
   }

   async function handleCreateStudyPlan (callback: Function) {
      if (!examDate) {
         toast.error("Please choose an exam date");
         callback();
         return;
      }
      const { subjectFullName, isDefaultSubject } = getSubjectInfo()!;
      const answers = {
         ...userPersonality,
         sessionMinutes: `${dailyStudyDurationMins}`,
         studyDays, subjectFullName, isDefaultSubject, targetGrade: grade?.toLowerCase() ?? null
      } as any;
      const created = await createStudyPlan({ answers, examDate });
      if (created) {
         router.push(`/study-plans/${created.planId}`);
      } else {
         toast.error("An error occurred. Please try again later");
         callback();
      }
   }
   
   // Null when there's no official date (university students, Advanced Higher Administration),
   // so those students pick their own on the calendar.
   function getOfficialExamDate () {
      const info = getSubjectInfo();
      if (!info?.isDefaultSubject) return null;
      return getExamDate({
         studentType: userPersonality?.studentType ?? "school",
         subject: info.subject.toLowerCase().replaceAll(" ", "_"),
         subjectLevel: info.subjectLevel.toLowerCase().replaceAll(" ", "_"),
      });
   }

   function handleChooseExamDate () {
      if (!examDate) {
         toast.error("Please choose an exam date");
         return;
      }
      if (Date.now() >= examDate?.getTime()) {
         toast.error("Please choose an exam date in the future");
         return;
      }
      setTimeout(() => setStepSection("days"), 300);
   }

   function handleChooseDays () {
      if (!studyDays?.length) {
         toast.error("Please choose at least one day");
         return;
      }
      setStepSection("daily-duration");
   }

   useEffect(() => {
      scrollAllToTop();
      if (stepSection == "exam-date") {
         const officialExamDate = getOfficialExamDate();
         if (officialExamDate) setExamDate(new Date(officialExamDate));
      }
   }, [stepSection])

   return (
      <AppWrapper>
         <div className="box full pd-1">
            <AnimatePresence initial={false} mode="wait">
               <motion.div
                  key={stepSection}
                  className="box full dfb column gap-05 align-center no-select"
                  initial={{ opacity: 0, x: 100 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -100 }}
                  transition={{ duration: 0.4, ease: "easeInOut" }}
               >
                  {(stepSection == "review") ? (<>
                     <div className="box full dfb justify-center">
                        <StudyPlannerLoader size={110} />
                     </div>
                     <div className="text-xxl full text-center bold-700 accent-color-gradient-dark-text">Almost there!</div>
                     <div className="text-s full text-center line-height-12">Your study plan is almost ready.</div>
                     <div className="box full pd-2 dfb column gap-15 mw-500">
                        <Card styles={HomePageCardStyles}>
                           <div className="box full dfb align-center gap-10">
                              <div className="box fit pd-1">
                                 <div style={{ ...SubjectIconBubble, width: "45px", aspectRatio: "1", background: getSubjectInfo()?.subjectPastelColor }}>
                                    {getSubjectInfo()?.isDefaultSubject ? subjectIcon[fullSubjectBreakDown(subjectChosen!).subject] : <GraduationCap size={20} />}
                                 </div>
                              </div>
                              <div className="box full dfb column">
                                 <div className="text-s bold-700 full accent-color-gradient-dark-text">{subjectChosen}</div>
                                 {getSubjectInfo()?.isDefaultSubject ? (
                                    <div className="text-xs">{getSubjectInfo()?.subjectTopics.length} topics</div>
                                 ) : (
                                    <div className="text-xs">
                                       You have {userSubjects[subjectChosen!].length} {pluralSuffixer('note', userSubjects[subjectChosen!].length, 's')}
                                    </div>
                                 )}
                              </div>
                           </div>
                        </Card>
                        <Card styles={HomePageCardStyles}>
                           <div className="box full dfb align-center gap-10">
                              <div className="box fit pd-1"><StudyPlanIllustration size={40} /></div>
                              <div className="box full dfb column">
                                 <div className="text-s bold-700 full accent-color-gradient-dark-text">Exam Date</div>
                                 <div className="text-xs">Your exam is on the {formatMilliseconds(examDate?.getTime()!, true)}</div>
                              </div>
                           </div>
                        </Card>
                        <Card styles={HomePageCardStyles}>
                           <div className="box full dfb align-center gap-10">
                              <div className="box fit pd-1"><StudyPlanIllustration size={40} /></div>
                              <div className="box full dfb column">
                                 <div className="text-s bold-700 full accent-color-gradient-dark-text">Study Schedule</div>
                                 <div className="text-xs">{formatDuration(dailyStudyDurationMins)} for {studyDays?.length} {pluralSuffixer('day', studyDays?.length??0, 's')} a week</div>
                                 {grade && <div className="text-xs">Aiming for {grade === "A" ? "an" : "a"} {grade}</div>}
                              </div>
                           </div>
                        </Card>
                     </div>
                     <div className="box full pd-15 dfb column gap-10 mw-500">
                        <AwaitButton className="xs pd-15 full accent-hover radius-20" onClick={handleCreateStudyPlan}>
                           Finish <StudyPlanIllustration size={18} />
                        </AwaitButton>
                        <button className="xs pd-15 full outline-black tiny-shadow radius-20" onClick={() => setStepSection("exam-date")}>
                           <ArrowLeft size={17} /> Back
                        </button>
                     </div>
                  </>) : (stepSection == "target-grade") ? (<>
                     <div className="box full dfb justify-center">
                        <StudyPlannerLoader size={110} />
                     </div>
                     <div className="text-xxl full text-center bold-700 accent-color-gradient-dark-text">Target Grade</div>
                     <div className="text-s full pd-1 text-center line-height-12">What do you want to get in <b>{subjectChosen}</b>?</div>
                     <div className="box full pd-2 dfb justify-center">
                        <ChooseGrade value={grade} onChange={setTargetGrade} />
                     </div>
                     <div className="box full pd-15 dfb column gap-10 mw-500">
                        <button
                           className="xs pd-15 full accent-hover radius-20"
                           onClick={() => grade ? setStepSection("review") : toast.error("Please choose a grade")}
                        >
                           Next <ArrowRight size={17} />
                        </button>
                        <button className="xs pd-15 full outline-black tiny-shadow radius-20" onClick={() => setStepSection("daily-duration")}>
                           <ArrowLeft size={17} /> Back
                        </button>
                     </div>
                  </>) : (stepSection == "daily-duration") ? (<>
                     <div className="box full dfb justify-center">
                        <StudyPlannerLoader size={110} />
                     </div>
                     <div className="text-xxl full text-center bold-700 accent-color-gradient-dark-text">Study Length</div>
                     <div className="text-s full pd-1 text-center line-height-12">How long can you study <b>{subjectChosen}</b> each day?</div>
                     <div className="box full mt-2 dfb justify-center mw-500">
                        <SwipeChange itemKey={dailyStudyDurationMins} className="text-xxl bold-700">
                           {formatDuration(dailyStudyDurationMins)}
                        </SwipeChange>
                     </div>
                     <div className="box full pd-2 dfb justify-center mw-500">
                        <StudyDurationSlider value={dailyStudyDurationMins} defaultValue={60} onChange={setDailyStudyDurationMins} />
                     </div>
                     <div className="box full pd-15 dfb column gap-10 mw-500">
                        <button className="xs pd-15 full accent-hover radius-20" onClick={() => setStepSection("target-grade")}>
                           Next <ArrowRight size={17} />
                        </button>
                        <button className="xs pd-15 full outline-black tiny-shadow radius-20" onClick={() => setStepSection("days")}>
                           <ArrowLeft size={17} /> Back
                        </button>
                     </div>
                  </>) : (stepSection == "days") ? (<>
                     <div className="box full dfb justify-center">
                        <StudyPlannerLoader size={110} />
                     </div>
                     <div className="text-xxl full text-center bold-700 accent-color-gradient-dark-text">Study Days</div>
                     <div className="text-s full pd-1 text-center line-height-12">What days in the week do you want to study <b>{subjectChosen}</b>?</div>
                     <div className="box full pd-2 dfb justify-center">
                        <ChooseDays defaultDays={studyDays ?? []} onSelect={days => setStudyDays(days)} />
                     </div>
                     <div className="box full pd-15 dfb column gap-10 mw-500">
                        <button className="xs pd-15 full accent-hover radius-20" onClick={handleChooseDays}>
                           Next <ArrowRight size={17} />
                        </button>
                        <button className="xs pd-15 full outline-black tiny-shadow radius-20" onClick={() => setStepSection("exam-date")}>
                           <ArrowLeft size={17} /> Back
                        </button>
                     </div>
                  </>) : (stepSection == "exam-date") ? (<>
                     <div className="box full dfb justify-center">
                        <StudyPlannerLoader size={110} />
                     </div>
                     <div className="text-xxl full text-center bold-700 accent-color-gradient-dark-text">Exam Date</div>
                     {getOfficialExamDate() ? (<>
                        <div className="text-s full pd-1 text-center line-height-12">We have your exam date</div>
                        <div className="box full pd-2 dfb column gap-15 mw-500">                           
                           <Card styles={HomePageCardStyles}>
                              <div className="box full dfb align-center gap-10">
                                 <div className="box fit pd-1"><StudyPlanIllustration size={40} /></div>
                                 <div className="box full dfb column">
                                    <div className="text-s bold-700 full accent-color-gradient-dark-text">Exam Date</div>
                                    <div className="text-xs">
                                       Your exam is on the{" "}
                                       {formatMilliseconds(new Date(getOfficialExamDate()!).getTime(), true)}
                                    </div>
                                 </div>
                              </div>
                           </Card>
                        </div>
                     </>) : (<>
                        <div className="text-s full pd-1 text-center line-height-12">When is your test or exam?</div>
                        <div className="box full pd-2 dfb justify-center">
                           <Calendar onSelect={date => setExamDate(calendarDay(date))} />
                        </div>
                     </>)}
                     <div className="box full pd-15 dfb column gap-10 mw-500">
                        <button className="xs pd-15 full accent-hover radius-20" onClick={handleChooseExamDate}>
                           Next <ArrowRight size={17} />
                        </button>
                        <button className="xs pd-15 full outline-black tiny-shadow radius-20" onClick={() => setStepSection("subjects")}>
                           <ArrowLeft size={17} /> Back
                        </button>
                     </div>
                  </>) : (<>
                     <div className="box full dfb justify-center">
                        <StudyPlannerLoader size={110} />
                     </div>
                     {userSubjectsFormatted.length > 0 ? (<>
                        <div className="text-xxl full text-center bold-700 accent-color-gradient-dark-text">Create Study Plan</div>
                        <div className="text-s full pd-1 text-center line-height-12">Choose one of your subjects below</div>
                        <div className="box full mw-1200 dfb justify-center wrap gap-15 pd-2">
                           {userSubjectsFormatted.map((subject: string, index: number) => {
                              const fullSubInfo = fullSubjectBreakDown(subject);
                              const subjectInfo = subjectCombinator(fullSubInfo.subject, fullSubInfo.subjectLevel);
                              const subjectProgressBg = subjectInfo.isDefaultSubject
                                 ? subjectPastelBgColors[fullSubjectBreakDown(subject).subject]
                                 : customSubjectToPastelColor(subject);
                                 
                              return (
                                 <div 
                                    key={index} className={`study-plan-subject-btn ${subjectChosen == subject ? "selected" : ""}`}
                                    onClick={() => {
                                       setSubjectChosen(subject)
                                       setExamDate(null);
                                       handleChooseSubject();
                                    }}
                                 >
                                    <div className="box full dfb justify-center align-center gap-10">
                                       <div style={{ ...SubjectIconBubble, width: "40px", aspectRatio: "1", background: subjectProgressBg }}>
                                          {subjectInfo.isDefaultSubject ? subjectIcon[fullSubjectBreakDown(subject).subject] : <GraduationCap size={20} />}
                                       </div>
                                       <div className="text-xxs bold-600 full text-left">{subject}</div>
                                    </div>
                                 </div>
                              )
                           })}
                        </div>
                     </>) : (<>
                        <div className="text-xxl full text-center bold-700 accent-color-gradient-dark-text">Study Plan</div>
                        <div className="text-s full pd-1 text-center line-height-12">Do a task first before creating a study plan</div>
                        <div className="box full mw-1200 dfb justify-center wrap gap-15 pd-2">
                           <NewUserNoActivityCta homeBtn />
                        </div>
                     </>)}
                  </>)}
                  
               </motion.div>
            </AnimatePresence>
            <Spacing size={3} />
         </div>
      </AppWrapper>
   )
}
