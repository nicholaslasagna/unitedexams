import type { Question, QuizSet } from "@/lib/types";
import { memoryQuestions, virtualMemoryQuestions } from "./ch7-8";
import { networkSecurityQuestions, storageQuestions } from "./ch9-10";

/**
 * "OS True Final": the final as the class described it — mostly multiple
 * choice, every question taken directly from the chapter 6-10 slides, then
 * free response on the questions those slides ask.
 *
 * Part A is every exercise slide in the five decks, word for word, in deck
 * order. Part B is every question the lecture slides pose without answer
 * choices, plus the slide calculations written out with work shown. The test
 * file pins both lists to the decks' page numbers, so a missing slide fails.
 */

const md = (...lines: string[]) => lines.join("\n");
const CH6 = "Ch6 Synchronization.pdf";

// ── Part A, chapter 6: the slide exercises verbatim ─────────────────────────
// (The Exam 1 bank words some of these differently; the final uses the slides.)

const chapter6Exercises: Question[] = [
  {
    id: "os-tf-c6-01", type: "single",
    prompt: "A race condition ____.",
    options: ["results when several threads try to access the same data concurrently", "results when several threads try to access and modify the same data concurrently", "will result only if the outcome of execution does not depend on the order in which instructions are executed", "None of the above"], correct: [1],
    explanation: "A race needs modification: several threads access AND modify shared data concurrently, so the outcome depends on the order of execution. Concurrent reads alone are harmless, and C states the opposite of a race.",
    references: [`${CH6}, PDF pages 3, 5`], tags: ["chapter-6", "race-condition", "slide-exercise"]
  },
  {
    id: "os-tf-c6-02", type: "single",
    prompt: "A(n) _______ refers to where a process is accessing/updating shared data.",
    options: ["critical section", "entry section", "mutex", "test-and-set"], correct: [0],
    explanation: "The critical section is the code segment where a process changes common variables, updates a table, writes a file, and so on. The entry section asks permission to enter it.",
    references: [`${CH6}, PDF pages 6-7, 9`], tags: ["chapter-6", "critical-section", "slide-exercise"]
  },
  {
    id: "os-tf-c6-03", type: "single",
    prompt: "A solution to the critical section problem does not have to satisfy which of the following requirements?",
    options: ["mutual exclusion", "progress", "atomicity", "bounded waiting"], correct: [2],
    explanation: "The three requirements are mutual exclusion, progress and bounded waiting. Atomicity is not one of them.",
    references: [`${CH6}, PDF pages 8, 10`], tags: ["chapter-6", "critical-section", "slide-exercise"]
  },
  {
    id: "os-tf-c6-04", type: "single",
    prompt: "In Peterson's solution, the ____ variable indicates if a process is ready to enter its critical section.",
    options: ["turn", "lock", "flag[i]", "turn[i]"], correct: [2],
    explanation: "flag[i] = true means Pi is ready to enter. turn says whose turn it is. There is no lock or turn[i] in Peterson's solution.",
    references: [`${CH6}, PDF pages 11, 19`], tags: ["chapter-6", "petersons-solution", "slide-exercise"]
  },
  {
    id: "os-tf-c6-05", type: "single",
    prompt: "An instruction that executes atomically ____.",
    options: ["must consist of only one machine instruction", "executes as a single, uninterruptible unit", "cannot be used to solve the critical section problem", "All of the above"], correct: [1],
    explanation: "Atomic means one uninterruptible unit. test_and_set() is atomic and is exactly what solves the critical-section problem in hardware.",
    references: [`${CH6}, PDF pages 20-23`], tags: ["chapter-6", "atomic-instructions", "slide-exercise"]
  },
  {
    id: "os-tf-c6-06", type: "single",
    prompt: "Race conditions are prevented by requiring that critical regions be protected by locks.",
    options: ["True", "False"], correct: [0],
    explanation: "True. A process must acquire the lock before entering its critical region and release it on exit, so only one process at a time modifies the shared data.",
    references: [`${CH6}, PDF pages 22, 24`], tags: ["chapter-6", "race-condition", "slide-exercise"]
  },
  {
    id: "os-tf-c6-07", type: "single",
    prompt: "A counting semaphore ____.",
    options: ["is essentially an integer variable", "is accessed through only one standard operation", "can be modified simultaneously by multiple threads", "cannot be used to control access to a thread's critical sections"], correct: [0],
    explanation: "A semaphore is an integer variable accessed only through two atomic operations, wait() and signal() — so not one operation, and never modified simultaneously. Initialized to 1 it controls a critical section.",
    references: [`${CH6}, PDF pages 25, 27, 33`], tags: ["chapter-6", "semaphores", "slide-exercise"]
  },
  {
    id: "os-tf-c6-08", type: "single",
    prompt: "_____ can be used to prevent busy waiting when implementing a semaphore.",
    options: ["Spinlocks", "Waiting queues", "Mutex lock", "Allowing the wait() operation to succeed"], correct: [1],
    explanation: "Each semaphore gets a waiting queue: wait() blocks the process on the queue instead of spinning, and signal() wakes one up. A spinlock IS busy waiting.",
    references: [`${CH6}, PDF pages 29-30, 34`], tags: ["chapter-6", "semaphores", "slide-exercise"]
  },
  {
    id: "os-tf-c6-09", type: "single",
    prompt: "Mutex locks and binary semaphores are essentially the same thing.",
    options: ["True", "False"], correct: [0],
    explanation: "True. A binary semaphore ranges over 0 and 1 and, initialized to 1, gives the same mutual exclusion as a mutex lock.",
    references: [`${CH6}, PDF pages 26, 35`], tags: ["chapter-6", "semaphores", "slide-exercise"]
  },
  {
    id: "os-tf-c6-10", type: "single",
    prompt: "What is the purpose of the mutex semaphore in the implementation of the bounded-buffer problem using semaphores?",
    options: ["It indicates the number of empty slots in the buffer.", "It indicates the number of occupied slots in the buffer.", "It controls access to the shared buffer.", "It ensures mutual exclusion."], correct: [3],
    explanation: "The slide says the mutex binary semaphore \"provides mutual exclusion\", initialized to 1; empty and full count the slots (A and B). C describes the effect of that mutual exclusion, which makes it tempting, but the textbook's key is D.",
    references: [`${CH6}, PDF pages 38, 48`], tags: ["chapter-6", "bounded-buffer", "slide-exercise"]
  },
  {
    id: "os-tf-c6-11", type: "single",
    prompt: "How many philosophers may eat simultaneously in the Dining Philosophers problem with 5 philosophers?",
    options: ["1", "2", "3", "5"], correct: [1],
    explanation: "Eating needs two chopsticks and there are five. Two philosophers who are not neighbours use four; a third would need two more.",
    references: [`${CH6}, PDF pages 44, 49`], tags: ["chapter-6", "dining-philosophers", "slide-exercise"]
  },
  {
    id: "os-tf-c6-12", type: "single",
    prompt: "Pthreads can be implemented",
    options: ["only inside the operating system kernel", "only at the user level", "at the user level or inside the operating system kernel", "only Windows OS"], correct: [2],
    explanation: "Pthreads is a POSIX specification, not an implementation, so it can be provided as a user-level library or by the kernel. It is used on UNIX, Linux and macOS.",
    references: [`${CH6}, PDF pages 50, 57`], tags: ["chapter-6", "pthreads", "slide-exercise"]
  },
  {
    id: "os-tf-c6-13", type: "single",
    prompt: "When the owner of a mutex lock invokes pthread_mutex_unlock(), all threads blocked on that mutex's lock are unblocked.",
    options: ["True", "False"], correct: [1],
    explanation: "False. Unlocking lets ONE waiting thread acquire the lock; the others stay blocked.",
    references: [`${CH6}, PDF pages 51, 58`], tags: ["chapter-6", "pthreads", "slide-exercise"]
  },
  {
    id: "os-tf-c6-14", type: "single",
    prompt: "A call to pthread_cond_signal()",
    options: ["releases the mutex lock and signals one thread waiting on the condition variable.", "releases the mutex lock and signals all threads waiting on the condition variable.", "signals one thread waiting on the condition variable, but does not release the mutex lock.", "signals all threads waiting on the condition variable, but does not release the mutex lock."], correct: [2],
    explanation: "pthread_cond_signal() wakes one waiting thread and does not release the mutex; the signaller releases it with pthread_mutex_unlock() afterwards. Waking all waiters is pthread_cond_broadcast().",
    references: [`${CH6}, PDF pages 55-56, 59`], tags: ["chapter-6", "pthreads", "slide-exercise"]
  }
];

const fromBank = (id: string) => {
  const found = [...memoryQuestions, ...virtualMemoryQuestions, ...storageQuestions, ...networkSecurityQuestions].find((q) => q.id === id);
  if (!found) throw new Error(`Missing final bank question ${id}`);
  return found;
};

/** The chapter 7-10 exercise slides already in the final bank, word for word, in slide order. */
const bankExercises = [
  // Ch. 7 slides 10, 15, 16, 27, 28, 29, 40, 41, 42 (slide 30 has no choices: Part B)
  "os-fin-c7-01", "os-fin-c7-02", "os-fin-c7-03", "os-fin-c7-07", "os-fin-c7-08", "os-fin-c7-09", "os-fin-c7-18", "os-fin-c7-19", "os-fin-c7-21",
  // Ch. 8 pages 6, 7, 15, 16, 17 (page 26 has no choices: Part B)
  "os-fin-c8-01", "os-fin-c8-02", "os-fin-c8-04", "os-fin-c8-05", "os-fin-c8-10",
  // Ch. 9 pages 5, 6, 11, 12, 13, 18, 19, 20, 30, 41, 42, 46, 55
  "os-fin-c9-01", "os-fin-c9-02", "os-fin-c9-06", "os-fin-c9-07", "os-fin-c9-08", "os-fin-c9-12", "os-fin-c9-13", "os-fin-c9-14", "os-fin-c9-15", "os-fin-c9-20", "os-fin-c9-21", "os-fin-c9-24", "os-fin-c9-25",
  // Ch. 10 pages 6, 7, 10, 11, 18, 19, 28, 29
  "os-fin-c10-01", "os-fin-c10-02", "os-fin-c10-06", "os-fin-c10-07", "os-fin-c10-09", "os-fin-c10-12", "os-fin-c10-14", "os-fin-c10-15"
].map(fromBank);

// ── Part B: the questions the slides ask, answered in writing ───────────────

const writtenB = {
  memoryBarrier: {
    id: "os-tf-b-c6-01", type: "free", homeworkFormat: "multi-step", difficulty: "med",
    prompt: md(
      "Two threads share the data `boolean flag = false;` and `int x = 0;`.",
      "",
      "Thread 1 performs `while (!flag) ;` then `print x`. Thread 2 performs `x = 100;` then `flag = true`.",
      "",
      "**(a)** What is the expected output?",
      "",
      "**(b)** Why may a modern architecture print something else, and what?",
      "",
      "**(c)** How does a memory barrier fix it, and what does this mean for Peterson's solution?"
    ),
    sampleAnswer: md(
      "**(a)** **100** — Thread 1 waits until flag is true, and Thread 2 sets x to 100 before setting flag.",
      "",
      "**(b)** To improve performance, processors and compilers may **reorder operations that have no dependencies**. flag and x are independent, so Thread 2's `flag = true` may happen before `x = 100`, and Thread 1 can print **0**.",
      "",
      "**(c)** A **memory barrier** forces any change in memory to be propagated (made visible) to all other processors. Put `memory_barrier()` after Thread 1's loop, so flag is loaded before x, and between Thread 2's two assignments, so x is assigned before flag. Then the output is always 100.",
      "",
      "Peterson's solution has the same problem: if `flag[i] = true` and `turn = j` are reordered, **both processes can be in their critical sections at the same time**, so it is not guaranteed to work on modern architectures without memory barriers. (Memory models are strongly ordered — a change is immediately visible to all processors — or weakly ordered — it may not be.)"
    ),
    explanation: "Expected 100; reordering of independent instructions can print 0; memory barriers restore the order, and Peterson's solution needs them too.",
    hintSteps: ["What do flag and x have to do with each other, as far as the hardware can tell?"],
    walkthroughSteps: ["Trace the intended order: x = 100, then flag = true, then Thread 1 prints 100.", "Swap Thread 2's two independent statements and trace again: 0.", "Insert memory barriers to forbid the swap.", "Apply the same reasoning to Peterson's flag[i] and turn."],
    references: [`${CH6}, PDF pages 13-18`], tags: ["chapter-6", "memory-barrier", "slide-question"]
  },
  diningPhilosophers: {
    id: "os-tf-b-c6-02", type: "free", homeworkFormat: "multi-step", difficulty: "med",
    prompt: md(
      "The structure of Philosopher i, with `semaphore chopstick[5]` initialized to 1:",
      "",
      "```c",
      "while (true) {",
      "    wait(chopstick[i]);",
      "    wait(chopstick[(i + 1) % 5]);",
      "    /* eat for awhile */",
      "    signal(chopstick[i]);",
      "    signal(chopstick[(i + 1) % 5]);",
      "    /* think for awhile */",
      "}",
      "```",
      "",
      "What is the problem with this algorithm? Give three solutions."
    ),
    sampleAnswer: md(
      "**Deadlock.** Suppose all five philosophers get hungry at the same time and each picks up their left chopstick (`wait(chopstick[i])` succeeds for everyone). Each then waits for their right chopstick, which a neighbour holds, so they wait forever and all starve.",
      "",
      "Solutions:",
      "",
      "1. Only allow **four philosophers** to dine at the same time (limit simultaneous processes).",
      "2. Allow a philosopher to pick up chopsticks **only when both are available**, picking them up in a critical section.",
      "3. Use an **asymmetric** solution: odd philosophers pick up their left chopstick first, even philosophers their right first."
    ),
    explanation: "Every philosopher holding a left chopstick and waiting for the right one is a deadlock; the three slide remedies break it.",
    hintSteps: ["What happens if every philosopher completes the first wait() before anyone reaches the second?"],
    walkthroughSteps: ["Let all five execute the first wait(): every chopstick is taken.", "Every second wait() blocks on a neighbour's chopstick: deadlock.", "Break the cycle: fewer diners, both-or-none, or asymmetric order."],
    references: [`${CH6}, PDF pages 43-47`], tags: ["chapter-6", "dining-philosophers", "slide-question"]
  },
  freeHoles: {
    id: "os-tf-b-c7-01", type: "free", homeworkFormat: "short", difficulty: "easy",
    prompt: "How to satisfy a request of size n from a list of free holes? Describe the three dynamic storage-allocation strategies, say which leaves the smallest and which the largest leftover hole, and explain how external fragmentation is reduced.",
    sampleAnswer: md(
      "- **First-fit:** allocate the first hole that is big enough.",
      "- **Best-fit:** allocate the smallest hole that is big enough; must search the entire list. Leaves the **smallest** leftover hole.",
      "- **Worst-fit:** allocate the largest hole; must also search the entire list. Leaves the **largest** leftover hole.",
      "",
      "**External fragmentation** — free memory broken into many small holes — is reduced by **compaction**: move all processes toward one end of memory so the holes merge into one large block. Paging avoids it altogether by letting a process's physical memory be noncontiguous."
    ),
    explanation: "First-fit, best-fit (smallest leftover), worst-fit (largest leftover); compaction reduces external fragmentation.",
    hintSteps: ["Each strategy is named after which hole it picks."],
    walkthroughSteps: ["Define first-fit, best-fit, worst-fit.", "Compare leftover hole sizes.", "Define external fragmentation and compaction."],
    references: ["Ch7 Memory.pptx, slides 12-16"], tags: ["chapter-7", "dynamic-allocation", "slide-question"]
  },
  addressExercises: {
    id: "os-tf-b-c7-02", type: "free", homeworkFormat: "calc", difficulty: "med",
    prompt: md(
      "Show your work.",
      "",
      "**(a)** Consider a logical address with a page size of 8 KB. How many bits must be used to represent the page offset?",
      "",
      "**(b)** Given the logical address 0xAEF9 (in hexadecimal) with a page size of 256 bytes, what are the page number and the page offset?",
      "",
      "**(c)** Given the logical address 1000 (decimal) with a page size of 256 bytes, what are the page number and the page offset?"
    ),
    sampleAnswer: md(
      "**(a)** 8 KB = 8 × 2^10 = 2^3 × 2^10 = 2^13 bytes, so **13 bits**.",
      "",
      "**(b)** 256 = 2^8, so the offset is the low 8 bits = the last two hex digits. Page number **0xAE**, offset **0xF9**.",
      "",
      "**(c)** 1000 = 3 × 256 + 232 (3 × 256 = 768; 1000 − 768 = 232). Page number **3**, offset **232**."
    ),
    explanation: "13 bits; page 0xAE offset 0xF9; page 3 offset 232.",
    hintSteps: ["Offset bits = log2(page size).", "With a power-of-two page size in hex, the offset is the low hex digits; in decimal, divide."],
    walkthroughSteps: ["8 KB = 2^13 → 13 bits.", "256 = 2^8 → two hex digits of offset: 0xF9, page 0xAE.", "1000 div 256 = 3, 1000 mod 256 = 232."],
    references: ["Ch7 Memory.pptx, slides 27, 29-30"], tags: ["chapter-7", "address-bits", "slide-question"]
  },
  tlb: {
    id: "os-tf-b-c7-03", type: "free", homeworkFormat: "calc", difficulty: "med",
    prompt: md(
      "**(a)** Why does every data or instruction access need two memory accesses when the page table is kept in main memory, and what solves this?",
      "",
      "**(b)** The slide's example: an 80% hit ratio and 10 nanoseconds to access memory. What is the effective access time?",
      "",
      "**(c)** Assume a system has a TLB hit ratio of 90%. It requires 15 nanoseconds to access the TLB, and 85 nanoseconds to access main memory. What is the effective memory access time? Show your work."
    ),
    sampleAnswer: md(
      "**(a)** One access reads the page-table entry (the PTBR points to the table in memory) and one reads the data. A **translation look-aside buffer (TLB)** — a fast associative-memory cache of page-table entries — removes the page-table access on a hit.",
      "",
      "**(b)** Hit: 10 ns. Miss: 20 ns (page table + data). EAT = 0.80 × 10 + 0.20 × 20 = **12 ns**.",
      "",
      "**(c)** Hit: 15 + 85 = 100 ns. Miss: 15 + 85 + 85 = 185 ns. EAT = 0.90 × 100 + 0.10 × 185 = 90 + 18.5 = **108.5 ns**."
    ),
    explanation: "Two accesses without a TLB; 12 ns for the slide example; 108.5 ns for the exercise.",
    hintSteps: ["Write the cost of a hit and of a miss before weighting them by the hit ratio."],
    walkthroughSteps: ["Page table lookup + data = two accesses; the TLB caches entries.", "Slide example: 0.8 × 10 + 0.2 × 20 = 12.", "Exercise: 0.9 × 100 + 0.1 × 185 = 108.5."],
    references: ["Ch7 Memory.pptx, slides 24-26, 28"], tags: ["chapter-7", "tlb-eat", "slide-question"]
  },
  pageFault: {
    id: "os-tf-b-c8-01", type: "free", homeworkFormat: "multi-step", difficulty: "med",
    prompt: "With demand paging, what happens if the process tries to access a page that was not brought into memory? Explain the valid-invalid bit, what the access causes, the steps the OS takes, and the role of the free-frame list.",
    sampleAnswer: md(
      "Each page-table entry has a **valid-invalid bit** (v = in memory, i = not in memory), initially **i** on all entries.",
      "",
      "Accessing a page marked invalid causes a **page fault** — a trap to the OS. The OS then:",
      "",
      "1. finds a **free frame** (from the free-frame list),",
      "2. **loads the page** from secondary storage into it,",
      "3. **resets the page table** (marks the entry valid), and",
      "4. **restarts the instruction** that caused the fault.",
      "",
      "The **free-frame list** is the OS's pool of free frames for satisfying page faults; at system start-up all available memory is on it."
    ),
    explanation: "Invalid bit → page fault trap → free frame, load page, reset table, restart instruction.",
    hintSteps: ["What does the hardware see in the page-table entry for a page that is not in memory?"],
    walkthroughSteps: ["Valid-invalid bit, initially i.", "Access to i traps: page fault.", "Free frame, load, reset table, restart.", "Free-frame list supplies the frame."],
    references: ["Ch8 Virtual Memory.pdf, PDF pages 9-12"], tags: ["chapter-8", "demand-paging", "slide-question"]
  },
  noFreeFrame: {
    id: "os-tf-b-c8-02", type: "free", homeworkFormat: "short", difficulty: "easy",
    prompt: "What happens if there is no free frame when a page fault occurs? List the steps of basic page replacement.",
    sampleAnswer: md(
      "The OS uses a **page-replacement algorithm** to determine which frame to replace (the victim). Basic page replacement:",
      "",
      "1. Find the location of the desired page on disk.",
      "2. Find a free frame: if there is one, use it; if not, use a page-replacement algorithm to select a **victim frame** (writing it out to backing store if needed).",
      "3. Bring the desired page into the (newly) free frame; update the page tables.",
      "4. Continue the process by restarting the instruction that caused the trap."
    ),
    explanation: "A replacement algorithm picks a victim frame; then the four steps of basic page replacement.",
    hintSteps: ["The page still has to come in — what has to go out first?"],
    walkthroughSteps: ["No free frame → choose a victim with a replacement algorithm.", "Find the page on disk, free the victim frame.", "Bring the page in, update tables, restart the instruction."],
    references: ["Ch8 Virtual Memory.pdf, PDF pages 18-21"], tags: ["chapter-8", "page-replacement", "slide-question"]
  },
  slideReplacement: {
    id: "os-tf-b-c8-03", type: "free", homeworkFormat: "multi-step", difficulty: "hard",
    prompt: md(
      "Reference string: **7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1**, with **3 frames** (3 pages can be in memory at a time per process).",
      "",
      "How many page faults with FIFO? Then apply the optimal and LRU algorithms to the same string."
    ),
    sampleAnswer: md(
      "Each cell shows the three frames after a fault; \"hit\" means no fault.",
      "",
      "| # | Ref | FIFO | LRU | OPT |",
      "|---:|---:|---|---|---|",
      "| 1 | 7 | 7 | 7 | 7 |",
      "| 2 | 0 | 7 0 | 7 0 | 7 0 |",
      "| 3 | 1 | 7 0 1 | 7 0 1 | 7 0 1 |",
      "| 4 | 2 | 2 0 1 | 2 0 1 | 2 0 1 |",
      "| 5 | 0 | hit | hit | hit |",
      "| 6 | 3 | 2 3 1 | 2 0 3 | 2 0 3 |",
      "| 7 | 0 | 2 3 0 | hit | hit |",
      "| 8 | 4 | 4 3 0 | 4 0 3 | 2 4 3 |",
      "| 9 | 2 | 4 2 0 | 4 0 2 | hit |",
      "| 10 | 3 | 4 2 3 | 4 3 2 | hit |",
      "| 11 | 0 | 0 2 3 | 0 3 2 | 2 0 3 |",
      "| 12 | 3 | hit | hit | hit |",
      "| 13 | 0 | hit | hit | hit |",
      "| 14 | 3 | hit | hit | hit |",
      "| 15 | 2 | hit | hit | hit |",
      "| 16 | 1 | 0 1 3 | 1 3 2 | 2 0 1 |",
      "| 17 | 2 | 0 1 2 | hit | hit |",
      "| 18 | 0 | hit | 1 0 2 | hit |",
      "| 19 | 1 | hit | hit | hit |",
      "| 20 | 7 | 7 1 2 | 1 0 7 | 7 0 1 |",
      "| 21 | 0 | 7 0 2 | hit | hit |",
      "| 22 | 1 | 7 0 1 | hit | hit |",
      "",
      "FIFO: **15 faults.** LRU: **12 faults.** OPT: **9 faults.**"
    ),
    explanation: "FIFO 15, LRU 12, OPT 9 — LRU is better than FIFO but worse than OPT.",
    hintSteps: ["FIFO ignores hits; LRU updates recency on hits; OPT looks ahead."],
    walkthroughSteps: ["Fill three frames: three faults each.", "Apply each eviction rule at every fault.", "Count: FIFO 15, LRU 12, OPT 9."],
    references: ["Ch8 Virtual Memory.pdf, PDF pages 22-24"], tags: ["chapter-8", "page-replacement", "slide-question"]
  },
  lruImplementation: {
    id: "os-tf-b-c8-04", type: "free", homeworkFormat: "short", difficulty: "med",
    prompt: "LRU replaces the page that has not been used in the most amount of time — but how to implement it? Describe the stack implementation, and compare LRU with FIFO and OPT.",
    sampleAnswer: md(
      "**Stack implementation:** keep a stack of page numbers. Whenever a page is referenced, **move it to the top**. The most recently used page is always on top and the **least recently used page is at the bottom**, so the victim is found without searching.",
      "",
      "**Comparison:** LRU uses **past** knowledge, where OPT needs **future** knowledge (so OPT is difficult to implement and used mainly for comparison studies). LRU is **better than FIFO but worse than OPT**; it is generally a good algorithm and frequently used."
    ),
    explanation: "Move each referenced page to the top of a stack; the bottom is the LRU victim.",
    hintSteps: ["Where in the stack is the page used longest ago?"],
    walkthroughSteps: ["Keep a stack of page numbers.", "On every reference, move the page to the top.", "Replace the page at the bottom; compare with FIFO and OPT."],
    references: ["Ch8 Virtual Memory.pdf, PDF pages 23-25"], tags: ["chapter-8", "page-replacement", "slide-question"]
  },
  freeSpace: {
    id: "os-tf-b-c9-01", type: "free", homeworkFormat: "multi-step", difficulty: "med",
    prompt: md(
      "**(a)** How to implement the free-space list? Describe the four approaches from the slides, with an advantage or disadvantage of each.",
      "",
      "**(b)** True or false, with a reason: the bit vector 1011101101101101… represents a disk where blocks 1, 5, 8, 11, 14 are free and the rest is allocated."
    ),
    sampleAnswer: md(
      "**(a)**",
      "",
      "- **Bit vector (bit map):** one bit per block; **1 = free, 0 = allocated**. Pro: simple and efficient at finding the first free block. Con: the bit map needs extra space.",
      "- **Linked list:** link all free blocks together, keeping a pointer to the first. Con: cannot get contiguous space easily.",
      "- **Grouping:** store the addresses of n free blocks in the first free block; the last of those holds the addresses of another n. Pro: the addresses of many free blocks can be found quickly.",
      "- **Counting:** keep the address of the first free block and the number of contiguous free blocks after it — entries of (device address, count). Pro: uses the fact that several contiguous blocks are often allocated or freed together.",
      "",
      "**(b) False.** The 0 bits are at positions 1, 5, 8, 11 and 14, and 0 means **allocated**, so those blocks are the allocated ones; the 1 bits are the free blocks."
    ),
    explanation: "Bit vector, linked list, grouping, counting; the exercise is false because 0 means allocated.",
    hintSteps: ["In the course's bit vector, what does a 1 mean?"],
    walkthroughSteps: ["Describe each of the four methods.", "Give one pro or con each.", "Number the bits from 0 and find the 0s: 1, 5, 8, 11, 14 — allocated."],
    references: ["Ch9 Storage.pdf, PDF pages 35-41"], tags: ["chapter-9", "free-space", "slide-question"]
  },
  controllerCommands: {
    id: "os-tf-b-c9-02", type: "free", homeworkFormat: "multi-step", difficulty: "med",
    prompt: "How does the processor give commands and data to a controller to accomplish an I/O transfer? Name the controller's four registers and what each is for, then describe the handshaking steps for a write.",
    sampleAnswer: md(
      "The controller has registers for data and control, and the processor communicates with it by **reading and writing these registers**:",
      "",
      "- **Data-in:** read by the host to get input.",
      "- **Data-out:** written by the host to send output.",
      "- **Status:** bits read by the host to learn the device's state — idle, ready for input, busy, error, transaction complete.",
      "- **Control:** written to start a command or change the mode of a device.",
      "",
      "**Handshaking** for a write:",
      "",
      "1. The host repeatedly reads the **busy bit** until it is clear (**polling**).",
      "2. The host sets the write bit in the command register and writes a byte into **data-out**.",
      "3. The host sets the **command-ready** bit.",
      "4. The controller notices command-ready and sets **busy**.",
      "5. The controller reads the command register, sees the write, reads data-out and does the I/O.",
      "6. The controller clears command-ready, clears the **error** bit to show success, and clears **busy**."
    ),
    explanation: "Through the data-in, data-out, status and control registers, coordinated by the busy and command-ready bits.",
    hintSteps: ["Register names are from the host's point of view."],
    walkthroughSteps: ["Name the four registers.", "Host polls busy, fills data-out, sets command-ready.", "Controller sets busy, does the write, clears command-ready, error and busy."],
    references: ["Ch9 Storage.pdf, PDF pages 47-51"], tags: ["chapter-9", "io-handshaking", "slide-question"]
  },
  designIssues: {
    id: "os-tf-b-c10-01", type: "free", homeworkFormat: "multi-step", difficulty: "med",
    prompt: md(
      "The three design questions of a distributed system:",
      "",
      "- Can the distributed system withstand failures?",
      "- Can the distributed system be transparent to the user both in terms of where files are stored and user mobility?",
      "- Can the distributed system be scalable to allow addition of more computation power, storage, or users?",
      "",
      "Name each design issue and explain it. For the first, explain how failures are detected and what happens afterwards."
    ),
    sampleAnswer: md(
      "**Robustness** — withstanding failures of a link, a site, or a lost message. A fault-tolerant system involves failure detection, reconfiguration and recovery.",
      "",
      "- **Detection — heartbeat protocol:** at fixed intervals linked sites exchange **I-am-up** messages. If Site A receives none from B in the interval, B is down or the message was lost, so A sends **Are-you-up?**; with no reply it repeats or tries an alternate route.",
      "- **Reconfiguration and recovery:** a link failure is broadcast to every site so routing tables are updated; a site failure is broadcast so others stop using its services; recovery is broadcast again to restore them.",
      "",
      "**Transparency** — the system appears as a conventional, centralized system; the user cannot distinguish local from remote resources.",
      "",
      "**Scalability** — the system easily accepts new resources as demand increases and reacts gracefully to increased load; compression or deduplication cut the storage and network resources used."
    ),
    explanation: "Robustness (heartbeat detection, broadcast reconfiguration), transparency, scalability.",
    hintSteps: ["Each question names its issue: withstand failures, be transparent, be scalable."],
    walkthroughSteps: ["Robustness: define, then heartbeat detection.", "Reconfiguration and recovery by broadcast.", "Transparency and scalability definitions."],
    references: ["Ch10 Network Security.pdf, PDF pages 12-17"], tags: ["chapter-10", "heartbeat", "distributed-systems", "slide-question"]
  }
} satisfies Record<string, Question>;

export const operatingSystemsTrueFinalPartA: Question[] = [...chapter6Exercises, ...bankExercises];

export const operatingSystemsTrueFinalPartB: Question[] = [
  writtenB.memoryBarrier,
  writtenB.diningPhilosophers,
  writtenB.freeHoles,
  fromBank("os-fin-c7-23"), // the paging example
  writtenB.addressExercises,
  writtenB.tlb,
  fromBank("os-fin-c7-25"), // two-level paging, slide 41
  writtenB.pageFault,
  fromBank("os-fin-c8-22"), // page-fault EAT, slide exercise 3
  writtenB.noFreeFrame,
  writtenB.slideReplacement,
  writtenB.lruImplementation,
  fromBank("os-fin-c8-20"), // FIFO / OPT / LRU exercise
  fromBank("os-fin-c9-31"), // FCFS / SCAN / C-SCAN
  writtenB.freeSpace,
  writtenB.controllerCommands,
  writtenB.designIssues,
  fromBank("os-fin-c10-27") // the RSA example
];

const questions = [...operatingSystemsTrueFinalPartA, ...operatingSystemsTrueFinalPartB];

export const operatingSystemsTrueFinal: QuizSet = {
  id: "os-true-final",
  courseId: "operating-systems",
  title: "OS True Final",
  description: `The final as the class described it. Part A: all ${operatingSystemsTrueFinalPartA.length} multiple-choice and true/false questions from the chapter 6-10 slides, word for word, in slide order. Part B: ${operatingSystemsTrueFinalPartB.length} free-response questions — every question the slides ask without answer choices, plus the slide calculations with work shown. Two hours, like the exam slot. Answers stay hidden until you submit; then check your written answers against the model answers.`,
  difficulty: "Advanced",
  estMinutes: 120,
  timerDefaultMinutes: 120,
  mode: "exam",
  // Hidden answers during the sitting; graded after submission.
  isExamSimulation: false,
  fixedOrder: true,
  questionCountTarget: questions.length,
  tags: ["final-exam", "chapters-6-10", "true-final", "real-format"],
  questions
};
