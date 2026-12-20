type EssayGradeReport = {
   grade: number;
   comments: string;
   strengths: string[];
   weaknesses: string[];
   improvements: {
      quote: string;
      improvement: string;
      possible_replacement: string;
   }[];
}

type NoteMakerExample = {
   question: string;
   solution: string[] | string;
} | string

type NoteMakerRule = {
   title: string;
   rule: string;
   use: string;
} | string

type NoteMakerCommonMistake = {
   mistake: string;
   fix: string;
} | string

type NoteMakerPracticeQuestion = {
   question: string;
   solution: string[] | string;
} | string

type NoteMaker = {
   title: string;
   subject?: string;
   overview: string;
   key_concepts: string[];
   rules: NoteMakerRule[];
   examples: NoteMakerExample[];
   visuals: string[];
   common_mistakes: NoteMakerCommonMistake[];
   questions: NoteMakerPracticeQuestion[];
   summary: string[];
}

type QuizQuestion = {
   question: string;
   diagram: Diagram;
   options: string[];
   answerIndex: number;
   answerExplanation: string;
   questionType: string;
}
type Quiz = QuizQuestion[];

type ImposterGame = {
   imposterIndex: number;
   word: string;
   hint: string;
}

type FillInTheBlank = {
   sentences: string[];
   missingWords: string[];
   hint: string;
}[]

type LabGradeReport = {
   overall_score: number;
   comments: string;
   strengths: string[];
   improvements: {
      title: string;
      improvement: string;
   }[];
}

type Flashcard = {
   question: string;
   answer: string;
}

type Lyric = {
   line_one: string;
   line_two: string;
   meaning: string;
}
type LyricGimmick = Lyric[]

type DeepDiveNote = {
   title: string;
   note: Section[];
}

type Section = {
   title: string;
   overview: string;
   diagram: Diagram;
   key_concepts: string[];
   rules: Rule[];
   examples: QuestionItem[];
   practiceQuestions: QuestionItem[];
   summary: { diagram: Diagram; summaryContent: string };
   shortMessage: string;
}

interface Rule {
   title: string;
   rule: string;
   diagram: Diagram;
}

interface QuestionItem {
   question: string;
   solution: { diagram: Diagram; solution: string };
   diagram: Diagram;
}

type Diagram = Record<string, never> | MafsDiagram | CircuitDiagram;
type Coordinate = [number, number];
interface MafsDiagram {
   type: "mafs";
   xRange: [number, number];
   yRange: [number, number];
   elements: MafsElement[];
}

type MafsElement =
   | { kind: "polynomial"; coefficients: number[] }
   | { kind: "vector"; from: Coordinate; to: Coordinate }
   | { kind: "point"; at: Coordinate };

interface CircuitDiagram {
   type: "circuit-diagram";
   circuit: { components: CircuitComponent[]; nets: CircuitNet[] };
}

interface CircuitComponent {
   id: string;
   type:
      | "ac_source" | "dc_source" | "resistor" | "capacitor"
      | "op_amp" | "switch" | "lamp" | "npn";
   position: { column: "left" | "central" | "right"; row: 0 | 1 | 2 };
   label: string;
   rotation?: 0;
   closed?: boolean;
}

interface CircuitNet {
   id: string;
   label?: string;
   pins: string[]; // e.g. "R1.1", "V1.+", "U1.out", "Q1.B"
}