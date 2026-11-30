import type { Question, QuizSet } from "@/lib/types";
import { idle, tomasuloTable } from "./masters-exam";

/**
 * "Masters Level Exam — Version B": the same paper with each slot filled by
 * the other variant the past papers have used there, so between the two
 * versions every recurring question type is practised:
 *
 *   A1 Flynn's taxonomy, Von Neumann vs Harvard     B1 hazard types (EX vs MEM), stall / forwarding / reordering
 *   A2 average CPI with an FP mix, CPU time          B2 nested procedure calls (sum of squares style)
 *   A3 while loop to RISC-V                          B3 2-word blocks, LRU vs FIFO
 *   A4 branch to machine code, machine code to asm   B4 dependences in a DPFP loop
 *   A5 two-level AMAT, static and 1-bit prediction   B5 virtual memory, TLB, write policies, miss types
 *   A6 loop unrolling with two pointers              B6 Tomasulo, plus the reorder buffer
 *
 * The test file re-derives these answers the same way as Version A's.
 */

const md = (...lines: string[]) => lines.join("\n");
const A_POINTS = 3;
const B_POINTS = 4;

const a1: Question = {
  id: "ca-mlb-a1",
  type: "free",
  difficulty: "easy",
  homeworkFormat: "multi-step",
  points: A_POINTS,
  prompt: md(
    "**Section A — answer any FIVE of A1–A6 (3 marks each).**",
    "",
    "**A1.** **a)** What are the 4 types of processors based on Flynn's Taxonomy? Describe each type.",
    "",
    "**b)** What is the difference between the Von Neumann and the Harvard architecture? Which does a RISC-V 5-stage pipeline processor use for its instruction and data memories, and why?",
    "",
    "**c)** Name the four classes of parallelism and the kind of architecture that exploits each."
  ),
  sampleAnswer: md(
    "**a)** Flynn's taxonomy classifies processors by the number of instruction streams and data streams:",
    "",
    "| Type | Meaning | Example |",
    "|---|---|---|",
    "| **SISD** | Single instruction stream, single data stream | A conventional uniprocessor |",
    "| **SIMD** | Single instruction stream, multiple data streams — one instruction operates on many data elements | Vector architectures, multimedia extensions, GPUs |",
    "| **MISD** | Multiple instruction streams, single data stream | No commercial implementation |",
    "| **MIMD** | Multiple instruction streams, multiple data streams — each processor runs its own instructions on its own data | Multicore processors and clusters (tightly or loosely coupled) |",
    "",
    "**b)** **Von Neumann:** one memory (and one path to it) holds both instructions and data, so the CPU cannot fetch an instruction and access data in the same cycle (x86 at the main-memory level). **Harvard:** separate instruction memory and data memory with separate paths, so both can be accessed at once — faster. The 5-stage RISC-V pipeline uses **separate instruction memory (IM) and data memory (DM)**, Harvard style: in every cycle one instruction is in IF reading IM while another is in MEM reading or writing DM, and a single shared memory would make that a **structural hazard**.",
    "",
    "**c)**",
    "",
    "- **Instruction-level parallelism (ILP):** pipelining, superscalar and out-of-order (dynamically scheduled) processors.",
    "- **Data-level parallelism (DLP):** vector processors, SIMD extensions, GPUs.",
    "- **Thread-level parallelism (TLP):** multicore processors and parallel programming.",
    "- **Request-level parallelism (RLP):** servers and warehouse-scale computers handling many independent requests."
  ),
  explanation: "SISD, SIMD, MISD, MIMD; Harvard-style split IM/DM avoids the IF/MEM structural hazard; ILP, DLP, TLP, RLP.",
  rubric: [
    { criterion: "Names SISD, SIMD, MISD and MIMD", marks: 2 },
    { criterion: "Describes each type correctly, with an example (MISD: none commercial)", marks: 2 },
    { criterion: "Von Neumann = one shared instruction/data memory; Harvard = separate memories", marks: 2 },
    { criterion: "The pipeline uses separate IM and DM to avoid the IF/MEM structural hazard", marks: 2 },
    { criterion: "Names ILP, DLP, TLP and RLP with a matching architecture each", marks: 2 }
  ],
  hintSteps: ["Flynn counts two things: instruction streams and data streams.", "Which two pipeline stages touch memory in the same cycle?"],
  walkthroughSteps: [
    "Build the 2 × 2 table of single/multiple instruction × data streams.",
    "Contrast one shared memory with separate instruction and data memories.",
    "Connect IF and MEM working at once to the need for two memories.",
    "List the four classes of parallelism with their hardware."
  ],
  references: ["Final exam 2024S, A5a", "Topic 1 slides, Flynn's taxonomy and classes of parallelism", "Topic 3 class notes, Von Neumann vs Harvard", "Topic 5 class notes, ILP/DLP/TLP/RLP"],
  tags: ["fundamentals", "parallelism"]
};

const a2: Question = {
  id: "ca-mlb-a2",
  type: "free",
  difficulty: "med",
  homeworkFormat: "calc",
  points: A_POINTS,
  prompt: md(
    "**A2.** **a)** Suppose a microprocessor with a typical program has a frequency of Floating Point (FP) operations of **8%**. The average CPI for FP instructions is **15** and the average CPI for the rest of the instructions is **1.4**. Determine the overall average CPI.",
    "",
    "**b)** One particular FP operation, FP divide, makes up **2% of all instructions** and has a CPI of **30**. If its CPI can be reduced to **20**, what is the new average CPI, and what is the speedup?",
    "",
    "**c)** For a program of **2 × 10⁹** instructions on a **2.5 GHz** processor, determine the CPU time before and after the improvement."
  ),
  sampleAnswer: md(
    "**a)** CPI_avg = Σ (CPI_i × frequency_i)",
    "= 0.08 × 15 + 0.92 × 1.4 = 1.2 + 1.288 = **2.488**",
    "",
    "**b)** The divide's contribution falls from 0.02 × 30 = 0.6 to 0.02 × 20 = 0.4:",
    "CPI_new = 2.488 − 0.6 + 0.4 = **2.288**",
    "Speedup = CPI_old / CPI_new = 2.488 / 2.288 ≈ **1.087** (about 8.7% faster, since the instruction count and clock are unchanged).",
    "",
    "**c)** CPU time = IC × CPI / f_clk",
    "",
    "- Before: 2 × 10⁹ × 2.488 / (2.5 × 10⁹) = **1.9904 s**",
    "- After: 2 × 10⁹ × 2.288 / (2.5 × 10⁹) = **1.8304 s**"
  ),
  explanation: "Average CPI 2.488; with the faster divide 2.288, a speedup of 1.087; CPU time 1.9904 s → 1.8304 s.",
  rubric: [
    { criterion: "Writes CPI_avg as the frequency-weighted sum", marks: 2 },
    { criterion: "(a) **2.488**", marks: 2 },
    { criterion: "(b) Replaces the divide's contribution: **2.288**", marks: 2 },
    { criterion: "(b) Speedup ≈ **1.087**", marks: 1 },
    { criterion: "(c) CPU time = IC × CPI / f", marks: 1 },
    { criterion: "(c) **1.9904 s** and **1.8304 s**", marks: 2 }
  ],
  hintSteps: ["The FP share and the rest must add to 100%.", "Only the divide's term in the sum changes."],
  walkthroughSteps: [
    "0.08 × 15 + 0.92 × 1.4 = 2.488.",
    "Subtract 0.02 × 30 and add 0.02 × 20: 2.288.",
    "Speedup = 2.488 / 2.288.",
    "CPU time = IC × CPI / f for both CPIs."
  ],
  references: ["MT exam 2025F, Q1b", "A1, Problem 2", "Topic 1 class notes, average CPI and CPU time"],
  tags: ["performance"]
};

const a3: Question = {
  id: "ca-mlb-a3",
  type: "free",
  difficulty: "med",
  homeworkFormat: "multi-step",
  points: A_POINTS,
  prompt: md(
    "**A3.** Convert the following C code to RISC-V assembly code. Assume **i** is already stored in **s3**, **a** is already stored in **s4**, and the base address of the **A** array is **0x10A3_FC88**, which must initially be stored to **a0**. Do not use pseudo-instructions.",
    "",
    "```c",
    "while (A[i] < a) {",
    "    A[i] = A[i] + i;",
    "    i++;",
    "}",
    "```"
  ),
  sampleAnswer: md(
    "Mapping: i → s3, a → s4, base of A → a0.",
    "",
    "**Loading the base address.** The low 12 bits, 0xC88, have their top bit set, so addi sign-extends them to 0xC88 − 0x1000 = **−888**. lui must therefore take the upper 20 bits plus one: 0x10A3F + 1 = **0x10A40**. Check: 0x10A4_0000 − 888 = 0x10A3_FC88.",
    "",
    "```asm",
    "        lui  a0, 0x10A40        # a0 = 0x10A4_0000",
    "        addi a0, a0, -888       # a0 = 0x10A3_FC88",
    "loop:   slli t0, s3, 2          # t0 = 4*i",
    "        add  t0, a0, t0         # t0 = &A[i]",
    "        lw   t1, 0(t0)          # t1 = A[i]",
    "        bge  t1, s4, exit       # leave when A[i] >= a",
    "        add  t1, t1, s3         # t1 = A[i] + i",
    "        sw   t1, 0(t0)          # A[i] = A[i] + i",
    "        addi s3, s3, 1          # i++",
    "        beq  zero, zero, loop",
    "exit:",
    "```",
    "",
    "The condition is tested at the top every time, so the loop body may run zero times, as in C."
  ),
  explanation: "lui a0, 0x10A40 and addi a0, a0, −888 load the base; the loop tests A[i] < a with the opposite branch bge, updates A[i] and increments i.",
  rubric: [
    { criterion: "Loads the base with **lui a0, 0x10A40** and **addi a0, a0, −888**", marks: 2 },
    { criterion: "Computes &A[i] = a0 + 4i", marks: 2 },
    { criterion: "Tests the condition at the top with the opposite branch (bge t1, s4)", marks: 2 },
    { criterion: "Adds i to A[i] and stores it back to the same address", marks: 2 },
    { criterion: "Increments i and branches back without pseudo-instructions", marks: 2 }
  ],
  hintSteps: ["0xC88 as a signed 12-bit number is negative.", "\"while (A[i] < a)\" leaves the loop when A[i] ≥ a."],
  walkthroughSteps: [
    "Split the base: lui gets 0x10A3F + 1, addi gets −888.",
    "At the top of the loop compute &A[i] and load A[i].",
    "Exit with bge when A[i] ≥ a.",
    "Add i, store, increment i, branch back."
  ],
  references: ["Final exam 2024S, A2", "MT exam 2025F, Q2", "A2, Problem 3", "Topic 2 class notes, lui and addi"],
  tags: ["assembly"]
};

const a4: Question = {
  id: "ca-mlb-a4",
  type: "free",
  difficulty: "hard",
  homeworkFormat: "calc",
  points: A_POINTS,
  prompt: md(
    "**A4.** **a)** For the following RISC-V assembly code, convert the **beq** and **bne** statements (only those 2) to machine code (hex). Assume the memory address of **loop:** is **0x0040_0120**.",
    "",
    "```asm",
    "loop:  slli t1, s3, 2",
    "       add  t1, t1, s5",
    "       lw   t2, 0(t1)",
    "       beq  t2, s4, done     # statement 1",
    "       addi s3, s3, 1",
    "       bne  s3, s7, loop     # statement 2",
    "done:",
    "```",
    "",
    "**b)** Translate the following machine code (hex) to a RISC-V assembly instruction: **0xFF46_A483**"
  ),
  sampleAnswer: md(
    "**a)** Each instruction is 4 bytes, so: loop = 0x0040_0120, beq at 0x0040_012C, bne at 0x0040_0134, done = 0x0040_0138.",
    "",
    "Branch offsets are **target − address of the branch**:",
    "",
    "- beq: 0x138 − 0x12C = **+12** = 0 0000 0000 1100 (13-bit, bit 0 is always 0)",
    "- bne: 0x120 − 0x134 = **−20** = 1 1111 1110 1100",
    "",
    "B-type layout: imm[12] | imm[10:5] | rs2 | rs1 | funct3 | imm[4:1] | imm[11] | opcode (1100011).",
    "",
    "| Statement | imm[12] | imm[10:5] | rs2 | rs1 | funct3 | imm[4:1] | imm[11] | opcode |",
    "|---|---|---|---|---|---|---|---|---|",
    "| beq t2, s4, done | 0 | 000000 | 10100 (s4 = x20) | 00111 (t2 = x7) | 000 | 0110 | 0 | 1100011 |",
    "| bne s3, s7, loop | 1 | 111111 | 10111 (s7 = x23) | 10011 (s3 = x19) | 001 | 0110 | 1 | 1100011 |",
    "",
    "- beq: 0000 0001 0100 0011 1000 0110 0110 0011 = **0x0143_8663**",
    "- bne: 1111 1111 0111 1001 1001 0110 1110 0011 = **0xFF79_96E3**",
    "",
    "**b)** 0xFF46_A483 = 1111 1111 0100 0110 1010 0100 1000 0011",
    "",
    "| imm[11:0] | rs1 | funct3 | rd | opcode |",
    "|---|---|---|---|---|",
    "| 111111110100 | 01101 | 010 | 01001 | 0000011 |",
    "",
    "- opcode 0000011 = 0x03 → **load (I-type)**; funct3 010 → **lw**",
    "- imm = 1111 1111 0100 → **−12**; rs1 = 01101 = x13 = **a3**; rd = 01001 = x9 = **s1**",
    "",
    "**lw s1, -12(a3)**"
  ),
  explanation: "beq t2, s4, done = 0x0143_8663 (offset +12); bne s3, s7, loop = 0xFF79_96E3 (offset −20); 0xFF46_A483 = lw s1, −12(a3).",
  rubric: [
    { criterion: "(a) Branch addresses and offsets +12 and −20", marks: 2 },
    { criterion: "(a) Scatters the offset bits correctly into the B-type fields", marks: 2 },
    { criterion: "(a) **0x0143_8663** and **0xFF79_96E3**", marks: 2 },
    { criterion: "(b) Identifies a load (I-type) with funct3 010 = lw", marks: 2 },
    { criterion: "(b) **lw s1, -12(a3)** with the negative offset", marks: 2 }
  ],
  hintSteps: ["The offset is measured from the branch itself, not from the next instruction.", "In B-type, imm[11] sits in bit 7 and imm[12] in bit 31."],
  walkthroughSteps: [
    "Number the instruction addresses from 0x0040_0120 in steps of 4.",
    "Offsets: done − beq = +12, loop − bne = −20 (two's complement, 13 bits).",
    "Place imm[12], imm[10:5], imm[4:1], imm[11] around rs2, rs1, funct3 and assemble the hex.",
    "For (b), split I-type fields: opcode 0x03 and funct3 010 give lw; sign-extend the immediate."
  ],
  references: ["Final exam 2024S, B3 and A4", "A3, Problem 3", "MT exam 2024S, Q4", "Topic 2 class notes, bne/beq encoding"],
  tags: ["machine-code"]
};

const a5: Question = {
  id: "ca-mlb-a5",
  type: "free",
  difficulty: "med",
  homeworkFormat: "multi-step",
  points: A_POINTS,
  prompt: md(
    "**A5.** **a)** A processor has a two-level cache. L1: hit time **1 CC**, miss rate **5%**. L2: hit time **10 CC**, local miss rate **20%**. Main memory access (the L2 miss penalty) is **100 CC**. Determine the AMAT.",
    "",
    "**b)** What is a control hazard, and how is it different from a data hazard? What are the 3 static methods to resolve control hazards, and what does each cost in a 5-stage RISC-V pipeline? What is the weakness of a 1-bit dynamic predictor?"
  ),
  sampleAnswer: md(
    "**a)** The L1 miss penalty is itself the AMAT of L2:",
    "",
    "AMAT = Hit time_L1 + Miss rate_L1 × (Hit time_L2 + Miss rate_L2 × Miss penalty_L2)",
    "= 1 + 0.05 × (10 + 0.20 × 100) = 1 + 0.05 × 30 = **2.5 CC**",
    "",
    "**b)** A **control (branch) hazard** happens because the pipeline must fetch the next instruction before it knows whether a branch is taken and where it goes. A **data hazard** is an instruction needing a register value an earlier instruction has not produced yet. Control hazards are about *which instruction* comes next; data hazards about *operand values*.",
    "",
    "Static methods, as in class (the branch outcome is known after EX, so a wrong path costs 2 CC):",
    "",
    "1. **Stall** — insert bubbles after every branch until it resolves: always **2 CC**.",
    "2. **Predict not taken** — keep fetching the fall-through: **0 CC** if correct; if the branch is taken, **flush** the 2 wrong instructions: **2 CC**.",
    "3. **Predict taken** — fetch from the target: **0 CC** if correct, **2 CC** flush if wrong.",
    "",
    "Dynamic methods use run-time history: the **1-bit** predictor remembers only the last outcome, so a loop branch mispredicts **twice** per execution of the loop — once at the exit and once on re-entry. The **2-bit** predictor fixes this by needing two wrong predictions in a row to change."
  ),
  explanation: "AMAT = 1 + 0.05 × (10 + 0.2 × 100) = 2.5 CC. Static methods: stall, predict not taken, predict taken (2 CC on a wrong guess); a 1-bit predictor mispredicts a loop branch twice.",
  rubric: [
    { criterion: "(a) Treats the L1 miss penalty as L2's access time", marks: 1 },
    { criterion: "(a) AMAT = **2.5 CC**", marks: 2 },
    { criterion: "(b) Defines a control hazard and contrasts it with a data hazard", marks: 2 },
    { criterion: "(b) Names stall, predict not taken and predict taken", marks: 2 },
    { criterion: "(b) Gives the costs: stall 2 CC; predictions 0 CC if right, 2 CC flush if wrong", marks: 2 },
    { criterion: "(b) 1-bit predictor mispredicts twice per loop", marks: 1 }
  ],
  hintSteps: ["An L1 miss goes to L2, which may itself miss.", "When does the 5-stage pipeline know the branch outcome?"],
  walkthroughSteps: [
    "L2 access cost: 10 + 0.2 × 100 = 30 CC.",
    "AMAT = 1 + 0.05 × 30 = 2.5 CC.",
    "Define control vs data hazards.",
    "List the three static methods with their penalties, then the 1-bit predictor's weakness."
  ],
  references: ["Final exam 2024S, A5 and B1b", "A4, Problem 3", "Topic 3 class notes, control hazard solutions 1–3", "Topic 4 class notes, AMAT"],
  tags: ["cache", "branch-prediction"]
};

const a6: Question = {
  id: "ca-mlb-a6",
  type: "free",
  difficulty: "hard",
  homeworkFormat: "multi-step",
  points: A_POINTS,
  prompt: md(
    "**A6.** Unroll the following loop **4 times** and optimize for the least number of stalls using rearranging and renaming. All floating point numbers are DPFP.",
    "",
    "```asm",
    "loop: fld    f0, 0(x8)",
    "      fld    f2, 8(x8)",
    "      fadd.d f4, f0, f2",
    "      fsd    f4, 0(x9)",
    "      addi   x8, x8, 16",
    "      addi   x9, x9, 8",
    "      bne    x8, x10, loop",
    "```"
  ),
  sampleAnswer: md(
    "**Step 1 — the original loop** reads two DPFP values (16 bytes) through x8 and writes one (8 bytes) through x9 per iteration.",
    "",
    "**Step 2 — unroll 4 times with renaming.** Copy k reads 16k(x8) and 16k + 8(x8) and writes 8k(x9); the pointer updates become +64 and +32 once:",
    "",
    "```asm",
    "loop: fld    f0, 0(x8)",
    "      fld    f2, 8(x8)",
    "      fadd.d f4, f0, f2",
    "      fsd    f4, 0(x9)",
    "      fld    f6, 16(x8)",
    "      fld    f8, 24(x8)",
    "      fadd.d f10, f6, f8",
    "      fsd    f10, 8(x9)",
    "      fld    f12, 32(x8)",
    "      fld    f14, 40(x8)",
    "      fadd.d f16, f12, f14",
    "      fsd    f16, 16(x9)",
    "      fld    f18, 48(x8)",
    "      fld    f20, 56(x8)",
    "      fadd.d f22, f18, f20",
    "      fsd    f22, 24(x9)",
    "      addi   x8, x8, 64",
    "      addi   x9, x9, 32",
    "      bne    x8, x10, loop",
    "```",
    "",
    "**Step 3 — rearrange:**",
    "",
    "```asm",
    "loop: fld    f0, 0(x8)",
    "      fld    f2, 8(x8)",
    "      fld    f6, 16(x8)",
    "      fld    f8, 24(x8)",
    "      fld    f12, 32(x8)",
    "      fld    f14, 40(x8)",
    "      fld    f18, 48(x8)",
    "      fld    f20, 56(x8)",
    "      fadd.d f4, f0, f2",
    "      fadd.d f10, f6, f8",
    "      fadd.d f16, f12, f14",
    "      fadd.d f22, f18, f20",
    "      fsd    f4, 0(x9)",
    "      fsd    f10, 8(x9)",
    "      fsd    f16, 16(x9)",
    "      fsd    f22, 24(x9)",
    "      addi   x8, x8, 64",
    "      addi   x9, x9, 32",
    "      bne    x8, x10, loop",
    "```",
    "",
    "**Stall count** with the textbook latencies (load → FP op 1, FP op → store 2, integer op → branch 1 when adjacent): the original loop takes 7 instructions + 1 + 2 = **10 cycles per element** (the addi of x8 is two instructions before bne, so the branch does not stall). The scheduled loop has **no stalls: 19 cycles for 4 elements, 4.75 per element**."
  ),
  explanation: "Unroll with offsets 0/8, 16/24, 32/40, 48/56 through x8 and 0, 8, 16, 24 through x9, increments +64 and +32, renamed registers, then loads, adds, stores. 10 cycles per element before, 4.75 after.",
  rubric: [
    { criterion: "Correct x8 offsets (0, 8, 16, …, 56) and x9 offsets (0, 8, 16, 24)", marks: 2 },
    { criterion: "Single **addi x8, x8, 64** and **addi x9, x9, 32** with one bne", marks: 2 },
    { criterion: "Renames registers so the copies are independent", marks: 2 },
    { criterion: "Rearranges into loads, then adds, then stores", marks: 2 },
    { criterion: "Explains why no stalls remain", marks: 2 }
  ],
  hintSteps: ["Each iteration advances x8 by 16 but x9 by only 8.", "Copy k's offsets are scaled by k."],
  walkthroughSteps: [
    "Note the two pointer strides: 16 bytes in, 8 bytes out.",
    "Unroll four copies with scaled offsets and new registers; merge the pointer updates.",
    "Schedule all eight loads, the four adds, the four stores, then the overhead.",
    "Check producer–consumer distances: none is shorter than its latency."
  ],
  references: ["Final exam 2025F, A6", "Final exam 2024S, A6", "Topic 5 class notes, loop unrolling steps 1–3"],
  tags: ["ilp", "loop-unrolling"]
};

/** The B1 code segment, in program order and in the reordered version. */
export const B1B_CODE = ["lw s0, 8(a0)", "add s1, s0, a1", "sub s2, s0, a2", "addi t0, zero, 12", "and s3, s1, t0", "beq s2, s3, label"];
export const B1B_REORDERED = [0, 3, 1, 2, 4, 5];

const b1: Question = {
  id: "ca-mlb-b1",
  type: "free",
  difficulty: "hard",
  homeworkFormat: "multi-step",
  points: B_POINTS,
  prompt: md(
    "**Section B — answer any FIVE of B1–B6 (4 marks each).**",
    "",
    "**B1.** **a)** What are dependency and hazard in a pipeline processor? What are the 3 types of data hazards?",
    "",
    "**b)** For the following RISC-V instructions, identify all RAW dependencies and hazards. For the RAW data hazards, identify the type: **EX or MEM**.",
    "",
    "```asm",
    "I1: lw   s0, 8(a0)",
    "I2: add  s1, s0, a1",
    "I3: sub  s2, s0, a2",
    "I4: addi t0, zero, 12",
    "I5: and  s3, s1, t0",
    "I6: beq  s2, s3, label",
    "```",
    "",
    "**c)** Determine the minimum number of clock cycles for a 5-stage RISC-V pipeline with (i) no forwarding hardware, (ii) forwarding hardware, and (iii) forwarding hardware with reordering. Show the timing for each."
  ),
  sampleAnswer: md(
    "**a)** A **dependency** is a property of the program: one instruction uses a register (or memory location) that another writes. A **hazard** is a dependency the pipeline cannot honour without help — execution must wait. The three data hazards are **RAW** (read after write: I_j reads before I_i writes — the real one), **WAR** (write after read) and **WAW** (write after write). In the in-order 5-stage pipeline only RAW causes hazards; WAR and WAW matter once instructions can execute out of order.",
    "",
    "**b)** RAW dependencies: I1 →s0→ I2, I1 →s0→ I3, I2 →s1→ I5, I4 →t0→ I5, I3 →s2→ I6, I5 →s3→ I6.",
    "",
    "Hazards are those at distance 1 or 2 (a distance-3 consumer reads in the same cycle as the producer's WB):",
    "",
    "| Hazard | Register | Type |",
    "|---|---|---|",
    "| I1 → I2 | s0 | **MEM** (a load: the value exists only after MEM) |",
    "| I1 → I3 | s0 | **MEM** |",
    "| I4 → I5 | t0 | **EX** (an ALU result, ready after EX) |",
    "| I5 → I6 | s3 | **EX** |",
    "",
    "I2 → I5 and I3 → I6 are distance 3, so they are dependencies but not hazards.",
    "",
    "**c)(i) No forwarding** — 2 stalls for each distance-1 hazard:",
    "",
    "| Instruction | IF | ID | EX | MEM | WB | Stalls |",
    "|---|---|---|---|---|---|---|",
    "| I1 lw s0, 8(a0) | 1 | 2 | 3 | 4 | 5 | 0 |",
    "| I2 add s1, s0, a1 | 2 | 5 | 6 | 7 | 8 | 2 |",
    "| I3 sub s2, s0, a2 | 5 | 6 | 7 | 8 | 9 | 0 |",
    "| I4 addi t0, zero, 12 | 6 | 7 | 8 | 9 | 10 | 0 |",
    "| I5 and s3, s1, t0 | 7 | 10 | 11 | 12 | 13 | 2 |",
    "| I6 beq s2, s3, label | 10 | 13 | 14 | 15 | 16 | 2 |",
    "",
    "**16 CC**; CPI = (16 − 4) / 6 = **2.0**.",
    "",
    "**c)(ii) With forwarding** — only the load-use hazard stalls (1 CC):",
    "",
    "| Instruction | IF | ID | EX | MEM | WB | Stalls |",
    "|---|---|---|---|---|---|---|",
    "| I1 lw s0, 8(a0) | 1 | 2 | 3 | 4 | 5 | 0 |",
    "| I2 add s1, s0, a1 | 2 | 4 | 5 | 6 | 7 | 1 |",
    "| I3 sub s2, s0, a2 | 4 | 5 | 6 | 7 | 8 | 0 |",
    "| I4 addi t0, zero, 12 | 5 | 6 | 7 | 8 | 9 | 0 |",
    "| I5 and s3, s1, t0 | 6 | 7 | 8 | 9 | 10 | 0 |",
    "| I6 beq s2, s3, label | 7 | 8 | 9 | 10 | 11 | 0 |",
    "",
    "Paths: I1→I2 s0 by **Path A** after the stall; I4→I5 t0 by **Path B**; I5→I6 s3 by **Path B**; the rest are read from the register file. **11 CC**; CPI = (11 − 4) / 6 ≈ **1.17**.",
    "",
    "**c)(iii) Forwarding with reordering** — I4 does not depend on anything, so move it into the load's shadow: I1, I4, I2, I3, I5, I6.",
    "",
    "| Instruction | IF | ID | EX | MEM | WB | Stalls |",
    "|---|---|---|---|---|---|---|",
    "| I1 lw s0, 8(a0) | 1 | 2 | 3 | 4 | 5 | 0 |",
    "| I4 addi t0, zero, 12 | 2 | 3 | 4 | 5 | 6 | 0 |",
    "| I2 add s1, s0, a1 | 3 | 4 | 5 | 6 | 7 | 0 |",
    "| I3 sub s2, s0, a2 | 4 | 5 | 6 | 7 | 8 | 0 |",
    "| I5 and s3, s1, t0 | 5 | 6 | 7 | 8 | 9 | 0 |",
    "| I6 beq s2, s3, label | 6 | 7 | 8 | 9 | 10 | 0 |",
    "",
    "**10 CC** with no stalls; CPI = (10 − 4) / 6 = **1.0** (ideal)."
  ),
  explanation: "Hazards I1→I2, I1→I3 (MEM), I4→I5, I5→I6 (EX). 16 CC with stalls, 11 with forwarding (one load-use stall), 10 with forwarding after moving I4 up.",
  rubric: [
    { criterion: "(a) Dependency vs hazard, and RAW, WAR, WAW defined", marks: 2 },
    { criterion: "(b) All six RAW dependencies", marks: 1 },
    { criterion: "(b) The four hazards with types: MEM for the load, EX for the ALU results", marks: 2 },
    { criterion: "(c)(i) **16 CC** with a correct timing diagram", marks: 2 },
    { criterion: "(c)(ii) **11 CC** — one load-use stall", marks: 2 },
    { criterion: "(c)(iii) Moves I4 up: **10 CC**, no stalls", marks: 1 }
  ],
  hintSteps: ["A load's value is available after MEM; an ALU result after EX.", "Which instruction depends on nothing and can fill the load's stall slot?"],
  walkthroughSteps: [
    "List every RAW pair, then keep those at distance 1 or 2 as hazards.",
    "Type each hazard by its producer: load → MEM, ALU → EX.",
    "Stalls: 2 for each distance-1 hazard (I1→I2, I4→I5, I5→I6): 10 + 6 = 16.",
    "Forwarding: only lw → add stalls: 11. Reordering I4 behind the load hides that stall: 10."
  ],
  references: ["Final exam 2024S, B1a", "MT exam 2025S, A5", "A3, Problem 6d–e", "A4, Problem 2", "Topic 3 class notes, solution 2: stall after rearrange"],
  tags: ["hazards", "forwarding", "pipeline"]
};

const b2: Question = {
  id: "ca-mlb-b2",
  type: "free",
  difficulty: "hard",
  homeworkFormat: "multi-step",
  points: B_POINTS,
  prompt: md(
    "**B2.** Convert the following C functions to RISC-V assembly code by properly utilizing the standard RISC-V procedure call and stack. Use **a0** and **a1** to pass the values of a and b, and use **a0** for the return value.",
    "",
    "```c",
    "int sumdiff (int a, int b) {",
    "    return square(a - b) + square(b);",
    "}",
    "",
    "int square (int a) {",
    "    return a * a;",
    "}",
    "```"
  ),
  sampleAnswer: md(
    "sumdiff calls square twice. Across the calls it must keep **b** and the **first result**, so it holds them in s0 and s1 — saving those, and ra, on the stack first.",
    "",
    "```asm",
    "square:  mul  a0, a0, a0         # return a * a",
    "         jalr zero, 0(ra)",
    "",
    "sumdiff: addi sp, sp, -12        # room for ra, s0, s1",
    "         sw   ra, 8(sp)",
    "         sw   s0, 4(sp)",
    "         sw   s1, 0(sp)",
    "         addi s0, a1, 0          # s0 = b (a1 is not preserved across a call)",
    "         sub  a0, a0, a1         # a0 = a - b",
    "         jal  ra, square         # a0 = square(a - b)",
    "         addi s1, a0, 0          # s1 = square(a - b)",
    "         addi a0, s0, 0          # a0 = b",
    "         jal  ra, square         # a0 = square(b)",
    "         add  a0, s1, a0         # return square(a - b) + square(b)",
    "         lw   s1, 0(sp)",
    "         lw   s0, 4(sp)",
    "         lw   ra, 8(sp)",
    "         addi sp, sp, 12",
    "         jalr zero, 0(ra)",
    "```",
    "",
    "square is a leaf and uses only a0, so it needs no frame. (mul is from the M extension, as used in class for x * x.)"
  ),
  explanation: "Save ra, s0, s1; keep b in s0 and square(a − b) in s1 across the second call; add the two results into a0.",
  rubric: [
    { criterion: "square: mul a0, a0, a0 and return", marks: 1 },
    { criterion: "sumdiff saves **ra** and the saved registers it uses on the stack", marks: 2 },
    { criterion: "Keeps b in a saved register before the first call", marks: 2 },
    { criterion: "First call square(a − b) with a0 = a − b", marks: 1 },
    { criterion: "Keeps the first result in a saved register across the second call", marks: 2 },
    { criterion: "Second call square(b), sum in a0, restores and returns", marks: 2 }
  ],
  hintSteps: ["What is in a0 and a1 after the first jal returns?", "Which values must survive the second call?"],
  walkthroughSteps: [
    "Write the leaf square.",
    "Prologue: allocate the frame, save ra, s0, s1; copy b to s0.",
    "Call square(a − b) and move the result to s1; call square(b).",
    "Add s1 and a0, restore, free the frame, return."
  ],
  references: ["A2, Problem 5", "MT exam 2024S, Q2", "Final exam 2024S, B2", "Topic 2 class notes, math/pow and the stack"],
  tags: ["procedures"]
};

/** The B3 access sequence (8-bit addresses). */
export const B3B_ADDRESSES = [0b01101000, 0b00001100, 0b11001100, 0b01011100, 0b00001100, 0b01101000, 0b00001100, 0b10011000, 0b01011100, 0b10011000];

const b3: Question = {
  id: "ca-mlb-b3",
  type: "free",
  difficulty: "hard",
  homeworkFormat: "multi-step",
  points: B_POINTS,
  prompt: md(
    "**B3.** A cache has **8 blocks** with **2 words per block**; memory addresses are **8 bits** wide. The following addresses are accessed in sequence with LW instructions. Find Hit or Miss, index, tag and way (if appropriate) for each access for (1) **Direct Mapped**, and (2) **2-way set associative** with the **LRU** and with the **FIFO** replacement algorithm. Determine HR and MR for each.",
    "",
    "Address access sequence (binary): **01101000, 00001100, 11001100, 01011100, 00001100, 01101000, 00001100, 10011000, 01011100, 10011000**"
  ),
  sampleAnswer: md(
    "Each block is 2 words = 8 bytes, so the low 3 bits are the **block offset (1 bit)** and **byte offset (2 bits)**. The rest splits into index and tag:",
    "",
    "| Mapping | Sets | Index bits | Tag bits | Address |",
    "|---|---|---|---|---|",
    "| DM | 8 | 3 | 2 | tag(2) index(3) offset(3) |",
    "| 2-way | 4 | 2 | 3 | tag(3) index(2) offset(3) |",
    "",
    "**(1) Direct mapped**",
    "",
    "| # | Address | Index | Tag | H/M |",
    "|---|---|---|---|---|",
    "| 1 | 01101000 | 101 | 01 | Miss |",
    "| 2 | 00001100 | 001 | 00 | Miss |",
    "| 3 | 11001100 | 001 | 11 | Miss |",
    "| 4 | 01011100 | 011 | 01 | Miss |",
    "| 5 | 00001100 | 001 | 00 | Miss |",
    "| 6 | 01101000 | 101 | 01 | Hit |",
    "| 7 | 00001100 | 001 | 00 | Hit |",
    "| 8 | 10011000 | 011 | 10 | Miss |",
    "| 9 | 01011100 | 011 | 01 | Miss |",
    "| 10 | 10011000 | 011 | 10 | Miss |",
    "",
    "HR = 2/10 = **20%**, MR = 8/10 = **80%**.",
    "",
    "**(2a) 2-way, LRU**",
    "",
    "| # | Address | Index | Tag | Way | H/M |",
    "|---|---|---|---|---|---|",
    "| 1 | 01101000 | 01 | 011 | 0 | Miss |",
    "| 2 | 00001100 | 01 | 000 | 1 | Miss |",
    "| 3 | 11001100 | 01 | 110 | 0 | Miss |",
    "| 4 | 01011100 | 11 | 010 | 0 | Miss |",
    "| 5 | 00001100 | 01 | 000 | 1 | Hit |",
    "| 6 | 01101000 | 01 | 011 | 0 | Miss |",
    "| 7 | 00001100 | 01 | 000 | 1 | Hit |",
    "| 8 | 10011000 | 11 | 100 | 1 | Miss |",
    "| 9 | 01011100 | 11 | 010 | 0 | Hit |",
    "| 10 | 10011000 | 11 | 100 | 1 | Hit |",
    "",
    "HR = 4/10 = **40%**, MR = 6/10 = **60%**.",
    "",
    "**(2b) 2-way, FIFO**",
    "",
    "| # | Address | Index | Tag | Way | H/M |",
    "|---|---|---|---|---|---|",
    "| 1 | 01101000 | 01 | 011 | 0 | Miss |",
    "| 2 | 00001100 | 01 | 000 | 1 | Miss |",
    "| 3 | 11001100 | 01 | 110 | 0 | Miss |",
    "| 4 | 01011100 | 11 | 010 | 0 | Miss |",
    "| 5 | 00001100 | 01 | 000 | 1 | Hit |",
    "| 6 | 01101000 | 01 | 011 | 1 | Miss |",
    "| 7 | 00001100 | 01 | 000 | 0 | Miss |",
    "| 8 | 10011000 | 11 | 100 | 1 | Miss |",
    "| 9 | 01011100 | 11 | 010 | 0 | Hit |",
    "| 10 | 10011000 | 11 | 100 | 1 | Hit |",
    "",
    "HR = 3/10 = **30%**, MR = 7/10 = **70%**.",
    "",
    "The two policies part at access 6: set 01 holds 110 (way 0, loaded at 3) and 000 (way 1, loaded at 2 but **used** at 5). LRU evicts 110, the least recently used; FIFO evicts 000, the first loaded — which access 7 then needs again."
  ),
  explanation: "DM 2/10 hits; 2-way LRU 4/10; 2-way FIFO 3/10. FIFO ignores the hit at access 5 and evicts a block that is about to be reused.",
  rubric: [
    { criterion: "Splits the 8-bit address into tag, index, block offset and byte offset for both mappings", marks: 2 },
    { criterion: "DM table correct", marks: 2 },
    { criterion: "2-way LRU table with ways", marks: 2 },
    { criterion: "2-way FIFO table with ways", marks: 2 },
    { criterion: "HR and MR: **2/10, 4/10, 3/10**, and why LRU and FIFO differ", marks: 2 }
  ],
  hintSteps: ["Two words per block adds one block-offset bit below the index.", "LRU updates on every hit; FIFO only remembers loading order."],
  walkthroughSteps: [
    "Strip the 3 offset bits; DM uses 3 index bits, 2-way uses 2.",
    "Fill the DM table: each index holds one tag.",
    "2-way: fill the lowest free way; on a full set evict by LRU, then redo with FIFO.",
    "Count hits and explain access 6."
  ],
  references: ["A5, Problems 1–2 (LRU vs FIFO)", "Topic 4 class notes, Ex. 4 (2 words per block) and LRU vs FIFO worksheet", "Final exam 2024S, B5"],
  tags: ["cache-mapping"]
};

/** The B4 assembly, one instruction per line. */
export const B4B_CODE = [
  "addi x8, x0, 0",
  "addi x28, x0, 63",
  "slli x29, x8, 3",
  "add x30, x10, x29",
  "fld f0, 0(x30)",
  "fmul.d f0, f0, f4",
  "add x31, x12, x29",
  "fld f2, 0(x31)",
  "fsub.d f2, f0, f2",
  "fsd f2, 0(x31)",
  "addi x8, x8, 1",
  "bge x28, x8, loop"
];

const b4: Question = {
  id: "ca-mlb-b4",
  type: "free",
  difficulty: "hard",
  homeworkFormat: "multi-step",
  points: B_POINTS,
  prompt: md(
    "**B4.** **a)** What are the different types of dependencies for ILP? What is renaming, and which dependencies does it remove?",
    "",
    "**b)** Convert the following C code to assembly code. Then find out (1) basic blocks, (2) data dependence, (3) anti-dependence, (4) output dependence, and (5) control dependence.",
    "",
    "```c",
    "for (i = 0; i <= 63; i++) {",
    "    z[i] = a * x[i] - z[i];",
    "}",
    "```",
    "",
    "Note: x, z and a are DPFP; use **f0**, **f2** and **f4** for the x, z and a values. For integers, use **x8** for i, **x10** and **x12** for the base addresses of x and z, and **x28–x31** for temporaries."
  ),
  sampleAnswer: md(
    "**a)** (1) **Data dependence** (true, RAW): I_j uses a result of I_i. (2) **Name dependence**, with no data flowing: **anti-dependence** (WAR) — I_j writes a register I_i reads — and **output dependence** (WAW) — both write the same register. (3) **Control dependence** — whether an instruction runs depends on a branch. **Renaming** gives the later writer a different register, which removes **anti and output** (name) dependences; true data dependences remain.",
    "",
    "**b)**",
    "",
    "```asm",
    "I1:       addi   x8, x0, 0      # i = 0",
    "I2:       addi   x28, x0, 63    # bound",
    "I3: loop: slli   x29, x8, 3     # byte offset = 8*i (DPFP)",
    "I4:       add    x30, x10, x29  # &x[i]",
    "I5:       fld    f0, 0(x30)     # f0 = x[i]",
    "I6:       fmul.d f0, f0, f4     # f0 = a * x[i]",
    "I7:       add    x31, x12, x29  # &z[i]",
    "I8:       fld    f2, 0(x31)     # f2 = z[i]",
    "I9:       fsub.d f2, f0, f2     # f2 = a*x[i] - z[i]",
    "I10:      fsd    f2, 0(x31)     # z[i] = f2",
    "I11:      addi   x8, x8, 1      # i++",
    "I12:      bge    x28, x8, loop  # loop while i <= 63",
    "```",
    "",
    "(1) **Basic blocks:** BB1 = I1–I2; BB2 = I3–I12.",
    "",
    "(2) **Data dependence (RAW):** I1 →x8→ I3, I1 →x8→ I11, I2 →x28→ I12, I3 →x29→ I4, I3 →x29→ I7, I4 →x30→ I5, I5 →f0→ I6, I6 →f0→ I9, I7 →x31→ I8, I7 →x31→ I10, I8 →f2→ I9, I9 →f2→ I10, I11 →x8→ I12.",
    "",
    "(3) **Anti-dependence (WAR):** I3 →x8→ I11.",
    "",
    "(4) **Output dependence (WAW):** I1 →x8→ I11, I5 →f0→ I6, I8 →f2→ I9.",
    "",
    "(5) **Control dependence:** I3–I11 depend on the branch **I12 (bge)** for whether the next iteration runs.",
    "",
    "Renaming the destinations of I6 and I9 (for example fmul.d f6 and fsub.d f8) would remove the two FP output dependences."
  ),
  explanation: "Two basic blocks; thirteen RAW pairs; one WAR (x8, I3→I11); three WAW (x8 I1→I11, f0 I5→I6, f2 I8→I9); the body depends on the bge.",
  rubric: [
    { criterion: "(a) Data, name (anti and output) and control dependences; renaming removes name dependences", marks: 2 },
    { criterion: "Correct assembly with 8-byte DPFP offsets and the given registers", marks: 2 },
    { criterion: "(1) Basic blocks I1–I2 and I3–I12", marks: 1 },
    { criterion: "(2) The RAW pairs", marks: 2 },
    { criterion: "(3)–(4) Anti I3 → I11; output I1 → I11, I5 → I6, I8 → I9", marks: 2 },
    { criterion: "(5) Control dependence on the bge", marks: 1 }
  ],
  hintSteps: ["DPFP elements are 8 bytes: slli by 3.", "fmul.d f0, f0, f4 both reads and writes f0 — which dependences does it create with I5?"],
  walkthroughSteps: [
    "Write the loop with 8-byte offsets and the test at the bottom.",
    "Split basic blocks at the label and branch.",
    "Pair reads with producers (RAW), reads with next writers (WAR), writes with next writers (WAW).",
    "State the control dependence and what renaming would fix."
  ],
  references: ["A5, Problem 4", "Final exam 2025F, B4", "Topic 5 class notes, dependence lists, renaming"],
  tags: ["ilp", "dependences"]
};

const b5: Question = {
  id: "ca-mlb-b5",
  type: "free",
  difficulty: "med",
  homeworkFormat: "multi-step",
  points: B_POINTS,
  prompt: md(
    "**B5.** **a)** What is virtual memory? What is a TLB? With a diagram, explain how the TLB works.",
    "",
    "**b)** What happens in a write operation (sw)? Explain write-through (with and without a write buffer) and write-back, with an advantage and disadvantage of each. What are write allocate and no-write allocate?",
    "",
    "**c)** What are the three types of cache misses? Which does higher associativity reduce?"
  ),
  sampleAnswer: md(
    "**a)** **Virtual memory** separates the program's address space from physical memory: each program sees a large, contiguous virtual address space divided into **pages**, and a **page table** maps virtual page numbers to physical page frames — pages not in main memory live on disk (a **page fault** brings them in). It gives protection between processes and lets programs be larger than physical memory.",
    "",
    "A **TLB (translation lookaside buffer)** is a small, fast cache of recent page-table entries, so most translations avoid a page-table access in memory:",
    "",
    "```text",
    "virtual address = [ virtual page number | page offset ]",
    "        |",
    "        v",
    "      TLB lookup --hit--> physical page number --+",
    "        | miss                                   |",
    "        v                                        v",
    "  page table in memory --> fill TLB --> [ physical page number | page offset ] = physical address",
    "        | (not present)",
    "        v",
    "   page fault: OS loads the page from disk",
    "```",
    "",
    "The page offset passes through unchanged; only the page number is translated.",
    "",
    "**b)** On a write the processor sends the address and data to the cache.",
    "",
    "- **Write-through:** every write updates the cache **and** main memory. Simple, memory always up to date — but slow, the processor stalls on each write to memory.",
    "- **Write-through with a write buffer:** the cache writes into a FIFO buffer that drains to memory in the background. Faster — but more hardware, and the processor stalls if the buffer is full.",
    "- **Write-back (copy back):** writes go only to the cache; a **dirty bit** marks the modified block, and it is written to memory only when replaced. Faster, less memory traffic — but memory is temporarily inconsistent (coherence must be tracked).",
    "",
    "On a **write miss**: **write allocate** loads the block into the cache and then writes it; **no-write allocate** writes straight to main memory without loading the block.",
    "",
    "**c)** **Compulsory** (the first reference to a block), **capacity** (the cache cannot hold all the blocks the program uses), and **conflict** (too many blocks map to the same set). Higher associativity reduces **conflict** misses."
  ),
  explanation: "Virtual memory pages with a page table, cached by the TLB; write-through (with/without buffer) vs write-back with a dirty bit; write allocate vs no-write allocate; compulsory, capacity and conflict misses — associativity cuts conflict misses.",
  rubric: [
    { criterion: "(a) Virtual memory: pages, page table, page faults, purpose", marks: 2 },
    { criterion: "(a) TLB as a cache of translations, with a working diagram (hit/miss path)", marks: 2 },
    { criterion: "(b) Write-through and write-back with an advantage and disadvantage each", marks: 2 },
    { criterion: "(b) Write buffer, dirty bit, write allocate vs no-write allocate", marks: 2 },
    { criterion: "(c) Compulsory, capacity, conflict; associativity reduces conflict misses", marks: 2 }
  ],
  hintSteps: ["What part of the address does the TLB translate, and what passes straight through?", "When does a write-back cache finally update memory?"],
  walkthroughSteps: [
    "Define virtual memory, pages and the page table.",
    "Draw the TLB lookup with its hit and miss paths.",
    "Compare the write policies and the write-miss policies.",
    "Name the three Cs and connect associativity to conflict misses."
  ],
  references: ["A5, Problem 3", "A4, Problems 4–5", "Topic 4 class notes, write-through, write-back, write allocate", "Topic 4 class notes, cache miss types"],
  tags: ["memory", "virtual-memory"]
};

const b6: Question = {
  id: "ca-mlb-b6",
  type: "free",
  difficulty: "hard",
  homeworkFormat: "multi-step",
  points: B_POINTS,
  prompt: md(
    "**B6.** **a)** For the following code, show the progress of **Tomasulo's Algorithm** by providing the 3 table contents after each clock cycle **for the first 3 CC only**. Assume fld takes **1 CC** and fadd.d takes **2 CC** for execution, and writing in reservation stations takes **1 CC**.",
    "",
    "```asm",
    "fld    f8, 24(x6)",
    "fadd.d f2, f8, f10",
    "fsd    f2, 40(x6)",
    "```",
    "",
    "**b)** How does **hardware-based speculation** extend Tomasulo's algorithm? Name the four fields of a reorder buffer entry and the extra step an instruction goes through."
  ),
  sampleAnswer: md(
    "**a)**",
    "",
    "**After CC 1** — fld issues to Load1.",
    "",
    "| Instruction | Issue | Execute | Write result |",
    "|---|---|---|---|",
    "| fld f8, 24(x6) | ✓ | | |",
    "| fadd.d f2, f8, f10 | | | |",
    "| fsd f2, 40(x6) | | | |",
    "",
    tomasuloTable([
      ["Load1", "yes", "fld", "Regs[x6]", "", "", "", "24"],
      idle("Load2"), idle("Store1"), idle("Store2"), idle("Add1"), idle("Add2"), idle("Add3"), idle("Mult1"), idle("Mult2")
    ]),
    "",
    "Register status: **f8 = Load1**.",
    "",
    "**After CC 2** — fld computes its address; fadd.d issues to Add1, with f10's value but waiting on Load1 for f8.",
    "",
    "| Instruction | Issue | Execute | Write result |",
    "|---|---|---|---|",
    "| fld f8, 24(x6) | ✓ | ✓ | |",
    "| fadd.d f2, f8, f10 | ✓ | | |",
    "| fsd f2, 40(x6) | | | |",
    "",
    tomasuloTable([
      ["Load1", "yes", "fld", "", "", "", "", "24 + Regs[x6]"],
      idle("Load2"), idle("Store1"), idle("Store2"),
      ["Add1", "yes", "fadd.d", "", "Regs[f10]", "Load1", "", ""],
      idle("Add2"), idle("Add3"), idle("Mult1"), idle("Mult2")
    ]),
    "",
    "Register status: **f2 = Add1, f8 = Load1**.",
    "",
    "**After CC 3** — fld writes on the CDB: Add1 captures f8 and Load1 frees; fsd issues to Store1, waiting on Add1 for f2.",
    "",
    "| Instruction | Issue | Execute | Write result |",
    "|---|---|---|---|",
    "| fld f8, 24(x6) | ✓ | ✓ | ✓ |",
    "| fadd.d f2, f8, f10 | ✓ | | |",
    "| fsd f2, 40(x6) | ✓ | | |",
    "",
    tomasuloTable([
      idle("Load1"), idle("Load2"),
      ["Store1", "yes", "fsd", "Regs[x6]", "", "", "Add1", "40"],
      idle("Store2"),
      ["Add1", "yes", "fadd.d", "Mem[24 + Regs[x6]]", "Regs[f10]", "", "", ""],
      idle("Add2"), idle("Add3"), idle("Mult1"), idle("Mult2")
    ]),
    "",
    "Register status: **f2 = Add1**. (fadd.d then executes in CC 4–5 and writes in CC 6.)",
    "",
    "**b)** **Hardware-based speculation** executes instructions along the predicted path before branches resolve, but lets them update registers or memory only when they are no longer speculative. A **reorder buffer (ROB)** holds each result between completion and commit; its entries have four fields: **instruction type** (branch, store or register operation), **destination** (register number or memory address), **value**, and **ready** (has it finished executing?). The steps become **issue → execute → write result → commit**: an instruction commits when it reaches the head of the ROB, in program order; if a mispredicted branch reaches the head, every entry after it is discarded. Reservation stations now take their operands from the ROB instead of the functional units."
  ),
  explanation: "CC1 fld issues; CC2 fld executes and fadd.d issues waiting on Load1; CC3 the CDB delivers f8 and fsd issues waiting on Add1. Speculation adds a ROB (type, destination, value, ready) and an in-order commit step.",
  rubric: [
    { criterion: "Instruction status for all three cycles", marks: 2 },
    { criterion: "CC1 and CC2 reservation stations and register status", marks: 2 },
    { criterion: "CC3: CDB write to Add1, Load1 freed, Store1 waiting on Add1 with A = 40", marks: 2 },
    { criterion: "(b) Speculation executes predicted-path instructions and commits only non-speculative results", marks: 1 },
    { criterion: "(b) The four ROB fields", marks: 2 },
    { criterion: "(b) The commit step, in order, with discard on misprediction", marks: 1 }
  ],
  hintSteps: ["The same three steps as before: issue in order, execute when ready, write on the CDB.", "What stops a speculative result from changing the register file too early?"],
  walkthroughSteps: [
    "CC1: issue fld; f8 → Load1.",
    "CC2: fld computes its address; issue fadd.d with Vk = Regs[f10], Qj = Load1.",
    "CC3: CDB broadcast to Add1; issue fsd waiting on Add1.",
    "Describe the ROB fields and the commit step."
  ],
  references: ["Final exam 2024S, B6", "Final exam 2025F, B6", "Topic 5 slides, Tomasulo's algorithm and the reorder buffer"],
  tags: ["tomasulo", "speculation"]
};

export const mastersLevelExamVersionBQuestions: Question[] = [a1, a2, a3, a4, a5, a6, b1, b2, b3, b4, b5, b6];

export const mastersLevelExamVersionB: QuizSet = {
  id: "ca-masters-level-exam-b",
  courseId: "computer-architecture",
  title: "Masters Level Exam — Version B",
  description:
    "A second full paper in the final's format — Section A (3 marks each) and Section B (4 marks each) — with each slot filled by the other variant the past papers have used there: Flynn's taxonomy, average CPI with an FP mix, a while loop, branch encoding with label addresses and machine code to assembly, two-level AMAT and static branch prediction, a two-pointer unrolling, EX vs MEM hazard types with reordering, nested calls, 2-word blocks with LRU vs FIFO, dependences in a DPFP loop, virtual memory and write policies, and Tomasulo with the reorder buffer. Sit it after the Masters Level Exam: between the two, every recurring question type is covered.",
  difficulty: "Advanced",
  estMinutes: 120,
  timerDefaultMinutes: 120,
  mode: "exam",
  isExamSimulation: false,
  fixedOrder: true,
  questionCountTarget: 12,
  tags: ["final-exam", "masters-level", "real-format"],
  questions: mastersLevelExamVersionBQuestions
};
