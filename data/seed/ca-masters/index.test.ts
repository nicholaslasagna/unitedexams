import { describe, expect, it } from "vitest";
import { getCourseQuizSets } from "@/data/seed";
import { summarizeAttempt } from "@/features/quiz/engine";
import type { Question } from "@/lib/types";
import { computerArchitectureMastersQuizSets } from "./index";
import { B1_CODE, B3_ADDRESSES, B4_CODE, mastersLevelExam as exam } from "./masters-exam";
import { B1B_CODE, B1B_REORDERED, B3B_ADDRESSES, B4B_CODE, mastersLevelExamVersionB as examB } from "./version-b";

/**
 * The Masters Level Exam: its format, and every worked answer re-derived
 * here — machine code encoded and decoded, assembly run on a small RISC-V
 * interpreter, the pipeline and caches simulated, the arithmetic redone.
 */

const q = (id: string): Question => {
  const found = [...exam.questions, ...examB.questions].find((entry) => entry.id === id);
  if (!found) throw new Error(`missing ${id}`);
  return found;
};
const sample = (id: string) => q(id).sampleAnswer ?? "";
/** The fenced code blocks of a markdown answer, in order. */
const codeBlocks = (text: string) => Array.from(text.matchAll(/```(?:asm|c|text)?\n([\s\S]*?)```/g), (m) => m[1]);

// ── Registers and instruction parsing ─────────────────────────────────────────

const ABI = ["zero", "ra", "sp", "gp", "tp", "t0", "t1", "t2", "s0", "s1", "a0", "a1", "a2", "a3", "a4", "a5", "a6", "a7",
  "s2", "s3", "s4", "s5", "s6", "s7", "s8", "s9", "s10", "s11", "t3", "t4", "t5", "t6"];
const reg = (name: string) => {
  const n = name.trim();
  if (/^x\d+$/.test(n)) return Number(n.slice(1));
  if (n === "fp") return 8;
  const index = ABI.indexOf(n);
  if (index < 0) throw new Error(`unknown register ${n}`);
  return index;
};
const isReg = (token: string) => /^(x\d+|f\d+|zero|ra|sp|gp|tp|fp|[ast]\d+)$/.test(token.trim());

interface Instr { op: string; args: string[] }
/** Strips comments, "I3:" numbering and labels; returns instructions and label positions. */
function parseProgram(source: string) {
  const instrs: Instr[] = [];
  const labels: Record<string, number> = {};
  for (const raw of source.split("\n")) {
    let line = raw.replace(/#.*$/, "").trim();
    let label: RegExpMatchArray | null;
    while ((label = line.match(/^([A-Za-z_]\w*):\s*/))) {
      if (!/^I\d+$/.test(label[1])) labels[label[1]] = instrs.length;
      line = line.slice(label[0].length);
    }
    if (!line) continue;
    const [op, ...rest] = line.split(/\s+/);
    instrs.push({ op, args: rest.join(" ").split(",").map((part) => part.trim()).filter(Boolean) });
  }
  return { instrs, labels };
}
const memOperand = (arg: string) => {
  const m = arg.match(/^(-?\w+)\((\w+)\)$/);
  if (!m) throw new Error(`bad memory operand ${arg}`);
  return { imm: Number(m[1]), base: m[2] };
};
const immediate = (arg: string) => Number(arg);

// ── A small RV32I interpreter ─────────────────────────────────────────────────

const RETURN_SENTINEL = 1_000_000;
function run(source: string, setup: { regs?: Record<string, number>; mem?: Map<number, number> }, entry?: string) {
  const { instrs, labels } = parseProgram(source);
  const x = new Array<number>(32).fill(0);
  for (const [name, value] of Object.entries(setup.regs ?? {})) x[reg(name)] = value | 0;
  const mem = setup.mem ?? new Map<number, number>();
  const read = (name: string) => (reg(name) === 0 ? 0 : x[reg(name)]);
  const write = (name: string, value: number) => {
    if (reg(name) !== 0) x[reg(name)] = value | 0;
  };
  const target = (label: string) => {
    if (!(label in labels)) throw new Error(`unknown label ${label}`);
    return labels[label];
  };
  let pc = entry ? target(entry) : 0;
  for (let steps = 0; pc >= 0 && pc < instrs.length; steps++) {
    if (steps > 100_000) throw new Error("runaway program");
    const { op, args } = instrs[pc];
    let next = pc + 1;
    switch (op) {
      case "lui": write(args[0], immediate(args[1]) << 12); break;
      case "addi": write(args[0], read(args[1]) + immediate(args[2])); break;
      case "add": write(args[0], read(args[1]) + read(args[2])); break;
      case "sub": write(args[0], read(args[1]) - read(args[2])); break;
      case "mul": write(args[0], Math.imul(read(args[1]), read(args[2]))); break;
      case "slli": write(args[0], read(args[1]) << immediate(args[2])); break;
      case "lw": {
        const { imm, base } = memOperand(args[1]);
        write(args[0], mem.get((read(base) + imm) >>> 0) ?? 0);
        break;
      }
      case "sw": {
        const { imm, base } = memOperand(args[1]);
        mem.set((read(base) + imm) >>> 0, read(args[0]));
        break;
      }
      case "beq": if (read(args[0]) === read(args[1])) next = target(args[2]); break;
      case "bne": if (read(args[0]) !== read(args[1])) next = target(args[2]); break;
      case "blt": if (read(args[0]) < read(args[1])) next = target(args[2]); break;
      case "bge": if (read(args[0]) >= read(args[1])) next = target(args[2]); break;
      case "jal": write(args[0], pc + 1); next = target(args[1]); break;
      case "jalr": {
        const { imm, base } = memOperand(args[1]);
        const destination = read(base) + imm;
        write(args[0], pc + 1);
        next = destination;
        break;
      }
      default: throw new Error(`interpreter does not support ${op}`);
    }
    pc = next;
  }
  return { reg: (name: string) => read(name), mem };
}

// ── Machine-code encoding ─────────────────────────────────────────────────────

const hexWord = (value: number) => {
  const h = (value >>> 0).toString(16).toUpperCase().padStart(8, "0");
  return `0x${h.slice(0, 4)}_${h.slice(4)}`;
};
const encodeStore = (funct3: number, rs2: number, rs1: number, imm: number) => {
  const i = imm & 0xfff;
  return (((i >> 5) << 25) | (rs2 << 20) | (rs1 << 15) | (funct3 << 12) | ((i & 0x1f) << 7) | 0x23) >>> 0;
};
function decodeR(word: number) {
  const f = {
    funct7: word >>> 25, rs2: (word >>> 20) & 31, rs1: (word >>> 15) & 31,
    funct3: (word >>> 12) & 7, rd: (word >>> 7) & 31, opcode: word & 0x7f
  };
  if (f.opcode !== 0x33) throw new Error("not R-type");
  const names: Record<string, string> = {
    "0/0": "add", "32/0": "sub", "0/1": "sll", "0/2": "slt", "0/3": "sltu", "0/4": "xor",
    "0/5": "srl", "32/5": "sra", "0/6": "or", "0/7": "and"
  };
  return `${names[`${f.funct7}/${f.funct3}`]} ${ABI[f.rd]}, ${ABI[f.rs1]}, ${ABI[f.rs2]}`;
}

const encodeBranch = (funct3: number, rs1: number, rs2: number, offset: number) => {
  const o = offset & 0x1fff;
  return ((((o >> 12) & 1) << 31) | (((o >> 5) & 0x3f) << 25) | (rs2 << 20) | (rs1 << 15) | (funct3 << 12) |
    (((o >> 1) & 0xf) << 8) | (((o >> 11) & 1) << 7) | 0x63) >>> 0;
};
function decodeLoad(word: number) {
  if ((word & 0x7f) !== 0x03) throw new Error("not a load");
  const names = ["lb", "lh", "lw", "ld", "lbu", "lhu", "lwu"];
  const imm = word >> 20; // arithmetic shift sign-extends the 12-bit immediate
  return `${names[(word >>> 12) & 7]} ${ABI[(word >>> 7) & 31]}, ${imm}(${ABI[(word >>> 15) & 31]})`;
}

// ── Pipeline model, following the class's conventions ───────────────────────

interface PipeInstr { dest?: string; exUses: string[]; memUses: string[]; isLoad: boolean }
function pipeInstr(text: string): PipeInstr {
  const [{ op, args }] = parseProgram(text).instrs;
  if (op === "lw") return { dest: args[0], exUses: [memOperand(args[1]).base], memUses: [], isLoad: true };
  if (op === "sw") return { exUses: [memOperand(args[1]).base], memUses: [args[0]], isLoad: false };
  if (op.startsWith("b")) return { exUses: args.slice(0, 2).filter((r) => isReg(r) && r !== "zero"), memUses: [], isLoad: false };
  return { dest: args[0], exUses: args.slice(1).filter((r) => isReg(r) && r !== "zero"), memUses: [], isLoad: false };
}
const producer = (code: PipeInstr[], k: number, r: string) => {
  for (let p = k - 1; p >= 0; p--) if (code[p].dest === r) return p;
  return -1;
};
interface Timing { IF: number; ID: number; EX: number; MEM: number; WB: number }
function schedule(code: PipeInstr[], forwarding: boolean): Timing[] {
  const t: Timing[] = [];
  code.forEach((instr, k) => {
    let ID = k === 0 ? 2 : t[k - 1].ID + 1;
    if (!forwarding) {
      // Registers are written in the first half of WB and read in the second half of ID.
      for (const r of [...instr.exUses, ...instr.memUses]) {
        const p = producer(code, k, r);
        if (p >= 0) ID = Math.max(ID, t[p].WB);
      }
    } else {
      let EX = ID + 1;
      for (const r of instr.exUses) {
        const p = producer(code, k, r);
        if (p >= 0) EX = Math.max(EX, code[p].isLoad ? t[p].MEM + 1 : t[p].EX + 1);
      }
      for (const r of instr.memUses) {
        const p = producer(code, k, r);
        if (p >= 0) EX = Math.max(EX, (code[p].isLoad ? t[p].MEM + 1 : t[p].EX + 1) - 1);
      }
      ID = EX - 1;
    }
    t.push({ IF: k === 0 ? 1 : t[k - 1].ID, ID, EX: ID + 1, MEM: ID + 2, WB: ID + 3 });
  });
  return t;
}
/** The rows of a timing table in an answer, as stage numbers. */
const timingRows = (table: string) =>
  table.split("\n").filter((line) => /^\| I\d /.test(line)).map((line) => {
    const cells = line.split("|").map((cell) => cell.trim());
    return { label: cells[1], IF: Number(cells[2]), ID: Number(cells[3]), EX: Number(cells[4]), MEM: Number(cells[5]), WB: Number(cells[6]), note: cells[7] };
  });

// ── Cache model: lowest free way first, LRU replacement ───────────────────────

function cacheTable(addresses: number[], blocks: number, ways: number, options: { addressBits?: number; words?: number; policy?: "LRU" | "FIFO" } = {}) {
  const { addressBits = 10, words = 1, policy = "LRU" } = options;
  const offsetBits = 2 + Math.log2(words);
  const sets = blocks / ways;
  const indexBits = Math.log2(sets);
  const tagBits = addressBits - offsetBits - indexBits;
  const lines = Array.from({ length: sets }, () => Array<number | null>(ways).fill(null));
  const used = Array.from({ length: sets }, () => Array<number>(ways).fill(0));
  return addresses.map((address, time) => {
    const block = address >> offsetBits;
    const index = block & (sets - 1);
    const tag = block >> indexBits;
    let way = lines[index].indexOf(tag);
    const hit = way >= 0;
    if (!hit) {
      way = lines[index].indexOf(null);
      if (way < 0) way = used[index].indexOf(Math.min(...used[index]));
      lines[index][way] = tag;
      used[index][way] = time + 1;
    } else if (policy === "LRU") {
      used[index][way] = time + 1;
    }
    return {
      index: index.toString(2).padStart(indexBits, "0"),
      tag: tag.toString(2).padStart(tagBits, "0"),
      way,
      hit
    };
  });
}

// ── Dependences ───────────────────────────────────────────────────────────────

function dependences(lines: string[]) {
  const code = lines.map((line) => {
    const [{ op, args }] = parseProgram(line).instrs;
    if (op === "lw" || op === "fld") return { def: args[0], uses: [memOperand(args[1]).base] };
    if (op === "sw" || op === "fsd") return { def: undefined, uses: [args[0], memOperand(args[1]).base] };
    if (op.startsWith("b")) return { def: undefined, uses: args.slice(0, 2) };
    return { def: args[0], uses: args.slice(1).filter(isReg) };
  });
  const relevant = (r: string) => r !== "zero" && r !== "x0";
  const raw: string[] = [];
  const war: string[] = [];
  const waw: string[] = [];
  code.forEach((instr, j) => {
    for (const r of instr.uses.filter(relevant)) {
      for (let i = j - 1; i >= 0; i--) if (code[i].def === r) { raw.push(`I${i + 1} →${r}→ I${j + 1}`); break; }
      const next = code.findIndex((later, k) => k > j && later.def === r);
      if (next > 0 && !war.includes(`I${j + 1} →${r}→ I${next + 1}`)) war.push(`I${j + 1} →${r}→ I${next + 1}`);
    }
    if (instr.def) {
      const next = code.findIndex((later, k) => k > j && later.def === instr.def);
      if (next > 0) waw.push(`I${j + 1} →${instr.def}→ I${next + 1}`);
    }
  });
  return { raw: [...new Set(raw)], war, waw };
}

// ── Latency-based stall counting (textbook Figure 3.2 latencies) ──────────────

function cycles(source: string) {
  const { instrs } = parseProgram(source);
  const fpOp = (op: string) => /^f(add|sub|mul|div)\.d$/.test(op);
  const destOf = (i: Instr) => (i.op === "fsd" || i.op.startsWith("b") ? undefined : i.args[0]);
  const issue: number[] = [];
  instrs.forEach((instr, k) => {
    let at = k === 0 ? 1 : issue[k - 1] + 1;
    const uses = instr.op === "fsd" ? [{ r: instr.args[0], asData: true }, { r: memOperand(instr.args[1]).base, asData: false }]
      : instr.op === "fld" ? [{ r: memOperand(instr.args[1]).base, asData: false }]
      : instr.args.slice(instr.op.startsWith("b") ? 0 : 1).map((r) => ({ r, asData: false }));
    for (const { r, asData } of uses) {
      for (let p = k - 1; p >= 0; p--) {
        if (destOf(instrs[p]) !== r) continue;
        const from = instrs[p].op;
        let stall = 0;
        if (from === "fld" && fpOp(instr.op)) stall = 1;
        else if (fpOp(from) && fpOp(instr.op)) stall = 3;
        else if (fpOp(from) && instr.op === "fsd" && asData) stall = 2;
        else if (from === "addi" && instr.op.startsWith("b")) stall = 1;
        at = Math.max(at, issue[p] + 1 + stall);
        break;
      }
    }
    issue.push(at);
  });
  return issue[issue.length - 1];
}

// ══════════════════════════════════════════════════════════════════════════════

describe("the paper", () => {
  it("is registered on Computer Architecture as 'Masters Level Exam', ahead of the course's other exams", () => {
    expect(exam.title).toBe("Masters Level Exam");
    const sets = getCourseQuizSets("computer-architecture");
    expect(sets.find((set) => set.id === exam.id)).toEqual(exam);
    const exams = sets.filter((set) => set.mode === "exam" || set.isExamSimulation);
    expect(exams.slice(0, 2).map((set) => set.id)).toEqual([exam.id, examB.id]);
    expect(computerArchitectureMastersQuizSets).toEqual([exam, examB]);
  });

  it("is Section A (six 3-mark questions) then Section B (six 4-mark questions), in order", () => {
    expect(exam.questions.map((entry) => entry.id)).toEqual([
      "ca-mle-a1", "ca-mle-a2", "ca-mle-a3", "ca-mle-a4", "ca-mle-a5", "ca-mle-a6",
      "ca-mle-b1", "ca-mle-b2", "ca-mle-b3", "ca-mle-b4", "ca-mle-b5", "ca-mle-b6"
    ]);
    exam.questions.slice(0, 6).forEach((entry) => expect(entry.points, entry.id).toBe(3));
    exam.questions.slice(6).forEach((entry) => expect(entry.points, entry.id).toBe(4));
    expect(exam.fixedOrder).toBe(true);
    expect(exam.questionCountTarget).toBe(12);
  });

  it("runs two hours with answers hidden until submission", () => {
    expect(exam.timerDefaultMinutes).toBe(120);
    expect(exam.mode).toBe("exam");
    expect(exam.isExamSimulation).toBe(false);
  });

  it("gives every question a ten-mark scheme, a model answer, hints and a walkthrough", () => {
    for (const entry of exam.questions) {
      expect(entry.type, entry.id).toBe("free");
      expect(entry.rubric?.reduce((sum, item) => sum + item.marks, 0), entry.id).toBe(10);
      expect(new Set(entry.rubric!.map((item) => item.criterion)).size, entry.id).toBe(entry.rubric!.length);
      expect(entry.sampleAnswer!.length, entry.id).toBeGreaterThan(400);
      expect(entry.hintSteps?.length, entry.id).toBeGreaterThan(0);
      expect(entry.walkthroughSteps?.length, entry.id).toBeGreaterThanOrEqual(3);
      expect(entry.references?.some((reference) => /exam|class notes|Problem/.test(reference)), entry.id).toBe(true);
    }
  });

  it("scores a full marking scheme on every question as 100%, and Section B alone as 4/7", () => {
    const order = exam.questions.map((entry) => entry.id);
    const all = Object.fromEntries(exam.questions.map((entry) => [entry.id, entry.rubric!.map((_, i) => i)]));
    expect(summarizeAttempt({ quiz: exam, selectedByQuestion: {}, rubricByQuestion: all, order, timeSpentSeconds: 0 }).score).toBe(100);
    const sectionB = Object.fromEntries(exam.questions.slice(6).map((entry) => [entry.id, entry.rubric!.map((_, i) => i)]));
    expect(summarizeAttempt({ quiz: exam, selectedByQuestion: {}, rubricByQuestion: sectionB, order, timeSpentSeconds: 0 }).score)
      .toBe(Math.round((24 / 42) * 100));
  });

  it("names no school, instructor or student", () => {
    const text = JSON.stringify(exam);
    for (const word of [/texas tech/i, /\bTTU\b/, /morshed/i, /R1\d{7}/, /Lasagna/i]) expect(text).not.toMatch(word);
  });
});

describe("Section A answers, recomputed", () => {
  it("A2: dies per wafer, yield, cost and the cache-miss slowdown", () => {
    const area = 1.0 * 1.5;
    const dies = (Math.PI * 10 ** 2) / area - (Math.PI * 20) / Math.sqrt(2 * area);
    const good = Math.floor(dies) / (1 + 0.03 * area) ** 8;
    const text = sample("ca-mle-a2");
    expect(dies.toFixed(2)).toBe("173.16");
    expect(text).toContain("**173 dies**");
    expect(text).toContain(`about ${Math.floor(good)} good dies`);
    expect(text).toContain(good.toFixed(1));
    expect(text).toContain(`$${(20 / good).toFixed(3)}`);
    const mapi = 1 + 0.25;
    const actual = 1.5 + mapi * 0.02 * 100;
    expect(actual).toBe(4);
    expect(text).toContain(`**${(actual / 1.5).toFixed(2)} times faster**`);
  });

  it("A3: lui/addi load exactly 0x2B7C_E9F4, and the loop does what the C does", () => {
    const base = 0x2b7ce9f4;
    const text = sample("ca-mle-a3");
    const [setUpper, setLower] = parseProgram(codeBlocks(text)[0]).instrs;
    expect([setUpper.op, setUpper.args[0], setLower.op, setLower.args.slice(0, 2)]).toEqual(["lui", "s2", "addi", ["s2", "s2"]]);
    expect(((immediate(setUpper.args[1]) << 12) + immediate(setLower.args[2])) >>> 0).toBe(base);

    for (const a of [5, -3]) {
      const mem = new Map<number, number>();
      const expected: number[] = [];
      for (let i = 0; i < 24; i++) {
        mem.set(base + 4 * i, 100 + i);
        expected.push(100 + i);
      }
      for (let i = 0; i <= 9; i++) expected[2 * i + 1] = expected[i] + a;
      const result = run(codeBlocks(text)[0], { regs: { s0: a }, mem });
      expected.forEach((value, i) => expect(result.mem.get(base + 4 * i), `A[${i}] with a = ${a}`).toBe(value));
      expect(result.reg("a0")).toBe(10);
    }
  });

  it("A4: sw s3, -52(sp) encodes to 0xFD31_2623 and 0x41F5_DAB3 decodes to sra s5, a1, t6", () => {
    const text = sample("ca-mle-a4");
    const encoded = hexWord(encodeStore(2, reg("s3"), reg("sp"), -52));
    expect(encoded).toBe("0xFD31_2623");
    expect(text).toContain(`**${encoded}**`);
    expect(text).toContain(`**${decodeR(0x41f5dab3)}**`);
  });

  it("A5: AMAT", () => {
    expect(sample("ca-mle-a5")).toContain(`**${(1 + 0.04 * 30).toFixed(1)} CC**`);
  });

  it("A6: unrolled offsets, renaming and stall counts", () => {
    const [original] = codeBlocks(q("ca-mle-a6").prompt);
    const [unrolled, scheduled] = codeBlocks(sample("ca-mle-a6"));
    expect(cycles(original)).toBe(13);
    expect(cycles(scheduled)).toBe(19);
    // The improvement the answer mentions: addi above the last store, which then uses offset 8.
    const lines = scheduled.trim().split("\n");
    const improved = [...lines.slice(0, 15), "      addi   x10, x10, -32", "      fsd    f26, 8(x10)", lines[17]].join("\n");
    expect(cycles(improved)).toBe(18);
    expect(sample("ca-mle-a6")).toContain("13 cycles per element");

    const { instrs } = parseProgram(unrolled);
    expect(instrs.filter((i) => i.op === "fld").map((i) => memOperand(i.args[1]).imm)).toEqual([0, -8, -16, -24]);
    expect(instrs.filter((i) => i.op === "addi").map((i) => i.args[2])).toEqual(["-32"]);
    const destinations = instrs.filter((i) => /^f(ld|mul|add)/.test(i.op)).map((i) => i.args[0]);
    expect(new Set(destinations).size).toBe(destinations.length);
    // Scheduling is a reordering of the same instructions.
    const key = (i: Instr) => `${i.op} ${i.args.join(",")}`;
    expect(parseProgram(scheduled).instrs.map(key).sort()).toEqual(instrs.map(key).sort());
  });
});

describe("Section B answers, recomputed", () => {
  it("B1: hazards, and 15 / 10 clock cycles from simulating the pipeline", () => {
    const code = B1_CODE.map(pipeInstr);
    const text = sample("ca-mle-b1");
    const [stallTable, forwardTable] = text.split("**c)**");

    const stalled = schedule(code, false);
    const forwarded = schedule(code, true);
    expect(stalled[stalled.length - 1].WB).toBe(15);
    expect(forwarded[forwarded.length - 1].WB).toBe(10);
    for (const [table, timing] of [[stallTable, stalled], [forwardTable, forwarded]] as const) {
      const rows = timingRows(table);
      expect(rows).toHaveLength(B1_CODE.length);
      rows.forEach((row, k) => {
        expect({ IF: row.IF, ID: row.ID, EX: row.EX, MEM: row.MEM, WB: row.WB }, row.label).toEqual(timing[k]);
        expect(Number(row.note), `${row.label} stalls`).toBe(timing[k].ID - timing[k].IF - 1);
      });
    }
    expect(text).toContain(`CPI = (15 − 4) / 5 = **${(15 - 4) / 5}**`);
    expect(text).toContain(`CPI = (10 − 4) / 5 = **${(10 - 4) / 5}**`);

    // Hazards are the RAW pairs at distance 1 or 2.
    const hazards: string[] = [];
    code.forEach((instr, k) => {
      for (const r of new Set([...instr.exUses, ...instr.memUses])) {
        const p = producer(code, k, r);
        if (p >= 0 && k - p <= 2) hazards.push(`I${p + 1}→I${k + 1}`);
      }
    });
    expect(text).toContain(`**${[...new Set(hazards)].sort().join(", ")}**`);

    // Each bypass is labelled with the path the timing actually uses.
    const pathNote = (k: number) => forwardTable.split("\n").find((line) => line.startsWith(`- I${k + 1}:`)) ?? "";
    code.forEach((instr, k) => {
      const uses = [...instr.exUses.map((r) => ({ r, stage: "EX" })), ...instr.memUses.map((r) => ({ r, stage: "MEM" }))];
      for (const { r, stage } of uses) {
        const p = producer(code, k, r);
        if (p < 0) continue;
        const t = forwarded;
        let path: string;
        if (t[k].ID >= t[p].WB) path = "register file";
        else if (stage === "MEM") path = "Path C";
        else path = !code[p].isLoad && t[k].EX === t[p].EX + 1 ? "Path B" : "Path A";
        if (path === "register file") expect(pathNote(k), `I${k + 1} ${r}`).not.toMatch(new RegExp(`${r} from I${p + 1}: \\*\\*Path`));
        else expect(pathNote(k), `I${k + 1} ${r}`).toContain(`${r} from I${p + 1}: **${path}**`);
      }
    });
  });

  it("B2: the assembly returns what the C returns, and leaves sp, ra, s0 and s1 as it found them", () => {
    const [source] = codeBlocks(sample("ca-mle-b2"));
    const func2 = (a: number, b: number) => a - b;
    const func1 = (a: number, b: number) => (func2(a, 2 * b) > 0 ? 1 : func2(b, 2 * a) > 0 ? 2 : 0);
    const cases = [[5, 1], [3, 2], [1, 5], [0, 0], [-4, -3], [-1, -10], [7, 3], [2, 1], [10, 6]];
    const seen = new Set<number>();
    for (const [a, b] of cases) {
      const stack = 0x7fff0000;
      const result = run(source, { regs: { a0: a, a1: b, sp: stack, ra: RETURN_SENTINEL, s0: 111, s1: 222 } }, "func1");
      expect(result.reg("a0"), `func1(${a}, ${b})`).toBe(func1(a, b));
      expect(result.reg("sp")).toBe(stack);
      expect(result.reg("ra")).toBe(RETURN_SENTINEL);
      expect([result.reg("s0"), result.reg("s1")]).toEqual([111, 222]);
      seen.add(func1(a, b));
    }
    expect([...seen].sort()).toEqual([0, 1, 2]);
  });

  it("B3: every row of the three cache tables, and the hit counts", () => {
    const text = sample("ca-mle-b3");
    const sections = [
      { ways: 1, part: text.split("**(1) Direct mapped**")[1].split("**(2)")[0] },
      { ways: 2, part: text.split("**(2) 2-way set associative**")[1].split("**(3)")[0] },
      { ways: 4, part: text.split("**(3) 4-way set associative**")[1] }
    ];
    for (const { ways, part } of sections) {
      const expected = cacheTable(B3_ADDRESSES, 16, ways);
      const rows = part.split("\n").filter((line) => /^\| \d+ \| 0x/.test(line)).map((line) => line.split("|").map((c) => c.trim()));
      expect(rows, `${ways}-way`).toHaveLength(B3_ADDRESSES.length);
      rows.forEach((cells, i) => {
        expect(Number(cells[2]), `${ways}-way row ${i + 1}`).toBe(B3_ADDRESSES[i]);
        const [index, tag] = ways === 1 ? [cells[4], cells[5]] : [cells[3], cells[4]];
        expect({ index, tag }, `${ways}-way row ${i + 1}`).toEqual({ index: expected[i].index, tag: expected[i].tag });
        if (ways > 1) expect(Number(cells[5]), `${ways}-way way ${i + 1}`).toBe(expected[i].way);
        expect(cells[cells.length - 2], `${ways}-way H/M ${i + 1}`).toBe(expected[i].hit ? "Hit" : "Miss");
      });
      const hits = expected.filter((row) => row.hit).length;
      expect(part).toContain(`HR = ${hits}/12`);
    }
    // The DM binary column splits tag | index | offset correctly.
    const dmRows = text.split("**(2)")[0].split("\n").filter((line) => /^\| \d+ \| 0x/.test(line));
    dmRows.forEach((line, i) => {
      expect(line.split("|")[3].trim().replace(/ /g, "")).toBe(B3_ADDRESSES[i].toString(2).padStart(10, "0"));
    });
  });

  it("B4: the code runs the loop, and the dependence lists match an analysis of it", () => {
    const text = sample("ca-mle-b4");
    const [answerCode] = codeBlocks(text);
    const key = (i: Instr) => `${i.op} ${i.args.join(",")}`;
    expect(parseProgram(answerCode).instrs.map(key)).toEqual(parseProgram(B4_CODE.join("\n")).instrs.map(key));

    const mem = new Map<number, number>();
    const x = 0x1000;
    const y = 0x2000;
    for (let i = 0; i <= 50; i++) mem.set(x + 4 * i, i * i);
    run(answerCode, { regs: { s0: x, s1: y, s2: 7 }, mem });
    for (let i = 0; i <= 50; i++) expect(mem.get(y + 4 * i), `y[${i}]`).toBe(i * i + 7);
    expect(mem.has(y + 4 * 51)).toBe(false);

    const { raw, war, waw } = dependences(B4_CODE);
    const rawLine = text.split("(2) **Data dependence")[1].split("(3)")[0];
    expect(rawLine.match(/I\d+ →\w+→ I\d+/g)!.sort()).toEqual(raw.sort());
    const warLine = text.split("(3) **Anti-dependence")[1].split("(4)")[0];
    expect(warLine.match(/I\d+ →\w+→ I\d+/g)!.sort()).toEqual(war.sort());
    const wawLine = text.split("(4) **Output dependence")[1].split("(5)")[0];
    expect(wawLine.match(/I\d+ →\w+→ I\d+/g)!.sort()).toEqual(waw.sort());
  });

  it("B5: the RV64G loop is 11 instructions and the RV64V strip-mine loop is 13", () => {
    const [scalar, vector] = codeBlocks(sample("ca-mle-b5"));
    expect(parseProgram(scalar).instrs).toHaveLength(11);
    const { instrs, labels } = parseProgram(vector);
    const loopBody = instrs.slice(labels.loop, instrs.findIndex((i) => i.op === "bne") + 1);
    expect(loopBody).toHaveLength(13);
    expect(sample("ca-mle-b5")).toContain("13 instructions per **32 elements**");
    expect(loopBody[0].op).toBe("setvl");
    expect(instrs[0].op).toBe("vsetdcfg");
    expect(instrs[instrs.length - 1].op).toBe("vdisable");
  });

  it("B6: the reservation stations busy after each cycle", () => {
    const text = sample("ca-mle-b6");
    const cycleBlocks = text.split(/\*\*After CC \d\*\*/).slice(1);
    const busy = cycleBlocks.map((block) =>
      block.split("\n").filter((line) => /^\| \w+\d \| yes \|/.test(line)).map((line) => line.split("|")[1].trim())
    );
    expect(busy).toEqual([["Load1"], ["Load1", "Mult1"], ["Store1", "Mult1"]]);
    expect(cycleBlocks[1]).toMatch(/\| Mult1 \| yes \| fmul\.d \| {2}\| Regs\[f4\] \| Load1 \|/);
    expect(cycleBlocks[2]).toMatch(/\| Store1 \| yes \| fsd \| Regs\[x12\] \| {2}\| {2}\| Mult1 \| 16 \|/);
    expect(cycleBlocks[2]).toMatch(/\| Mult1 \| yes \| fmul\.d \| Mem\[32 \+ Regs\[x12\]\] \| Regs\[f4\] \| {2}\| {2}\|/);
  });
});

// ══ Version B ═════════════════════════════════════════════════════════════════

describe("Version B: the paper", () => {
  it("is Section A then Section B, 3 and 4 marks, two hours, answers hidden", () => {
    expect(examB.title).toBe("Masters Level Exam — Version B");
    expect(examB.questions.map((entry) => entry.id)).toEqual(
      ["a1", "a2", "a3", "a4", "a5", "a6", "b1", "b2", "b3", "b4", "b5", "b6"].map((slot) => `ca-mlb-${slot}`)
    );
    examB.questions.forEach((entry, i) => expect(entry.points, entry.id).toBe(i < 6 ? 3 : 4));
    expect([examB.timerDefaultMinutes, examB.mode, examB.isExamSimulation, examB.fixedOrder]).toEqual([120, "exam", false, true]);
    expect(getCourseQuizSets("computer-architecture").find((set) => set.id === examB.id)).toEqual(examB);
  });

  it("gives every question a ten-mark scheme, a model answer, hints and a walkthrough", () => {
    for (const entry of examB.questions) {
      expect(entry.type, entry.id).toBe("free");
      expect(entry.rubric?.reduce((sum, item) => sum + item.marks, 0), entry.id).toBe(10);
      expect(entry.sampleAnswer!.length, entry.id).toBeGreaterThan(400);
      expect(entry.hintSteps?.length, entry.id).toBeGreaterThan(0);
      expect(entry.walkthroughSteps?.length, entry.id).toBeGreaterThanOrEqual(3);
    }
    const order = examB.questions.map((entry) => entry.id);
    const all = Object.fromEntries(examB.questions.map((entry) => [entry.id, entry.rubric!.map((_, i) => i)]));
    expect(summarizeAttempt({ quiz: examB, selectedByQuestion: {}, rubricByQuestion: all, order, timeSpentSeconds: 0 }).score).toBe(100);
  });

  it("asks different questions from Version A", () => {
    const prompts = new Set(exam.questions.map((entry) => entry.prompt));
    examB.questions.forEach((entry) => expect(prompts.has(entry.prompt), entry.id).toBe(false));
    expect(JSON.stringify(examB)).not.toMatch(/texas tech|morshed|R1\d{7}|Lasagna/i);
  });
});

describe("Version B answers, recomputed", () => {
  it("A2: average CPI, the improved divide, CPU time", () => {
    const text = sample("ca-mlb-a2");
    const before = 0.08 * 15 + 0.92 * 1.4;
    const after = before - 0.02 * 30 + 0.02 * 20;
    expect(text).toContain(`**${before.toFixed(3)}**`);
    expect(text).toContain(`**${after.toFixed(3)}**`);
    expect(text).toContain(`**${(before / after).toFixed(3)}**`);
    expect(text).toContain(`**${((2e9 * before) / 2.5e9).toFixed(4)} s**`);
    expect(text).toContain(`**${((2e9 * after) / 2.5e9).toFixed(4)} s**`);
  });

  it("A3: lui/addi load 0x10A3_FC88 and the while loop matches the C", () => {
    const base = 0x10a3fc88;
    const source = codeBlocks(sample("ca-mlb-a3"))[0];
    const [setUpper, setLower] = parseProgram(source).instrs;
    expect(((immediate(setUpper.args[1]) << 12) + immediate(setLower.args[2])) >>> 0).toBe(base);
    for (const [start, a] of [[0, 20], [3, 15], [5, -1]]) {
      const values = [1, 4, 9, 7, 12, 30, 2, 25, 40, 50, 60];
      const mem = new Map(values.map((value, i) => [base + 4 * i, value]));
      const expected = [...values];
      let i = start;
      while (expected[i] < a) {
        expected[i] = expected[i] + i;
        i++;
      }
      const result = run(source, { regs: { s3: start, s4: a }, mem });
      expect(result.reg("s3"), `final i from ${start}`).toBe(i);
      expected.forEach((value, k) => expect(result.mem.get(base + 4 * k), `A[${k}]`).toBe(value));
    }
  });

  it("A4: branch offsets from the label address, both encodings, and the load decode", () => {
    const text = sample("ca-mlb-a4");
    const { instrs, labels } = parseProgram(codeBlocks(q("ca-mlb-a4").prompt)[0]);
    const at = (index: number) => 0x00400120 + 4 * index;
    const beq = instrs.findIndex((i) => i.op === "beq");
    const bne = instrs.findIndex((i) => i.op === "bne");
    const beqWord = encodeBranch(0, reg(instrs[beq].args[0]), reg(instrs[beq].args[1]), at(labels.done) - at(beq));
    const bneWord = encodeBranch(1, reg(instrs[bne].args[0]), reg(instrs[bne].args[1]), at(labels.loop) - at(bne));
    expect(at(labels.done) - at(beq)).toBe(12);
    expect(at(labels.loop) - at(bne)).toBe(-20);
    for (const word of [beqWord, bneWord]) {
      expect(text).toContain(`**${hexWord(word)}**`);
      expect(text).toContain(word.toString(2).padStart(32, "0").match(/.{4}/g)!.join(" "));
    }
    expect(text).toContain(`**${decodeLoad(0xff46a483)}**`);
  });

  it("A5: two-level AMAT", () => {
    expect(sample("ca-mlb-a5")).toContain(`**${1 + 0.05 * (10 + 0.2 * 100)} CC**`);
  });

  it("A6: offsets, increments, renaming and stall counts", () => {
    const [original] = codeBlocks(q("ca-mlb-a6").prompt);
    const [unrolled, scheduled] = codeBlocks(sample("ca-mlb-a6"));
    expect(cycles(original)).toBe(10);
    expect(cycles(scheduled)).toBe(19);
    const { instrs } = parseProgram(unrolled);
    expect(instrs.filter((i) => i.op === "fld").map((i) => memOperand(i.args[1]).imm)).toEqual([0, 8, 16, 24, 32, 40, 48, 56]);
    expect(instrs.filter((i) => i.op === "fsd").map((i) => memOperand(i.args[1]).imm)).toEqual([0, 8, 16, 24]);
    expect(instrs.filter((i) => i.op === "addi").map((i) => i.args.join(","))).toEqual(["x8,x8,64", "x9,x9,32"]);
    const destinations = instrs.filter((i) => /^f(ld|add)/.test(i.op)).map((i) => i.args[0]);
    expect(new Set(destinations).size).toBe(destinations.length);
    const key = (i: Instr) => `${i.op} ${i.args.join(",")}`;
    expect(parseProgram(scheduled).instrs.map(key).sort()).toEqual(instrs.map(key).sort());
  });

  it("B1: hazard types, and 16 / 11 / 10 clock cycles from simulating the pipeline", () => {
    const text = sample("ca-mlb-b1");
    const original = B1B_CODE.map(pipeInstr);
    const reordered = B1B_REORDERED.map((i) => original[i]);
    const [, partI, partII, partIII] = text.split(/\*\*c\)\((?:i|ii|iii)\)/);
    const expectTable = (part: string, timing: Timing[], total: number) => {
      expect(timing[timing.length - 1].WB).toBe(total);
      const rows = timingRows(part);
      expect(rows).toHaveLength(6);
      rows.forEach((row, k) => {
        expect({ IF: row.IF, ID: row.ID, EX: row.EX, MEM: row.MEM, WB: row.WB }, row.label).toEqual(timing[k]);
        expect(Number(row.note), `${row.label} stalls`).toBe(timing[k].ID - timing[k].IF - 1);
      });
      expect(part).toContain(`**${total} CC**`);
    };
    expectTable(partI, schedule(original, false), 16);
    expectTable(partII, schedule(original, true), 11);
    expectTable(partIII, schedule(reordered, true), 10);
    // The reordered table lists the instructions in the reordered order.
    expect(timingRows(partIII).map((row) => row.label.split(" ")[0])).toEqual(B1B_REORDERED.map((i) => `I${i + 1}`));

    const hazards: string[] = [];
    original.forEach((instr, k) => {
      for (const r of instr.exUses) {
        const p = producer(original, k, r);
        if (p >= 0 && k - p <= 2) hazards.push(`| I${p + 1} → I${k + 1} | ${r} | **${original[p].isLoad ? "MEM" : "EX"}**`);
      }
    });
    expect(hazards).toHaveLength(4);
    hazards.forEach((row) => expect(text).toContain(row));
  });

  it("B2: sumdiff returns square(a - b) + square(b) and preserves sp, ra, s0, s1", () => {
    const [source] = codeBlocks(sample("ca-mlb-b2"));
    for (const [a, b] of [[5, 2], [2, 5], [0, 0], [-3, 4], [7, -7], [100, 1]]) {
      const stack = 0x7fff0000;
      const result = run(source, { regs: { a0: a, a1: b, sp: stack, ra: RETURN_SENTINEL, s0: 31, s1: 41 } }, "sumdiff");
      expect(result.reg("a0"), `sumdiff(${a}, ${b})`).toBe((a - b) * (a - b) + b * b);
      expect([result.reg("sp"), result.reg("ra"), result.reg("s0"), result.reg("s1")]).toEqual([stack, RETURN_SENTINEL, 31, 41]);
    }
  });

  it("B3: DM and 2-way LRU / FIFO tables with 2-word blocks", () => {
    const text = sample("ca-mlb-b3");
    const parts = [
      { ways: 1, policy: "LRU" as const, part: text.split("**(1) Direct mapped**")[1].split("**(2a)")[0], hits: 2 },
      { ways: 2, policy: "LRU" as const, part: text.split("**(2a) 2-way, LRU**")[1].split("**(2b)")[0], hits: 4 },
      { ways: 2, policy: "FIFO" as const, part: text.split("**(2b) 2-way, FIFO**")[1], hits: 3 }
    ];
    for (const { ways, policy, part, hits } of parts) {
      const expected = cacheTable(B3B_ADDRESSES, 8, ways, { addressBits: 8, words: 2, policy });
      expect(expected.filter((row) => row.hit)).toHaveLength(hits);
      const rows = part.split("\n").filter((line) => /^\| \d+ \| [01]{8} \|/.test(line)).map((line) => line.split("|").map((c) => c.trim()));
      expect(rows, `${ways}-way ${policy}`).toHaveLength(B3B_ADDRESSES.length);
      rows.forEach((cells, i) => {
        expect(parseInt(cells[2], 2), `${policy} row ${i + 1}`).toBe(B3B_ADDRESSES[i]);
        expect({ index: cells[3], tag: cells[4] }, `${ways}-way ${policy} row ${i + 1}`).toEqual({ index: expected[i].index, tag: expected[i].tag });
        if (ways > 1) expect(Number(cells[5]), `${policy} way ${i + 1}`).toBe(expected[i].way);
        expect(cells[cells.length - 2], `${policy} H/M ${i + 1}`).toBe(expected[i].hit ? "Hit" : "Miss");
      });
      expect(part).toContain(`HR = ${hits}/10`);
    }
  });

  it("B4: the dependence lists match an analysis of the code", () => {
    const text = sample("ca-mlb-b4");
    const key = (i: Instr) => `${i.op} ${i.args.join(",")}`;
    expect(parseProgram(codeBlocks(text)[0]).instrs.map(key)).toEqual(parseProgram(B4B_CODE.join("\n")).instrs.map(key));
    const { raw, war, waw } = dependences(B4B_CODE);
    const section = (from: string, to: string) => text.split(from)[1].split(to)[0].match(/I\d+ →\w+→ I\d+/g)!.sort();
    expect(section("(2) **Data dependence", "(3)")).toEqual(raw.sort());
    expect(section("(3) **Anti-dependence", "(4)")).toEqual(war.sort());
    expect(section("(4) **Output dependence", "(5)")).toEqual(waw.sort());
  });

  it("B6: the reservation stations busy after each cycle", () => {
    const cycleBlocks = sample("ca-mlb-b6").split(/\*\*After CC \d\*\*/).slice(1);
    const busy = cycleBlocks.map((block) =>
      block.split("\n").filter((line) => /^\| \w+\d \| yes \|/.test(line)).map((line) => line.split("|")[1].trim())
    );
    expect(busy).toEqual([["Load1"], ["Load1", "Add1"], ["Store1", "Add1"]]);
    expect(cycleBlocks[2]).toMatch(/\| Store1 \| yes \| fsd \| Regs\[x6\] \| {2}\| {2}\| Add1 \| 40 \|/);
  });
});
