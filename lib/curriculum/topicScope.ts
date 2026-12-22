import raw from "./grxnd-scopes.json" with { type: "json" };

type Profile = Readonly<{ label: string; depth: string; notes: string; quiz: string }>;
type Target = Readonly<{
  section: string;
  objective: string;
  exclude: string;
  exampleContext: string;
  qualityCheck: string;
}>;
type Dict<T> = Record<string, T>;
type Catalogue = {
  version: string;
  levels: Dict<Profile>;
  subjects: Dict<Profile>;
  topics: Dict<Dict<Dict<Target>>>;
};
const db: Catalogue = raw;

export type TopicScope = Readonly<{
  version: string;
  subjectLevel: string;
  subject: string;
  topic: string;
  levelScope: Profile;
  subjectScope: Profile;
  topicScope: Target;
}>;

function own<T>(map: Dict<T> | undefined, key: string): T | undefined {
  return map && typeof key === "string" && Object.prototype.hasOwnProperty.call(map, key)
    ? map[key] : undefined;
}

/** Exact catalogue keys only. Returns null on any miss. */
export function getTopicScope(subjectLevel: string, subject: string, topic: string): TopicScope | null {
  const levelScope = own(db.levels, subjectLevel);
  const subjectScope = own(db.subjects, subject);
  const topicScope = own(own(own(db.topics, subjectLevel), subject), topic);
  if (!levelScope || !subjectScope || !topicScope) return null;
  return {
    version: db.version, subjectLevel, subject, topic,
    levelScope: { ...levelScope }, subjectScope: { ...subjectScope }, topicScope: { ...topicScope }
  };
}

/** Append this section to your existing server-side generation instructions. */
export function buildScopePrompt(scope: TopicScope, mode: "notes" | "quiz"): string {
  if (mode !== "notes" && mode !== "quiz") throw new TypeError("Unknown scope mode");
  const { levelScope: l, subjectScope: s, topicScope: t } = scope;
  return [
    "GRXND | Scottish secondary practice | " + mode,
    [l.label, s.label, t.section, scope.topic].join(" > "),
    "Teach or assess only this target: " + t.objective,
    l.depth, s.depth,
    "Keep outside this task: " + t.exclude + ".",
    "Optional setting if it fits the target: " + t.exampleContext + ".",
    l[mode], s[mode],
    mode === "notes"
      ? "Explain only prerequisites needed here. Include a worked illustration and a brief self-check."
      : "Every item must test the target. Vary reasoning or context for difficulty. Never require adjacent topics, even to reject a distractor. Verify the key and explanation.",
    "Apply this check when relevant: " + t.qualityCheck,
    "The section is context only. Use British English. Do not claim official exam coverage. Keep the requested output schema."
  ].join("\n");
}
