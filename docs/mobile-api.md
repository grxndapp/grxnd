# Grxnd mobile API (`/api/mobile`)

REST endpoints for the React Native app. They call the same server actions and
queries as the website, so behaviour matches the web. The website keeps using
its NextAuth cookie and is unchanged.

## Conventions

- JSON in and out. Send `Authorization: Bearer <token>` on every call except the `auth/*` sign-in routes.
- Success: a plain JSON body. Failure: `{ "error": string, "code": string }` with:
  `bad_request` 400, `unauthorized` 401 (token missing/expired: sign in again),
  `subscription_required` 403 (the matching web page needs Pro), `forbidden` 403,
  `not_found` 404, `conflict` / `google_account` 409, `server_error` 500.
- Tokens last 30 days. `POST auth/refresh` swaps a valid token for a new one.

## Auth

| Method | Path | Body | Returns |
|---|---|---|---|
| POST | `auth/check-email` | `{email}` | `{status: "new" \| "existing" \| "google" \| "apple"}` |
| POST | `auth/login` | `{email, password}` | `{token, user}` |
| POST | `auth/register` | `{name, email, password, studentType, referralChannel}` | `{token, user}` (201); 409 `google_account` |
| POST | `auth/google` | `{idToken, studentType?, referralChannel?}` | `{token, user}` |
| POST | `auth/apple` | `{identityToken, name?, studentType?, referralChannel?}` | `{token, user}` |
| POST | `auth/forgot-password` | `{email}` | `{sent}` |
| POST | `auth/change-password` | `{password}` | `{ok}` |
| POST | `auth/refresh` | | `{token}` |
| DELETE | `account` | `{appleAuthorizationCode?}` | `{ok}` |

`user` = `{userid, name, email, image, createdAt, oauthProvider, role, isSubscribed, onboarded}`.
`studentType` is `high-school` or `uni`; `referralChannel` is `tiktok`, `instagram`, `google`, `chatgpt`, `friends` or `other`.

## Pages

| Method | Path | Notes |
|---|---|---|
| GET | `me` | `{user, score, personality}`. `personality` is the onboarding row, or null |
| POST | `onboarding` | `{answers}`, the same object the web passes to `saveUserOnboarding` |
| GET | `onboarding/topics?subject=math&level=higher` | `{topics}` |
| POST | `onboarding/quiz` | `{subject, subjectLevel, topic}` → `{quiz}` (2 questions, "mix") |
| GET | `home` | Pro. `{mode, examsToday, plans, reminders, lastQuiz, lastNote}` |
| GET | `backpack` | Pro. `{materialsCount, subjects}` |
| GET | `score` | Pro. `{score, rank, recentQuizzes}` |
| GET | `leaderboard` | Pro. `{score, rank, recentQuizzes, thisWeek, allTime}` |
| GET | `profile` | Pro. `{score, rank, recentQuizzes}` (the user's own 4 latest quizzes, like app/profile) |
| GET | `giveaway` | Pro. Grxnd Hunt: `{triesLeft, previousAnswers: string[], endsAt}` |
| POST | `giveaway` | Pro. `{instagramUser, firstWord, secondWord, thirdWord, fourthCode}` → `{triesLeft, previousAnswers}` |
| GET | `streak` | Same as `getStudyStreak()` |
| GET | `subjects/:level/:subject` | Pro. Same segments as the web, e.g. `subjects/higher/physics`, `subjects/none/history`. Without `quizJson` and `noteJson` |

## Study material

| Method | Path | Notes |
|---|---|---|
| GET | `notes?folder=&list=1` | Pro. `list=1`: `noteJson` only has the title |
| POST | `notes` | `{note, noteType?, subject \| folderCodeName \| newFolder}` → `{noteid}` |
| DELETE | `notes` | Pro. `{noteIds}` |
| GET / PATCH / DELETE | `notes/:noteId` | Pro. PATCH `{noteName}` |
| GET | `quizzes?subject=&level=&saved=1` | Pro. Without `quizJson` |
| POST | `quizzes` | Same params as `saveUserQuiz` → `{quizId}` |
| GET | `quizzes/:quizId` | Pro |
| GET / POST | `flashcards` | POST `{subjectInformation, flashcardJson, noteid?, topic?}` |
| DELETE | `flashcards/:flashcardId` | |
| GET / POST | `folders` | Pro. POST `{name}` |
| DELETE | `folders/:folderId` | Pro |
| POST | `study-plans` | `{answers, examDate?}`, the same as the web create page |
| GET | `study-plans/:planId` | `{studyPlan, subject, overview, examProgress}`. `examProgress` is the Exam Ready Score, or null without an exam to come |
| PATCH | `study-plans/:planId` | `{days, minutes, targetGrade?}`. `targetGrade` is `A` to `D` |
| DELETE | `study-plans/:planId` | Deletes the plan and its sessions |
| POST | `study-plans/:planId/deactivate` | `{examDate}` |
| POST | `study-plans/activity` | Same input as `trackPlanActivity` → `{result, outcome}`. `result` is the session, `outcome` says how a quiz went against the plan's pass mark (null for anything else) |
| POST | `study-plans/sessions/:sessionId/award` | Pro. `{planId}` |

The app sends `x-grxnd-plans: 2` once it knows fill in the blanks (`fitb`) and skipped tasks. Without it, those
tasks are left out of sessions, so older versions of the app keep working.

## AI, files and other

| Method | Path | Notes |
|---|---|---|
| POST | `ai/generate` | `{prompt, file?, imageUrl?, responseFormat?, customModel?}` → `generateUsingAi`'s `{success, data, error}` |
| POST | `uploads` | Vercel Blob `handleUploadUrl`. Pass the Bearer header in `upload(..., { headers })` |
| POST | `extract-pdf` | multipart `file` → `{text}` |
| GET / POST | `tutor` | POST `{tutorResponse, imageUrl}` |
| GET / POST | `tutor/diary` | GET `{entries}` (lib/tutorHome.ts, `DiaryEntry`). POST keeps a marked essay or lab report (lib/tutorWork.ts) |
| GET | `tutor/:usageId` | |
| GET / POST | `feedback` | GET: Pro. POST `{feedback}`: any signed-in user |
| POST | `feedback/:feedbackId/upvote` | Pro. `{accumulator: 1 \| -1}` |
| POST | `activity` | `{event: "paywall_seen" \| "purchase_started" \| "onboarding_<step>"}` or `{error: {kind: "crash" \| "error", message, page?, details?, appVersion?}}`. For /admin/stats. Steps are in `lib/onboardingSteps.ts` |
| POST | `billing/sync` | Re-check Pro after an in-app purchase or restore → `{isSubscribed}` |

## Payments (RevenueCat)

- The app calls `Purchases.logIn(user.userid)` after sign-in. RevenueCat's app user id must be our `userid`.
- `POST /api/webhook/revenuecat` receives RevenueCat events and updates `users.is_subscribed`.
- Pro is on if either an in-app entitlement (`pro` by default) or a Stripe subscription is active.
  An in-app expiry only removes Pro when Stripe has no active subscription. The Stripe webhook
  likewise keeps Pro when an in-app subscription is active.

## Environment variables

| Name | Needed | What |
|---|---|---|
| `MOBILE_JWT_SECRET` | recommended | Signs app tokens. Falls back to `NEXTAUTH_SECRET` |
| `GOOGLE_MOBILE_CLIENT_IDS` | for Google sign-in | Comma-separated iOS/Android OAuth client IDs (the web `GOOGLE_CLIENT_ID` is accepted too) |
| `APPLE_TEAM_ID`, `APPLE_KEY_ID`, `APPLE_PRIVATE_KEY` | for deleting Apple accounts | A "Sign in with Apple" key (.p8 text), so deleting an account also disconnects it from Apple |
| `APPLE_BUNDLE_ID` | optional | Defaults to `app.grxnd.mobile` |
| `REVENUECAT_WEBHOOK_AUTH` | yes, for payments | The exact Authorization header value set in RevenueCat's webhook settings |
| `REVENUECAT_SECRET_API_KEY` | recommended | RevenueCat secret (v1) API key, used to read the current entitlement after each event |
| `REVENUECAT_WEBHOOK_SIGNING_SECRET` | optional | Turns on HMAC signature checks |
| `REVENUECAT_ENTITLEMENT_ID` | optional | Defaults to `pro` |
| `REVENUECAT_IGNORE_SANDBOX` | optional | `1` = ignore sandbox (test) purchases |
