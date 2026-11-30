import type { Question } from "@/lib/types";

// The slide deck's paging example, used by several questions: 4-byte pages,
// 32 bytes of physical memory, and this page table.
const SLIDE_PAGE_TABLE = "| Page | Frame |\n|---:|---:|\n| 0 | 5 |\n| 1 | 6 |\n| 2 | 1 |\n| 3 | 2 |";

export const memoryQuestions: Question[] = [
  {
    id: "os-fin-c7-01", type: "single",
    prompt: "The mapping of a logical address to a physical address is done in hardware by the ________.",
    options: ["memory-management unit (MMU)", "memory address register", "relocation register", "dynamic loading register"], correct: [0],
    explanation: "The run-time mapping from virtual to physical addresses is done by a hardware device called the MMU. The relocation register is one part of the simplest MMU scheme, not the device itself.",
    references: ["Ch7 Memory.pptx, slides 8-10", "Assignment 4, Q1"], tags: ["chapter-7", "mmu", "slide-exercise"]
  },
  {
    id: "os-fin-c7-02", type: "single",
    prompt: "_____ is the dynamic storage-allocation algorithm which results in the smallest leftover hole in memory.",
    options: ["First fit", "Best fit", "Worst fit", "None of the above"], correct: [1],
    explanation: "Best fit allocates the smallest hole that is big enough, so what is left over is as small as possible. It must search the entire list (unless the list is kept sorted by size).",
    references: ["Ch7 Memory.pptx, slides 13, 15", "Assignment 4, Q3"], tags: ["chapter-7", "dynamic-allocation", "slide-exercise"]
  },
  {
    id: "os-fin-c7-03", type: "single",
    prompt: "_____ is the dynamic storage-allocation algorithm which results in the largest leftover hole in memory.",
    options: ["First fit", "Best fit", "Worst fit", "None of the above"], correct: [2],
    explanation: "Worst fit allocates the largest hole, so the leftover piece is the largest. Like best fit, it must search the entire list.",
    references: ["Ch7 Memory.pptx, slides 13, 16"], tags: ["chapter-7", "dynamic-allocation", "slide-exercise"]
  },
  {
    id: "os-fin-c7-04", type: "single",
    prompt: "How can external fragmentation be reduced?",
    options: ["By increasing physical memory size", "By using compaction to consolidate free memory blocks into one large block", "By allocating larger fixed-size blocks of memory to processes", "By using dynamic allocation algorithms like best-fit and worst-fit only"], correct: [1],
    explanation: "Compaction places all free memory together in one large block: move every process toward one end of memory and the holes move to the other end. Paging avoids external fragmentation altogether.",
    references: ["Ch7 Memory.pptx, slides 14, 17", "Assignment 4, Q4"], tags: ["chapter-7", "fragmentation", "assignment"]
  },
  {
    id: "os-fin-c7-05", type: "multi",
    prompt: "A process has base register 300040 and limit register 120900. Which statements are correct? Select all that apply.",
    options: ["The CPU checks every user-mode memory access against base and limit", "Address 420940 is the last legal address", "Address 300040 is legal", "An address outside the range causes a trap to the operating system", "The base and limit registers can be loaded by any user program"], correct: [0, 2, 3],
    explanation: "Legal addresses run from base up to (but not including) base + limit = 420940, so the last legal address is 420939. A violation traps to the OS. Loading base and limit is a privileged instruction.",
    walkthroughSteps: ["Legal range: base ≤ address < base + limit.", "base + limit = 300040 + 120900 = 420940, which is the first ILLEGAL address.", "Every access outside that range traps; only the kernel may load the registers."],
    references: ["Ch7 Memory.pptx, slides 3-4, 7"], tags: ["chapter-7", "memory-protection", "exam-style"], difficulty: "med"
  },
  {
    id: "os-fin-c7-06", type: "single",
    prompt: "A compiler binds a program's symbolic addresses to relocatable addresses such as \"14 bytes from the beginning of this module\". What binds those relocatable addresses to absolute addresses such as 74014?",
    options: ["The linker or loader", "The MMU, at compile time", "The page table", "The CPU scheduler"], correct: [0],
    explanation: "Source code uses symbolic addresses; the compiler produces relocatable addresses; the linker or loader binds them to absolute addresses.",
    references: ["Ch7 Memory.pptx, slide 5"], tags: ["chapter-7", "address-binding", "exam-style"]
  },
  {
    id: "os-fin-c7-07", type: "single",
    prompt: "Consider a logical address with a page size of 8 KB. How many bits must be used to represent the page offset in the logical address?",
    options: ["10", "8", "13", "12"], correct: [2],
    explanation: "8 KB = 8 × 2^10 = 2^3 × 2^10 = 2^13 bytes. Addressing 2^13 bytes inside a page takes 13 bits.",
    walkthroughSteps: ["Convert to a power of two: 1 KB = 2^10 bytes, so 8 KB = 2^3 × 2^10.", "Add the exponents: 2^13.", "The offset needs n bits where 2^n = page size, so n = 13."],
    references: ["Ch7 Memory.pptx, slide 27"], tags: ["chapter-7", "address-bits", "slide-exercise"]
  },
  {
    id: "os-fin-c7-08", type: "single",
    prompt: "Assume a system has a TLB hit ratio of 90%. It requires 15 nanoseconds to access the TLB, and 85 nanoseconds to access main memory. What is the effective memory access time in nanoseconds for this system?",
    options: ["108.5", "100", "22", "176.5"], correct: [0],
    explanation: "Hit: TLB + memory = 15 + 85 = 100 ns. Miss: TLB + page table in memory + data = 15 + 85 + 85 = 185 ns. EAT = 0.90 × 100 + 0.10 × 185 = 90 + 18.5 = 108.5 ns.",
    walkthroughSteps: ["A hit costs one TLB lookup and one memory access: 100 ns.", "A miss costs the TLB lookup, a memory access for the page table, and one for the data: 185 ns.", "Weight by the hit ratio: 0.9 × 100 + 0.1 × 185 = 108.5 ns."],
    references: ["Ch7 Memory.pptx, slides 24-26, 28"], tags: ["chapter-7", "tlb-eat", "slide-exercise"], difficulty: "med"
  },
  {
    id: "os-fin-c7-09", type: "single",
    prompt: "Given the logical address 0xAEF9 (in hexadecimal) with a page size of 256 bytes, what is the page offset?",
    options: ["0xAE", "0xF9", "0xA", "0xF900"], correct: [1],
    explanation: "256 = 2^8, so the offset is the low 8 bits. Each hex digit is 4 bits, so the offset is the last two hex digits: 0xF9. The page number is 0xAE.",
    walkthroughSteps: ["Page size 256 = 2^8, so 8 offset bits.", "8 bits = two hex digits.", "Low two digits of 0xAEF9: 0xF9 (page number 0xAE)."],
    references: ["Ch7 Memory.pptx, slide 29"], tags: ["chapter-7", "address-bits", "slide-exercise"]
  },
  {
    id: "os-fin-c7-10", type: "fill",
    prompt: "Given the logical address 1000 (decimal) with a page size of 256 bytes, what is the page offset? Enter a number.",
    correct: ["232"],
    explanation: "1000 = 3 × 256 + 232, so the address is page 3, offset 232.",
    hintSteps: ["Offset = address mod page size."],
    walkthroughSteps: ["3 × 256 = 768, and 4 × 256 = 1024 is too big.", "1000 − 768 = 232.", "Page 3, offset 232."],
    references: ["Ch7 Memory.pptx, slide 30"], tags: ["chapter-7", "paging-translation", "slide-exercise"]
  },
  {
    id: "os-fin-c7-11", type: "fill",
    prompt: `Use the slide's paging example: page size 4 bytes, physical memory 32 bytes, and this page table.\n\n${SLIDE_PAGE_TABLE}\n\nWhat physical address does logical address 6 map to? Enter a number.`,
    correct: ["26"],
    explanation: "6 = 1 × 4 + 2, so page 1, offset 2. Page 1 is in frame 6, so the physical address is 6 × 4 + 2 = 26.",
    hintSteps: ["Split the address: page = address div page size, offset = address mod page size.", "Physical address = frame × page size + offset."],
    walkthroughSteps: ["6 div 4 = 1 and 6 mod 4 = 2: page 1, offset 2.", "The page table maps page 1 to frame 6.", "6 × 4 + 2 = 26. In binary: logical 01|10 becomes physical 110|10 = 11010 = 26."],
    references: ["Ch7 Memory.pptx, slides 22-23"], tags: ["chapter-7", "paging-translation", "slide-example"], difficulty: "med"
  },
  {
    id: "os-fin-c7-12", type: "fill",
    prompt: `Same paging example: page size 4 bytes, physical memory 32 bytes.\n\n${SLIDE_PAGE_TABLE}\n\nWhat physical address does logical address 13 map to? Enter a number.`,
    correct: ["9"],
    explanation: "13 = 3 × 4 + 1, so page 3, offset 1. Page 3 is in frame 2, so the physical address is 2 × 4 + 1 = 9.",
    hintSteps: ["Find the page and offset first, then look up the frame."],
    walkthroughSteps: ["13 div 4 = 3, 13 mod 4 = 1.", "Page 3 → frame 2.", "2 × 4 + 1 = 9."],
    references: ["Ch7 Memory.pptx, slides 22-23"], tags: ["chapter-7", "paging-translation", "slide-example"], difficulty: "med"
  },
  {
    id: "os-fin-c7-13", type: "single",
    prompt: "Units matter on this exam. Which statement is correct?",
    options: ["1 GB = 2^20 bytes", "1 TB = 2^40 bytes", "1 MB = 2^30 bytes", "1 KB = 2^8 bytes"], correct: [1],
    explanation: "Each step up multiplies by 2^10: 1 KB = 2^10, 1 MB = 2^20, 1 GB = 2^30, 1 TB = 2^40 bytes. A slip of one step (writing 1 GB = 2^20) throws every later exponent off by 10.",
    references: ["Ch7 Memory.pptx, slides 27, 33", "Class review notes: \"we need to know units\""], tags: ["chapter-7", "address-bits", "units", "exam-style"]
  },
  {
    id: "os-fin-c7-14", type: "single",
    prompt: "Assuming a 1-KB page size, what are the page number and offset for the address reference 42095 (decimal)?",
    options: ["Page 41, offset 111", "Page 42, offset 95", "Page 41, offset 95", "Page 40, offset 1135"], correct: [0],
    explanation: "1 KB = 1024. 41 × 1024 = 41984, and 42095 − 41984 = 111. So page 41, offset 111. Splitting the decimal digits (42 | 095) is not division by 1024.",
    walkthroughSteps: ["Page = 42095 div 1024 = 41.", "41 × 1024 = 41984.", "Offset = 42095 − 41984 = 111."],
    references: ["Assignment 4, Q11(b)", "Ch7 Memory.pptx, slide 20"], tags: ["chapter-7", "paging-translation", "assignment"], difficulty: "med"
  },
  {
    id: "os-fin-c7-15", type: "single",
    prompt: "With a 1-KB page size, what are the page number and offset of the logical address 0x3A7F?",
    options: ["Page 0x3A, offset 0x7F", "Page 14, offset 0x27F", "Page 58, offset 0x27F", "Page 14, offset 0x7F"], correct: [1],
    explanation: "1 KB = 2^10, so the offset is the low 10 bits. 0x3A7F = 0011 1010 0111 1111. The low 10 bits are 10 0111 1111 = 0x27F; the remaining high bits 001110 = 14.",
    walkthroughSteps: ["10 offset bits — not a whole number of hex digits, so write the address in binary.", "0x3A7F = 0011 1010 0111 1111.", "Low 10 bits: 10 0111 1111 = 0x27F. High 6 bits: 001110 = 14."],
    references: ["Ch7 Memory.pptx, slides 20, 29"], tags: ["chapter-7", "address-bits", "exam-style"], difficulty: "hard"
  },
  {
    id: "os-fin-c7-16", type: "single",
    prompt: "In paging, what does each entry in a page table typically contain?",
    options: ["Logical address and physical address mapping", "Page number and offset information", "Frame number and valid-invalid bit", "Base address and limit register values"], correct: [2],
    explanation: "The page number is the INDEX into the page table; the entry holds the frame number, plus bits such as valid-invalid and protection (read-only / read-write).",
    references: ["Ch7 Memory.pptx, slides 20, 31-32", "Assignment 4, Q8"], tags: ["chapter-7", "page-table", "assignment"]
  },
  {
    id: "os-fin-c7-17", type: "multi",
    prompt: "Which statements about implementing the page table are correct? Select all that apply.",
    options: ["The page table is kept in main memory", "The page-table base register (PTBR) points to the page table", "Without a TLB, every data or instruction access needs two memory accesses", "The TLB holds a copy of the entire page table", "The TLB is also called associative memory"], correct: [0, 1, 2, 4],
    explanation: "One access reads the page-table entry and one reads the data — the two-memory-access problem that the TLB solves. The TLB is a small fast cache of SOME page-table entries, not the whole table.",
    references: ["Ch7 Memory.pptx, slides 24-25"], tags: ["chapter-7", "tlb-eat", "exam-style"]
  },
  {
    id: "os-fin-c7-18", type: "single",
    prompt: "A(n) ____ page table has one page entry for each frame of memory.",
    options: ["inverted", "clustered", "forward-mapped", "virtual"], correct: [0],
    explanation: "An inverted page table has one entry per physical frame, instead of one entry per page. Each entry holds the virtual address of the page in that frame and the process that owns it.",
    references: ["Ch7 Memory.pptx, slides 39-40"], tags: ["chapter-7", "page-table-structure", "slide-exercise"]
  },
  {
    id: "os-fin-c7-19", type: "single",
    prompt: "Consider a 32-bit address for a two-level paging system with an 8 KB page size. The outer page table has 1024 entries. How many bits are used to represent the second-level page table?",
    options: ["10", "8", "12", "9"], correct: [3],
    explanation: "Offset: 8 KB = 2^13, so 13 bits. Outer table: 1024 = 2^10 entries, so 10 bits. Second level: 32 − 10 − 13 = 9 bits.",
    walkthroughSteps: ["Offset bits from the page size: 13.", "Outer-index bits from the outer table's entries: 10.", "Whatever is left is the second-level index: 32 − 13 − 10 = 9."],
    references: ["Ch7 Memory.pptx, slides 34-35, 41"], tags: ["chapter-7", "page-table-structure", "slide-exercise"], difficulty: "med"
  },
  {
    id: "os-fin-c7-20", type: "single",
    prompt: "A system uses a 32-bit virtual address in a two-level paging scheme. The page size is 4KB. The first-level page table has 1024 entries. How many bits are used to access the second-level page table?",
    options: ["10", "12", "20", "8"], correct: [0],
    explanation: "4 KB = 2^12, so 12 offset bits; 1024 = 2^10, so 10 first-level bits; 32 − 12 − 10 = 10 second-level bits. This is the slide's 10 | 10 | 12 layout.",
    references: ["Assignment 4, Q12", "Ch7 Memory.pptx, slide 35"], tags: ["chapter-7", "page-table-structure", "assignment"]
  },
  {
    id: "os-fin-c7-21", type: "single",
    prompt: "Which of the following statements are true with respect to hashed page tables?",
    options: ["They only work for sparse address spaces.", "The virtual address is used to hash into the hash table.", "A common approach for handling address spaces larger than 32 bits.", "Hash table collisions do not occur because of the importance of paging."], correct: [2],
    explanation: "C: hashed page tables are common for address spaces larger than 32 bits. B is the trap — the slide says the hash value is the virtual PAGE NUMBER, not the whole virtual address. Collisions do occur, which is why each slot holds a chain.",
    references: ["Ch7 Memory.pptx, slides 37-38, 42"], tags: ["chapter-7", "page-table-structure", "slide-exercise"]
  },
  {
    id: "os-fin-c7-22", type: "single",
    prompt: "A hashed page table uses f(p) = p mod 5. Virtual pages 3, 8, 12, 13 and 17 are inserted. Which slot has the longest chain, and what does each element in a chain hold?",
    options: ["Slot 3 (pages 3, 8, 13); each element holds the virtual page number, the frame number, and a pointer to the next element", "Slot 2 (pages 12, 17); each element holds only a frame number", "Slot 3 (pages 3, 8, 13); each element holds the offset and the frame number", "Every slot has one page, because hashing never collides"], correct: [0],
    explanation: "3, 8 and 13 all leave remainder 3; 12 and 17 leave remainder 2. Each element stores (1) the virtual page number, (2) the mapped frame, and (3) a pointer to the next element, and the lookup compares virtual page numbers along the chain.",
    walkthroughSteps: ["3 mod 5 = 3, 8 mod 5 = 3, 13 mod 5 = 3.", "12 mod 5 = 2, 17 mod 5 = 2.", "Slot 3 has the three-element chain; the VPN is stored so the search can tell the entries apart."],
    references: ["Ch7 Memory.pptx, slides 37-38"], tags: ["chapter-7", "page-table-structure", "hashing", "exam-style"], difficulty: "med"
  },
  {
    id: "os-fin-c7-23", type: "free",
    prompt: `**Paging example.** A system has 4-byte pages and 32 bytes of physical memory. A process has a 16-byte logical address space and this page table:\n\n${SLIDE_PAGE_TABLE}\n\n(a) How many bits are in a logical address, and how are they split into page number and offset?\n\n(b) How many bits are in a physical address, and how are they split?\n\n(c) Translate logical addresses 0, 6 and 13 to physical addresses, showing the binary.`,
    explanation: "The exam was said to include a paging example of exactly this kind. Logical: 4 bits (2 page | 2 offset). Physical: 5 bits (3 frame | 2 offset). 0 → 20, 6 → 26, 13 → 9.",
    sampleAnswer: "(a) 16 bytes = 2^4, so a logical address has 4 bits. The page size is 4 = 2^2, so the low 2 bits are the offset and the high 2 bits are the page number (4 pages).\n\n(b) 32 bytes = 2^5, so a physical address has 5 bits: 3 frame bits (8 frames) and 2 offset bits. The offset is copied unchanged.\n\n(c)\n- 0 = 00|00 → page 0, offset 0 → frame 5 = 101 → 101|00 = **20**\n- 6 = 01|10 → page 1, offset 2 → frame 6 = 110 → 110|10 = **26**\n- 13 = 11|01 → page 3, offset 1 → frame 2 = 010 → 010|01 = **9**\n\nCheck with arithmetic: frame × 4 + offset gives 5×4+0 = 20, 6×4+2 = 26, 2×4+1 = 9.",
    hintSteps: ["Number of address bits = log2(size of the space).", "Offset bits = log2(page size). The offset is never translated.", "Replace the page bits with the frame bits from the table."],
    walkthroughSteps: ["Logical: 2^4 bytes → 4 bits; 2 offset bits, 2 page bits.", "Physical: 2^5 bytes → 5 bits; 2 offset bits, 3 frame bits.", "Translate each address: split, look up the frame, glue the frame bits to the unchanged offset.", "Confirm with frame × page size + offset."],
    references: ["Ch7 Memory.pptx, slides 20-23", "Class notes: \"we will have a paging example for the exam\""], tags: ["chapter-7", "paging-translation", "exam-style"], difficulty: "med", homeworkFormat: "multi-step"
  },
  {
    id: "os-fin-c7-24", type: "free",
    prompt: "Assuming a 1-KB page size, what are the page numbers and offsets for the following address references (provided as decimal numbers)?\n\n(a) 3085\n\n(b) 42095",
    explanation: "Divide by 1024: the quotient is the page number and the remainder is the offset. 3085 → page 3, offset 13. 42095 → page 41, offset 111.",
    sampleAnswer: "1 KB = 1024 bytes. Page number = address div 1024; offset = address mod 1024.\n\n(a) 3 × 1024 = 3072 and 3085 − 3072 = 13, so **page 3, offset 13**.\n\n(b) 41 × 1024 = 41984 and 42095 − 41984 = 111, so **page 41, offset 111**.",
    hintSteps: ["Find the largest multiple of 1024 that does not exceed the address."],
    walkthroughSteps: ["Write the formulas: page = address div 1024, offset = address mod 1024.", "3085: 3 × 1024 = 3072, remainder 13.", "42095: 41 × 1024 = 41984, remainder 111.", "Page numbers start at 0, so these are pages 3 and 41."],
    references: ["Assignment 4, Q11", "Ch7 Memory.pptx, slides 20, 30"], tags: ["chapter-7", "paging-translation", "assignment"], homeworkFormat: "calc"
  },
  {
    id: "os-fin-c7-25", type: "free",
    prompt: "A system has 32-bit logical addresses, an 8 KB page size, and a two-level page table whose outer table has 1024 entries.\n\n(a) How many bits are the offset, the outer index, and the inner index?\n\n(b) How many entries does each inner page table have?\n\n(c) With a single-level table instead, how many entries would the page table have?\n\n(d) Why is the page table paged at all?",
    explanation: "Offset 13, outer 10, inner 9. Each inner table has 2^9 = 512 entries. A single-level table would need 2^19 = 524,288 entries per process, which is why it is broken up.",
    sampleAnswer: "(a) 8 KB = 2^13 → **13 offset bits**. 1024 = 2^10 → **10 outer bits**. Inner: 32 − 13 − 10 = **9 bits**. Layout: p1 (10) | p2 (9) | d (13).\n\n(b) 9 inner bits → 2^9 = **512 entries** per inner table.\n\n(c) The page number would be 32 − 13 = 19 bits → 2^19 = **524,288 entries**.\n\n(d) With 2^32 or larger address spaces the page table itself becomes huge and would need a large contiguous block of memory. Paging the page table splits it into page-sized pieces that can be allocated noncontiguously, and inner tables for unused regions need not exist.",
    hintSteps: ["Start from the offset: it depends only on the page size.", "The outer index comes from the number of outer entries; the inner index is what remains."],
    walkthroughSteps: ["8 KB = 2^13 → 13 offset bits.", "1024 outer entries → 10 bits.", "Inner bits = 32 − 13 − 10 = 9, giving 512 entries per inner table.", "Single-level: 19-bit page number → 2^19 entries; that size is the reason for hierarchical paging."],
    references: ["Ch7 Memory.pptx, slides 33-36, 41"], tags: ["chapter-7", "page-table-structure", "exam-style"], difficulty: "med", homeworkFormat: "multi-step"
  },
  {
    id: "os-fin-c7-26", type: "free",
    prompt: "(a) Using the slide's simplified model — memory access 10 ns, a TLB hit needs one memory access and a miss needs two, TLB time ignored — compute the effective access time for an 80% hit ratio.\n\n(b) A system has a TLB hit ratio of 80%, a TLB lookup of 20 ns and a memory access of 100 ns. Compute the effective access time, counting the TLB lookup on every reference.",
    explanation: "(a) 0.80 × 10 + 0.20 × 20 = 12 ns. (b) 0.80 × 120 + 0.20 × 220 = 96 + 44 = 140 ns.",
    sampleAnswer: "EAT = hit ratio × (time on a hit) + miss ratio × (time on a miss).\n\n(a) Hit = 10 ns (one access). Miss = 20 ns (page table + data). EAT = 0.80 × 10 + 0.20 × 20 = 8 + 4 = **12 ns**.\n\n(b) Hit = 20 + 100 = 120 ns. Miss = 20 + 100 + 100 = 220 ns. EAT = 0.80 × 120 + 0.20 × 220 = 96 + 44 = **140 ns**.\n\nThe common slip in (b) is forgetting the TLB lookup on a miss, which gives 0.8 × 120 + 0.2 × 200 = 136 ns.",
    hintSteps: ["Write the cost of a hit and the cost of a miss separately before weighting them.", "A miss still looked in the TLB first."],
    walkthroughSteps: ["Hit cost and miss cost for (a): 10 and 20 ns.", "Weight them: 12 ns.", "Hit cost and miss cost for (b): 120 and 220 ns.", "Weight them: 140 ns."],
    references: ["Ch7 Memory.pptx, slides 24-26, 28"], tags: ["chapter-7", "tlb-eat", "exam-style"], difficulty: "med", homeworkFormat: "calc"
  }
];

export const virtualMemoryQuestions: Question[] = [
  {
    id: "os-fin-c8-01", type: "single",
    prompt: "Which of the following is a benefit of allowing a program that is only partially in memory to execute?",
    options: ["Programs can be written to use more memory than is available in physical memory.", "CPU utilization and throughput is increased.", "Less I/O is needed to load or swap each user program into memory.", "All of the above"], correct: [3],
    explanation: "All three are on the Background slide: programs are no longer constrained by physical memory, more programs fit at once (better CPU utilization), and less I/O is needed to load or swap them.",
    references: ["Ch8 Virtual Memory.pdf, PDF pages 3, 6"], tags: ["chapter-8", "virtual-memory", "slide-exercise"]
  },
  {
    id: "os-fin-c8-02", type: "single",
    prompt: "In general, virtual memory decreases the degree of multiprogramming in a system.",
    options: ["True", "False"], correct: [1],
    explanation: "False. Each process needs less physical memory while running, so MORE processes fit in memory — virtual memory increases the degree of multiprogramming.",
    references: ["Ch8 Virtual Memory.pdf, PDF pages 3, 7"], tags: ["chapter-8", "virtual-memory", "slide-exercise"]
  },
  {
    id: "os-fin-c8-03", type: "single",
    prompt: "What is the main advantage of virtual memory?",
    options: ["It eliminates the need for physical memory.", "It allows the execution of processes that are not fully in memory.", "It increases the size of physical memory.", "It reduces CPU utilization."], correct: [1],
    explanation: "Virtual memory separates logical memory from physical memory so a process can run while only part of it is in memory. Physical memory is unchanged.",
    references: ["Assignment 4, Q5", "Ch8 Virtual Memory.pdf, PDF pages 2, 4"], tags: ["chapter-8", "virtual-memory", "assignment"]
  },
  {
    id: "os-fin-c8-04", type: "single",
    prompt: "On a system with demand-paging, a process will experience a high page fault rate when the process begins execution.",
    options: ["True", "False"], correct: [0],
    explanation: "True. Demand paging starts with every entry marked invalid, so the first references to each page all fault until the working pages are loaded.",
    references: ["Ch8 Virtual Memory.pdf, PDF pages 9-10, 15", "Assignment 4, Q2"], tags: ["chapter-8", "demand-paging", "slide-exercise"]
  },
  {
    id: "os-fin-c8-05", type: "single",
    prompt: "A page fault occurs when",
    options: ["a page in memory gets corrupted.", "the size of a process is larger than the size of the physical memory.", "a process tries to access a page that is not loaded in memory.", "the page table is not large enough to include all page table entries."], correct: [2],
    explanation: "Access to a page whose page-table entry is marked invalid (not in memory) traps to the OS: a page fault.",
    references: ["Ch8 Virtual Memory.pdf, PDF pages 10, 16"], tags: ["chapter-8", "demand-paging", "slide-exercise"]
  },
  {
    id: "os-fin-c8-06", type: "single",
    prompt: "Under demand paging, what is the valid-invalid bit of every page-table entry set to when a process starts?",
    options: ["v (valid) — every page is loaded at startup", "i (invalid) — no page is in memory yet", "v for code pages and i for data pages", "It is not set until the first page fault"], correct: [1],
    explanation: "Initially the bit is i on all entries. Pages are brought in only when needed, and each first access to an i page causes a page fault.",
    references: ["Ch8 Virtual Memory.pdf, PDF pages 9-10"], tags: ["chapter-8", "demand-paging", "exam-style"]
  },
  {
    id: "os-fin-c8-07", type: "single",
    prompt: "Which is the correct order for handling a page fault when a free frame is available?",
    options: ["Trap to the OS → find a free frame → read the page from disk into it → reset the page table (set v) → restart the instruction", "Restart the instruction → trap to the OS → reset the page table → read the page", "Find a free frame → terminate the process → read the page → reset the page table", "Read the page from disk → trap to the OS → restart the instruction → reset the page table"], correct: [0],
    explanation: "The reference traps; the OS finds a free frame, loads the page, resets the page table to mark it valid, and restarts the instruction that faulted.",
    references: ["Ch8 Virtual Memory.pdf, PDF pages 11-12"], tags: ["chapter-8", "demand-paging", "exam-style"]
  },
  {
    id: "os-fin-c8-08", type: "single",
    prompt: "What is the purpose of a free-frame list in demand paging?",
    options: ["To store corrupted pages for debugging purposes.", "To keep track of available frames for allocation during a page fault.", "To optimize CPU scheduling for processes in memory.", "To manage virtual address translation efficiently."], correct: [1],
    explanation: "The free-frame list is a pool of free frames for satisfying page faults. At startup all available memory is on it.",
    references: ["Assignment 4, Q6", "Ch8 Virtual Memory.pdf, PDF page 12"], tags: ["chapter-8", "demand-paging", "assignment"]
  },
  {
    id: "os-fin-c8-09", type: "single",
    prompt: "What is the effective access time (EAT) in virtual memory?",
    options: ["The time taken to access a free frame from secondary storage during a page fault.", "The average time required to access memory, considering both hits and misses (page faults).", "The time taken to load an entire process into memory before execution starts.", "The time required to map logical addresses to physical addresses using MMU hardware."], correct: [1],
    explanation: "EAT = (1 − p) × memory access + p × (access with page fault): the average over references that fault and references that do not.",
    references: ["Assignment 4, Q7", "Ch8 Virtual Memory.pdf, PDF page 13"], tags: ["chapter-8", "demand-paging-eat", "assignment"]
  },
  {
    id: "os-fin-c8-10", type: "single",
    prompt: "If memory access time is 250 nanoseconds and average page fault service time 10 milliseconds, the probability of page faults must be less than ______ to keep the performance degradation less than 20%.",
    options: ["0.0000025", "0.000005", "0.0000075", "0.00001"], correct: [1],
    explanation: "20% degradation allows EAT up to 1.2 × 250 = 300 ns. 300 > (1 − p) × 250 + p × 10,000,000 = 250 + 9,999,750p, so p < 50 / 9,999,750 ≈ 0.000005.",
    walkthroughSteps: ["Convert: 10 ms = 10,000,000 ns.", "Limit: 250 × 1.20 = 300 ns.", "300 > 250 + 9,999,750p → p < 50 / 9,999,750 ≈ 5 × 10^-6."],
    references: ["Ch8 Virtual Memory.pdf, PDF pages 13-14, 17"], tags: ["chapter-8", "demand-paging-eat", "slide-exercise"], difficulty: "hard"
  },
  {
    id: "os-fin-c8-11", type: "single",
    prompt: "A system has a memory access time of 200 nanoseconds. When a page fault occurs, it takes an average of 10 milliseconds to service. What is the maximum acceptable page fault rate if the performance degradation must be kept below 15%?",
    options: ["About 3 × 10^-6", "About 1.5 × 10^-5", "About 3 × 10^-5", "About 2.5 × 10^-6"], correct: [0],
    explanation: "EAT must stay below 1.15 × 200 = 230 ns. 200 + p(10,000,000 − 200) < 230 → 9,999,800p < 30 → p < 3.0 × 10^-6, about one fault per 333,000 references.",
    walkthroughSteps: ["10 ms = 10,000,000 ns.", "Limit 230 ns.", "9,999,800p < 30 → p < 3.0 × 10^-6."],
    references: ["Assignment 4, Q13", "Ch8 Virtual Memory.pdf, PDF page 14"], tags: ["chapter-8", "demand-paging-eat", "assignment"], difficulty: "hard"
  },
  {
    id: "os-fin-c8-12", type: "fill",
    prompt: "The slide's example: memory access 200 ns, page-fault service 8 ms. If one access out of 1,000 causes a page fault, what is the EAT in MICROseconds? Enter a number.",
    correct: ["8.2", "8.20", "8.1998"],
    explanation: "EAT = 200 + p × 7,999,800 = 200 + 7,999.8 = 8,199.8 ns ≈ 8.2 μs — about 40 times slower than 200 ns.",
    hintSteps: ["Work in nanoseconds, then convert: 1 μs = 1,000 ns."],
    walkthroughSteps: ["(1 − p) × 200 + p × 8,000,000 = 200 + p × 7,999,800.", "p = 0.001 → 200 + 7,999.8 = 8,199.8 ns.", "8,199.8 ns = 8.2 μs."],
    references: ["Ch8 Virtual Memory.pdf, PDF page 14"], tags: ["chapter-8", "demand-paging-eat", "slide-example"], difficulty: "med"
  },
  {
    id: "os-fin-c8-13", type: "multi",
    prompt: "Which unit conversions are correct? Select all that apply.",
    options: ["1 ms = 10^-3 s", "1 μs = 10^-6 s", "1 ns = 10^-9 s", "8 ms = 8,000,000 ns", "10 ms = 10,000 ns"], correct: [0, 1, 2, 3],
    explanation: "1 ms = 10^6 ns, so 8 ms = 8,000,000 ns and 10 ms = 10,000,000 ns. Mixing ms and ns without converting is the usual way to get an EAT question wrong.",
    references: ["Ch8 Virtual Memory.pdf, PDF page 14", "Class review notes: \"units matter, pay attention\""], tags: ["chapter-8", "units", "exam-style"]
  },
  {
    id: "os-fin-c8-14", type: "single",
    prompt: "What happens if there are no free frames available during a page fault?",
    options: ["The system terminates the process causing the page fault immediately", "The OS uses a page replacement algorithm to select and replace an existing frame", "The OS swaps out all pages belonging to other processes to create space", "The OS increases physical memory dynamically to accommodate new pages"], correct: [1],
    explanation: "Basic page replacement: find the page on disk; if no frame is free, a page-replacement algorithm picks a victim frame; bring the page into the freed frame, update the tables, and restart the instruction.",
    references: ["Assignment 4, Q9", "Ch8 Virtual Memory.pdf, PDF pages 19-20"], tags: ["chapter-8", "page-replacement", "assignment"]
  },
  {
    id: "os-fin-c8-15", type: "single",
    prompt: "Which page-replacement algorithm replaces the page that has not been used for the longest period of time?",
    options: ["FIFO", "Optimal (OPT)", "LRU", "Random"], correct: [2],
    explanation: "LRU looks at the PAST: it evicts the page whose last use is farthest back. OPT looks at the FUTURE: it evicts the page whose next use is farthest away.",
    references: ["Assignment 4, Q10", "Ch8 Virtual Memory.pdf, PDF page 24"], tags: ["chapter-8", "page-replacement", "assignment"]
  },
  {
    id: "os-fin-c8-16", type: "single",
    prompt: "Why is the optimal (OPT) page-replacement algorithm used mainly for comparison studies?",
    options: ["It needs knowledge of the future reference string", "It always causes more faults than FIFO", "It requires a hardware stack", "It only works with one frame"], correct: [0],
    explanation: "OPT replaces the page that will not be used for the longest time, which requires knowing future references. It is the lower bound other algorithms are measured against.",
    references: ["Ch8 Virtual Memory.pdf, PDF page 23"], tags: ["chapter-8", "page-replacement", "exam-style"]
  },
  {
    id: "os-fin-c8-17", type: "single",
    prompt: "In the stack implementation of LRU, what happens when a page is referenced, and where is the replacement victim?",
    options: ["The page moves to the top of the stack; the victim is at the bottom", "The page moves to the bottom; the victim is at the top", "Nothing moves on a hit; the victim is the oldest page loaded", "The stack is cleared; the victim is chosen at random"], correct: [0],
    explanation: "Every reference moves the page to the top, so the bottom of the stack is always the least recently used page.",
    references: ["Ch8 Virtual Memory.pdf, PDF page 25"], tags: ["chapter-8", "page-replacement", "exam-style"]
  },
  {
    id: "os-fin-c8-18", type: "single",
    prompt: "The slide's reference string is 7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1 with 3 frames, all initially empty. How many page faults do FIFO, LRU and OPT cause?",
    options: ["FIFO 15, LRU 12, OPT 9", "FIFO 12, LRU 15, OPT 9", "FIFO 15, LRU 9, OPT 12", "FIFO 14, LRU 12, OPT 10"], correct: [0],
    explanation: "FIFO 15, LRU 12, OPT 9. The order OPT ≤ LRU ≤ FIFO is typical: LRU is better than FIFO but worse than OPT.",
    references: ["Ch8 Virtual Memory.pdf, PDF pages 22-24"], tags: ["chapter-8", "page-replacement", "slide-example"], difficulty: "hard"
  },
  {
    id: "os-fin-c8-19", type: "single",
    prompt: "Suppose we have the page accesses 1 2 3 4 2 3 4 1 2 1 1 3 1 4 and three frames. Using FIFO, OPT and LRU, what are the numbers of page faults?",
    options: ["FIFO 8, OPT 6, LRU 8", "FIFO 8, OPT 6, LRU 7", "FIFO 9, OPT 6, LRU 8", "FIFO 7, OPT 5, LRU 7"], correct: [0],
    explanation: "FIFO 8, OPT 6, LRU 8. Worked traces are in the written version of this exercise.",
    references: ["Ch8 Virtual Memory.pdf, PDF page 26"], tags: ["chapter-8", "page-replacement", "slide-exercise"], difficulty: "hard"
  },
  {
    id: "os-fin-c8-20", type: "free",
    prompt: "Suppose we have the following page accesses: 1 2 3 4 2 3 4 1 2 1 1 3 1 4, and there are three frames within our system. Using the FIFO, OPT and LRU replacement algorithms, what are the numbers of page faults for the given reference string? Show the frame contents after each fault.",
    explanation: "FIFO 8, OPT 6, LRU 8.",
    sampleAnswer: "All frames start empty; F marks a fault and shows the frames afterwards.\n\n**FIFO** (evict the page loaded earliest):\n1:F[1] 2:F[1 2] 3:F[1 2 3] 4:F[4 2 3] 2:hit 3:hit 4:hit 1:F[4 1 3] 2:F[4 1 2] 1:hit 1:hit 3:F[3 1 2] 1:hit 4:F[3 4 2] → **8 faults**\n\n**OPT** (evict the page used farthest in the future):\n1:F 2:F 3:F 4:F[4 2 3] (1 is next used last of 1, 2, 3) 2:hit 3:hit 4:hit 1:F[1 2 3] (4 is not used again until the end) 2, 1, 1, 3, 1: hits 4:F → **6 faults**\n\n**LRU** (evict the page whose last use is farthest back):\n1:F 2:F 3:F 4:F[4 2 3] 2, 3, 4: hits 1:F[4 1 3] (2 is least recent) 2:F[4 1 2] 1, 1: hits 3:F[3 1 2] 1:hit 4:F[3 1 4] → **8 faults**",
    hintSteps: ["The first three references always fault with three empty frames.", "On each fault ask: FIFO — which page arrived first? LRU — which was used longest ago? OPT — which is needed latest?"],
    walkthroughSteps: ["Fill the three frames: three faults for every algorithm.", "Reference 4 faults everywhere; FIFO and LRU evict 1, and OPT also evicts 1 because it is needed latest.", "Track hits on 2, 3, 4; then handle 1, 2, 3 and 4 with each rule.", "Count: FIFO 8, OPT 6, LRU 8."],
    references: ["Ch8 Virtual Memory.pdf, PDF pages 22-26"], tags: ["chapter-8", "page-replacement", "slide-exercise"], difficulty: "hard", homeworkFormat: "multi-step"
  },
  {
    id: "os-fin-c8-21", type: "free",
    prompt: "Apply the (1) FIFO, (2) LRU, and (3) optimal (OPT) replacement algorithms for the following page-reference string:\n\n2, 6, 9, 2, 4, 2, 1, 7, 3, 0, 5, 2, 1, 2, 9\n\nIndicate the number of page faults for each algorithm, assuming demand paging with three frames.",
    explanation: "FIFO 13, LRU 12, OPT 10.",
    sampleAnswer: "**FIFO:** hits only at reference 4 (page 2) and reference 14 (page 2). At reference 5, page 4 evicts page 2 even though 2 was just used — FIFO ignores use — so reference 6 faults. **13 faults.**\n\n**LRU:** hits at references 4, 6 and 14. At reference 5, page 6 is least recently used, so 2 stays and reference 6 is a hit. **12 faults.**\n\n**OPT:** hits at references 4, 6, 12, 13 and 14. For example, at reference 8 (page 7) the frames hold 2, 1, 9 with next uses at references 12, 13 and 15, so 9 is evicted. **10 faults.**\n\nResult: FIFO 13, LRU 12, OPT 10.",
    hintSteps: ["Write the reference positions 1-15 above the string so you can name hits by position.", "For OPT, look ahead to find each resident page's next use."],
    walkthroughSteps: ["All three algorithms fault on 2, 6, 9 and hit on the second 2.", "Reference 5 (page 4): FIFO evicts 2, LRU evicts 6, and OPT evicts 6, which is never used again.", "Continue each trace, counting faults.", "FIFO 13, LRU 12, OPT 10."],
    references: ["Assignment 4, Q14", "Ch8 Virtual Memory.pdf, PDF pages 22-25"], tags: ["chapter-8", "page-replacement", "assignment"], difficulty: "hard", homeworkFormat: "multi-step"
  },
  {
    id: "os-fin-c8-22", type: "free",
    prompt: "A demand-paged system has a memory access time of 250 ns and an average page-fault service time of 10 ms.\n\n(a) Write the EAT formula with these numbers in nanoseconds and simplify it.\n\n(b) What must the page-fault rate be below to keep the performance degradation under 20%?\n\n(c) Express that as roughly one page fault per how many memory accesses?",
    explanation: "EAT = 250 + 9,999,750p ns; p < 5 × 10^-6; about one fault per 200,000 accesses.",
    sampleAnswer: "(a) 10 ms = 10,000,000 ns.\nEAT = (1 − p) × 250 + p × 10,000,000 = 250 − 250p + 10,000,000p = **250 + 9,999,750p ns**.\n\n(b) Under 20% degradation: EAT < 1.20 × 250 = 300 ns.\n250 + 9,999,750p < 300 → 9,999,750p < 50 → p < 50 / 9,999,750 ≈ **0.000005 (5 × 10^-6)**.\n\n(c) 1 / 0.000005 = 200,000, so fewer than **one page fault in every 200,000 accesses**.",
    hintSteps: ["Convert the page-fault time into nanoseconds before writing anything else.", "20% degradation means EAT may be at most 1.2 × the normal access time."],
    walkthroughSteps: ["Convert 10 ms to 10,000,000 ns.", "Expand (1 − p) × 250 + p × 10,000,000.", "Set the limit 300 ns and solve for p.", "Invert p to get accesses per fault."],
    references: ["Ch8 Virtual Memory.pdf, PDF pages 13-14, 17"], tags: ["chapter-8", "demand-paging-eat", "slide-exercise"], difficulty: "hard", homeworkFormat: "calc"
  }
];
