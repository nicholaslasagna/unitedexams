import type { Question, QuizSet } from "@/lib/types";

/**
 * "Masters Level Exam": the CS 5375 final as the professor sets it.
 *
 * The Spring 2024 and Fall 2025 finals share one blueprint, and each slot
 * here is that slot's question with new numbers:
 *
 *   Section A (3 marks each)            Section B (4 marks each)
 *   A1 ISA, single-cycle vs pipeline     B1 forwarding paths, stall vs forwarding timing
 *   A2 die yield/cost + cache-miss CPI   B2 two C functions with procedure call and stack
 *   A3 C loop to RISC-V                  B3 cache mapping: DM, 2-way, 4-way, LRU
 *   A4 assembly <-> machine code         B4 basic blocks and the four dependence types
 *   A5 AMAT + 2-bit branch predictor     B5 vector code: RV64G vs RV64V
 *   A6 loop unrolling x4                 B6 Tomasulo tables for the first 3 clock cycles
 *
 * Every worked answer follows the class's own conventions, read from the
 * class notes: the stall method costs 2 stalls at distance 1 (registers are
 * written in the first half of WB and read in the second half of ID); the
 * forwarding paths are named as in class — Path A (MEM/WB to ALU), Path B
 * (EX/MEM to ALU), Path C (MEM/WB to data memory); CPI = (CC - 4) / N; memory
 * accesses per instruction count the instruction fetch; the cache tables drop
 * the 2-bit byte offset and fill the lowest free way first; loop unrolling is
 * written in the class's three steps.
 *
 * The test file re-derives every number: it encodes and decodes the machine
 * code, runs the assembly answers on a small RISC-V interpreter against the
 * C, simulates the pipeline and the caches, and recomputes the yield, CPI and
 * dependences.
 */

const md = (...lines: string[]) => lines.join("\n");

const A_POINTS = 3;
const B_POINTS = 4;

// ── Section A ────────────────────────────────────────────────────────────────

const a1: Question = {
  id: "ca-mle-a1",
  type: "free",
  difficulty: "easy",
  homeworkFormat: "multi-step",
  points: A_POINTS,
  prompt: md(
    "**Section A — answer any FIVE of A1–A6 (3 marks each).**",
    "",
    "**A1.** **a)** What is an ISA? What are the 2 categories of ISA? Write 3 differences between them.",
    "",
    "**b)** What is a single cycle microprocessor? What is a 5-stage pipeline microprocessor? What are the key advantages of a pipeline microprocessor compared to a single cycle microprocessor?",
    "",
    "**c)** What are the different stages of a 5-stage microprocessor in terms of functionality? Briefly explain each stage."
  ),
  sampleAnswer: md(
    "**a)** The **Instruction Set Architecture (ISA)** is the boundary between software and hardware: the instructions, registers, data types, memory addressing and addressing modes, and instruction encoding that a programmer or compiler sees. The two categories are **CISC** (complex instruction set computer, e.g. x86) and **RISC** (reduced instruction set computer, e.g. RISC-V, ARM).",
    "",
    "| CISC | RISC |",
    "|---|---|",
    "| Many complex instructions; one instruction can do a lot | Few simple instructions |",
    "| Variable-length encoding (x86: 1–15 bytes) | Fixed-length encoding (RISC-V: 32 bits) |",
    "| Arithmetic can operate on memory (register-memory) | Load-store: only loads and stores touch memory |",
    "| Many addressing modes | Few addressing modes (register, immediate, displacement) |",
    "| Often several cycles per instruction, harder to pipeline | Designed for about one cycle per instruction and easy pipelining |",
    "",
    "**b)** A **single cycle** processor executes every instruction completely in one long clock cycle, so the clock period must fit the slowest instruction (the load). A **5-stage pipeline** processor splits execution into IF, ID, EX, MEM and WB with pipeline registers between them, and overlaps five instructions — one in each stage. Advantages of the pipeline: (1) **higher throughput** — ideally one instruction completes every cycle (ideal CPI = 1); (2) a **shorter clock period**, set by the slowest stage instead of the slowest instruction, so a higher clock rate; (3) **better hardware utilization**, since every stage's hardware is busy every cycle. Example from class: a 0.5 GHz single cycle processor (2 ns) against a 0.6 ns pipeline gives a speedup of 2/0.6 ≈ 3.3.",
    "",
    "**c)**",
    "",
    "1. **IF — Instruction Fetch:** read the instruction at PC from instruction memory; PC = PC + 4.",
    "2. **ID — Instruction Decode:** decode the opcode, read the source registers from the register file, sign-extend the immediate.",
    "3. **EX — Execute:** the ALU performs the operation, or computes the memory address (base + offset), or evaluates the branch condition and target.",
    "4. **MEM — Memory access:** loads read data memory; stores write it.",
    "5. **WB — Write Back:** write the ALU result or the loaded value into the destination register."
  ),
  explanation:
    "ISA with CISC vs RISC, single cycle vs pipeline with three advantages, and the five stages — the A1 every final opens with, in one of these combinations.",
  rubric: [
    { criterion: "Defines the ISA as the software–hardware interface (instructions, registers, addressing, encoding)", marks: 1 },
    { criterion: "Names CISC and RISC with an example of each", marks: 1 },
    { criterion: "Gives three correct CISC/RISC differences", marks: 2 },
    { criterion: "Defines single cycle (one long cycle per instruction) and 5-stage pipeline (overlapped stages)", marks: 2 },
    { criterion: "Gives pipeline advantages: throughput / ideal CPI 1, shorter clock period, hardware utilization", marks: 2 },
    { criterion: "Names IF, ID, EX, MEM, WB and says what each does", marks: 2 }
  ],
  hintSteps: [
    "CISC and RISC differ in instruction count, encoding length, memory operands and addressing modes.",
    "What limits the clock period of a single cycle processor?"
  ],
  walkthroughSteps: [
    "Define the ISA and name its two categories.",
    "Compare CISC and RISC on three points.",
    "Contrast one long cycle per instruction with five overlapped stages, and list the advantages.",
    "Walk an instruction through IF, ID, EX, MEM and WB."
  ],
  references: ["Final exam 2024S, A1", "Final exam 2025F, A1", "Topic 1 slides, ISA", "Topic 3 class notes, single cycle vs pipeline"],
  tags: ["isa", "pipeline"]
};

const a2: Question = {
  id: "ca-mle-a2",
  type: "free",
  difficulty: "med",
  homeworkFormat: "calc",
  points: A_POINTS,
  prompt: md(
    "**A2.** **a)** A microprocessor fabrication facility provides: wafer diameter **20 cm**, die size **1.0 cm × 1.5 cm**, defects per unit area **0.03 per cm²**, process-complexity factor **N = 8**, and cost per wafer **$20**. Determine (i) the number of dies per wafer, (ii) the die yield, and (iii) the cost per die.",
    "",
    "**b)** A processor has a CPI of **1.5** when there is no cache miss. Among the instructions, **25%** are data memory access types. If the miss penalty is **100** clock cycles and the miss rate is **2%**, determine how fast the processor would be if there were no cache miss."
  ),
  sampleAnswer: md(
    "**a)** Die area = 1.0 × 1.5 = **1.5 cm²**; wafer diameter d = 20 cm.",
    "",
    "(i) Dies per wafer = π(d/2)² / die area − πd / √(2 × die area)",
    "= π(10)² / 1.5 − π(20) / √3",
    "= 209.44 − 36.28 = 173.16 → **173 dies**",
    "",
    "(ii) Bose-Einstein formula, as in class:",
    "Die yield = dies per wafer / (1 + defects per unit area × die area)^N",
    "= 173 / (1 + 0.03 × 1.5)^8 = 173 / (1.045)^8 = 173 / 1.4221 ≈ **121.7, so about 121 good dies** (a yield of 1/1.4221 ≈ 70.3%).",
    "",
    "(iii) Cost per die = cost of wafer / good dies = $20 / 121.7 ≈ **$0.164 (about 16.4¢)**. (Using 121 whole dies gives $0.165.)",
    "",
    "**b)** Memory accesses per instruction (MAPI) count the instruction fetch: MAPI = 1.0 + 0.25 = **1.25**.",
    "",
    "Execution time = (IC × CPI + IC × MAPI × MR × MP) × Tclk",
    "",
    "- Ideal (MR = 0): IC × 1.5 × Tclk",
    "- Actual: IC × (1.5 + 1.25 × 0.02 × 100) × Tclk = IC × (1.5 + 2.5) × Tclk = **4.0 × IC × Tclk**",
    "",
    "Speedup with no cache miss = 4.0 / 1.5 ≈ **2.67 times faster**."
  ),
  explanation:
    "173 dies per wafer, about 121.7 good dies, about $0.164 per die; with no misses the processor is 4.0 / 1.5 ≈ 2.67 times faster. The common slip in (b) is MAPI = 0.25 — the class counts the instruction fetch, so MAPI = 1.25.",
  rubric: [
    { criterion: "Die area 1.5 cm² and the dies-per-wafer formula with both terms", marks: 1 },
    { criterion: "Dies per wafer ≈ **173**", marks: 1 },
    { criterion: "Bose-Einstein yield with N = 8: (1.045)^8 ≈ 1.422", marks: 1 },
    { criterion: "About **121–122** good dies (or 70.3% yield)", marks: 1 },
    { criterion: "Cost per die ≈ **$0.164–0.165**", marks: 1 },
    { criterion: "Uses execution time = (IC × CPI + IC × MAPI × MR × MP) × Tclk", marks: 1 },
    { criterion: "MAPI = **1.25** (instruction fetch + 25% data)", marks: 2 },
    { criterion: "Actual CPI = **4.0** and the processor is **2.67×** faster with no miss", marks: 2 }
  ],
  hintSteps: [
    "Dies per wafer subtracts the partial dies around the edge: πd / √(2 × die area).",
    "How many memory accesses does every instruction make, before counting loads and stores?"
  ],
  walkthroughSteps: [
    "Area 1.5 cm²; dies per wafer = 209.44 − 36.28 ≈ 173.",
    "Good dies = 173 / 1.045^8 ≈ 121.7; cost per die = 20 / 121.7 ≈ $0.164.",
    "MAPI = 1 + 0.25 = 1.25; memory stall CPI = 1.25 × 0.02 × 100 = 2.5.",
    "Actual CPI 4.0 against ideal 1.5: 2.67 times faster without misses."
  ],
  references: ["Final exam 2025F, A2", "MT exam 2025F, Q1", "A4, Problem 4c", "Topic 1 class notes, dies per wafer, die yield, cost of die", "Topic 4 class notes, execution time with misses"],
  tags: ["performance", "cost-yield", "cache"]
};

const a3: Question = {
  id: "ca-mle-a3",
  type: "free",
  difficulty: "med",
  homeworkFormat: "multi-step",
  points: A_POINTS,
  prompt: md(
    "**A3.** Convert the following C code to RISC-V assembly code. Assume **i** needs to be stored in **a0**, **a** is already stored in **s0**, and the base address of the **A** array is **0x2B7C_E9F4**, which needs to be stored in **s2**. Do not use pseudo-instructions.",
    "",
    "```c",
    "for (i = 0; i <= 9; i++) {",
    "    A[2*i + 1] = A[i] + a;",
    "}",
    "```"
  ),
  sampleAnswer: md(
    "Mapping: i → a0, a → s0, base of A → s2. Words are 4 bytes, so A[i] is at s2 + 4i and A[2i + 1] at s2 + 8i + 4.",
    "",
    "**Loading the base address.** The low 12 bits are 0x9F4, which has its top bit set, so **addi sign-extends it to 0x9F4 − 0x1000 = −1548**. To compensate, lui must load the upper 20 bits **plus one**: 0x2B7CE + 1 = **0x2B7CF**. Check: 0x2B7C_F000 − 1548 = 0x2B7C_E9F4. (Writing lui s2, 0x2B7CE then addi s2, s2, 0x9F4 would give 0x2B7B_E9F4 — wrong by 0x1000.)",
    "",
    "```asm",
    "        lui  s2, 0x2B7CF        # s2 = 0x2B7C_F000",
    "        addi s2, s2, -1548      # s2 = 0x2B7C_E9F4",
    "        addi a0, zero, 0        # i = 0",
    "        addi t0, zero, 9        # loop bound",
    "loop:   blt  t0, a0, exit       # exit when i > 9",
    "        slli t1, a0, 2          # t1 = 4*i",
    "        add  t1, s2, t1         # t1 = &A[i]",
    "        lw   t2, 0(t1)          # t2 = A[i]",
    "        add  t2, t2, s0         # t2 = A[i] + a",
    "        slli t3, a0, 3          # t3 = 8*i = 4*(2*i)",
    "        add  t3, s2, t3         # t3 = &A[2*i]",
    "        sw   t2, 4(t3)          # A[2*i + 1] = A[i] + a",
    "        addi a0, a0, 1          # i++",
    "        beq  zero, zero, loop   # unconditional branch back",
    "exit:",
    "```"
  ),
  explanation:
    "The loop and address arithmetic are standard; the mark that separates answers is loading 0x2B7C_E9F4: because 0x9F4 ≥ 0x800, lui takes 0x2B7CF and addi takes −1548.",
  rubric: [
    { criterion: "Loads the base address with **lui s2, 0x2B7CF** and **addi s2, s2, −1548** (handles the sign of the low 12 bits)", marks: 2 },
    { criterion: "Initializes i = 0 and the loop bound", marks: 1 },
    { criterion: "Correct loop test: exits when i > 9 (i ≤ 9 runs ten times)", marks: 2 },
    { criterion: "Address of A[i] = s2 + 4i using slli by 2", marks: 1 },
    { criterion: "Loads A[i] and adds a", marks: 1 },
    { criterion: "Address of A[2i + 1] = s2 + 8i + 4 (slli by 3, offset 4)", marks: 2 },
    { criterion: "Increments i and branches back without pseudo-instructions", marks: 1 }
  ],
  hintSteps: [
    "addi sign-extends its 12-bit immediate. What does 0x9F4 become?",
    "A[2*i + 1] is 2*i + 1 words from the base: 8i + 4 bytes."
  ],
  walkthroughSteps: [
    "Split 0x2B7C_E9F4: low 12 bits 0x9F4 = −1548 as a signed immediate, so lui gets 0x2B7CE + 1.",
    "Set i = 0 and t0 = 9; test i > 9 at the top of the loop.",
    "Compute &A[i] with slli 2, load, add a.",
    "Compute &A[2i] with slli 3 and store at offset 4; i++ and branch back."
  ],
  references: ["Final exam 2025F, A3", "Final exam 2024S, A2", "A2, Problem 2", "Topic 2 class notes, lui and addi"],
  tags: ["assembly"]
};

const a4: Question = {
  id: "ca-mle-a4",
  type: "free",
  difficulty: "med",
  homeworkFormat: "calc",
  points: A_POINTS,
  prompt: md(
    "**A4.** **a)** Convert the following RISC-V assembly code to machine code (hex):",
    "",
    "```asm",
    "sw s3, -52(sp)",
    "```",
    "",
    "**b)** Translate the following machine code (hex) to RISC-V assembly code:",
    "",
    "**0x41F5_DAB3**"
  ),
  sampleAnswer: md(
    "**a)** sw is **S-type**: imm[11:5] | rs2 | rs1 | funct3 | imm[4:0] | opcode.",
    "",
    "- opcode = 0x23 = 0100011, funct3 = 010",
    "- rs2 = s3 = x19 = 10011 (the register stored); rs1 = sp = x2 = 00010 (the base)",
    "- imm = −52: 52 = 0000 0011 0100 → two's complement **1111 1100 1100**",
    "- imm[11:5] = 1111110, imm[4:0] = 01100",
    "",
    "| imm[11:5] | rs2 | rs1 | funct3 | imm[4:0] | opcode |",
    "|---|---|---|---|---|---|",
    "| 1111110 | 10011 | 00010 | 010 | 01100 | 0100011 |",
    "",
    "1111 1101 0011 0001 0010 0110 0010 0011 = **0xFD31_2623**",
    "",
    "**b)** 0x41F5_DAB3 = 0100 0001 1111 0101 1101 1010 1011 0011",
    "",
    "| funct7 | rs2 | rs1 | funct3 | rd | opcode |",
    "|---|---|---|---|---|---|",
    "| 0100000 | 11111 | 01011 | 101 | 10101 | 0110011 |",
    "",
    "- opcode 0110011 = 0x33 → **R-type**",
    "- funct3 = 101 with funct7 = 0100000 (0x20) → **sra** (funct7 = 0 would be srl)",
    "- rd = 10101 = x21 = **s5**; rs1 = 01011 = x11 = **a1**; rs2 = 11111 = x31 = **t6**",
    "",
    "**sra s5, a1, t6**"
  ),
  explanation: "sw s3, −52(sp) = 0xFD31_2623; 0x41F5_DAB3 = sra s5, a1, t6.",
  rubric: [
    { criterion: "(a) Identifies S-type and the opcode 0100011, funct3 010", marks: 1 },
    { criterion: "(a) rs2 = s3 = x19 and rs1 = sp = x2 (not swapped)", marks: 1 },
    { criterion: "(a) −52 in 12-bit two's complement, split into imm[11:5] and imm[4:0]", marks: 2 },
    { criterion: "(a) **0xFD31_2623**", marks: 1 },
    { criterion: "(b) Splits the binary into R-type fields", marks: 2 },
    { criterion: "(b) funct3 101 with funct7 0x20 is **sra**", marks: 1 },
    { criterion: "(b) Registers s5, a1, t6 in the right order: **sra s5, a1, t6**", marks: 2 }
  ],
  hintSteps: [
    "In a store, rs2 is the register being stored and rs1 is the base.",
    "funct3 101 is a shift right; funct7 tells arithmetic from logical."
  ],
  walkthroughSteps: [
    "Write −52 as 1111 1100 1100 and split it 7 + 5 bits around the register fields.",
    "Assemble the 32 bits and group into hex: 0xFD31_2623.",
    "For (b), expand the hex to binary and cut it into R-type fields.",
    "Look up opcode, funct3 and funct7, then name the registers: sra s5, a1, t6."
  ],
  references: ["Final exam 2025F, A4", "Final exam 2024S, A3–A4", "MT exam 2025S, A3–A4", "Topic 2 class notes, encoding steps 1–5"],
  tags: ["machine-code"]
};

const a5: Question = {
  id: "ca-mle-a5",
  type: "free",
  difficulty: "med",
  homeworkFormat: "multi-step",
  points: A_POINTS,
  prompt: md(
    "**A5.** **a)** Define Hit Rate (HR), Miss Rate (MR), Hit Time and Miss Penalty (MP). For a cache memory, if the hit time is **1 Clock Cycle (CC)**, the miss rate is **0.04**, and the miss penalty is **30 CC**, determine the average memory access time (AMAT).",
    "",
    "**b)** What is the 2-bit dynamic prediction method to resolve control hazards? Explain with a state diagram."
  ),
  sampleAnswer: md(
    "**a)**",
    "",
    "- **Hit Rate** = number of hits / total access requests — the fraction of accesses found in that level.",
    "- **Miss Rate** = number of misses / total access requests = 1 − HR.",
    "- **Hit Time** = the time (in CC) to access the upper level, including deciding hit or miss — 1 CC for the cache.",
    "- **Miss Penalty** = the time to replace a block in the upper level with the corresponding block from the lower level and deliver it.",
    "",
    "AMAT = Hit time + Miss rate × Miss penalty = 1 + 0.04 × 30 = 1 + 1.2 = **2.2 CC**",
    "",
    "**b)** A dynamic predictor uses the branch's own history at run time. The **2-bit** scheme keeps a 2-bit counter per branch, so a prediction must be wrong **twice in a row** before it flips — one unusual outcome (such as a loop exit) does not change it.",
    "",
    "Draw four circles in a row — **11 Predict taken, 10 Predict taken, 01 Predict not taken, 00 Predict not taken** — and connect them with these arrows (T = taken, NT = not taken):",
    "",
    "```text",
    "11 --T-->  11   (self loop)      11 --NT--> 10",
    "10 --T-->  11                    10 --NT--> 00",
    "01 --T-->  11                    01 --NT--> 00",
    "00 --T-->  01                    00 --NT--> 00   (self loop)",
    "```",
    "",
    "| State | Prediction | Taken → | Not taken → |",
    "|---|---|---|---|",
    "| 11 | Predict taken (strong) | 11 | 10 |",
    "| 10 | Predict taken (weak) | 11 | 00 |",
    "| 01 | Predict not taken (weak) | 11 | 00 |",
    "| 00 | Predict not taken (strong) | 01 | 00 |",
    "",
    "States 11 and 10 predict taken; 01 and 00 predict not taken. From either taken state, two not-taken outcomes in a row are needed before the prediction becomes not taken, and vice versa. (The class's static methods, for comparison, are stall, predict not taken and predict taken; the dynamic methods are the 1-bit and 2-bit predictors.)"
  ),
  explanation: "AMAT = 1 + 0.04 × 30 = 2.2 CC. The 2-bit predictor needs two consecutive mispredictions to change its prediction.",
  rubric: [
    { criterion: "Correct definitions of HR, MR (= 1 − HR), hit time and miss penalty", marks: 2 },
    { criterion: "AMAT = hit time + MR × MP", marks: 1 },
    { criterion: "AMAT = **2.2 CC**", marks: 2 },
    { criterion: "Explains the dynamic 2-bit idea: two wrong predictions in a row to change", marks: 2 },
    { criterion: "Draws four states (two predict taken, two predict not taken) with taken and not-taken transitions", marks: 3 }
  ],
  hintSteps: ["AMAT adds the expected miss cost to every access.", "What should one loop-exit misprediction do to a branch that is almost always taken?"],
  walkthroughSteps: [
    "Define HR, MR, hit time and MP.",
    "AMAT = 1 + 0.04 × 30 = 2.2 CC.",
    "Describe the 2-bit counter's purpose.",
    "Draw the four states with their taken and not-taken arrows."
  ],
  references: ["Final exam 2025F, A5", "Final exam 2024S, A5 and B1c", "A4, Problems 3c and 4a", "Topic 3 class notes, 2-bit FSM", "Topic 3 slides, Figure C.15"],
  tags: ["cache", "branch-prediction"]
};

const a6: Question = {
  id: "ca-mle-a6",
  type: "free",
  difficulty: "hard",
  homeworkFormat: "multi-step",
  points: A_POINTS,
  prompt: md(
    "**A6.** Unroll the following loop **4 times** and optimize for the least number of stalls using rearranging and renaming. All floating point numbers are double precision (DPFP).",
    "",
    "```asm",
    "loop: fld    f0, 0(x10)",
    "      fmul.d f2, f0, f6",
    "      fadd.d f4, f2, f8",
    "      fsd    f4, 0(x10)",
    "      addi   x10, x10, -8",
    "      bne    x10, x11, loop",
    "```"
  ),
  sampleAnswer: md(
    "**Step 1 — the original loop** handles one element: x10 moves down by 8 bytes (one DPFP) per iteration; f6 and f8 are loop constants.",
    "",
    "**Step 2 — unroll 4 times with register renaming.** Copy the body four times, drop the three intermediate addi/bne pairs, adjust the offsets to 0, −8, −16, −24, and decrement by 32 once. Give every copy its own registers so the copies have no name (anti or output) dependences:",
    "",
    "```asm",
    "loop: fld    f0, 0(x10)",
    "      fmul.d f2, f0, f6",
    "      fadd.d f4, f2, f8",
    "      fsd    f4, 0(x10)",
    "      fld    f10, -8(x10)",
    "      fmul.d f12, f10, f6",
    "      fadd.d f14, f12, f8",
    "      fsd    f14, -8(x10)",
    "      fld    f16, -16(x10)",
    "      fmul.d f18, f16, f6",
    "      fadd.d f20, f18, f8",
    "      fsd    f20, -16(x10)",
    "      fld    f22, -24(x10)",
    "      fmul.d f24, f22, f6",
    "      fadd.d f26, f24, f8",
    "      fsd    f26, -24(x10)",
    "      addi   x10, x10, -32",
    "      bne    x10, x11, loop",
    "```",
    "",
    "**Step 3 — rearrange** so that each result is used as late as possible:",
    "",
    "```asm",
    "loop: fld    f0, 0(x10)",
    "      fld    f10, -8(x10)",
    "      fld    f16, -16(x10)",
    "      fld    f22, -24(x10)",
    "      fmul.d f2, f0, f6",
    "      fmul.d f12, f10, f6",
    "      fmul.d f18, f16, f6",
    "      fmul.d f24, f22, f6",
    "      fadd.d f4, f2, f8",
    "      fadd.d f14, f12, f8",
    "      fadd.d f20, f18, f8",
    "      fadd.d f26, f24, f8",
    "      fsd    f4, 0(x10)",
    "      fsd    f14, -8(x10)",
    "      fsd    f20, -16(x10)",
    "      fsd    f26, -24(x10)",
    "      addi   x10, x10, -32",
    "      bne    x10, x11, loop",
    "```",
    "",
    "**Stall count** with the textbook latencies (load → FP op 1 stall, FP op → FP op 3, FP op → store 2, integer op → branch 1): the original loop takes 6 instructions + 1 + 3 + 2 + 1 = **13 cycles per element**. In the scheduled loop every use is at least as far from its producer as the latency (each fmul is 4 instructions after its fld, each fadd 4 after its fmul, each fsd 4 after its fadd), so the only stall left is the one between addi and bne: **19 cycles for 4 elements, about 4.75 per element**. (Moving addi above the last fsd and changing that store to fsd f26, 8(x10) — x10 has already dropped by 32 — removes this last stall too: 18 cycles, 4.5 per element.)"
  ),
  explanation:
    "Unroll ×4 with offsets 0, −8, −16, −24 and one addi of −32; rename each copy's registers; group the four loads, four multiplies, four adds and four stores. The original loop takes 13 cycles per element, the scheduled one 19 cycles per 4 elements.",
  rubric: [
    { criterion: "Unrolls four copies with offsets 0, −8, −16, −24", marks: 2 },
    { criterion: "Removes the intermediate addi/bne and uses one **addi x10, x10, −32** and bne", marks: 2 },
    { criterion: "Renames registers so no two copies share a destination", marks: 2 },
    { criterion: "Rearranges: all fld, then fmul.d, then fadd.d, then fsd", marks: 2 },
    { criterion: "Explains why the stalls disappear (producers and consumers separated by the latencies)", marks: 2 }
  ],
  hintSteps: [
    "Which registers must stay the same in every copy (the loop constants)?",
    "After unrolling, the offset of copy k is −8k from the same x10."
  ],
  walkthroughSteps: [
    "Step 1: identify the per-element work and the loop overhead.",
    "Step 2: copy the body four times, adjust offsets, merge the overhead into addi −32, and rename registers.",
    "Step 3: schedule all loads, then multiplies, then adds, then stores.",
    "Check each producer–consumer distance against the latencies: no stalls in the body."
  ],
  references: ["Final exam 2025F, A6", "Final exam 2024S, A6", "A5, Problem 5", "Topic 5 class notes, loop unrolling steps 1–3", "Topic 5 slides, loop unrolling"],
  tags: ["ilp", "loop-unrolling"]
};

// ── Section B ────────────────────────────────────────────────────────────────

/** The B1 code segment; the test file simulates the pipeline on it. */
export const B1_CODE = ["addi x4, x2, 16", "lw x5, 0(x4)", "add x6, x5, x4", "sw x6, 8(x5)", "or x7, x6, x5"];

const b1: Question = {
  id: "ca-mle-b1",
  type: "free",
  difficulty: "hard",
  homeworkFormat: "multi-step",
  points: B_POINTS,
  prompt: md(
    "**Section B — answer any FIVE of B1–B6 (4 marks each).**",
    "",
    "**B1.** **a)** What is forwarding? What are the 3 forwarding paths in a RISC-V 5-stage pipeline processor?",
    "",
    "**b)** For the following code segment, identify the data dependencies and hazards. How many clock cycles are required for a RISC-V 5-stage pipeline processor with **no forwarding hardware** (use stalls)? Show with a clock cycle timing diagram.",
    "",
    "```asm",
    "I1: addi x4, x2, 16",
    "I2: lw   x5, 0(x4)",
    "I3: add  x6, x5, x4",
    "I4: sw   x6, 8(x5)",
    "I5: or   x7, x6, x5",
    "```",
    "",
    "**c)** For the same code segment, how many clock cycles are required with the forwarding paths (Path A, Path B and Path C) available? Show the timing diagram, and indicate the forwarding path used for each dependency."
  ),
  sampleAnswer: md(
    "**a)** **Forwarding (bypassing)** sends a result straight from the pipeline register where it is produced to the stage that needs it, instead of waiting for it to be written to the register file. A **pipeline interlock** detects the hazard at run time and activates the forwarding path (or inserts a stall when even forwarding is too late). The three paths, as named in class:",
    "",
    "- **Path A — MEM/WB → ALU input:** a result from two instructions back, or a loaded value (after one stall).",
    "- **Path B — EX/MEM → ALU input:** the ALU result of the immediately preceding instruction.",
    "- **Path C — MEM/WB → data memory input:** the value a store writes, produced by the instruction just before it.",
    "",
    "**b)** Dependencies (RAW): I1→I2 (x4), I1→I3 (x4), I2→I3 (x5), I2→I4 (x5), I2→I5 (x5), I3→I4 (x6), I3→I5 (x6).",
    "",
    "Hazards (consumer reads before the producer's WB, i.e. distance 1 or 2): **I1→I2, I1→I3, I2→I3, I2→I4, I3→I4, I3→I5**. I2→I5 is distance 3: I5's ID happens in the same cycle as I2's WB, and the register file is written in the first half and read in the second half, so it is not a hazard.",
    "",
    "Stall method — each distance-1 hazard costs 2 stalls; the distance-2 ones are covered by those stalls:",
    "",
    "| Instruction | IF | ID | EX | MEM | WB | Stalls |",
    "|---|---|---|---|---|---|---|",
    "| I1 addi x4, x2, 16 | 1 | 2 | 3 | 4 | 5 | 0 |",
    "| I2 lw x5, 0(x4) | 2 | 5 | 6 | 7 | 8 | 2 |",
    "| I3 add x6, x5, x4 | 5 | 8 | 9 | 10 | 11 | 2 |",
    "| I4 sw x6, 8(x5) | 8 | 11 | 12 | 13 | 14 | 2 |",
    "| I5 or x7, x6, x5 | 11 | 12 | 13 | 14 | 15 | 0 |",
    "",
    "The stalls sit between IF and ID: I2 waits for x4 (I1 writes it in CC5), I3 for x5 (CC8), I4 for x6 (CC11).",
    "",
    "**CC needed = 15**; penalty = 15 − 9 = **6 CC**; CPI = (15 − 4) / 5 = **2.2**.",
    "",
    "**c)** With forwarding only the load-use hazard (I2→I3) still needs **1 stall**:",
    "",
    "| Instruction | IF | ID | EX | MEM | WB | Stalls |",
    "|---|---|---|---|---|---|---|",
    "| I1 addi x4, x2, 16 | 1 | 2 | 3 | 4 | 5 | 0 |",
    "| I2 lw x5, 0(x4) | 2 | 3 | 4 | 5 | 6 | 0 |",
    "| I3 add x6, x5, x4 | 3 | 5 | 6 | 7 | 8 | 1 |",
    "| I4 sw x6, 8(x5) | 5 | 6 | 7 | 8 | 9 | 0 |",
    "| I5 or x7, x6, x5 | 6 | 7 | 8 | 9 | 10 | 0 |",
    "",
    "Forwarding used:",
    "",
    "- I2: x4 from I1: **Path B** (EX/MEM → ALU)",
    "- I3: x5 from I2: **Path A** (MEM/WB → ALU), after the 1 load-use stall; x4 is read from the register file (I1 wrote it in CC5)",
    "- I4: x6 from I3: **Path C** (MEM/WB → data memory); x5 is read from the register file (I2 wrote it in CC6)",
    "- I5: x6 from I3: **Path A** (MEM/WB → ALU)",
    "",
    "**CC needed = 10**; penalty = **1 CC**; CPI = (10 − 4) / 5 = **1.2**."
  ),
  explanation:
    "Stalls: 15 CC (three distance-1 hazards × 2 stalls). Forwarding: 10 CC — only the load-use hazard I2→I3 costs a stall; Path B serves I1→I2, Path A serves I2→I3 and I3→I5, Path C serves the store's data I3→I4.",
  rubric: [
    { criterion: "(a) Defines forwarding and names the three paths with source and destination", marks: 2 },
    { criterion: "(b) Lists the RAW dependencies and the six hazards; explains why I2→I5 is not one", marks: 2 },
    { criterion: "(b) Correct stall timing diagram", marks: 1 },
    { criterion: "(b) **15 CC** (penalty 6, CPI 2.2)", marks: 1 },
    { criterion: "(c) One load-use stall only, correct timing diagram", marks: 2 },
    { criterion: "(c) **10 CC** with the correct path for each dependency", marks: 2 }
  ],
  hintSteps: [
    "Stall method: a consumer's ID can share a cycle with the producer's WB, but not come before it.",
    "With forwarding, which dependency is still too late even with a bypass?"
  ],
  walkthroughSteps: [
    "Name the three paths: A (MEM/WB → ALU), B (EX/MEM → ALU), C (MEM/WB → DM).",
    "List RAW pairs; the hazards are those at distance 1 or 2.",
    "Stall method: 2 stalls for each distance-1 hazard (I1→I2, I2→I3, I3→I4): 9 + 6 = 15 CC.",
    "Forwarding: only lw → add needs a stall: 9 + 1 = 10 CC; label each bypass."
  ],
  references: ["Final exam 2025F, B1", "MT exam 2025F, Q5–Q6", "A3, Problems 6–7", "A4, Problems 1–2", "Topic 3 class notes, forwarding paths A, B, C and CPI = (CC − 4) / N"],
  tags: ["hazards", "forwarding", "pipeline"]
};

const b2: Question = {
  id: "ca-mle-b2",
  type: "free",
  difficulty: "hard",
  homeworkFormat: "multi-step",
  points: B_POINTS,
  prompt: md(
    "**B2.** Convert the following two C functions to RISC-V assembly code by properly utilizing the RISC-V procedure call and stack. Use **a0** and **a1** to pass the argument values to functions, and use **a0** for the return value. Do not use pseudo-instructions.",
    "",
    "```c",
    "int func1 (int a, int b) {",
    "    if ( func2(a, 2*b) > 0 )",
    "        return 1;",
    "    else if ( func2(b, 2*a) > 0 )",
    "        return 2;",
    "    else",
    "        return 0;",
    "}",
    "",
    "int func2 (int a, int b) {",
    "    return a - b;",
    "}",
    "```"
  ),
  sampleAnswer: md(
    "func1 calls func2, and each call overwrites a0 and ra — so func1 saves **ra** on the stack, and keeps a and b in the saved registers **s0** and **s1**, which it must also save and restore because they belong to its caller.",
    "",
    "```asm",
    "func2:  sub  a0, a0, a1         # return a - b",
    "        jalr zero, 0(ra)",
    "",
    "func1:  addi sp, sp, -12        # make room for ra, s0, s1",
    "        sw   ra, 8(sp)",
    "        sw   s0, 4(sp)",
    "        sw   s1, 0(sp)",
    "        addi s0, a0, 0          # s0 = a",
    "        addi s1, a1, 0          # s1 = b",
    "        slli a1, s1, 1          # a1 = 2*b  (a0 is still a)",
    "        jal  ra, func2          # a0 = func2(a, 2*b)",
    "        bge  zero, a0, elif     # if func2(...) <= 0, try the else-if",
    "        addi a0, zero, 1        # return 1",
    "        beq  zero, zero, exit",
    "elif:   addi a0, s1, 0          # a0 = b",
    "        slli a1, s0, 1          # a1 = 2*a",
    "        jal  ra, func2          # a0 = func2(b, 2*a)",
    "        bge  zero, a0, else     # if func2(...) <= 0, go to else",
    "        addi a0, zero, 2        # return 2",
    "        beq  zero, zero, exit",
    "else:   addi a0, zero, 0        # return 0",
    "exit:   lw   s1, 0(sp)          # restore in reverse",
    "        lw   s0, 4(sp)",
    "        lw   ra, 8(sp)",
    "        addi sp, sp, 12",
    "        jalr zero, 0(ra)        # return to the caller",
    "```",
    "",
    "Notes: \"> 0\" is tested as the opposite branch, bge zero, a0 (0 ≥ result, i.e. result ≤ 0). func2 is a leaf, so it needs no stack frame. (The ABI keeps sp 16-byte aligned, so addi sp, sp, −16 with the same offsets is also correct.)"
  ),
  explanation:
    "func1 must save ra (it makes calls) and use saved registers for a and b, which it saves and restores; func2 is a leaf returning a0 − a1.",
  rubric: [
    { criterion: "func2: sub a0, a0, a1 and jalr zero, 0(ra)", marks: 1 },
    { criterion: "func1 allocates a stack frame and saves **ra**", marks: 2 },
    { criterion: "Keeps a and b across the calls in saved registers that are themselves saved and restored", marks: 2 },
    { criterion: "First call passes (a, 2*b) in a0, a1 and uses jal ra, func2", marks: 1 },
    { criterion: "Second call passes (b, 2*a)", marks: 1 },
    { criterion: "Correct \"> 0\" tests and return values 1, 2, 0 in a0", marks: 2 },
    { criterion: "Restores registers, frees the stack and returns with jalr zero, 0(ra)", marks: 1 }
  ],
  hintSteps: [
    "What does jal ra, func2 do to the return address func1 needs at the end?",
    "After the first call, a0 holds func2's result — where are a and b now?"
  ],
  walkthroughSteps: [
    "Write the leaf func2: subtract and return.",
    "func1 prologue: allocate the frame, save ra, s0, s1, copy a and b into s0 and s1.",
    "Make each call with the right arguments and test the result with the opposite branch.",
    "Epilogue: restore registers, free the frame, return."
  ],
  references: ["Final exam 2025F, B2", "Final exam 2024S, B2", "MT exam 2025F, Q3", "A2, Problems 4–5", "Topic 2 class notes, func1/func2 and the stack"],
  tags: ["procedures"]
};

/** The B3 access sequence; the test file simulates the three caches on it. */
export const B3_ADDRESSES = [0x048, 0x0c8, 0x3c8, 0x0c8, 0x1d0, 0x064, 0x0c8, 0x248, 0x248, 0x3c8, 0x2c8, 0x148];

const b3: Question = {
  id: "ca-mle-b3",
  type: "free",
  difficulty: "hard",
  homeworkFormat: "multi-step",
  points: B_POINTS,
  prompt: md(
    "**B3.** For a system with **16 cache blocks** (i.e., locations) of **1-word block size**, the following **10-bit addresses** are accessed in sequence using load word (LW) instructions. Find Hit or Miss, cache index, tag, and way (if appropriate) for each instruction in a tabular format for (1) Direct Mapped (DM), (2) 2-way set associative, and (3) 4-way set associative mapping. Use the LRU replacement algorithm. Also determine HR and MR for each.",
    "",
    "Address access sequence: **0x048, 0x0C8, 0x3C8, 0x0C8, 0x1D0, 0x064, 0x0C8, 0x248, 0x248, 0x3C8, 0x2C8, 0x148**"
  ),
  sampleAnswer: md(
    "A word is 4 bytes, so the low **2 bits are the byte offset** and are not used. Field widths for 10-bit addresses:",
    "",
    "| Mapping | Sets | Index bits | Tag bits |",
    "|---|---|---|---|",
    "| DM | 16 | 4 | 4 |",
    "| 2-way | 8 | 3 | 5 |",
    "| 4-way | 4 | 2 | 6 |",
    "",
    "On a miss the block goes into the lowest free way; when the set is full, LRU replaces the way used longest ago.",
    "",
    "**(1) Direct mapped**",
    "",
    "| # | Address | Binary (tag index offset) | Index | Tag | H/M |",
    "|---|---|---|---|---|---|",
    "| 1 | 0x048 | 0001 0010 00 | 0010 | 0001 | Miss |",
    "| 2 | 0x0C8 | 0011 0010 00 | 0010 | 0011 | Miss |",
    "| 3 | 0x3C8 | 1111 0010 00 | 0010 | 1111 | Miss |",
    "| 4 | 0x0C8 | 0011 0010 00 | 0010 | 0011 | Miss |",
    "| 5 | 0x1D0 | 0111 0100 00 | 0100 | 0111 | Miss |",
    "| 6 | 0x064 | 0001 1001 00 | 1001 | 0001 | Miss |",
    "| 7 | 0x0C8 | 0011 0010 00 | 0010 | 0011 | Hit |",
    "| 8 | 0x248 | 1001 0010 00 | 0010 | 1001 | Miss |",
    "| 9 | 0x248 | 1001 0010 00 | 0010 | 1001 | Hit |",
    "| 10 | 0x3C8 | 1111 0010 00 | 0010 | 1111 | Miss |",
    "| 11 | 0x2C8 | 1011 0010 00 | 0010 | 1011 | Miss |",
    "| 12 | 0x148 | 0101 0010 00 | 0010 | 0101 | Miss |",
    "",
    "HR = 2/12 = **16.7%**, MR = 10/12 = **83.3%** — most addresses fight over index 0010.",
    "",
    "**(2) 2-way set associative**",
    "",
    "| # | Address | Index | Tag | Way | H/M |",
    "|---|---|---|---|---|---|",
    "| 1 | 0x048 | 010 | 00010 | 0 | Miss |",
    "| 2 | 0x0C8 | 010 | 00110 | 1 | Miss |",
    "| 3 | 0x3C8 | 010 | 11110 | 0 | Miss |",
    "| 4 | 0x0C8 | 010 | 00110 | 1 | Hit |",
    "| 5 | 0x1D0 | 100 | 01110 | 0 | Miss |",
    "| 6 | 0x064 | 001 | 00011 | 0 | Miss |",
    "| 7 | 0x0C8 | 010 | 00110 | 1 | Hit |",
    "| 8 | 0x248 | 010 | 10010 | 0 | Miss |",
    "| 9 | 0x248 | 010 | 10010 | 0 | Hit |",
    "| 10 | 0x3C8 | 010 | 11110 | 1 | Miss |",
    "| 11 | 0x2C8 | 010 | 10110 | 0 | Miss |",
    "| 12 | 0x148 | 010 | 01010 | 1 | Miss |",
    "",
    "HR = 3/12 = **25%**, MR = 9/12 = **75%**.",
    "",
    "**(3) 4-way set associative**",
    "",
    "| # | Address | Index | Tag | Way | H/M |",
    "|---|---|---|---|---|---|",
    "| 1 | 0x048 | 10 | 000100 | 0 | Miss |",
    "| 2 | 0x0C8 | 10 | 001100 | 1 | Miss |",
    "| 3 | 0x3C8 | 10 | 111100 | 2 | Miss |",
    "| 4 | 0x0C8 | 10 | 001100 | 1 | Hit |",
    "| 5 | 0x1D0 | 00 | 011101 | 0 | Miss |",
    "| 6 | 0x064 | 01 | 000110 | 0 | Miss |",
    "| 7 | 0x0C8 | 10 | 001100 | 1 | Hit |",
    "| 8 | 0x248 | 10 | 100100 | 3 | Miss |",
    "| 9 | 0x248 | 10 | 100100 | 3 | Hit |",
    "| 10 | 0x3C8 | 10 | 111100 | 2 | Hit |",
    "| 11 | 0x2C8 | 10 | 101100 | 0 | Miss |",
    "| 12 | 0x148 | 10 | 010100 | 1 | Miss |",
    "",
    "HR = 4/12 = **33.3%**, MR = 8/12 = **66.7%**. In access 11, set 10 is full: way 0 (0x048, last used at access 1) is the least recently used, so 0x2C8 replaces it; in access 12 the LRU way is way 1 (0x0C8, last used at access 7)."
  ),
  explanation:
    "DM: 2 hits of 12; 2-way: 3; 4-way: 4. More ways remove the conflict misses on the crowded index.",
  rubric: [
    { criterion: "Drops the 2-bit byte offset and uses the right index/tag widths for all three mappings", marks: 2 },
    { criterion: "DM table: index, tag and hit/miss for all 12 accesses", marks: 2 },
    { criterion: "2-way table with way numbers and LRU replacement", marks: 2 },
    { criterion: "4-way table with way numbers and LRU replacement (accesses 11 and 12)", marks: 2 },
    { criterion: "HR and MR: **2/12, 3/12, 4/12** hits", marks: 2 }
  ],
  hintSteps: [
    "16 blocks: DM has 16 sets, 2-way has 8, 4-way has 4. Index bits = log2(sets).",
    "Write each address in binary first: tag | index | 00."
  ],
  walkthroughSteps: [
    "Convert each address to 10-bit binary and drop the two offset bits.",
    "DM: index = 4 bits, tag = 4 bits; a block either matches its one location or replaces it.",
    "2-way: index 3 bits; fill way 0 then way 1; when full, evict the LRU way.",
    "4-way: index 2 bits; same rule over four ways; count hits for HR and MR."
  ],
  references: ["Final exam 2025F, B3", "Final exam 2024S, B5", "A5, Problems 1–2", "A4, Problem 5b", "Topic 4 class notes, DM / 2-way / 4-way worksheets"],
  tags: ["cache-mapping"]
};

/** The B4 assembly, one instruction per line, as the test file reads it. */
export const B4_CODE = [
  "addi a0, zero, 0",
  "addi t0, zero, 50",
  "slli t1, a0, 2",
  "add t2, s0, t1",
  "lw t3, 0(t2)",
  "add t3, t3, s2",
  "add t4, s1, t1",
  "sw t3, 0(t4)",
  "addi a0, a0, 1",
  "bge t0, a0, loop"
];

const b4: Question = {
  id: "ca-mle-b4",
  type: "free",
  difficulty: "hard",
  homeworkFormat: "multi-step",
  points: B_POINTS,
  prompt: md(
    "**B4.** **a)** What is a basic block?",
    "",
    "**b)** Convert the following C code to assembly code. Then find out (1) basic blocks, (2) data dependence, (3) anti-dependence, (4) output dependence, and (5) control dependence.",
    "",
    "```c",
    "for (i = 0; i <= 50; i++) {",
    "    y[i] = x[i] + a;",
    "}",
    "```",
    "",
    "Note: x and y are integer arrays. Use **s0** and **s1** for the base addresses of x and y, **s2** for a, and **a0** for i. For the rest of the registers, use temporary registers (t) only."
  ),
  sampleAnswer: md(
    "**a)** A **basic block** is a straight-line code sequence with no branch in except at the entry and no branch out except at the exit. Its typical size is only 3–6 instructions, which is why ILP has to look across branches.",
    "",
    "**b)**",
    "",
    "```asm",
    "I1:       addi a0, zero, 0     # i = 0",
    "I2:       addi t0, zero, 50    # bound",
    "I3: loop: slli t1, a0, 2       # t1 = 4*i",
    "I4:       add  t2, s0, t1      # &x[i]",
    "I5:       lw   t3, 0(t2)       # t3 = x[i]",
    "I6:       add  t3, t3, s2      # t3 = x[i] + a",
    "I7:       add  t4, s1, t1      # &y[i]",
    "I8:       sw   t3, 0(t4)       # y[i] = t3",
    "I9:       addi a0, a0, 1       # i++",
    "I10:      bge  t0, a0, loop    # loop while i <= 50",
    "```",
    "",
    "(1) **Basic blocks:** BB1 = I1–I2; BB2 = I3–I10 (the loop body: entered only at the label, left only at the branch).",
    "",
    "(2) **Data dependence (RAW)** — I_i produces a value that I_j reads:",
    "I1 →a0→ I3, I1 →a0→ I9, I2 →t0→ I10, I3 →t1→ I4, I3 →t1→ I7, I4 →t2→ I5, I5 →t3→ I6, I6 →t3→ I8, I7 →t4→ I8, I9 →a0→ I10.",
    "",
    "(3) **Anti-dependence (WAR)** — I_j writes a register I_i reads: **I3 →a0→ I9** (slli reads i before addi overwrites it).",
    "",
    "(4) **Output dependence (WAW)** — both write the same register: **I1 →a0→ I9** and **I5 →t3→ I6**.",
    "",
    "(5) **Control dependence:** the branch **I10 (bge)** decides whether the loop body I3–I9 executes again, so those instructions are control dependent on it and cannot be moved across it.",
    "",
    "Across iterations there are also loop-carried dependences on i: I9 → I3, I9 → I9 (RAW) — these are what unrolling and renaming work around."
  ),
  explanation:
    "Two basic blocks (setup and loop body); ten RAW pairs; one WAR (a0, I3→I9); two WAW (a0, I1→I9 and t3, I5→I6); the body is control dependent on the bge.",
  rubric: [
    { criterion: "(a) Correct definition of a basic block", marks: 1 },
    { criterion: "Correct, complete assembly with the given registers and no pseudo-instructions", marks: 2 },
    { criterion: "(1) Basic blocks I1–I2 and I3–I10", marks: 1 },
    { criterion: "(2) The RAW pairs, with registers", marks: 2 },
    { criterion: "(3) Anti-dependence I3 → I9 on a0", marks: 1 },
    { criterion: "(4) Output dependences I1 → I9 (a0) and I5 → I6 (t3)", marks: 2 },
    { criterion: "(5) Control dependence on the bge", marks: 1 }
  ],
  hintSteps: [
    "Number the instructions I1…I10 first; every dependence is a pair of numbers and a register.",
    "Anti: a read followed later by a write of the same register. Output: two writes."
  ],
  walkthroughSteps: [
    "Write the loop with the test at the bottom: i ≤ 50 runs while 50 ≥ i.",
    "Split into basic blocks at the label and the branch.",
    "For each register, pair every read with its producer (RAW), every read with the next write (WAR), and consecutive writes (WAW).",
    "State which instructions depend on the branch."
  ],
  references: ["Final exam 2025F, B4", "Final exam 2024S, B4", "A5, Problem 4", "Topic 5 class notes, dependence lists and basic blocks"],
  tags: ["ilp", "dependences"]
};

const b5: Question = {
  id: "ca-mle-b5",
  type: "free",
  difficulty: "hard",
  homeworkFormat: "multi-step",
  points: B_POINTS,
  prompt: md(
    "**B5.** For the following vector operation, X, Y and Z are **n**-element (n unknown) double precision floating point (DPFP) vectors, and **a** and **b** are DPFP scalars.",
    "",
    "```c",
    "Z = (a * X - Y) * b ;",
    "```",
    "",
    "The starting addresses of X, Y and Z are stored in **x10**, **x11** and **x12**, respectively. Assume a, b and n are preloaded into **f0**, **f1** and **x13**, respectively.",
    "",
    "**a)** Write code for an **RV64G** processor.",
    "",
    "**b)** Write code for an **RV64V** processor (**mvl = 32**)."
  ),
  sampleAnswer: md(
    "**a) RV64G** — one element per iteration:",
    "",
    "```asm",
    "loop: fld    f2, 0(x10)      # X[i]",
    "      fmul.d f2, f2, f0       # a * X[i]",
    "      fld    f3, 0(x11)      # Y[i]",
    "      fsub.d f2, f2, f3       # a * X[i] - Y[i]",
    "      fmul.d f2, f2, f1       # (a * X[i] - Y[i]) * b",
    "      fsd    f2, 0(x12)      # Z[i]",
    "      addi   x10, x10, 8      # next DPFP element (8 bytes)",
    "      addi   x11, x11, 8",
    "      addi   x12, x12, 8",
    "      addi   x13, x13, -1     # n--",
    "      bne    x13, zero, loop",
    "```",
    "",
    "11 instructions per element: about **11n** instructions executed.",
    "",
    "**b) RV64V** — n is unknown, so use **strip mining**: setvl sets the vector length to min(mvl, remaining n) each pass, so the first passes handle 32 elements and the last pass handles the remainder.",
    "",
    "```asm",
    "      vsetdcfg 2*FP64         # enable 2 DPFP vector registers",
    "loop: setvl   t0, x13         # vl = t0 = min(mvl = 32, n)",
    "      vld     v0, x10         # load X",
    "      vmul    v0, v0, f0      # a * X        (vector-scalar)",
    "      vld     v1, x11         # load Y",
    "      vsub    v0, v0, v1      # a * X - Y    (vector-vector)",
    "      vmul    v0, v0, f1      # (a * X - Y) * b",
    "      vst     v0, x12         # store Z",
    "      slli    t1, t0, 3       # bytes handled = vl * 8",
    "      add     x10, x10, t1    # advance the three pointers",
    "      add     x11, x11, t1",
    "      add     x12, x12, t1",
    "      sub     x13, x13, t0    # n -= vl",
    "      bne     x13, zero, loop",
    "      vdisable                # release the vector registers",
    "```",
    "",
    "13 instructions per **32 elements** (plus 2 outside the loop): about 13⌈n/32⌉ + 2 against 11n — roughly 27 times fewer instructions fetched and decoded, which is the point of a vector (SIMD) architecture."
  ),
  explanation:
    "Scalar: an 11-instruction loop per element. Vector: setvl strip-mines n into chunks of up to 32; vmul/vsub/vmul operate on whole vectors, with scalar operands taken from f0 and f1.",
  rubric: [
    { criterion: "(a) Correct scalar loop computing (a·X − Y)·b with fld/fmul.d/fsub.d/fsd", marks: 2 },
    { criterion: "(a) Pointers advance by 8 bytes; loop counts n down", marks: 1 },
    { criterion: "(b) Enables vector registers (vsetdcfg) and disables them at the end", marks: 1 },
    { criterion: "(b) Strip mining with setvl = min(mvl, n)", marks: 2 },
    { criterion: "(b) Correct vector operations: vector-scalar vmul with f0 and f1, vector-vector vsub", marks: 2 },
    { criterion: "(b) Advances the pointers by vl × 8 bytes and n by vl", marks: 1 },
    { criterion: "Compares instruction counts (about 11n vs 13⌈n/32⌉)", marks: 1 }
  ],
  hintSteps: [
    "n is unknown and may not be a multiple of 32 — what instruction handles the leftover?",
    "A vector-scalar operation takes the scalar from an f register directly."
  ],
  walkthroughSteps: [
    "Write the scalar body: two loads, multiply, subtract, multiply, store, pointer updates, branch.",
    "For RV64V, configure the vector registers.",
    "Inside the strip-mine loop: setvl, vector loads, the three vector operations, vector store.",
    "Advance pointers by vl × 8 and decrement n by vl until it reaches 0."
  ],
  references: ["Final exam 2025F, B5", "Topic 6 (vector architectures), RV64V", "Textbook Chapter 4, DAXPY in RV64G and RV64V"],
  tags: ["vector"]
};

export const tomasuloTable = (rows: Array<[string, string, string, string, string, string, string, string]>) => md(
  "| Name | Busy | Op | Vj | Vk | Qj | Qk | A |",
  "|---|---|---|---|---|---|---|---|",
  ...rows.map((row) => `| ${row.join(" | ")} |`)
);
export const idle = (name: string): [string, string, string, string, string, string, string, string] => [name, "no", "", "", "", "", "", ""];

const b6: Question = {
  id: "ca-mle-b6",
  type: "free",
  difficulty: "hard",
  homeworkFormat: "multi-step",
  points: B_POINTS,
  prompt: md(
    "**B6.** For the following code, show the progress of **Tomasulo's Algorithm** by providing the 3 table contents (instruction status, reservation stations, register status) after each clock cycle (CC) **for the first 3 CC only**. Assume that fld takes **1 CC** and fmul.d takes **3 CC** for execution, and writing in reservation stations takes **1 CC**.",
    "",
    "```asm",
    "fld    f6, 32(x12)",
    "fmul.d f0, f6, f4",
    "fsd    f0, 16(x12)",
    "```",
    "",
    "Reservation stations: Load1, Load2, Store1, Store2, Add1, Add2, Add3, Mult1, Mult2. Register status fields: f0, f2, f4, f6, f8, …"
  ),
  sampleAnswer: md(
    "One instruction issues per cycle (in order). Each instruction then executes when its operands are ready, and writes its result on the common data bus (CDB) one cycle after finishing, which frees its station.",
    "",
    "**After CC 1** — fld issues to Load1.",
    "",
    "| Instruction | Issue | Execute | Write result |",
    "|---|---|---|---|",
    "| fld f6, 32(x12) | ✓ | | |",
    "| fmul.d f0, f6, f4 | | | |",
    "| fsd f0, 16(x12) | | | |",
    "",
    tomasuloTable([
      ["Load1", "yes", "fld", "Regs[x12]", "", "", "", "32"],
      idle("Load2"), idle("Store1"), idle("Store2"), idle("Add1"), idle("Add2"), idle("Add3"), idle("Mult1"), idle("Mult2")
    ]),
    "",
    "Register status: **f6 = Load1** (all others empty).",
    "",
    "**After CC 2** — fld executes (address = 32 + Regs[x12]); fmul.d issues to Mult1. f4 is available, but f6 is still being loaded, so Mult1 waits on Load1.",
    "",
    "| Instruction | Issue | Execute | Write result |",
    "|---|---|---|---|",
    "| fld f6, 32(x12) | ✓ | ✓ | |",
    "| fmul.d f0, f6, f4 | ✓ | | |",
    "| fsd f0, 16(x12) | | | |",
    "",
    tomasuloTable([
      ["Load1", "yes", "fld", "", "", "", "", "32 + Regs[x12]"],
      idle("Load2"), idle("Store1"), idle("Store2"), idle("Add1"), idle("Add2"), idle("Add3"),
      ["Mult1", "yes", "fmul.d", "", "Regs[f4]", "Load1", "", ""],
      idle("Mult2")
    ]),
    "",
    "Register status: **f0 = Mult1, f6 = Load1**.",
    "",
    "**After CC 3** — fld writes its result on the CDB: Mult1 captures it in Vj and Load1 is freed, and f6 no longer waits on a station. fsd issues to Store1; the value it stores (f0) is not ready, so it waits on Mult1.",
    "",
    "| Instruction | Issue | Execute | Write result |",
    "|---|---|---|---|",
    "| fld f6, 32(x12) | ✓ | ✓ | ✓ |",
    "| fmul.d f0, f6, f4 | ✓ | | |",
    "| fsd f0, 16(x12) | ✓ | | |",
    "",
    tomasuloTable([
      idle("Load1"), idle("Load2"),
      ["Store1", "yes", "fsd", "Regs[x12]", "", "", "Mult1", "16"],
      idle("Store2"), idle("Add1"), idle("Add2"), idle("Add3"),
      ["Mult1", "yes", "fmul.d", "Mem[32 + Regs[x12]]", "Regs[f4]", "", "", ""],
      idle("Mult2")
    ]),
    "",
    "Register status: **f0 = Mult1** (f6 is now up to date in the register file).",
    "",
    "Beyond CC 3: fmul.d executes in CC 4–6 and writes in CC 7; fsd then gets f0 from the CDB and executes in CC 8."
  ),
  explanation:
    "CC1 fld issues; CC2 fld executes and fmul.d issues waiting on Load1; CC3 fld writes on the CDB (Mult1 gets its operand, Load1 frees) and fsd issues waiting on Mult1.",
  rubric: [
    { criterion: "Instruction status correct for all three cycles", marks: 2 },
    { criterion: "CC1: Load1 busy with base and offset; f6 = Load1", marks: 2 },
    { criterion: "CC2: Mult1 busy with Vk = Regs[f4] and Qj = Load1; f0 = Mult1", marks: 2 },
    { criterion: "CC3: CDB write — Mult1 receives Vj, Load1 freed, f6 cleared", marks: 2 },
    { criterion: "CC3: Store1 busy with Qk = Mult1 and A = 16", marks: 2 }
  ],
  hintSteps: [
    "Issue happens in order, one instruction per cycle.",
    "An operand that is not ready is recorded as the station that will produce it (Qj or Qk)."
  ],
  walkthroughSteps: [
    "CC1: issue fld; record f6's producer as Load1.",
    "CC2: fld computes its address; issue fmul.d with f4's value and f6's producer.",
    "CC3: fld broadcasts on the CDB — every waiting station grabs the value; issue fsd waiting on Mult1.",
    "Fill the three tables for each cycle."
  ],
  references: ["Final exam 2025F, B6", "Final exam 2024S, B6", "Topic 5 slides, Tomasulo's algorithm: issue, execute, write result"],
  tags: ["tomasulo"]
};

export const mastersLevelExamQuestions: Question[] = [a1, a2, a3, a4, a5, a6, b1, b2, b3, b4, b5, b6];

export const mastersLevelExam: QuizSet = {
  id: "ca-masters-level-exam",
  courseId: "computer-architecture",
  title: "Masters Level Exam",
  description:
    "The CS 5375 final as the professor sets it: Section A (A1–A6, 3 marks each) and Section B (B1–B6, 4 marks each), in the same slots as the Spring 2024 and Fall 2025 finals, with new numbers — ISA and pipelines, yield and cache CPI, C to RISC-V, machine code, AMAT and the 2-bit predictor, loop unrolling, forwarding paths A/B/C, procedures with the stack, DM/2-way/4-way caches, dependences, RV64V vector code and Tomasulo. On paper you answer any 5 of 6 in each section; here all 12 are included. Two hours, like the exam slot. Answers stay hidden until you submit; then mark each answer against its marking scheme for partial credit.",
  difficulty: "Advanced",
  estMinutes: 120,
  timerDefaultMinutes: 120,
  mode: "exam",
  // Hidden answers during the sitting; graded after submission.
  isExamSimulation: false,
  fixedOrder: true,
  questionCountTarget: 12,
  tags: ["final-exam", "masters-level", "real-format"],
  questions: mastersLevelExamQuestions
};
