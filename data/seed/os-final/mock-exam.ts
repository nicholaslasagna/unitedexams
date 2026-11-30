import type { Question, QuizSet } from "@/lib/types";

/**
 * The final-exam mock. The course materials do not state the final's format,
 * so this uses the midterm's: ten multiple-choice questions and three long
 * answers, weighted half and half. Every question uses new numbers, so a
 * student who has memorised the slide answers still has to work it.
 *
 * The long answers are the three calculations the final review stressed:
 * page replacement, demand-paging EAT with units, and RSA. The ten
 * multiple-choice questions cover the rest of the review list, one each.
 */

const md = (...lines: string[]) => lines.join("\n");

const MC_POINTS = 5;
const LONG_POINTS = 50 / 3;

/** Topics from the final review notes, keyed by the tag each question carries. */
export const TOPIC_LIST: Record<string, number> = {
  "address-bits": 1,
  "paging-translation": 2,
  "tlb-eat": 3,
  "page-table-structure": 4,
  "demand-paging-eat": 5,
  "page-replacement": 6,
  "disk-structure": 7,
  "disk-scheduling": 8,
  "free-space": 9,
  "io-handshaking": 10,
  sockets: 11,
  heartbeat: 12,
  cryptography: 13
};

/** The reference string for the page-replacement long answer. */
export const MOCK_REFERENCE_STRING = [5, 0, 1, 3, 0, 4, 0, 3, 1, 5, 0, 2, 3, 0, 1];

const partA: Question[] = [
  {
    id: "os-final-mock-mc1",
    type: "single",
    difficulty: "easy",
    points: MC_POINTS,
    prompt: "Consider a logical address with a page size of 16 KB. How many bits must be used to represent the page offset in the logical address?",
    options: ["14", "16", "12", "4"],
    correct: [0],
    explanation: "16 KB = 2^4 × 2^10 = 2^14 bytes, so the offset needs 14 bits. Answering 16 reads \"16 KB\" as 2^16; answering 4 forgets the KB.",
    walkthroughSteps: ["1 KB = 2^10 bytes.", "16 KB = 2^4 × 2^10 = 2^14 bytes.", "The offset needs n bits where 2^n is the page size: 14."],
    references: ["Ch7 Memory.pptx, slide 27 (same question with 8 KB)"],
    tags: ["address-bits"]
  },
  {
    id: "os-final-mock-mc2",
    type: "single",
    difficulty: "med",
    points: MC_POINTS,
    prompt: md(
      "A system has 4-byte pages and 32 bytes of physical memory. The page table is:",
      "",
      "| Page | Frame |",
      "|---:|---:|",
      "| 0 | 5 |",
      "| 1 | 6 |",
      "| 2 | 1 |",
      "| 3 | 2 |",
      "",
      "What physical address does logical address 9 map to?"
    ),
    options: ["5", "9", "21", "25"],
    correct: [0],
    explanation: "9 = 2 × 4 + 1, so page 2, offset 1. Page 2 is in frame 1, so the physical address is 1 × 4 + 1 = 5.",
    walkthroughSteps: ["Page = 9 div 4 = 2; offset = 9 mod 4 = 1.", "The page table maps page 2 to frame 1.", "Physical = 1 × 4 + 1 = 5."],
    references: ["Ch7 Memory.pptx, slides 22-23 (the paging example)"],
    tags: ["paging-translation"]
  },
  {
    id: "os-final-mock-mc3",
    type: "single",
    difficulty: "med",
    points: MC_POINTS,
    prompt: "Assume a system has a TLB hit ratio of 80%. It requires 20 nanoseconds to access the TLB, and 100 nanoseconds to access main memory. What is the effective memory access time in nanoseconds?",
    options: ["140", "120", "136", "220"],
    correct: [0],
    explanation: "Hit: 20 + 100 = 120 ns. Miss: 20 + 100 + 100 = 220 ns. EAT = 0.8 × 120 + 0.2 × 220 = 96 + 44 = 140 ns. 136 forgets the TLB lookup on a miss.",
    walkthroughSteps: ["Hit = TLB + one memory access = 120 ns.", "Miss = TLB + page table + data = 220 ns.", "0.8 × 120 + 0.2 × 220 = 140 ns."],
    references: ["Ch7 Memory.pptx, slide 28 (same question with 90%, 15 ns, 85 ns)"],
    tags: ["tlb-eat"]
  },
  {
    id: "os-final-mock-mc4",
    type: "single",
    difficulty: "med",
    points: MC_POINTS,
    prompt: "Consider a 32-bit address for a two-level paging system with a 16 KB page size. The outer page table has 1024 entries. How many bits are used to represent the second-level page table?",
    options: ["10", "8", "14", "18"],
    correct: [1],
    explanation: "Offset: 16 KB = 2^14 → 14 bits. Outer: 1024 = 2^10 → 10 bits. Second level: 32 − 14 − 10 = 8 bits.",
    walkthroughSteps: ["Offset bits = 14.", "Outer-index bits = 10.", "Second-level bits = 32 − 14 − 10 = 8."],
    references: ["Ch7 Memory.pptx, slide 41 (same question with 8 KB)", "Assignment 4, Q12"],
    tags: ["page-table-structure"]
  },
  {
    id: "os-final-mock-mc5",
    type: "single",
    difficulty: "easy",
    points: MC_POINTS,
    prompt: "The time for the disk arm to move the read-write heads to the cylinder containing the desired sector is called the ____.",
    options: ["rotational latency", "seek time", "transfer rate", "polling time"],
    correct: [1],
    explanation: "Seek time moves the arm to the cylinder. Rotational latency is the further wait for the sector to rotate under the head; the transfer rate is how fast the bits then move.",
    walkthroughSteps: ["Recall the disk's parts: platters, tracks, sectors, cylinders, the arm and its heads.", "Moving the ARM is seeking.", "Waiting for the platter to SPIN is rotational latency."],
    references: ["Ch9 Storage.pdf, PDF pages 2, 5 (Exercise 1)", "Assignment 5, Q1"],
    tags: ["disk-structure"]
  },
  {
    id: "os-final-mock-mc6",
    type: "single",
    difficulty: "med",
    points: MC_POINTS,
    prompt: "Consider a disk queue holding requests to the following cylinders in the listed order: 55, 58, 39, 18, 90, 160, 150, 38, 184. Using the SCAN scheduling algorithm, what is the order that the requests are serviced, assuming the disk head is at cylinder 100 and moving upward through the cylinders?",
    options: [
      "55 - 58 - 39 - 18 - 90 - 160 - 150 - 38 - 184",
      "150 - 160 - 184 - 90 - 58 - 55 - 39 - 38 - 18",
      "150 - 160 - 184 - 18 - 38 - 39 - 55 - 58 - 90",
      "90 - 58 - 55 - 39 - 38 - 18 - 150 - 160 - 184"
    ],
    correct: [1],
    explanation: "SCAN serves everything above 100 going up (150, 160, 184), reverses at the end, and serves the rest going down (90, 58, 55, 39, 38, 18). A is FCFS, C is C-SCAN, and D is shortest-seek-first.",
    walkthroughSteps: ["Above 100, ascending: 150, 160, 184.", "SCAN reverses at the end of the disk.", "Below 100, descending: 90, 58, 55, 39, 38, 18."],
    references: ["Ch9 Storage.pdf, PDF page 12 (Exercise 2)", "Assignment 5, Q18"],
    tags: ["disk-scheduling"]
  },
  {
    id: "os-final-mock-mc7",
    type: "single",
    difficulty: "med",
    points: MC_POINTS,
    prompt: "A bit vector manages free space, with bit i = 1 if block i is free and 0 if it is allocated. Blocks are numbered from 0. The vector begins 0011100101. Which of the first ten blocks are free?",
    options: ["2, 3, 4, 7, 9", "0, 1, 5, 6, 8", "3, 4, 5, 8, 10", "2, 3, 4, 7"],
    correct: [0],
    explanation: "The 1 bits are at positions 2, 3, 4, 7 and 9, and 1 means free. B lists the allocated blocks; C numbers from 1; D drops the last bit.",
    walkthroughSteps: ["Number the bits 0 to 9.", "Find the 1s: positions 2, 3, 4, 7, 9.", "In this convention 1 = free."],
    references: ["Ch9 Storage.pdf, PDF pages 36, 41 (Exercise 1)"],
    tags: ["free-space"]
  },
  {
    id: "os-final-mock-mc8",
    type: "single",
    difficulty: "easy",
    points: MC_POINTS,
    prompt: "In handshaking between the host and a device controller, which bit does the HOST set to tell the controller that a command is available to execute?",
    options: ["busy bit", "command-ready bit", "error bit", "data-in bit"],
    correct: [1],
    explanation: "The host sets command-ready. The controller sets busy while it works and clears it when finished; the host polls busy before issuing a command.",
    walkthroughSteps: ["Ask who owns each bit.", "Busy belongs to the controller; the host only reads it.", "Command-ready belongs to the host: it announces a command."],
    references: ["Ch9 Storage.pdf, PDF pages 49-51", "Assignment 5, Q19"],
    tags: ["io-handshaking"]
  },
  {
    id: "os-final-mock-mc9",
    type: "single",
    difficulty: "easy",
    points: MC_POINTS,
    prompt: "Host X, with IP address 146.86.5.20, requests a web page from the web server at 161.25.19.8. Select a valid socket pair for the connection.",
    options: [
      "146.86.5.20:1625 and 161.25.19.8:80",
      "146.86.5.20:80 and 161.25.19.8:80",
      "146.86.5.20:80 and 161.25.19.8:1625",
      "146.86.5.20:21 and 161.25.19.8:80"
    ],
    correct: [0],
    explanation: "The web server listens on the well-known HTTP port 80. The client is assigned an arbitrary port above 1024, such as 1625. Ports below 1024, like 80 and 21, are reserved for standard services.",
    walkthroughSteps: ["The server side uses its well-known port: 80.", "The client side gets a port above 1024.", "Only option A has both."],
    references: ["Ch3 Process.pdf, PDF pages 58-59, 63 (in-class question)"],
    tags: ["sockets"]
  },
  {
    id: "os-final-mock-mc10",
    type: "single",
    difficulty: "easy",
    points: MC_POINTS,
    prompt: "In the heartbeat protocol, Site A does not receive an I-am-up message from Site B within the fixed interval. What should Site A do next?",
    options: [
      "Assume B has failed and broadcast that B's services are unavailable",
      "Send an Are-you-up? message to B",
      "Start intrusion detection on the link",
      "Wait for the next interval and do nothing"
    ],
    correct: [1],
    explanation: "A cannot tell whether B is down or the message was lost, so it sends Are-you-up?. Only if that gets no reply — after repeating it or trying an alternate route — does A treat it as a failure and reconfigure.",
    walkthroughSteps: ["A missing I-am-up has two explanations: B is down, or the message was lost.", "A asks before concluding: Are-you-up?.", "No reply → repeat or try an alternate route, then reconfigure."],
    references: ["Ch10 Network Security.pdf, PDF pages 14, 18 (Exercise 1)", "Assignment 5, Q7"],
    tags: ["heartbeat"]
  }
];

const partB: Question[] = [
  {
    id: "os-final-mock-lq1",
    type: "free",
    difficulty: "hard",
    homeworkFormat: "multi-step",
    points: LONG_POINTS,
    prompt: md(
      "Apply the **(1) FIFO**, **(2) LRU**, and **(3) optimal (OPT)** replacement algorithms to the following page-reference string:",
      "",
      MOCK_REFERENCE_STRING.join(", "),
      "",
      "Indicate the number of page faults for each algorithm, assuming demand paging with **three frames**, all initially empty. Show the frame contents after each fault."
    ),
    sampleAnswer: md(
      "**(1) FIFO** evicts the page loaded earliest. **(2) LRU** evicts the page whose last use is farthest back. **(3) OPT** evicts the page whose next use is farthest in the future.",
      "",
      "Each cell shows the three frames after a fault; \"hit\" means no fault.",
      "",
      "| # | Ref | FIFO | LRU | OPT |",
      "|---:|---:|---|---|---|",
      "| 1 | 5 | 5 | 5 | 5 |",
      "| 2 | 0 | 5 0 | 5 0 | 5 0 |",
      "| 3 | 1 | 5 0 1 | 5 0 1 | 5 0 1 |",
      "| 4 | 3 | 3 0 1 | 3 0 1 | 3 0 1 |",
      "| 5 | 0 | hit | hit | hit |",
      "| 6 | 4 | 3 4 1 | 3 0 4 | 3 0 4 |",
      "| 7 | 0 | 3 4 0 | hit | hit |",
      "| 8 | 3 | hit | hit | hit |",
      "| 9 | 1 | 1 4 0 | 3 0 1 | 3 0 1 |",
      "| 10 | 5 | 1 5 0 | 3 5 1 | 3 0 5 |",
      "| 11 | 0 | hit | 0 5 1 | hit |",
      "| 12 | 2 | 1 5 2 | 0 5 2 | 3 0 2 |",
      "| 13 | 3 | 3 5 2 | 0 3 2 | hit |",
      "| 14 | 0 | 3 0 2 | hit | hit |",
      "| 15 | 1 | 3 0 1 | 0 3 1 | 1 0 2 |",
      "",
      "FIFO: **12 faults.** LRU: **11 faults.** OPT: **9 faults.**",
      "",
      "Result: FIFO 12, LRU 11, OPT 9 — OPT is the lower bound, and LRU is better than FIFO but worse than OPT."
    ),
    explanation:
      "The decisions that separate the algorithms: at the reference to 4, FIFO evicts 0 (loaded before 1 and 3), LRU and OPT evict 1. At the reference to 5, LRU evicts 0 and OPT evicts 1, because 0 is needed again almost at once.",
    rubric: [
      { criterion: "Fills the three empty frames with three faults for every algorithm", marks: 1 },
      { criterion: "FIFO evicts by load order, ignoring hits — e.g. evicts 0 at the reference to 4", marks: 1 },
      { criterion: "FIFO total: **12 faults**", marks: 2 },
      { criterion: "LRU evicts the least recently used page, updating recency on every hit", marks: 1 },
      { criterion: "LRU total: **11 faults**", marks: 2 },
      { criterion: "OPT evicts the page whose next use is farthest away (or never comes)", marks: 1 },
      { criterion: "OPT total: **9 faults**", marks: 2 }
    ],
    hintSteps: [
      "The first three references always fault.",
      "Write the reference positions above the string so you can look ahead for OPT.",
      "A hit changes LRU's order but not FIFO's."
    ],
    walkthroughSteps: [
      "Load 5, 0, 1: three faults.",
      "Reference 3: every algorithm evicts 5 (oldest, least recent, and needed latest).",
      "Reference 4: FIFO evicts 0; LRU and OPT evict 1. The traces now diverge.",
      "Finish each trace and count: FIFO 12, LRU 11, OPT 9."
    ],
    references: ["Ch8 Virtual Memory.pdf, PDF pages 22-26 (Exercise)", "Assignment 4, Q14"],
    tags: ["page-replacement"]
  },
  {
    id: "os-final-mock-lq2",
    type: "free",
    difficulty: "hard",
    homeworkFormat: "calc",
    points: LONG_POINTS,
    prompt: md(
      "A demand-paged system has a memory access time of **120 nanoseconds**. When a page fault occurs, it takes an average of **5 milliseconds** to service.",
      "",
      "**(a)** Write the effective access time (EAT) formula with these numbers, in nanoseconds, and simplify it.",
      "",
      "**(b)** If one access out of 1,000 causes a page fault, what is the EAT? Give it in nanoseconds and in microseconds.",
      "",
      "**(c)** What is the maximum page-fault rate if the performance degradation must be kept below 10%?",
      "",
      "Show your work and your units."
    ),
    sampleAnswer: md(
      "Units first: 5 ms = 5 × 10^-3 s = 5 × 10^6 ns = **5,000,000 ns**.",
      "",
      "**(a)** EAT = (1 − p) × 120 + p × 5,000,000",
      "= 120 − 120p + 5,000,000p",
      "= **120 + 4,999,880p ns**",
      "",
      "**(b)** p = 1/1,000 = 0.001:",
      "EAT = 120 + 0.001 × 4,999,880 = 120 + 4,999.88 = **5,119.88 ns ≈ 5.12 μs**.",
      "That is about 5,119.88 / 120 ≈ 43 times slower than a plain memory access.",
      "",
      "**(c)** Below 10% degradation: EAT < 1.10 × 120 = **132 ns**.",
      "120 + 4,999,880p < 132",
      "4,999,880p < 12",
      "p < 12 / 4,999,880 ≈ **2.4 × 10^-6** (0.0000024)",
      "",
      "That is fewer than about one page fault in every 416,000 memory accesses."
    ),
    explanation:
      "The EAT formula from the Performance of Demand Paging slide, with the slide example's method. The marks most often lost are for leaving the fault time in milliseconds while the access time is in nanoseconds.",
    rubric: [
      { criterion: "Converts 5 ms to **5,000,000 ns** before substituting", marks: 2 },
      { criterion: "Writes EAT = (1 − p) × 120 + p × 5,000,000", marks: 1 },
      { criterion: "(a) Simplifies to **120 + 4,999,880p** ns", marks: 1 },
      { criterion: "(b) EAT = **5,119.88 ns**, with the work shown", marks: 2 },
      { criterion: "(b) Converts to about **5.12 μs**", marks: 1 },
      { criterion: "(c) Sets the limit at 1.10 × 120 = **132 ns**", marks: 1 },
      { criterion: "(c) Solves to **p < 2.4 × 10^-6** (12 / 4,999,880)", marks: 2 }
    ],
    hintSteps: [
      "How many nanoseconds are in a millisecond?",
      "Expanding (1 − p) × 120 gives 120 − 120p; collect the p terms.",
      "10% degradation means the EAT may be at most 110% of 120 ns."
    ],
    walkthroughSteps: [
      "5 ms = 5,000,000 ns.",
      "EAT = 120 + p × (5,000,000 − 120) = 120 + 4,999,880p.",
      "p = 0.001 → 120 + 4,999.88 = 5,119.88 ns = 5.12 μs.",
      "132 > 120 + 4,999,880p → p < 12 / 4,999,880 ≈ 2.4 × 10^-6."
    ],
    references: ["Ch8 Virtual Memory.pdf, PDF pages 13-14, 17 (Exercise 3)", "Assignment 4, Q13"],
    tags: ["demand-paging-eat"]
  },
  {
    id: "os-final-mock-lq3",
    type: "free",
    difficulty: "hard",
    homeworkFormat: "multi-step",
    points: LONG_POINTS,
    prompt: md(
      "**(a)** In a symmetric encryption algorithm, write the encryption and decryption functions and state the requirement on the key.",
      "",
      "**(b)** An RSA system uses the primes **p = 5** and **q = 11** and the public exponent **ke = 3**. Compute N, (p − 1)(q − 1) and the private exponent kd, and state the public and private keys.",
      "",
      "**(c)** Encrypt the message **m = 8** with the public key, then decrypt the ciphertext with the private key to show you get 8 back."
    ),
    sampleAnswer: md(
      "**(a)** Symmetric: the same key k is used both ways — **Ek(m) = c** and **Dk(c) = m**. The key must be **kept secret** and shared securely between the two parties, because anyone holding k can decrypt.",
      "",
      "**(b)** N = p × q = 5 × 11 = **55**. (p − 1)(q − 1) = 4 × 10 = **40**.",
      "ke = 3 is relatively prime to 40. Find kd with ke × kd mod 40 = 1: 3 × 27 = 81 = 2 × 40 + 1, so **kd = 27**.",
      "Public key {ke, N} = **{3, 55}**; private key {kd, N} = **{27, 55}**.",
      "",
      "**(c)** Encrypt: c = m^ke mod N = 8^3 mod 55 = 512 mod 55 = **17** (55 × 9 = 495, 512 − 495 = 17).",
      "",
      "Decrypt: m = c^kd mod N = 17^27 mod 55, by repeated squaring:",
      "",
      "- 17^2 = 289 ≡ 14",
      "- 17^4 ≡ 14^2 = 196 ≡ 31",
      "- 17^8 ≡ 31^2 = 961 ≡ 26",
      "- 17^16 ≡ 26^2 = 676 ≡ 16",
      "",
      "27 = 16 + 8 + 2 + 1, so 17^27 ≡ 16 × 26 × 14 × 17 (mod 55).",
      "16 × 26 = 416 ≡ 31; 31 × 14 = 434 ≡ 49; 49 × 17 = 833 ≡ **8**. ✓"
    ),
    explanation:
      "The RSA example from the Asymmetric Encryption slides with smaller primes: N = 55, (p − 1)(q − 1) = 40, kd = 27, ciphertext 17, decrypting back to 8.",
    rubric: [
      { criterion: "(a) Ek(m) = c and Dk(c) = m with the same key", marks: 1 },
      { criterion: "(a) The key must be kept secret and shared securely", marks: 1 },
      { criterion: "(b) N = **55** and (p − 1)(q − 1) = **40**", marks: 2 },
      { criterion: "(b) kd = **27**, justified by 3 × 27 mod 40 = 1", marks: 2 },
      { criterion: "(b) Public key {3, 55} and private key {27, 55}", marks: 1 },
      { criterion: "(c) Ciphertext c = 8^3 mod 55 = **17**", marks: 2 },
      { criterion: "(c) Decrypts 17^27 mod 55 back to **8**, with the work shown", marks: 1 }
    ],
    hintSteps: [
      "kd is the number that makes 3 × kd leave remainder 1 when divided by 40.",
      "Encrypt with the public exponent, decrypt with the private one.",
      "Reduce mod 55 after every multiplication."
    ],
    walkthroughSteps: [
      "Symmetric: Ek(m) = c, Dk(c) = m, one secret key.",
      "N = 55, (p − 1)(q − 1) = 40, kd = 27.",
      "c = 8^3 mod 55 = 17.",
      "17^27 mod 55 = 8 by repeated squaring."
    ],
    references: ["Ch10 Network Security.pdf, PDF pages 22, 24-26 (Asymmetric Encryption Example)", "Assignment 5, Q20"],
    tags: ["cryptography"]
  }
];

export const operatingSystemsFinalMockQuestions: Question[] = [...partA, ...partB];

export const operatingSystemsFinalMock: QuizSet = {
  id: "os-final-mock",
  courseId: "operating-systems",
  title: "Final Exam Mock — Midterm Format",
  description:
    "10 multiple-choice questions, then 3 long answers, weighted 50% / 50%, in the midterm's 50 minutes — the course materials do not state the final's format, so this assumes the midterm's. Every question uses new numbers on the final review's topics: paging and address bits, TLB and demand-paging EAT, page replacement, disk structure and scheduling, free space, I/O handshaking, sockets, the heartbeat protocol and RSA. Answers stay hidden until you submit; then grade your long answers against a marking scheme for partial credit.",
  difficulty: "Advanced",
  estMinutes: 50,
  timerDefaultMinutes: 50,
  mode: "exam",
  // Hidden answers during the sitting; graded after submission.
  isExamSimulation: false,
  fixedOrder: true,
  questionCountTarget: 13,
  tags: ["final-exam", "chapters-7-10", "mock-exam", "real-format"],
  questions: operatingSystemsFinalMockQuestions
};
