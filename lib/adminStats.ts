import { sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { getToday } from "@/utils/date";

// Every number on /admin/stats. Server only, and it doesn't check who is asking: the page does.
// Staff accounts are left out, and days are UK days.

export type StatRow = { value: string; count: number };

export type AdminStats = {
   overview: {
      newThisWeek: number; newLastWeek: number;
      studiedToday: number; studiedThisDayLastWeek: number;
      studiedThisWeek: number; studiedLastWeek: number;
   };
   funnel: { joined: number; onboarded: number; pro: number; studied: number };
   /** Pro users with a running subscription, and subscriptions that started or ended in the last 30 days. */
   subscriptions: { paying: number; started: number; ended: number };
   /** One row per week people joined. "due" is how many started studying at least that many days ago. */
   retention: {
      week: string; joined: number; studied: number;
      due1: number; back1: number; due7: number; back7: number; due30: number; back30: number;
   }[];
   features: { feature: string; made: number; madeThisWeek: number; students: number }[];
   streaks: {
      groups: { short: number; medium: number; long: number; longestEver: number };
      top: { userid: string; name: string | null; email: string | null; current: number; longest: number }[];
   };
   subjects: { subject: string; students: number; quizzes: number; notes: number; flashcards: number; averageScore: number | null }[];
   /** What people answered in onboarding, by question. */
   answers: Record<string, StatRow[]>;
   channels: { channel: string; joined: number; pro: number }[];
};

/** Timestamps are saved in UTC. */
const ukDay = (column: SQL) => sql`((${column} at time zone 'UTC') at time zone 'Europe/London')::date`;

const members = sql`
   members as (
      select userid, name, email, coalesce(onboarded, false) as onboarded, coalesce(is_subscribed, false) as pro,
         coalesce(referral_channel, '') as channel,
         ${ukDay(sql`subscribed_at`)} as subscribed, ${ukDay(sql`subscription_ended_at`)} as ended, ${ukDay(sql`created_at`)} as joined
      from users
      where userid is not null and coalesce(user_role, 'user') = 'user'
   )`;

/** The days each student studied: saved something, used the tutor, or worked on a study session. */
const studyDays = sql`
   study_days as (
      select distinct a.userid, a.day from (
         select userid, ${ukDay(sql`created_at`)} as day from notes
         union all select userid, ${ukDay(sql`created_at`)} from quizzes
         union all select userid, ${ukDay(sql`created_at`)} from flashcards
         union all select userid, ${ukDay(sql`created_at`)} from grxnd_tutor_usage
         union all select p.user_id, ${ukDay(sql`s.started_at`)} from study_sessions s join study_plans p on p.id = s.plan_id
         union all select p.user_id, ${ukDay(sql`s.completed_at`)} from study_sessions s join study_plans p on p.id = s.plan_id
         union all select userid, last_study_date from study_streaks
      ) a
      join members m on m.userid = a.userid
      where a.day is not null
   )`;

async function rows<T> (query: SQL) {
   return (await db.execute(query)).rows as T[];
}

export async function getAdminStats (): Promise<AdminStats> {
   const today = sql`${getToday()}::date`;

   const [[overview], [funnel], [subscriptions], retention, features, [groups], top, subjects, answers, channels] = await Promise.all([
      rows<AdminStats["overview"]>(sql`
         with ${members}, ${studyDays}
         select
            (select count(*)::int from members where joined > ${today} - 7) as "newThisWeek",
            (select count(*)::int from members where joined > ${today} - 14 and joined <= ${today} - 7) as "newLastWeek",
            (select count(*)::int from study_days where day = ${today}) as "studiedToday",
            (select count(*)::int from study_days where day = ${today} - 7) as "studiedThisDayLastWeek",
            (select count(distinct userid)::int from study_days where day > ${today} - 7) as "studiedThisWeek",
            (select count(distinct userid)::int from study_days where day > ${today} - 14 and day <= ${today} - 7) as "studiedLastWeek"
      `),

      rows<AdminStats["funnel"]>(sql`
         with ${members}, ${studyDays}
         select count(*)::int as joined,
            count(*) filter (where onboarded)::int as onboarded,
            count(*) filter (where pro)::int as pro,
            count(*) filter (where userid in (select userid from study_days))::int as studied
         from members
      `),

      rows<AdminStats["subscriptions"]>(sql`
         with ${members}
         select count(*) filter (where pro and subscribed is not null and ended is null)::int as paying,
            count(*) filter (where subscribed > ${today} - 30)::int as started,
            count(*) filter (where ended > ${today} - 30)::int as ended
         from members
      `),

      // Counted from the first day they studied, not the day they joined, so someone who waits
      // a week before their first quiz isn't counted as coming back.
      rows<AdminStats["retention"][number]>(sql`
         with ${members}, ${studyDays},
         first_last as (select userid, min(day) as first, max(day) as last from study_days group by userid)
         select to_char(date_trunc('week', m.joined), 'YYYY-MM-DD') as week,
            count(*)::int as joined,
            count(f.userid)::int as studied,
            count(*) filter (where f.first + 1 <= ${today})::int as due1,
            count(*) filter (where f.last >= f.first + 1)::int as back1,
            count(*) filter (where f.first + 7 <= ${today})::int as due7,
            count(*) filter (where f.last >= f.first + 7)::int as back7,
            count(*) filter (where f.first + 30 <= ${today})::int as due30,
            count(*) filter (where f.last >= f.first + 30)::int as back30
         from members m left join first_last f on f.userid = m.userid
         where m.joined is not null
         group by 1 order by 1 desc
      `),

      rows<AdminStats["features"][number]>(sql`
         with ${members}, made as (
            select 'Quizzes' as feature, userid, ${ukDay(sql`created_at`)} as day from quizzes
            union all select 'Notes', userid, ${ukDay(sql`created_at`)} from notes
            union all select 'Flashcards', userid, ${ukDay(sql`created_at`)} from flashcards
            union all select 'Grxnd Tutor', userid, ${ukDay(sql`created_at`)} from grxnd_tutor_usage
            union all select 'Study Sessions', p.user_id, ${ukDay(sql`s.started_at`)}
               from study_sessions s join study_plans p on p.id = s.plan_id where s.started_at is not null
         )
         select f.feature, count(m.userid)::int as made,
            count(m.userid) filter (where made.day > ${today} - 7)::int as "madeThisWeek",
            count(distinct m.userid)::int as students
         from (values ('Quizzes'), ('Notes'), ('Flashcards'), ('Grxnd Tutor'), ('Study Sessions')) f(feature)
         left join made on made.feature = f.feature
         left join members m on m.userid = made.userid
         group by f.feature order by students desc, made desc
      `),

      rows<AdminStats["streaks"]["groups"]>(sql`
         with ${members}
         select
            count(*) filter (where s.last_study_date >= ${today} - 1 and s.current_streak between 1 and 2)::int as short,
            count(*) filter (where s.last_study_date >= ${today} - 1 and s.current_streak between 3 and 6)::int as medium,
            count(*) filter (where s.last_study_date >= ${today} - 1 and s.current_streak >= 7)::int as long,
            coalesce(max(s.longest_streak), 0)::int as "longestEver"
         from study_streaks s join members m on m.userid = s.userid
      `),

      // A streak is still going if they studied today or yesterday.
      rows<AdminStats["streaks"]["top"][number]>(sql`
         with ${members}
         select m.userid, m.name, m.email, s.current_streak as current, s.longest_streak as longest
         from study_streaks s join members m on m.userid = s.userid
         where s.last_study_date >= ${today} - 1
         order by s.current_streak desc, s.longest_streak desc, m.name
         limit 10
      `),

      rows<AdminStats["subjects"][number]>(sql`
         with ${members}, work as (
            select userid, 'quiz' as kind, concat_ws(' ', "subjectLevel", subject) as subject, score_percentage as score from quizzes
            union all select userid, 'note', folder_code_name, null from notes
            union all select userid, 'flashcard', subject_information, null from flashcards
         )
         select subject, count(distinct userid)::int as students,
            count(*) filter (where kind = 'quiz')::int as quizzes,
            count(*) filter (where kind = 'note')::int as notes,
            count(*) filter (where kind = 'flashcard')::int as flashcards,
            round(avg(score))::int as "averageScore"
         from (
            select w.userid, w.kind, w.score, lower(trim(regexp_replace(w.subject, '\\s+', ' ', 'g'))) as subject
            from work w join members m on m.userid = w.userid
         ) named
         where subject <> ''
         group by subject
         order by students desc, count(*) desc, subject
         limit 15
      `),

      rows<StatRow & { question: string }>(sql`
         with ${members}
         select a.question, a.value, count(*)::int as count
         from user_onboarding o join members m on m.userid = o.user_id
         cross join lateral (values
            ('goal', o.goal), ('blocker', o.study_blocker), ('confidence', o.confidence),
            ('minutes', o.session_minutes::text), ('subject', concat_ws(' ', nullif(o.subject_level, 'other'), o.subject))
         ) a(question, value)
         where a.value <> ''
         group by a.question, a.value
         order by count desc, a.value
      `),

      rows<AdminStats["channels"][number]>(sql`
         with ${members}
         select channel, count(*)::int as joined, count(*) filter (where pro)::int as pro
         from members group by channel order by joined desc, channel
      `),
   ]);

   const answersByQuestion: AdminStats["answers"] = {};
   for (const { question, value, count } of answers) (answersByQuestion[question] ??= []).push({ value, count });

   return {
      overview, funnel, subscriptions, retention, features, subjects, channels,
      streaks: { groups, top },
      answers: answersByQuestion,
   };
}
