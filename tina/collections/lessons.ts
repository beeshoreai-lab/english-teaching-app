import type { Collection } from "tinacms";

const quizTemplate = {
  name: "quiz",
  label: "Multiple choice quiz",
  fields: [
    { type: "string", name: "title", label: "Title" },
    {
      type: "string",
      name: "instructions",
      label: "Instructions",
      ui: { component: "textarea" },
    },
    {
      type: "object",
      name: "questions",
      label: "Questions",
      list: true,
      ui: {
        itemProps: (item) => ({ label: item.question }),
      },
      fields: [
        { type: "string", name: "question", label: "Question", required: true },
        {
          type: "string",
          name: "options",
          label: "Options",
          list: true,
          required: true,
        },
        {
          type: "number",
          name: "correctIndex",
          label: "Correct option (0 = first)",
          description: "Index of the correct option, starting at 0.",
        },
      ],
    },
  ],
};

const flashcardsTemplate = {
  name: "flashcards",
  label: "Flashcards",
  fields: [
    { type: "string", name: "title", label: "Title" },
    {
      type: "object",
      name: "cards",
      label: "Cards",
      list: true,
      ui: {
        itemProps: (item) => ({ label: item.front }),
      },
      fields: [
        {
          type: "string",
          name: "front",
          label: "Front (word or question)",
          required: true,
        },
        {
          type: "string",
          name: "back",
          label: "Back (answer or definition)",
          required: true,
          ui: { component: "textarea" },
        },
      ],
    },
  ],
};

const fillblankTemplate = {
  name: "fillblank",
  label: "Fill in the blank",
  fields: [
    { type: "string", name: "title", label: "Title" },
    {
      type: "string",
      name: "instructions",
      label: "Instructions",
      ui: { component: "textarea" },
    },
    {
      type: "object",
      name: "items",
      label: "Sentences",
      list: true,
      ui: {
        itemProps: (item) => ({ label: item.sentence }),
      },
      fields: [
        {
          type: "string",
          name: "sentence",
          label: "Sentence (use ___ for the blank)",
          required: true,
          ui: { component: "textarea" },
        },
        { type: "string", name: "answer", label: "Correct answer", required: true },
        { type: "string", name: "hint", label: "Hint (optional)" },
      ],
    },
  ],
};

export const LessonsCollection: Collection = {
  name: "lesson",
  label: "Lessons",
  path: "src/content/lessons",
  format: "md",
  ui: {
    router({ document }) {
      return `/lessons/${document._sys.filename}`;
    },
    defaultItem: () => ({ date: new Date().toISOString() }),
  },
  fields: [
    {
      type: "string",
      name: "title",
      label: "Title",
      isTitle: true,
      required: true,
    },
    {
      type: "string",
      name: "description",
      label: "Short description",
      ui: { component: "textarea" },
    },
    {
      type: "string",
      name: "topic",
      label: "Topic",
      description: "e.g. Grammar, Vocabulary, Reading, Listening",
    },
    { type: "datetime", name: "date", label: "Date" },
    {
      type: "rich-text",
      name: "body",
      label: "Lesson content",
      isBody: true,
    },
    {
      type: "object",
      name: "exercises",
      label: "Exercises",
      list: true,
      ui: { visualSelector: true },
      templates: [quizTemplate, flashcardsTemplate, fillblankTemplate],
    },
  ],
};
