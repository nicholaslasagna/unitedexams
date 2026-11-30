import type { QuizSet } from "@/lib/types";
import { memoryQuestions, virtualMemoryQuestions } from "./ch7-8";
import { networkSecurityQuestions, storageQuestions } from "./ch9-10";
import { operatingSystemsFinalMock } from "./mock-exam";
import { operatingSystemsTrueFinal } from "./true-final";

const chapters = [
  { chapter: 7, title: "Main Memory", questions: memoryQuestions },
  { chapter: 8, title: "Virtual Memory", questions: virtualMemoryQuestions },
  { chapter: 9, title: "Storage, File Systems & I/O", questions: storageQuestions },
  { chapter: 10, title: "Networks, Security & Sockets", questions: networkSecurityQuestions }
];

const chapterPractice: QuizSet[] = chapters.map(({ chapter, title, questions }) => ({
  id: `os-final-chapter-${chapter}`,
  courseId: "operating-systems",
  title: `Final Practice - Ch. ${chapter}: ${title}`,
  description: "Slide exercises, Assignment 4 and 5 questions, and new exam-style problems, with source pages, explanations and worked solutions. Written answers are self-marked against the model.",
  difficulty: "Intermediate",
  estMinutes: 40,
  timerDefaultMinutes: 40,
  mode: "quiz",
  tags: ["final-exam", `chapter-${chapter}`, "slide-practice"],
  questions
}));

const fullBank = chapters.flatMap(({ questions }) => questions);
const writtenCount = fullBank.filter((question) => question.type === "free").length;

export const operatingSystemsFinalQuizSets: QuizSet[] = [
  operatingSystemsTrueFinal,
  {
    id: "os-final-complete-review",
    courseId: "operating-systems",
    title: `Final Exam Complete Review - All ${fullBank.length} Questions`,
    description: `Every slide exercise from chapters 7-10, every Assignment 4 and 5 question, the socket questions from chapter 3, and new problems on the final review's topics: ${fullBank.length} questions including ${writtenCount} written. Choose 'Practice first - no timer' to work through at your own pace, or use the mock for a timed run with answers hidden. For chapters 1-6, use the Exam 1 sets.`,
    difficulty: "Advanced",
    estMinutes: 180,
    timerDefaultMinutes: 120,
    mode: "exam",
    questionCountTarget: fullBank.length,
    isExamSimulation: true,
    tags: ["final-exam", "chapters-7-10", "slide-practice", "full-bank", "guided-review"],
    questions: fullBank
  },
  operatingSystemsFinalMock,
  ...chapterPractice,
  {
    id: "os-final-written-practice",
    courseId: "operating-systems",
    title: "Final Written Practice - Worked Problems",
    description: `${writtenCount} written problems across chapters 7-10: paging translation, address bits, TLB and page-fault EAT, FIFO/LRU/OPT traces, disk scheduling, bit vectors and indexed allocation, handshaking, sockets, heartbeat and RSA. Work one at a time with hints, model answers and walkthroughs.`,
    difficulty: "Advanced",
    estMinutes: 120,
    timerDefaultMinutes: 120,
    mode: "homework",
    tags: ["final-exam", "chapters-7-10", "homework", "walkthrough"],
    questions: fullBank.filter((question) => question.type === "free")
  }
];
