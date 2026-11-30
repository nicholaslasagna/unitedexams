import { describe, expect, it } from "vitest";
import { getCourseQuizSets } from "@/data/seed";
import { gradeQuestion, summarizeAttempt } from "@/features/quiz/engine";
import { resolveQuizSetMode } from "@/lib/study/set-mode";
import type { Question } from "@/lib/types";
import { memoryQuestions, virtualMemoryQuestions } from "./ch7-8";
import { networkSecurityQuestions, storageQuestions } from "./ch9-10";
import { operatingSystemsFinalQuizSets } from "./index";
import { MOCK_REFERENCE_STRING, operatingSystemsFinalMock as mock, TOPIC_LIST } from "./mock-exam";
import { operatingSystemsTrueFinal as trueFinal, operatingSystemsTrueFinalPartA as partA, operatingSystemsTrueFinalPartB as partB } from "./true-final";

const chapters = [
  { chapter: 7, questions: memoryQuestions },
  { chapter: 8, questions: virtualMemoryQuestions },
  { chapter: 9, questions: storageQuestions },
  { chapter: 10, questions: networkSecurityQuestions }
];
const bank = chapters.flatMap(({ questions }) => questions);
const question = (id: string): Question => {
  const found = bank.find((item) => item.id === id);
  if (!found) throw new Error(`Missing final practice question: ${id}`);
  return found;
};
const set = (id: string) => {
  const found = operatingSystemsFinalQuizSets.find((item) => item.id === id);
  if (!found) throw new Error(`Missing final study set: ${id}`);
  return found;
};
/** The single-choice option whose text is exactly `text` must be the one marked correct. */
const expectOption = (id: string, text: string) => {
  const q = question(id);
  const index = q.options!.indexOf(text);
  expect(index, `${id}: no option "${text}"`).toBeGreaterThanOrEqual(0);
  expect(gradeQuestion(q, [index]), `${id}: "${text}"`).toBe(true);
};
const expectFill = (id: string, answer: number | string) =>
  expect(gradeQuestion(question(id), [], String(answer)), `${id}: ${answer}`).toBe(true);

// Source decks and their length, so a citation cannot point past the end.
const decks: Record<string, { unit: "slide" | "PDF page"; pages: number }> = {
  "Ch3 Process.pdf": { unit: "PDF page", pages: 66 },
  "Ch6 Synchronization.pdf": { unit: "PDF page", pages: 60 },
  "Ch7 Memory.pptx": { unit: "slide", pages: 42 },
  "Ch8 Virtual Memory.pdf": { unit: "PDF page", pages: 26 },
  "Ch9 Storage.pdf": { unit: "PDF page", pages: 65 },
  "Ch10 Network Security.pdf": { unit: "PDF page", pages: 30 }
};
// In-class exercise pages in each deck; every one must be in the bank.
const exercisePages: Record<string, number[]> = {
  "Ch3 Process.pdf": [63, 64, 65],
  "Ch7 Memory.pptx": [10, 15, 16, 27, 28, 29, 30, 40, 41, 42],
  "Ch8 Virtual Memory.pdf": [6, 7, 15, 16, 17, 26],
  "Ch9 Storage.pdf": [5, 6, 11, 12, 13, 18, 19, 20, 30, 41, 42, 46, 55],
  "Ch10 Network Security.pdf": [6, 7, 10, 11, 18, 19, 28, 29]
};
const assignmentQuestions: Record<number, number[]> = {
  4: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14],
  5: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 16, 17, 18, 19, 20]
};
const numbersIn = (list: string) =>
  Array.from(list.matchAll(/(\d+)(?:\s*-\s*(\d+))?/g)).flatMap((match) => {
    const first = Number(match[1]);
    const last = Number(match[2] ?? match[1]);
    return Array.from({ length: last - first + 1 }, (_, i) => first + i);
  });
const deckCitations = (q: Question) =>
  (q.references ?? []).flatMap((reference) => {
    const deck = Object.keys(decks).find((name) => reference.startsWith(`${name}, `));
    if (!deck) return [];
    const pages = /(?:slides?|PDF pages?) ([\d,\s-]+)/.exec(reference)?.[1] ?? "";
    return numbersIn(pages).map((page) => ({ deck, page }));
  });

describe("Operating Systems final study sets", () => {
  it("registers the complete review, the mock, four chapter quizzes and written practice on the course", () => {
    const registered = getCourseQuizSets("operating-systems");
    expect(operatingSystemsFinalQuizSets).toHaveLength(8);
    for (const item of operatingSystemsFinalQuizSets) {
      expect(registered.find((candidate) => candidate.id === item.id)).toEqual(item);
      expect(item.courseId).toBe("operating-systems");
      expect(new Set(item.questions.map((q) => q.id)).size).toBe(item.questions.length);
    }
    for (const { chapter, questions } of chapters) {
      const chapterSet = set(`os-final-chapter-${chapter}`);
      expect(resolveQuizSetMode(chapterSet)).toBe("quiz");
      expect(chapterSet.questions).toEqual(questions);
    }
  });

  it("puts the whole bank in the complete review and every written problem in written practice", () => {
    const review = set("os-final-complete-review");
    expect(resolveQuizSetMode(review)).toBe("exam");
    expect(review.questions).toEqual(bank);
    expect(review.title).toContain(String(bank.length));
    const written = set("os-final-written-practice");
    expect(resolveQuizSetMode(written)).toBe("homework");
    expect(written.questions).toEqual(bank.filter((q) => q.type === "free"));
    expect(written.questions.length).toBeGreaterThanOrEqual(10);
  });

  it("keeps question IDs distinct and tagged with their chapter", () => {
    expect(new Set(bank.map((q) => q.id)).size).toBe(bank.length);
    for (const { chapter, questions } of chapters) {
      for (const q of questions) {
        expect(q.id).toMatch(new RegExp(`^os-fin-c${chapter}-\\d{2}$`));
        expect(q.tags.filter((tag) => /^chapter-\d+$/.test(tag))).toEqual([`chapter-${chapter}`]);
      }
    }
  });

  it("cites only real pages of the supplied decks", () => {
    for (const q of [...bank, ...trueFinal.questions]) {
      expect(q.references?.length, q.id).toBeGreaterThan(0);
      for (const reference of q.references ?? []) {
        expect(reference, q.id).toMatch(/^(Ch\d+ [\w ]+\.(pdf|pptx), (slides?|PDF pages?) |Assignment [45], Q|Class (review )?notes)/);
        const deck = Object.keys(decks).find((name) => reference.startsWith(`${name}, `));
        if (deck) expect(reference, q.id).toContain(`, ${decks[deck].unit}`);
      }
      for (const { deck, page } of deckCitations(q)) {
        expect(page, `${q.id}: ${deck}`).toBeGreaterThanOrEqual(1);
        expect(page, `${q.id}: ${deck}`).toBeLessThanOrEqual(decks[deck].pages);
      }
    }
  });

  it("covers every in-class exercise in the chapter 7-10 decks and the socket questions", () => {
    const covered = new Set(
      bank.filter((q) => q.tags.includes("slide-exercise")).flatMap((q) => deckCitations(q).map(({ deck, page }) => `${deck}#${page}`))
    );
    for (const [deck, pages] of Object.entries(exercisePages)) {
      for (const page of pages) expect(covered, `${deck}, exercise page ${page}`).toContain(`${deck}#${page}`);
    }
  });

  it("covers every question on Assignments 4 and 5", () => {
    const cited = new Set(
      bank.flatMap((q) => (q.references ?? []).flatMap((reference) => {
        const match = /^Assignment ([45]), Q([\d-]+)/.exec(reference);
        return match ? numbersIn(match[2]).map((n) => `${match[1]}:${n}`) : [];
      }))
    );
    for (const [assignment, numbers] of Object.entries(assignmentQuestions)) {
      for (const n of numbers) expect(cited, `Assignment ${assignment}, Q${n}`).toContain(`${assignment}:${n}`);
    }
  });

  it("keeps every question answerable", () => {
    for (const q of bank) {
      expect(q.prompt.trim(), q.id).not.toBe("");
      expect(q.explanation.trim(), q.id).not.toBe("");
      if (q.type === "single" || q.type === "multi") {
        const correct = (q.correct ?? []) as number[];
        expect(correct.length, q.id).toBeGreaterThan(0);
        if (q.type === "single") expect(correct, q.id).toHaveLength(1);
        for (const index of correct) expect(index, q.id).toBeLessThan(q.options!.length);
        expect(gradeQuestion(q, correct), q.id).toBe(true);
        expect(gradeQuestion(q, []), q.id).toBe(false);
      } else if (q.type === "fill") {
        for (const answer of q.correct ?? []) expect(gradeQuestion(q, [], String(answer)), q.id).toBe(true);
        expect(gradeQuestion(q, [], "definitely incorrect"), q.id).toBe(false);
      } else {
        expect(q.sampleAnswer?.trim().length, q.id).toBeGreaterThan(80);
        expect(q.hintSteps?.length, q.id).toBeGreaterThan(0);
        expect(q.walkthroughSteps?.length, q.id).toBeGreaterThanOrEqual(3);
      }
    }
  });

  it("names no school, instructor or student", () => {
    const text = JSON.stringify(operatingSystemsFinalQuizSets);
    for (const word of [/texas tech/i, /\bTTU\b/, /jingjing/i, /\bYao\b/, /R1\d{7}/, /Lasagna/i]) {
      expect(text).not.toMatch(word);
    }
  });
});

// ── Independent calculators: answers are recomputed here, not trusted. ──────

function pageFaults(refs: number[], frames: number, policy: "FIFO" | "LRU" | "OPT") {
  const resident: number[] = [];
  let faults = 0;
  refs.forEach((page, i) => {
    if (resident.includes(page)) {
      if (policy === "LRU") resident.push(...resident.splice(resident.indexOf(page), 1));
      return;
    }
    faults += 1;
    if (resident.length === frames) {
      if (policy === "OPT") {
        const nextUse = (p: number) => {
          const next = refs.indexOf(p, i + 1);
          return next === -1 ? Infinity : next;
        };
        const victim = resident.reduce((a, b) => (nextUse(b) > nextUse(a) ? b : a));
        resident.splice(resident.indexOf(victim), 1);
      } else {
        resident.shift(); // FIFO: oldest load; LRU: least recent, since hits move to the end.
      }
    }
    resident.push(page);
  });
  return faults;
}

function diskOrder(queue: number[], head: number, policy: "FCFS" | "SCAN" | "C-SCAN") {
  if (policy === "FCFS") return [...queue];
  const up = queue.filter((c) => c >= head).sort((a, b) => a - b);
  const down = queue.filter((c) => c < head).sort((a, b) => a - b);
  return policy === "SCAN" ? [...up, ...down.reverse()] : [...up, ...down];
}

const movement = (path: number[]) => path.slice(1).reduce((sum, c, i) => sum + Math.abs(c - path[i]), 0);

function modPow(base: number, exponent: number, modulus: number) {
  let result = 1n;
  let b = BigInt(base) % BigInt(modulus);
  for (let e = BigInt(exponent); e > 0n; e >>= 1n) {
    if (e & 1n) result = (result * b) % BigInt(modulus);
    b = (b * b) % BigInt(modulus);
  }
  return Number(result);
}

const privateExponent = (ke: number, phi: number) => {
  for (let kd = 1; kd < phi; kd++) if ((ke * kd) % phi === 1) return kd;
  throw new Error("no inverse");
};
// Rounded to the cent: 0.1 × 185 is not exact in binary floating point.
const tlbEat = (hit: number, tlb: number, memory: number) =>
  Math.round((hit * (tlb + memory) + (1 - hit) * (tlb + 2 * memory)) * 100) / 100;
const maxFaultRate = (accessNs: number, faultNs: number, degradation: number) =>
  (accessNs * degradation) / (faultNs - accessNs);
const SLIDE_TABLE = [5, 6, 1, 2];
const translate = (logical: number, pageSize = 4, table = SLIDE_TABLE) =>
  table[Math.floor(logical / pageSize)] * pageSize + (logical % pageSize);

describe("the calculators themselves", () => {
  it("reproduce the textbook's FIFO 15, LRU 12, OPT 9", () => {
    const refs = [7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1];
    expect([pageFaults(refs, 3, "FIFO"), pageFaults(refs, 3, "LRU"), pageFaults(refs, 3, "OPT")]).toEqual([15, 12, 9]);
  });

  it("reproduce the slide's 69 → 62 → 69 RSA round trip", () => {
    expect(modPow(69, 5, 91)).toBe(62);
    expect(modPow(62, 29, 91)).toBe(69);
  });
});

describe("independently calculated final answers", () => {
  it("chapter 7: address bits, offsets and translations", () => {
    expectOption("os-fin-c7-07", String(Math.log2(8 * 1024)));
    expectOption("os-fin-c7-08", String(tlbEat(0.9, 15, 85)));
    expectOption("os-fin-c7-09", `0x${(0xaef9 & 0xff).toString(16).toUpperCase()}`);
    expectFill("os-fin-c7-10", 1000 % 256);
    expectFill("os-fin-c7-11", translate(6));
    expectFill("os-fin-c7-12", translate(13));
    expectOption("os-fin-c7-14", `Page ${Math.floor(42095 / 1024)}, offset ${42095 % 1024}`);
    expectOption("os-fin-c7-15", `Page ${0x3a7f >> 10}, offset 0x${(0x3a7f & 0x3ff).toString(16).toUpperCase()}`);
    expectOption("os-fin-c7-19", String(32 - Math.log2(8 * 1024) - Math.log2(1024)));
    expectOption("os-fin-c7-20", String(32 - Math.log2(4 * 1024) - Math.log2(1024)));
    expect([0, 6, 13].map((a) => translate(a))).toEqual([20, 26, 9]);
    expect(question("os-fin-c7-23").sampleAnswer).toMatch(/\*\*20\*\*[\s\S]*\*\*26\*\*[\s\S]*\*\*9\*\*/);
    expect(question("os-fin-c7-26").sampleAnswer).toContain(`**${0.8 * 10 + 0.2 * 20} ns**`);
    expect(question("os-fin-c7-26").sampleAnswer).toContain(`**${tlbEat(0.8, 20, 100)} ns**`);
    const buckets = [3, 8, 12, 13, 17].map((p) => p % 5);
    expect(buckets.filter((b) => b === 3)).toHaveLength(3);
  });

  it("chapter 8: page-fault rates and EAT", () => {
    const slide17 = maxFaultRate(250, 10_000_000, 0.2);
    expectOption("os-fin-c8-10", slide17.toFixed(6));
    expect(maxFaultRate(200, 10_000_000, 0.15)).toBeCloseTo(3e-6, 8);
    expectFill("os-fin-c8-12", ((200 + 0.001 * (8_000_000 - 200)) / 1000).toFixed(1));
    expect(question("os-fin-c8-22").sampleAnswer).toContain(String(10_000_000 - 250).replace(/\B(?=(\d{3})+$)/g, ","));
  });

  it("chapter 8: FIFO, LRU and OPT fault counts", () => {
    const count = (refs: number[]) => ({
      FIFO: pageFaults(refs, 3, "FIFO"),
      LRU: pageFaults(refs, 3, "LRU"),
      OPT: pageFaults(refs, 3, "OPT")
    });
    const slide = count([7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1]);
    expectOption("os-fin-c8-18", `FIFO ${slide.FIFO}, LRU ${slide.LRU}, OPT ${slide.OPT}`);
    const exercise = count([1, 2, 3, 4, 2, 3, 4, 1, 2, 1, 1, 3, 1, 4]);
    expectOption("os-fin-c8-19", `FIFO ${exercise.FIFO}, OPT ${exercise.OPT}, LRU ${exercise.LRU}`);
    expect(question("os-fin-c8-20").explanation).toBe(`FIFO ${exercise.FIFO}, OPT ${exercise.OPT}, LRU ${exercise.LRU}.`);
    const a4 = count([2, 6, 9, 2, 4, 2, 1, 7, 3, 0, 5, 2, 1, 2, 9]);
    expect(question("os-fin-c8-21").explanation).toBe(`FIFO ${a4.FIFO}, LRU ${a4.LRU}, OPT ${a4.OPT}.`);
  });

  it("chapter 9: disk scheduling, bit vectors and allocation", () => {
    const queue = [116, 22, 3, 11, 75, 185, 100, 87];
    expectOption("os-fin-c9-06", diskOrder(queue, 88, "FCFS").join(" - "));
    expectOption("os-fin-c9-07", diskOrder(queue, 88, "SCAN").join(" - "));
    expectOption("os-fin-c9-08", diskOrder(queue, 88, "C-SCAN").join(" - "));
    expectOption("os-fin-c9-10", diskOrder([147, 31, 9, 18, 92, 201, 120, 67], 75, "C-SCAN").join(", "));
    const fcfs = movement([88, ...queue]);
    expectFill("os-fin-c9-11", fcfs);
    const scan = movement([88, 199, ...diskOrder(queue, 88, "SCAN").filter((c) => c < 88)]);
    expect(question("os-fin-c9-31").sampleAnswer).toContain(`**${fcfs} cylinders**`);
    expect(question("os-fin-c9-31").sampleAnswer).toContain(`**${scan} cylinders**`);
    expectFill("os-fin-c9-18", 14 + 4 - 1);
    const zeros = [..."1011101101101101"].flatMap((bit, i) => (bit === "0" ? [i] : []));
    expect(zeros).toEqual([1, 5, 8, 11, 14]); // the "free" blocks are the allocated ones, so the slide's claim is false
    expectOption("os-fin-c9-20", "False");
    expectFill("os-fin-c9-23", 2 ** 39 / 2 ** 12 / 8 / 2 ** 20);
    expect(question("os-fin-c9-32").sampleAnswer).toContain(`**${2 ** 40 / 2 ** 12 / 8 / 2 ** 20} MB**`);
    expect(question("os-fin-c9-32").sampleAnswer).toContain(`**${((4096 / 4) * 4096) / 2 ** 20} MB**`);
  });

  it("chapter 10: RSA", () => {
    expectFill("os-fin-c10-19", modPow(69, 5, 91));
    expectFill("os-fin-c10-20", privateExponent(7, (3 - 1) * (11 - 1)));
    expectFill("os-fin-c10-21", modPow(4, 7, 33));
    expect(modPow(modPow(4, 7, 33), privateExponent(7, 20), 33)).toBe(4);
    const kd = privateExponent(5, 72);
    const sample = question("os-fin-c10-27").sampleAnswer!;
    expect(sample).toContain(`**kd = ${kd}**`);
    expect(sample).toContain(`**${modPow(69, 5, 91)}**`);
    expect(sample).toContain(`**${modPow(62, kd, 91)}**`);
  });
});

describe("the final mock", () => {
  const mq = (id: string) => mock.questions.find((entry) => entry.id === id)!;
  const choices = mock.questions.filter((entry) => entry.type !== "free");
  const written = mock.questions.filter((entry) => entry.type === "free");
  const expectMockOption = (id: string, text: string) => {
    const index = mq(id).options!.indexOf(text);
    expect(index, `${id}: no option "${text}"`).toBeGreaterThanOrEqual(0);
    expect(gradeQuestion(mq(id), [index]), id).toBe(true);
  };

  it("is ten multiple-choice questions then three long answers, in order, hidden until submitted", () => {
    expect(mock.questions).toHaveLength(13);
    expect(mock.questions.slice(0, 10).every((entry) => entry.type === "single")).toBe(true);
    expect(mock.questions.slice(10).every((entry) => entry.type === "free")).toBe(true);
    expect(mock.fixedOrder).toBe(true);
    expect(mock.questionCountTarget).toBe(13);
    expect(mock.mode).toBe("exam");
    expect(mock.isExamSimulation).toBe(false);
    expect(operatingSystemsFinalQuizSets).toContain(mock);
  });

  it("weights the paper 50/50 and scores full marks only with every rubric item", () => {
    const order = mock.questions.map((entry) => entry.id);
    const selectedByQuestion = Object.fromEntries(choices.map((entry) => [entry.id, entry.correct as number[]]));
    expect(summarizeAttempt({ quiz: mock, selectedByQuestion, order, timeSpentSeconds: 0 }).score).toBe(50);
    const rubricByQuestion = Object.fromEntries(written.map((entry) => [entry.id, entry.rubric!.map((_, i) => i)]));
    expect(summarizeAttempt({ quiz: mock, selectedByQuestion, rubricByQuestion, order, timeSpentSeconds: 0 }).score).toBe(100);
  });

  it("covers every topic on the final review list exactly once", () => {
    const topics = mock.questions.flatMap((entry) => entry.tags.map((tag) => TOPIC_LIST[tag]));
    expect(topics.every((topic) => topic !== undefined)).toBe(true);
    expect([...topics].sort((a, b) => a - b)).toEqual(Object.values(TOPIC_LIST).sort((a, b) => a - b));
  });

  it("gives every question a single right option or a ten-mark scheme", () => {
    for (const entry of choices) {
      expect(entry.options, entry.id).toHaveLength(4);
      entry.options!.forEach((_, i) => expect(gradeQuestion(entry, [i]), `${entry.id}/${i}`).toBe(entry.correct![0] === i));
      expect(entry.walkthroughSteps?.length, entry.id).toBeGreaterThanOrEqual(3);
    }
    for (const entry of written) {
      expect(entry.rubric!.reduce((sum, item) => sum + item.marks, 0), entry.id).toBe(10);
      expect(entry.walkthroughSteps?.length, entry.id).toBeGreaterThanOrEqual(4);
    }
  });

  it("has answers that match independent calculation", () => {
    expectMockOption("os-final-mock-mc1", String(Math.log2(16 * 1024)));
    expectMockOption("os-final-mock-mc2", String(translate(9)));
    expectMockOption("os-final-mock-mc3", String(tlbEat(0.8, 20, 100)));
    expectMockOption("os-final-mock-mc4", String(32 - Math.log2(16 * 1024) - Math.log2(1024)));
    expectMockOption("os-final-mock-mc6", diskOrder([55, 58, 39, 18, 90, 160, 150, 38, 184], 100, "SCAN").join(" - "));
    expectMockOption("os-final-mock-mc7", [..."0011100101"].flatMap((bit, i) => (bit === "1" ? [i] : [])).join(", "));

    const lq1 = mq("os-final-mock-lq1").sampleAnswer!;
    const faults = (["FIFO", "LRU", "OPT"] as const).map((policy) => pageFaults(MOCK_REFERENCE_STRING, 3, policy));
    expect(new Set(faults).size).toBe(3); // the string separates all three algorithms
    expect(lq1).toContain(`Result: FIFO ${faults[0]}, LRU ${faults[1]}, OPT ${faults[2]}`);
    for (const count of faults) expect(lq1).toContain(`**${count} faults.**`);

    const lq2 = mq("os-final-mock-lq2").sampleAnswer!;
    expect(lq2).toContain(`**${(120 + 0.001 * (5_000_000 - 120)).toLocaleString("en-US")} ns`);
    expect(maxFaultRate(120, 5_000_000, 0.1)).toBeCloseTo(2.4e-6, 9);

    const lq3 = mq("os-final-mock-lq3").sampleAnswer!;
    const kd = privateExponent(3, (5 - 1) * (11 - 1));
    const cipher = modPow(8, 3, 55);
    expect(lq3).toContain(`**kd = ${kd}**`);
    expect(lq3).toContain(`= **${cipher}**`);
    expect(modPow(cipher, kd, 55)).toBe(8);
  });
});

describe("OS True Final", () => {
  // Every exercise slide in the chapter 6-10 decks, by whether it offers answer choices.
  const choiceExercises: Record<string, number[]> = {
    "Ch6 Synchronization.pdf": [5, 9, 10, 19, 23, 24, 33, 34, 35, 48, 49, 57, 58, 59],
    "Ch7 Memory.pptx": [10, 15, 16, 27, 28, 29, 40, 41, 42],
    "Ch8 Virtual Memory.pdf": [6, 7, 15, 16, 17],
    "Ch9 Storage.pdf": [5, 6, 11, 12, 13, 18, 19, 20, 30, 41, 42, 46, 55],
    "Ch10 Network Security.pdf": [6, 7, 10, 11, 18, 19, 28, 29]
  };
  // Exercises without choices, and every question the lecture slides pose.
  const openSlideQuestions: Record<string, number[]> = {
    "Ch6 Synchronization.pdf": [14, 45], // expected output; what is the problem with this algorithm
    "Ch7 Memory.pptx": [13, 30], // how to satisfy a request of size n; exercise 4
    "Ch8 Virtual Memory.pdf": [10, 18, 22, 24, 26], // page not in memory; no free frame; how many faults; how to implement LRU; exercise
    "Ch9 Storage.pdf": [35, 47], // how to implement free-space list; how does the processor give commands
    "Ch10 Network Security.pdf": [12] // the three design questions
  };
  const pagesCited = (list: Question[]) => new Set(list.flatMap((q) => deckCitations(q).map(({ deck, page }) => `${deck}#${page}`)));

  it("is registered as 'OS True Final' and sits in order with answers hidden, over two hours", () => {
    expect(trueFinal.title).toBe("OS True Final");
    expect(getCourseQuizSets("operating-systems").find((s) => s.id === trueFinal.id)).toEqual(trueFinal);
    expect(trueFinal.questions).toEqual([...partA, ...partB]);
    expect(trueFinal.fixedOrder).toBe(true);
    expect(trueFinal.mode).toBe("exam");
    expect(trueFinal.isExamSimulation).toBe(false);
    expect(trueFinal.questionCountTarget).toBe(trueFinal.questions.length);
    expect(trueFinal.timerDefaultMinutes).toBe(120);
    expect(new Set(trueFinal.questions.map((q) => q.id)).size).toBe(trueFinal.questions.length);
  });

  it("is mostly multiple choice: Part A is all choice questions, Part B all written", () => {
    expect(partA.every((q) => q.type === "single" || q.type === "multi")).toBe(true);
    expect(partB.every((q) => q.type === "free")).toBe(true);
    expect(partA.length).toBeGreaterThan(partB.length * 2);
  });

  it("has exactly one Part A question for every exercise slide with choices — none missed", () => {
    const expected = Object.values(choiceExercises).flat().length;
    expect(partA).toHaveLength(expected);
    const cited = pagesCited(partA);
    for (const [deck, pages] of Object.entries(choiceExercises)) {
      for (const page of pages) expect(cited, `${deck}, page ${page}`).toContain(`${deck}#${page}`);
    }
    for (const q of partA) {
      expect(q.tags, q.id).toContain("slide-exercise");
      expect(deckCitations(q).every(({ deck }) => deck in choiceExercises), `${q.id} cites a chapter 6-10 deck`).toBe(true);
    }
  });

  it("answers every question the slides ask without choices in Part B", () => {
    const cited = pagesCited(partB);
    for (const [deck, pages] of Object.entries(openSlideQuestions)) {
      for (const page of pages) expect(cited, `${deck}, page ${page}`).toContain(`${deck}#${page}`);
    }
    for (const q of partB) {
      expect(q.sampleAnswer?.trim().length, q.id).toBeGreaterThan(80);
      expect(q.walkthroughSteps?.length, q.id).toBeGreaterThanOrEqual(3);
      expect(deckCitations(q).length, q.id).toBeGreaterThan(0);
    }
  });

  it("marks the chapter 6 slide answers the textbook gives", () => {
    const keyed: Record<string, string> = {
      "os-tf-c6-01": "results when several threads try to access and modify the same data concurrently",
      "os-tf-c6-02": "critical section",
      "os-tf-c6-03": "atomicity",
      "os-tf-c6-04": "flag[i]",
      "os-tf-c6-05": "executes as a single, uninterruptible unit",
      "os-tf-c6-06": "True",
      "os-tf-c6-07": "is essentially an integer variable",
      "os-tf-c6-08": "Waiting queues",
      "os-tf-c6-09": "True",
      "os-tf-c6-10": "It ensures mutual exclusion.",
      "os-tf-c6-11": "2",
      "os-tf-c6-12": "at the user level or inside the operating system kernel",
      "os-tf-c6-13": "False",
      "os-tf-c6-14": "signals one thread waiting on the condition variable, but does not release the mutex lock."
    };
    for (const [id, text] of Object.entries(keyed)) {
      const q = partA.find((entry) => entry.id === id)!;
      expect(gradeQuestion(q, [q.options!.indexOf(text)]), id).toBe(true);
    }
  });

  it("recomputes the slide calculations in Part B", () => {
    const written = (id: string) => partB.find((q) => q.id === id)!.sampleAnswer!;
    const refs = [7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1];
    const replacement = written("os-tf-b-c8-03");
    for (const policy of ["FIFO", "LRU", "OPT"] as const) {
      expect(replacement).toContain(`${policy}: **${pageFaults(refs, 3, policy)} faults.**`);
    }
    // Every row of the trace table records a fault exactly when the simulator does.
    const rows = replacement.split("\n").filter((line) => /^\| \d+ \|/.test(line)).map((line) => line.split("|").map((cell) => cell.trim()));
    expect(rows).toHaveLength(refs.length);
    (["FIFO", "LRU", "OPT"] as const).forEach((policy, column) => {
      rows.forEach((row, i) => {
        const faultedHere = pageFaults(refs.slice(0, i + 1), 3, policy) > pageFaults(refs.slice(0, i), 3, policy);
        expect(row[3 + column] !== "hit", `${policy} row ${i + 1}`).toBe(faultedHere);
        if (faultedHere) expect(row[3 + column].split(" ").map(Number), `${policy} row ${i + 1}`).toContain(refs[i]);
      });
    });
    const address = written("os-tf-b-c7-02");
    expect(address).toContain(`**${Math.log2(8 * 1024)} bits**`);
    expect(address).toContain(`**0x${(0xaef9 >> 8).toString(16).toUpperCase()}**`);
    expect(address).toContain(`**0x${(0xaef9 & 0xff).toString(16).toUpperCase()}**`);
    expect(address).toContain(`Page number **${Math.floor(1000 / 256)}**, offset **${1000 % 256}**`);
    const tlb = written("os-tf-b-c7-03");
    expect(tlb).toContain(`**${0.8 * 10 + 0.2 * 20} ns**`);
    expect(tlb).toContain(`**${tlbEat(0.9, 15, 85)} ns**`);
  });
});
