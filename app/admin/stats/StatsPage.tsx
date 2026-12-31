'use client'
import "./Stats.css";
import { ReactNode } from "react";
import { Flame, UserRoundCog } from "lucide-react";
import { pluralSuffixer, titleCase } from "@/lib/str";
import { HomePageCardStyles } from "@/styles-extra/styles";
import { onboardingSteps } from "@/lib/onboardingSteps";
import type { AdminStats, StatRow } from "@/lib/adminStats";
import AppWrapper from "@/components/AppWrapper/AppWrapper";
import BackpackBreadcrumb from "@/components/BackpackBreadcrumb/BackpackBreadcrumb";
import Card from "@/components/Card/Card";
import ProgressBar from "@/components/Analytics/ProgressBar/ProgressBar";
import Spacing from "@/components/Spacing/Spacing";

const cardStyles: React.CSSProperties = { ...HomePageCardStyles, maxWidth: "none" };
const formatNumber = (value: number) => new Intl.NumberFormat("en-GB").format(value);
const percent = (part: number, whole: number) => whole > 0 ? (part / whole) * 100 : 0;
const formatWeek = (week: string) => new Date(week).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

const channelLabels: Record<string, string> = {
   tiktok: "TikTok", instagram: "Instagram", google: "Google", chatgpt: "ChatGPT",
   friends: "Friends", other: "Other", "": "Didn't say",
};

// The answers in components/Onboarding/onboardingQuestions.tsx.
const goalLabels: Record<string, string> = {
   pass: "Get the pass they need", target_grade: "Hit a particular grade",
   confidence: "Feel prepared for the next test", consistency: "Keep up without cramming",
};
const blockerLabels: Record<string, string> = {
   starting: "Don't know where to start", recall: "Read it, then forget it",
   application: "Notes make sense, questions don't", procrastination: "Keep putting it off",
   challenge: "Questions are too easy", exploring: "Just exploring",
};
const confidenceLabels: Record<string, string> = {
   need_help: "Would need help", can_start: "Could try", confident: "Confident",
};
const minutesLabels: Record<string, string> = {
   30: "30 minutes", 60: "1 hour", 120: "2 hours", 180: "3 hours", 240: "4 hours", 300: "5+ hours",
};
const subjectLabel = (value: string) => titleCase(value.replaceAll("_", " "));

function Section ({ title, description, children }: { title: string; description: string; children: ReactNode }) {
   return (
      <section className="box full pd-2">
         <div className="text-l full bold-700 accent-color-gradient-dark-text">{title}</div>
         <div className="text-xxs full grey-5 pd-05">{description}</div>
         <div className="stats-grid">{children}</div>
      </section>
   )
}

function NumberCard ({ label, value, children }: { label: string; value: number; children: ReactNode }) {
   return (
      <Card styles={cardStyles}>
         <div className="text-sm full bold-700 accent-color-gradient-dark-text">{label}</div>
         <div className="text-xxl bold-700 full accent-color">{formatNumber(value)}</div>
         <div className="text-xxxs full">{children}</div>
      </Card>
   )
}

function Table ({ headings, rows, empty }: { headings: string[]; rows: ReactNode[][]; empty: string }) {
   if (rows.length === 0) return <div className="text-xs full pd-1">{empty}</div>

   return (
      <div className="stats-table">
         <table>
            <thead><tr>{headings.map(heading => <th key={heading} scope="col">{heading}</th>)}</tr></thead>
            <tbody>
               {rows.map((row, index) => <tr key={index}>{row.map((cell, cellIndex) => <td key={cellIndex}>{cell}</td>)}</tr>)}
            </tbody>
         </table>
      </div>
   )
}

function AnswersCard ({ title, answers = [], label, limit }: {
   title: string; answers?: StatRow[]; label: (value: string) => string; limit?: number;
}) {
   const total = answers.reduce((sum, answer) => sum + answer.count, 0);

   return (
      <Card styles={cardStyles}>
         <div className="text-m full bold-700 accent-color-gradient-dark-text">{title}</div>
         <div className="box full dfb column gap-10 pd-1">
            {answers.length === 0 && <div className="text-xs full">No answers yet</div>}
            {answers.slice(0, limit).map(answer => (
               <ProgressBar key={answer.value} percentage={percent(answer.count, total)} label={`${label(answer.value)}: ${formatNumber(answer.count)}`} />
            ))}
         </div>
      </Card>
   )
}

const platformLabels = { app: "App", website: "Website", either: "Either One" };
const offerLabels = { "99p": "99p First Month", trial: "7 Day Free Trial" };

/** "2 of 5 (40%)", or a dash while nobody in that week has had long enough to come back. */
function cameBack (back: number, due: number) {
   return due > 0 ? `${back} of ${due} (${Math.round(percent(back, due))}%)` : "–";
}

export default function StatsPage ({ stats }: { stats: AdminStats }) {
   const { overview, funnel, subscriptions, retention, features, streaks, subjects, answers, channels, opens, paywall, onboarding, trials, errors } = stats;
   const { short, medium, long, longestEver } = streaks.groups;

   const allWeeks = retention.reduce((sum, week) => ({
      due1: sum.due1 + week.due1, back1: sum.back1 + week.back1,
      due7: sum.due7 + week.due7, back7: sum.back7 + week.back7,
      due30: sum.due30 + week.due30, back30: sum.back30 + week.back30,
   }), { due1: 0, back1: 0, due7: 0, back7: 0, due30: 0, back30: 0 });

   return (
      <AppWrapper>
         <BackpackBreadcrumb links={[ { label: <><UserRoundCog size={17} /> Admin Dashboard</>, link: "/admin" } ]} />

         <div className="box full pd-1">
            <div className="text-xxl bold-700 full accent-color-gradient-dark-text">Stats</div>
            <div className="text-xs full">How students are using Grxnd. Admin accounts aren't counted.</div>
            <Spacing />

            <div className="stats-grid stats-grid-numbers">
               <NumberCard label="New Users, Last 7 Days" value={overview.newThisWeek}>
                  <b className="accent-color">{formatNumber(overview.newLastWeek)}</b> in the 7 days before
               </NumberCard>
               <NumberCard label="Pro Users" value={funnel.pro}>
                  <b className="accent-color">{formatNumber(subscriptions.paying)}</b> paying, <b className="accent-color">{formatNumber(funnel.pro - subscriptions.paying)}</b> given by you
                  <br />
                  Last 30 days: <b className="accent-color">{formatNumber(subscriptions.started)}</b> started, <b className="accent-color">{formatNumber(subscriptions.ended)}</b> ended
               </NumberCard>
               <NumberCard label="Studied Today" value={overview.studiedToday}>
                  <b className="accent-color">{formatNumber(overview.studiedThisDayLastWeek)}</b> on this day last week
               </NumberCard>
               <NumberCard label="Studied in the Last 7 Days" value={overview.studiedThisWeek}>
                  <b className="accent-color">{formatNumber(overview.studiedLastWeek)}</b> in the 7 days before
               </NumberCard>
            </div>

            <Section title="App and Website" description="How many different signed-in people opened Grxnd. Someone who uses both is counted once in the last row.">
               <Card styles={cardStyles}>
                  <Table
                     headings={["Where", "Today", "Last 7 Days", "Last 30 Days"]}
                     empty="Nobody yet"
                     rows={opens.map(row => [
                        platformLabels[row.platform], formatNumber(row.today), formatNumber(row.week), formatNumber(row.month),
                     ])}
                  />
               </Card>
            </Section>

            <Section
               title="Paywall"
               description="How many different people saw the paywall, tapped to buy, and subscribed. The free trial starts on 2 January, and starting a trial counts as subscribing."
            >
               <Card styles={cardStyles}>
                  <Table
                     headings={["Offer", "Where", "Saw It", "Tapped Buy", "Subscribed", "Saw It, Then Subscribed"]}
                     empty="Nobody has seen the paywall yet"
                     rows={paywall.map(row => [
                        offerLabels[row.offer], platformLabels[row.platform], formatNumber(row.saw), formatNumber(row.started), formatNumber(row.subscribed),
                        <b key="rate" className="accent-color">{row.saw > 0 ? `${percent(row.converted, row.saw).toFixed(1)}%` : "–"}</b>,
                     ])}
                  />
               </Card>
            </Section>

            <Section
               title="Free Trials"
               description="Everyone who has started the 7 day free trial. Left means they turned it off, or it ended without a payment. Trial to Paid only counts people who have done one or the other."
            >
               <Card styles={cardStyles}>
                  <Table
                     headings={["Where", "Started", "In It Now", "Paid After", "Left", "Trial to Paid"]}
                     empty="Nobody has started a free trial yet"
                     rows={trials.map(row => [
                        platformLabels[row.platform], formatNumber(row.started), formatNumber(row.active), formatNumber(row.paid), formatNumber(row.left),
                        <b key="rate" className="accent-color">{row.paid + row.left > 0 ? `${percent(row.paid, row.paid + row.left).toFixed(1)}%` : "–"}</b>,
                     ])}
                  />
               </Card>
            </Section>

            <Section title="Onboarding Steps" description="How many different people got to each step, and how many got no further.">
               <Card styles={cardStyles}>
                  <Table
                     headings={["Step", "App", "Website", "Stopped Here"]}
                     empty="Nobody yet"
                     rows={onboarding.some(row => row.app + row.website > 0) ? onboarding.map(row => [
                        onboardingSteps[row.step], formatNumber(row.app), formatNumber(row.website),
                        row.step === "paywall" ? "–" : <b key="left" className="accent-color">{formatNumber(row.leftHere)}</b>,
                     ]) : []}
                  />
               </Card>
            </Section>

            <Section title="From Sign Up to Studying" description="Each bar is a share of everyone who has signed up.">
               <Card styles={cardStyles}>
                  <div className="box full dfb column gap-10">
                     <ProgressBar percentage={percent(funnel.joined, funnel.joined)} label={`Signed up: ${formatNumber(funnel.joined)}`} />
                     <ProgressBar percentage={percent(funnel.onboarded, funnel.joined)} label={`Finished onboarding: ${formatNumber(funnel.onboarded)}`} />
                     <ProgressBar percentage={percent(funnel.pro, funnel.joined)} label={`Pro now: ${formatNumber(funnel.pro)}`} />
                     <ProgressBar percentage={percent(funnel.studied, funnel.joined)} label={`Studied at least once: ${formatNumber(funnel.studied)}`} />
                  </div>
               </Card>
            </Section>

            <Section
               title="Do They Come Back?"
               description="Of the students who have studied, how many studied again at least 1, 7 and 30 days after their first time. A dash means it's too early to tell."
            >
               <Card styles={cardStyles}>
                  <Table
                     headings={["Week Joined", "Joined", "Studied", "1+ Days Later", "7+ Days Later", "30+ Days Later"]}
                     empty="No users yet"
                     rows={retention.length === 0 ? [] : [
                        [
                           <b key="all">All Time</b>, formatNumber(funnel.joined), formatNumber(funnel.studied),
                           cameBack(allWeeks.back1, allWeeks.due1), cameBack(allWeeks.back7, allWeeks.due7), cameBack(allWeeks.back30, allWeeks.due30),
                        ],
                        ...retention.slice(0, 8).map(week => [
                           formatWeek(week.week), formatNumber(week.joined), formatNumber(week.studied),
                           cameBack(week.back1, week.due1), cameBack(week.back7, week.due7), cameBack(week.back30, week.due30),
                        ]),
                     ]}
                  />
               </Card>
            </Section>

            <Section title="What They Use" description="Study Sessions counts the study plan sessions students started, because school students get a plan automatically.">
               <Card styles={cardStyles}>
                  <Table
                     headings={["Feature", "Students", "All Time", "Last 7 Days"]}
                     empty="Nothing yet"
                     rows={features.map(feature => [
                        feature.feature, formatNumber(feature.students), formatNumber(feature.made), formatNumber(feature.madeThisWeek),
                     ])}
                  />
               </Card>
            </Section>

            <Section title="Streaks" description="Streaks still going: they studied today or yesterday.">
               <Card styles={cardStyles}>
                  <div className="text-m full bold-700 accent-color-gradient-dark-text">Students on a Streak</div>
                  <div className="box full dfb column gap-10 pd-1">
                     <ProgressBar percentage={percent(short, short + medium + long)} label={`1 to 2 days: ${formatNumber(short)}`} />
                     <ProgressBar percentage={percent(medium, short + medium + long)} label={`3 to 6 days: ${formatNumber(medium)}`} />
                     <ProgressBar percentage={percent(long, short + medium + long)} label={`7+ days: ${formatNumber(long)}`} />
                  </div>
                  <div className="text-xxs full pd-1">
                     Longest streak ever: <b className="accent-color">{formatNumber(longestEver)} {pluralSuffixer("day", longestEver)}</b>
                  </div>
               </Card>
               <Card styles={cardStyles}>
                  <div className="text-m full bold-700 accent-color-gradient-dark-text">Top 10 Streaks</div>
                  <Table
                     headings={["Student", "Now", "Best"]}
                     empty="Nobody is on a streak right now"
                     rows={streaks.top.map(student => [
                        <div key={student.userid}>
                           <div className="text-xs full bold-600">{student.name}</div>
                           <div className="text-xxxs full grey-5">{student.email}</div>
                        </div>,
                        <span key="now" className="dfb align-center gap-5" style={{ justifyContent: "flex-end" }}>
                           <Flame size={16} color="#ff7a00" fill="#ff7a00" /> {student.current}
                        </span>,
                        student.longest,
                     ])}
                  />
               </Card>
            </Section>

            <Section title="Subjects" description="The 15 subjects with the most students, from their quizzes, notes and flashcards.">
               <Card styles={cardStyles}>
                  <Table
                     headings={["Subject", "Students", "Quizzes", "Average Score", "Notes", "Flashcards"]}
                     empty="Nobody has studied a subject yet"
                     rows={subjects.map(subject => [
                        subjectLabel(subject.subject), formatNumber(subject.students), formatNumber(subject.quizzes),
                        subject.averageScore === null ? "–" : `${subject.averageScore}%`,
                        formatNumber(subject.notes), formatNumber(subject.flashcards),
                     ])}
                  />
               </Card>
            </Section>

            <Section title="Who Your Students Are" description="What they answered in onboarding.">
               <AnswersCard title="Their Goal" answers={answers.goal} label={value => goalLabels[value] ?? value} />
               <AnswersCard title="What Blocks Them" answers={answers.blocker} label={value => blockerLabels[value] ?? value} />
               <AnswersCard title="Confidence Before a Test" answers={answers.confidence} label={value => confidenceLabels[value] ?? value} />
               <AnswersCard title="Study Time per Session" answers={answers.minutes} label={value => minutesLabels[value] ?? `${value} minutes`} />
               <AnswersCard title="Subject They Want Help With" answers={answers.subject} label={subjectLabel} limit={8} />
            </Section>

            <Section title="Which Channels Bring Pro Users" description="Where people said they found Grxnd, and how many of them are Pro now.">
               <Card styles={cardStyles}>
                  <Table
                     headings={["Channel", "Signed Up", "Pro", "Went Pro"]}
                     empty="No users yet"
                     rows={channels.map(channel => [
                        channelLabels[channel.channel] ?? titleCase(channel.channel), formatNumber(channel.joined), formatNumber(channel.pro),
                        <b key="rate" className="accent-color">{percent(channel.pro, channel.joined).toFixed(1)}%</b>,
                     ])}
                  />
               </Card>
            </Section>

            <Section title="Crashes and Errors" description="The last 7 days. A crash stopped the page or app. After an error they could carry on. Tap one to see where it happened.">
               <Card styles={cardStyles}>
                  <div className="text-xs full">
                     <b className="accent-color">{formatNumber(errors.totals.crashes)}</b> {pluralSuffixer("crash", errors.totals.crashes, "es")} and <b className="accent-color">{formatNumber(errors.totals.errors)}</b> {pluralSuffixer("error", errors.totals.errors)}, seen by <b className="accent-color">{formatNumber(errors.totals.people)}</b> signed-in {errors.totals.people === 1 ? "person" : "people"}
                  </div>
                  <Table
                     headings={["What Happened", "Where", "Times", "People", "Last Seen"]}
                     empty="No crashes or errors"
                     rows={errors.top.map(error => [
                        <details key="message" className="stats-error">
                           <summary>{error.kind === "crash" ? <b>Crash: </b> : null}{error.message}</summary>
                           <pre>{[error.page, error.details].filter(Boolean).join("\n")}</pre>
                        </details>,
                        platformLabels[error.platform], formatNumber(error.times), formatNumber(error.people), error.lastSeen,
                     ])}
                  />
               </Card>
            </Section>

            <Spacing size={4} />
         </div>
      </AppWrapper>
   )
}
