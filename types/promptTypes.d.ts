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