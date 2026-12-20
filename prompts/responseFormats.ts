const diagram = { type: "object" }; // checked by isValidDiagram, not by the schema

const rule = {
   type: "object",
   properties: {
      title: { type: "string" },
      rule: { type: "string" },
      diagram
   },
   required: ["title", "rule", "diagram"]
};

const questionItem = {
   type: "object",
   properties: {
      question: { type: "string" },
      solution: {
         type: "object",
         properties: { diagram, solution: { type: "string" } },
         required: ["diagram", "solution"]
      },
      diagram
   },
   required: ["question", "solution", "diagram"]
};

const section = {
   type: "object",
   properties: {
      title: { type: "string" },
      overview: { type: "string" },
      diagram,
      key_concepts: { type: "array", items: { type: "string" } },
      rules: { type: "array", items: rule },
      examples: { type: "array", items: questionItem },
      practiceQuestions: { type: "array", items: questionItem },
      summary: {
         type: "object",
         properties: { diagram, summaryContent: { type: "string" } },
         required: ["diagram", "summaryContent"]
      },
      shortMessage: { type: "string" }
   },
   required: [
      "title", "overview", "diagram", "key_concepts", "rules",
      "examples", "practiceQuestions", "summary", "shortMessage"
   ]
};

// Subject / level / topic notes
export const NoteMaker2 = {
  type: "json_schema",
  json_schema: {
    name: "deep_dive_note",
    strict: false,
    schema: {
      type: "object",
      properties: {
        title: { type: "string" },
        note: { type: "array", items: section }
      },
      required: ["title", "note"]
    }
  }
};

// File notes: the prompt can return { "error": "..." } instead of a note
export const FileNoteMaker = {
  type: "json_schema",
  json_schema: {
    name: "file_note",
    strict: false,
    schema: {
      type: "object",
      properties: {
        title: { type: "string" },
        note: { type: "array", items: section },
        error: { type: "string" }
      },
      required: []
    }
  }
};


export const ResponseFormats = {
   QuizMaker: {
      type: "json_schema",
      json_schema: {
         name: "quiz_response",
         strict: true,
         schema: {
            type: "object",
            properties: {
               quiz: {
                  type: "array",
                  items: {
                     type: "object",
                     properties: {
                        question: { type: "string" },
                        diagram: diagram,
                        options: {
                           type: "array",
                           items: { type: "string" }
                        },
                        answerIndex: { type: "integer" },
                        answerExplanation: { type: "string" },
                        questionType: { type: "string"}
                     },
                     required: [ "question", "diagram", "options", "answerIndex", "answerExplanation", "questionType" ],
                     additionalProperties: false
                  }
               }
            },
            required: ["quiz"],
            additionalProperties: false
         }
      }
   },
   NoteMaker: {
      type: "json_schema",
      json_schema: {
         name: "note_response",
         strict: true,
         schema: {
            type: "object",
            properties: {
               note: {
                  type: "object",
                  properties: {
                     title: { type: "string" },
                     overview: { type: "string" },
                     key_concepts: {
                        type: "array",
                        items: { type: "string" }
                     },
                     rules: {
                        type: "array",
                        items: {
                           type: "object",
                           properties: {
                              title: { type: "string" },
                              rule: { type: "string" },
                              use:  { type: "string" }
                           },
                           required: ["title", "rule", "use"],
                           additionalProperties: false
                        }
                     },
                     examples: {
                        type: "array",
                        items: {
                           type: "object",
                           properties: {
                              question:  { type: "string" },
                              solution: {
                                 type: "array",
                                 items:  { type: "string" }
                              }
                           },
                           required: ["question", "solution"],
                           additionalProperties: false
                        }
                     },
                     visuals: {
                        type: "array",
                        items: { type: "string" }
                     },
                     common_mistakes: {
                        type: "array",
                        items: {
                           type: "object",
                           properties: {
                              mistake: { type: "string" },
                              fix: { type: "string" }
                           },
                           required: ["mistake", "fix"],
                           additionalProperties: false
                        }
                     },
                     questions: {
                        type: "array",
                        items: {
                           type: "object",
                           properties: {
                              question: { type: "string" },
                              solution: {
                                 type: "array",
                                 items: { type: "string" }
                              }
                           },
                           required: ["question", "solution"],
                           additionalProperties: false
                        }
                     },
                     summary: {
                        type: "array",
                        items: { type: "string" }
                     }
                  },
                  required: [ "title", "overview", "key_concepts", "rules", "examples", "visuals", "common_mistakes", "questions", "summary" ],
                  additionalProperties: false
               }
            },
            required: ["note"],
            additionalProperties: false
         }
      }
   },
   NoteMaker2: {
      type: "json_schema",
      json_schema: {
         name: "deep_dive_note",
         strict: false,
         schema: {
            type: "object",
            properties: {
               title: { type: "string" },
               note: { type: "array", items: section }
            },
            required: ["title", "note"]
         }
      }
   },
   FillInTheBlankMaker: {
      type: "json_schema",
      json_schema: {
         name: "fill_in_the_blank_response",
         strict: true,
         schema: {
            type: "object",
            properties: {
               questions: {
                  type: "array",
                  minItems: 1,
                  items: {
                     type: "object",
                     properties: {
                        sentences: {
                           type: "array",
                           description:
                              "Ordered text segments surrounding the blanks. Must contain exactly one more item than missingWords. Use an empty string for the first or last segment if the sentence starts or ends with a blank.",
                           items: { type: "string" },
                           minItems: 2,
                           maxItems: 6
                        },
                        missingWords: {
                           type: "array",
                           description:
                              "Correct answers in the exact order the blanks appear. Each answer is a word or short phrase. Prefer one single-word blank per question.",
                           items: {
                              type: "string",
                              minLength: 1
                           },
                           minItems: 1,
                           maxItems: 5
                        },
                        hint: {
                           type: "string",
                           description:
                              "A short, relevant clue that guides the learner without revealing any missing answer.",
                           minLength: 1
                        }
                     },
                     required: ["sentences", "missingWords", "hint"],
                     additionalProperties: false
                  }
               }
            },
            required: ["questions"],
            additionalProperties: false
         }
      }
   },
   EssayGrader: {
      "type": "json_schema",
      "json_schema": {
         "name": "essay_grader_report",
         "strict": true,
         "schema": {
         "type": "object",
         "properties": {
            "grader_report": {
               "type": "object",
               "properties": {
               "grade": {
                  "type": "integer",
                  "minimum": 1,
                  "maximum": 10
               },
               "comments": {
                  "type": "string",
                  "minLength": 200,
                  "maxLength": 300
               },
               "strengths": {
                  "type": "array",
                  "items": {
                     "type": "string"
                  },
                  "minItems": 4,
                  "maxItems": 4
               },
               "weaknesses": {
                  "type": "array",
                  "items": {
                     "type": "string"
                  },
                  "minItems": 4,
                  "maxItems": 4
               },
               "improvements": {
                  "type": "array",
                  "minItems": 1,
                  "items": {
                     "type": "object",
                     "properties": {
                     "quote": {
                        "type": "string",
                        "description": "Exact text copied verbatim from the student's essay."
                     },
                     "improvement": {
                        "type": "string",
                        "description": "Explain how the quoted text can be improved."
                     },
                     "possible_replacement": {
                        "type": "string",
                        "description": "Replacement text the student can paste into their essay."
                     }
                     },
                     "required": [
                     "quote",
                     "improvement",
                     "possible_replacement"
                     ],
                     "additionalProperties": false
                  }
               }
               },
               "required": [ "grade", "comments", "strengths", "weaknesses", "improvements"],
               "additionalProperties": false
            }
         },
         "required": ["grader_report"],
         "additionalProperties": false
         }
      }
   },
   LabGrader: {
      "type": "json_schema",
      "json_schema": {
         "name": "lab_report_grade",
         "strict": true,
         "schema": {
         "type": "object",
         "properties": {
            "lab_report_grade": {
               "type": "object",
               "properties": {
               "overall_score": {
                  "type": "integer",
                  "minimum": 0,
                  "maximum": 10
               },
               "comments": {
                  "type": "string",
                  "minLength": 150,
                  "maxLength": 300
               },
               "strengths": {
                  "type": "array",
                  "items": { "type": "string" },
                  "minItems": 2,
                  "maxItems": 2
               },
               "improvements": {
                  "type": "array",
                  "minItems": 1,
                  "items": {
                     "type": "object",
                     "properties": {
                     "title": {
                        "type": "string",
                        "description": "A short title identifying the area to improve."
                     },
                     "improvement": {
                        "type": "string",
                        "description": "Specific, actionable advice on how to improve this area of the lab report."
                     }
                     },
                     "required": ["title", "improvement"],
                     "additionalProperties": false
                  }
               }
               },
               "required": [ "overall_score", "comments", "strengths", "improvements" ],
               "additionalProperties": false
            }
         },
         "required": ["lab_report_grade"],
         "additionalProperties": false
      }
   }
   },
   FlashcardMaker: {
      type: "json_schema",
      json_schema: {
         name: "flashcards_response",
         strict: true,
         schema: {
            type: "object",
            properties: {
               flashcards: {
                  type: "array",
                  minItems: 20,
                  maxItems: 20,
                  items: {
                     type: "object",
                     properties: {
                        question: { type: "string", minLength: 1 },
                        answer: { type: "string", minLength: 1, maxLength: 100 }
                     },
                     required: ["question", "answer"],
                     additionalProperties: false
                  }
               }
            },
            required: ["flashcards"],
            additionalProperties: false
         }
      }
   },
   LyricGimmick: {
      type: "json_schema",
      json_schema: {
         name: "lyric_analogy_response",
         strict: true,
         schema: {
            type: "object",
            properties: {
               lyric: {
                  type: "array",
                  minItems: 10,
                  maxItems: 10,
                  items: {
                     type: "object",
                     properties: {
                        line_one: {
                           type: "string",
                           minLength: 3,
                           maxLength: 31,
                           pattern: "^[^0-9$\\\\*_#\"\\n]+$"
                        },
                        line_two: {
                           type: "string",
                           minLength: 3,
                           maxLength: 31,
                           pattern: "^[^0-9$\\\\*_#\"\\n]+$"
                        },
                        meaning: { type: "string", minLength: 1 }
                     },
                     required: ["line_one", "line_two", "meaning"],
                     additionalProperties: false
                  }
               }
            },
            required: ["lyric"],
            additionalProperties: false
         }
      }
   },
   GrxndTutor: {
      type: "json_schema",
      json_schema: {
         name: "image_solution",
         strict: true,
         schema: {
            type: "object",
            properties: {
               question: {
                  type: "string",
                  minLength: 1
               },
               answer: {
                  type: "array",
                  minItems: 1,
                  items: {
                     type: "string",
                     minLength: 1
                  }
               }
            },
            required: ["question", "answer"],
            additionalProperties: false
         }
      }
   }
}