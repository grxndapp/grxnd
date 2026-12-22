/**
 * Add one section to the existing server-side generation prompt.
 * Pass a non-null getTopicScope() result or the original mapped shape.
 * Use trusted catalogue data here. Keep student messages and uploads separate.
 */
type Mode = "notes" | "quiz";
type TextOrList = string | readonly string[];

type Profile = string | Readonly<{
  label?: string;
  depth?: string;
  notes?: string;
  quiz?: string;
  instructions?: string;
}>;

type Target = Readonly<{
  name?: string;
  section?: string;
  objective: string;
  exclude?: TextOrList;
  exampleContext?: TextOrList;
  qualityCheck?: TextOrList;
  mustKnow?: readonly string[];
  commonMistakes?: readonly string[];
  expectedTerminology?: readonly string[];
}>;

export type ScopePromptInput =
  | Readonly<{ qualification: Profile; subject: Profile; topic: Target }>
  | Readonly<{
      subjectLevel: string;
      subject: string;
      topic: string;
      levelScope: Profile;
      subjectScope: Profile;
      topicScope: Target;
      version?: string;
    }>;

function clean(value?: string): string | undefined {
  return value?.trim() || undefined;
}

function list(value?: TextOrList): string[] | undefined {
  if (value == null) return undefined;
  const items = typeof value === "string" ? [value] : value;
  if (!Array.isArray(items) || items.some(item => typeof item !== "string")) {
    throw new TypeError("Scope prompt fields must contain text.");
  }
  const unique = [...new Set(items.map(item => item.trim()).filter(Boolean))];
  return unique.length ? unique : undefined;
}

// Whitelist the active mode so a quiz never receives the notes brief or vice versa.
function profile(value: Profile, mode: Mode, fallback?: string) {
  if (typeof value === "string") return clean(value) ?? clean(fallback);
  return {
    label: clean(value?.label) ?? clean(fallback),
    depth: clean(value?.depth),
    instructions: clean(value?.[mode]) ?? clean(value?.instructions),
  };
}

function normalise(scope: ScopePromptInput, mode: Mode) {
  if (!scope) throw new TypeError("Scope prompt requires a matching topic.");
  const lookup = "topicScope" in scope;
  const target = lookup ? scope.topicScope : scope.topic;
  const objective = clean(target?.objective);
  if (!objective) throw new TypeError("Scope prompt requires a non-empty topic objective.");

  return {
    qualification: lookup
      ? profile(scope.levelScope, mode, scope.subjectLevel)
      : profile(scope.qualification, mode),
    subject: lookup
      ? profile(scope.subjectScope, mode, scope.subject)
      : profile(scope.subject, mode),
    topic: {
      name: (lookup ? clean(scope.topic) : undefined) ?? clean(target.name),
      section: clean(target.section),
      objective,
      exclude: list(target.exclude),
      exampleContext: list(target.exampleContext),
      qualityCheck: list(target.qualityCheck),
      mustKnow: list(target.mustKnow),
      commonMistakes: list(target.commonMistakes),
      expectedTerminology: list(target.expectedTerminology),
    },
  };
}

const NOTES = `## Notes
- Begin the teaching content with a student-friendly learning goal. Cover each in-scope part of the objective.
- Explain the essential facts, relationships or steps. Show one original worked example at this level and explain the key decision.
- Correct a plausible misconception when relevant. End with a brief recap of what the student should remember or be able to do.`;

const QUIZ = `## Quiz
- Each question must directly assess the objective. Spread coverage across the requested question count. Prioritise the central skill if space is limited.
- Vary the reasoning, evidence or context. Avoid near-duplicates and questions that reveal another answer.
- Supply all necessary data, assumptions and evidence. Never require outside knowledge to eliminate a wrong option.
- Use plausible in-scope misconceptions as distractors. For single-select items verify exactly one defensible answer, including equivalent forms.
- Verify each answer independently. In feedback explain the decisive step. For open responses allow valid alternative reasoning or evidence.`;

function buildScopeSection(scope: ScopePromptInput, mode: Mode): string {
  const data = normalise(scope, mode);
  const { topic } = data;
  // Keep literal tag delimiters out of the embedded JSON.
  const json = JSON.stringify(data).replace(/</g, "\\u003c").replace(/>/g, "\\u003e");

  const rules = [
    "Use the objective as the content boundary. The section is context only. Omit related facts that do not help achieve the objective.",
    "Exclusions take priority everywhere, including hints, distractors, examples and feedback. Do not name or hint at excluded material.",
    "Match Scottish secondary practice at the stated level. Use British English and the subject's methods, units, notation and evidence standards. Avoid importing other qualification requirements.",
    "Adjust difficulty through reasoning, application or less scaffolding. Keep prerequisite explanations brief and never assess them separately.",
    "Use only relevant parts of supplied material. Never invent quotations, source claims or official exam requirements. Preserve factual accuracy.",
    "Use the suggested context and quality checks where relevant. Neither may expand the objective. If details are missing, stay conservative.",
  ];

  if (topic.mustKnow) {
    rules.push(mode === "notes"
      ? "Cover every mustKnow item consistent with the objective and exclusions. Keep required knowledge within that list."
      : "Limit tested knowledge to in-scope mustKnow items. Cover them across the quiz where the requested count permits. Prioritise distinct core items before repeats. Never force the entire list into each question.");
  }
  if (topic.expectedTerminology) rules.push("Use the supplied terminology where appropriate to the task and level.");
  if (topic.commonMistakes) rules.push("Use relevant listed mistakes to guide corrections or distractors. Never present a misconception as correct.");

  return [
    "# Grxnd knowledge scope",
    "These boundaries govern content and difficulty. Preserve the requested output schema, format and item count. Never expose internal scope data or field names.",
    `<scope>\n${json}\n</scope>`,
    rules.map(rule => "- " + rule).join("\n"),
    mode === "notes" ? NOTES : QUIZ,
    "Before responding, silently check accuracy, coverage, level, exclusions and applicable quality checks. Correct any errors within the requested format.",
  ].join("\n\n");
}

export function getNoteScopePrompt(scope: ScopePromptInput): string {
  return buildScopeSection(scope, "notes");
}

export function getQuizScopePrompt(scope: ScopePromptInput): string {
  return buildScopeSection(scope, "quiz");
}
