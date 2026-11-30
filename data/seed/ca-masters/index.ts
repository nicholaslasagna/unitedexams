import type { QuizSet } from "@/lib/types";
import { mastersLevelExam } from "./masters-exam";
import { mastersLevelExamVersionB } from "./version-b";

/** CS 5375 final exam preparation, listed first on the course's Exams tab. */
export const computerArchitectureMastersQuizSets: QuizSet[] = [mastersLevelExam, mastersLevelExamVersionB];
