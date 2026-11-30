import type { Question } from "@/lib/types";

const SLIDE_QUEUE = "116, 22, 3, 11, 75, 185, 100, 87";
const SLIDE_ORDERS = [
  "116 - 22 - 3 - 11 - 75 - 185 - 100 - 87",
  "100 - 116 - 185 - 87 - 75 - 22 - 11 - 3",
  "87 - 75 - 100 - 116 - 185 - 22 - 11 - 3",
  "100 - 116 - 185 - 3 - 11 - 22 - 75 - 87"
];

export const storageQuestions: Question[] = [
  {
    id: "os-fin-c9-01", type: "single",
    prompt: "Read or write performance of a hard disk drive depends on",
    options: ["bit transfer rate", "seek time", "rotational latency", "all of the above"], correct: [3],
    explanation: "Seek time moves the arm to the cylinder, rotational latency waits for the sector to come under the head, and the transfer rate moves the bits. All three add up to the access time.",
    references: ["Ch9 Storage.pdf, PDF pages 2, 5"], tags: ["chapter-9", "disk-structure", "slide-exercise"]
  },
  {
    id: "os-fin-c9-02", type: "single",
    prompt: "One advantage of HDDs over SSDs is:",
    options: ["HDDs are cheaper per megabyte than SSDs", "HDDs consume less power than SSDs", "HDDs are more reliable than SSDs", "HDDs are faster than SSDs"], correct: [0],
    explanation: "SSDs have no moving parts, so they can be more reliable and are much faster, but they are more expensive per MB. Cost per megabyte is where HDDs win.",
    references: ["Ch9 Storage.pdf, PDF pages 4, 6", "Assignment 5, Q2"], tags: ["chapter-9", "disk-structure", "slide-exercise"]
  },
  {
    id: "os-fin-c9-03", type: "single",
    prompt: "In disk drive addressing, what does a logical block map to?",
    options: ["Cylinder", "Track", "Physical sector", "Read-write head"], correct: [2],
    explanation: "The disk is addressed as a one-dimensional array of logical blocks (the smallest unit of transfer), and each logical block maps to a physical sector.",
    references: ["Assignment 5, Q1", "Ch9 Storage.pdf, PDF page 3"], tags: ["chapter-9", "disk-structure", "assignment"]
  },
  {
    id: "os-fin-c9-04", type: "single",
    prompt: "In the logical-block-to-sector mapping, where is sector 0?",
    options: ["The first sector of the first track on the outermost cylinder", "The last sector of the innermost track", "The sector currently under the read-write head", "The sector holding the free-space list"], correct: [0],
    explanation: "Sector 0 is the first sector of the first track on the outermost cylinder; the mapping proceeds through that track, then the rest of that cylinder's tracks, then inward cylinder by cylinder.",
    references: ["Ch9 Storage.pdf, PDF page 3"], tags: ["chapter-9", "disk-structure", "exam-style"]
  },
  {
    id: "os-fin-c9-05", type: "multi",
    prompt: "Which statements about hard-disk structure are correct? Select all that apply.",
    options: ["Each platter surface is divided into circular tracks, and each track into sectors", "A cylinder is the set of tracks at one arm position, across all platters", "Seek time is the time to move the arm to the desired cylinder", "Rotational latency is the time for the desired sector to rotate under the head", "SSDs also suffer rotational latency"], correct: [0, 1, 2, 3],
    explanation: "The heads ride on one arm assembly, so all the tracks under the heads at one arm position form a cylinder. SSDs have no moving parts, hence no seek time or rotational latency.",
    references: ["Ch9 Storage.pdf, PDF pages 2-4", "Class review notes: \"memorize the structure of the hard disk\""], tags: ["chapter-9", "disk-structure", "exam-style"]
  },
  {
    id: "os-fin-c9-06", type: "single",
    prompt: `Consider a disk queue holding requests to the following cylinders in the listed order: ${SLIDE_QUEUE}. Using the FCFS scheduling algorithm, what is the order that the requests are serviced, assuming the disk head is at cylinder 88 and moving upward through the cylinders?`,
    options: SLIDE_ORDERS, correct: [0],
    explanation: "FCFS serves requests in arrival order; the head's position and direction do not matter.",
    references: ["Ch9 Storage.pdf, PDF pages 8, 11"], tags: ["chapter-9", "disk-scheduling", "slide-exercise"]
  },
  {
    id: "os-fin-c9-07", type: "single",
    prompt: `Consider a disk queue holding requests to the following cylinders in the listed order: ${SLIDE_QUEUE}. Using the SCAN scheduling algorithm, what is the order that the requests are serviced, assuming the disk head is at cylinder 88 and moving upward through the cylinders?`,
    options: SLIDE_ORDERS, correct: [1],
    explanation: "SCAN (the elevator) serves everything above 88 going up — 100, 116, 185 — goes to the end, reverses, and serves the rest on the way down: 87, 75, 22, 11, 3.",
    walkthroughSteps: ["Requests above 88, ascending: 100, 116, 185.", "Reverse at the end of the disk.", "Requests below 88, descending: 87, 75, 22, 11, 3."],
    references: ["Ch9 Storage.pdf, PDF pages 9, 12"], tags: ["chapter-9", "disk-scheduling", "slide-exercise"], difficulty: "med"
  },
  {
    id: "os-fin-c9-08", type: "single",
    prompt: `Consider a disk queue holding requests to the following cylinders in the listed order: ${SLIDE_QUEUE}. Using the C-SCAN scheduling algorithm, what is the order that the requests are serviced, assuming the disk head is at cylinder 88 and moving upward through the cylinders?`,
    options: SLIDE_ORDERS, correct: [3],
    explanation: "C-SCAN serves 100, 116, 185 going up, returns to the beginning without serving anything, then serves upward again: 3, 11, 22, 75, 87.",
    walkthroughSteps: ["Requests above 88, ascending: 100, 116, 185.", "Jump back to cylinder 0, serving nothing on the return.", "Requests below 88, ascending: 3, 11, 22, 75, 87."],
    references: ["Ch9 Storage.pdf, PDF pages 10, 13"], tags: ["chapter-9", "disk-scheduling", "slide-exercise"], difficulty: "med"
  },
  {
    id: "os-fin-c9-09", type: "single",
    prompt: "Which disk-scheduling algorithm moves the head from one end of the disk to the other, servicing requests along the way, and then immediately returns to the beginning of the disk without servicing any requests on the return trip?",
    options: ["SCAN", "C-SCAN", "FCFS", "Shortest Seek Time First"], correct: [1],
    explanation: "That is C-SCAN (circular SCAN). Plain SCAN reverses and keeps servicing on the way back.",
    references: ["Assignment 5, Q3", "Ch9 Storage.pdf, PDF pages 9-10"], tags: ["chapter-9", "disk-scheduling", "assignment"]
  },
  {
    id: "os-fin-c9-10", type: "single",
    prompt: "A disk queue holds requests to the following cylinders in the listed order: 147, 31, 9, 18, 92, 201, 120, 67. Using the C-SCAN scheduling algorithm, what is the order that the requests are serviced, assuming the disk head is at cylinder 75 and moving upward through the cylinders?",
    options: ["92, 120, 147, 201, 9, 18, 31, 67", "92, 120, 147, 201, 67, 31, 18, 9", "67, 31, 18, 9, 92, 120, 147, 201", "147, 31, 9, 18, 92, 201, 120, 67"], correct: [0],
    explanation: "Upward from 75: 92, 120, 147, 201. Then return to the beginning and continue upward: 9, 18, 31, 67. Option B is SCAN; option D is FCFS.",
    references: ["Assignment 5, Q18", "Ch9 Storage.pdf, PDF page 10"], tags: ["chapter-9", "disk-scheduling", "assignment"], difficulty: "med"
  },
  {
    id: "os-fin-c9-11", type: "fill",
    prompt: `Disk queue, in order: ${SLIDE_QUEUE}. The head starts at cylinder 88. Using FCFS, what is the total head movement in cylinders? Enter a number.`,
    correct: ["421"],
    explanation: "|116−88| + |22−116| + |3−22| + |11−3| + |75−11| + |185−75| + |100−185| + |87−100| = 28 + 94 + 19 + 8 + 64 + 110 + 85 + 13 = 421.",
    hintSteps: ["Add the absolute distance between each consecutive pair, starting from the head."],
    walkthroughSteps: ["88→116: 28, 116→22: 94, 22→3: 19, 3→11: 8.", "11→75: 64, 75→185: 110, 185→100: 85, 100→87: 13.", "Sum: 421 cylinders."],
    references: ["Ch9 Storage.pdf, PDF pages 8, 11"], tags: ["chapter-9", "disk-scheduling", "exam-style"], difficulty: "med"
  },
  {
    id: "os-fin-c9-12", type: "single",
    prompt: "Host-attached storage is ____.",
    options: ["a special purpose storage system that is accessed remotely over a data network", "not suitable for hard disks", "accessed via local I/O ports", "not suitable for use in RAID arrays"], correct: [2],
    explanation: "Host-attached storage is accessed through local I/O ports. Option A describes network-attached storage.",
    references: ["Ch9 Storage.pdf, PDF pages 14, 18"], tags: ["chapter-9", "storage-attachment", "slide-exercise"]
  },
  {
    id: "os-fin-c9-13", type: "single",
    prompt: "A _____ is a private network connecting servers and storage units.",
    options: ["host-attached storage", "network-attached storage", "storage-area network", "private-area network"], correct: [2],
    explanation: "A storage-area network (SAN) is a private network; multiple hosts and storage arrays attach to it, and storage can be allocated to hosts dynamically.",
    references: ["Ch9 Storage.pdf, PDF pages 16, 19"], tags: ["chapter-9", "storage-attachment", "slide-exercise"]
  },
  {
    id: "os-fin-c9-14", type: "single",
    prompt: "Cloud storage is accessed using a well-defined API.",
    options: ["True", "False"], correct: [0],
    explanation: "True. NAS is presented as just another file system (NFS, SMB/CIFS); cloud storage is API based and reached over the Internet or a WAN.",
    references: ["Ch9 Storage.pdf, PDF pages 15, 17, 20"], tags: ["chapter-9", "storage-attachment", "slide-exercise"]
  },
  {
    id: "os-fin-c9-15", type: "single",
    prompt: "What is a significant drawback of a hash table directory implementation?",
    options: ["slow read/write operations", "difficult insertion and deletion", "fixed size", "dependence on linear list structure"], correct: [2],
    explanation: "A hash table is generally fixed size, and the hash function depends on that size — a 64-entry table maps names to 0-63, and enlarging it needs a new hash function. Its advantage is much faster directory search than a linear list.",
    references: ["Ch9 Storage.pdf, PDF pages 29-30", "Assignment 5, Q4"], tags: ["chapter-9", "directory-implementation", "slide-exercise"]
  },
  {
    id: "os-fin-c9-16", type: "single",
    prompt: "What is the main disadvantage of implementing a directory as a linear list of file names?",
    options: ["Time-consuming linear search", "It cannot store pointers to data blocks", "It requires a fixed-size hash function", "It causes external fragmentation"], correct: [0],
    explanation: "A linear list is simple to program, but creating, deleting or finding a file needs a linear search.",
    references: ["Ch9 Storage.pdf, PDF page 28"], tags: ["chapter-9", "directory-implementation", "exam-style"]
  },
  {
    id: "os-fin-c9-17", type: "multi",
    prompt: "Which statements about file allocation methods are correct? Select all that apply.",
    options: ["Contiguous allocation needs only the starting block and the length", "Contiguous allocation suffers external fragmentation", "Linked allocation needs compaction", "Linked allocation spends space on the pointer in each block", "Indexed allocation gives each file an index block of pointers to its data blocks"], correct: [0, 1, 3, 4],
    explanation: "Linked allocation has no external fragmentation and never needs compaction; its cost is the pointer space. Contiguous is simple but fragments; indexed gathers all of a file's pointers into its index block.",
    references: ["Ch9 Storage.pdf, PDF pages 31-34"], tags: ["chapter-9", "allocation-methods", "exam-style"]
  },
  {
    id: "os-fin-c9-18", type: "fill",
    prompt: "Under contiguous allocation, a directory entry records a file with start = 14 and length = 4. What is the number of the LAST block the file occupies? Enter a number.",
    correct: ["17"],
    explanation: "A file of length 4 starting at block 14 occupies blocks 14, 15, 16 and 17.",
    hintSteps: ["The start block counts as the first of the four."],
    walkthroughSteps: ["Blocks: 14, 15, 16, 17.", "Last = start + length − 1 = 14 + 4 − 1 = 17."],
    references: ["Ch9 Storage.pdf, PDF page 32"], tags: ["chapter-9", "allocation-methods", "exam-style"]
  },
  {
    id: "os-fin-c9-19", type: "single",
    prompt: "What does a file system maintain to track available blocks?",
    options: ["Free-space list", "Directory", "File table", "Index block"], correct: [0],
    explanation: "The free-space list is searched when a file is created, and a deleted file's blocks are added back to it.",
    references: ["Assignment 5, Q5", "Ch9 Storage.pdf, PDF page 35"], tags: ["chapter-9", "free-space", "assignment"]
  },
  {
    id: "os-fin-c9-20", type: "single",
    prompt: "The following bit vector represents a disk where blocks 1, 5, 8, 11, 14 are free, and the rest is allocated: 1011101101101101…",
    options: ["True", "False"], correct: [1],
    explanation: "False. In the course's bit vector, 1 means FREE and 0 means allocated. The 0 bits sit at positions 1, 5, 8, 11 and 14, so those blocks are the allocated ones.",
    walkthroughSteps: ["Number the bits from 0.", "The 0s are at positions 1, 5, 8, 11, 14.", "0 means occupied, so those blocks are allocated, not free."],
    references: ["Ch9 Storage.pdf, PDF pages 36, 41"], tags: ["chapter-9", "free-space", "slide-exercise"], difficulty: "med"
  },
  {
    id: "os-fin-c9-21", type: "single",
    prompt: "Which free space management approach takes advantage of the fact that multiple contiguous blocks may be allocated or freed simultaneously?",
    options: ["grouping", "linked list", "space maps", "counting"], correct: [3],
    explanation: "Counting stores the address of the first free block and the number of contiguous free blocks that follow it, so each entry is (device address, count).",
    references: ["Ch9 Storage.pdf, PDF pages 40, 42"], tags: ["chapter-9", "free-space", "slide-exercise"]
  },
  {
    id: "os-fin-c9-22", type: "single",
    prompt: "Which free-space method stores the addresses of n free blocks in the first free block, with the last of those blocks holding the addresses of another n free blocks?",
    options: ["Grouping", "Counting", "Bit vector", "Linked list"], correct: [0],
    explanation: "That is grouping: the addresses of many free blocks can be found quickly. A plain linked list links each free block to the next and cannot easily give contiguous space.",
    references: ["Ch9 Storage.pdf, PDF pages 38-39"], tags: ["chapter-9", "free-space", "exam-style"]
  },
  {
    id: "os-fin-c9-23", type: "fill",
    prompt: "A 512 GB disk uses 4 KB blocks and a bit vector for free-space management. What is the size of the bit vector in MB? Enter a number.",
    correct: ["16"],
    explanation: "512 GB = 2^39 bytes; 4 KB = 2^12. Blocks = 2^27, one bit each = 2^27 bits = 2^24 bytes = 16 MB.",
    hintSteps: ["Write both sizes as powers of two, divide, then convert bits → bytes → MB."],
    walkthroughSteps: ["512 GB = 2^9 × 2^30 = 2^39 bytes.", "Blocks = 2^39 / 2^12 = 2^27 → 2^27 bits.", "÷ 8 = 2^24 bytes; ÷ 2^20 = 2^4 = 16 MB."],
    references: ["Ch9 Storage.pdf, PDF pages 36-37", "Assignment 5, Q16"], tags: ["chapter-9", "free-space", "exam-style"], difficulty: "med"
  },
  {
    id: "os-fin-c9-24", type: "single",
    prompt: "Device drivers",
    options: ["manage only the basic I/O hardware elements", "manage only the newly emerging I/O devices that are unlike previous devices", "present a uniform device-access interface to the I/O subsystem", "All of the above"], correct: [2],
    explanation: "The driver translates the OS's generic I/O calls (read(), write(), open()) into device-specific hardware instructions, so the kernel sees a uniform interface.",
    references: ["Ch9 Storage.pdf, PDF pages 43, 45-46"], tags: ["chapter-9", "io-system", "slide-exercise"]
  },
  {
    id: "os-fin-c9-25", type: "single",
    prompt: "The ____ register of an I/O port can be written by the host to start a command or to change the mode of a device.",
    options: ["status", "control", "data-in", "transfer"], correct: [1],
    explanation: "Control: start a command or change mode. Status: read by the host to learn the device's state. Data-in: read by the host to get input. Data-out: written by the host to send output.",
    references: ["Ch9 Storage.pdf, PDF pages 48, 55"], tags: ["chapter-9", "io-handshaking", "slide-exercise"]
  },
  {
    id: "os-fin-c9-26", type: "single",
    prompt: "During a write, the host places the byte to be written into which device-controller register?",
    options: ["Data-out register", "Data-in register", "Status register", "Busy register"], correct: [0],
    explanation: "Names are from the HOST's point of view: the host writes OUTPUT into data-out and reads INPUT from data-in.",
    references: ["Ch9 Storage.pdf, PDF pages 48, 50"], tags: ["chapter-9", "io-handshaking", "exam-style"]
  },
  {
    id: "os-fin-c9-27", type: "single",
    prompt: "In the handshaking protocol, the host repeatedly reads the ____ bit until it becomes clear. What is this repeated checking called?",
    options: ["busy bit; polling", "command-ready bit; polling", "busy bit; an interrupt", "error bit; DMA"], correct: [0],
    explanation: "The controller sets busy while working and clears it when ready. The host spinning on that bit is polling. The host sets command-ready; it does not wait on it.",
    references: ["Ch9 Storage.pdf, PDF pages 49-50"], tags: ["chapter-9", "io-handshaking", "exam-style"]
  },
  {
    id: "os-fin-c9-28", type: "single",
    prompt: "When does polling become inefficient, and what replaces it?",
    options: ["When it is attempted repeatedly yet rarely finds the device ready; the controller interrupts the CPU instead", "When the device is always ready; DMA replaces it", "When the disk is an SSD; caching replaces it", "When the bus is shared; spooling replaces it"], correct: [0],
    explanation: "Repeated reads that rarely find the device ready waste CPU time. With interrupts the controller notifies the CPU when the device is ready; the CPU senses the interrupt line after every instruction.",
    references: ["Ch9 Storage.pdf, PDF page 52"], tags: ["chapter-9", "io-system", "exam-style"]
  },
  {
    id: "os-fin-c9-29", type: "single",
    prompt: "What does direct memory access (DMA) do?",
    options: ["Transfers large blocks directly between the device and memory, bypassing the CPU, and interrupts when done", "Lets user programs issue I/O instructions directly", "Moves one byte at a time through the CPU", "Replaces device drivers"], correct: [0],
    explanation: "DMA avoids programmed I/O for large transfers. The host writes a DMA command block (source, destination, read/write mode, byte count) and the controller interrupts on completion.",
    references: ["Ch9 Storage.pdf, PDF pages 53-54"], tags: ["chapter-9", "io-system", "exam-style"]
  },
  {
    id: "os-fin-c9-30", type: "multi",
    prompt: "Which are services of the kernel I/O subsystem described in the slides? Select all that apply.",
    options: ["I/O scheduling", "Buffering, to cope with device speed and transfer-size mismatch", "Caching, keeping a copy of data on a faster device", "Error handling, such as retrying a failed read", "Letting user processes issue I/O instructions directly"], correct: [0, 1, 2, 3],
    explanation: "All I/O instructions are privileged, so user processes must go through system calls; the other four are kernel I/O services.",
    references: ["Ch9 Storage.pdf, PDF pages 57-62"], tags: ["chapter-9", "io-system", "exam-style"]
  },
  {
    id: "os-fin-c9-31", type: "free",
    prompt: `A disk has cylinders 0-199. The queue holds requests, in order: ${SLIDE_QUEUE}. The head is at cylinder 88 moving upward.\n\n(a) Give the service order for FCFS, SCAN and C-SCAN.\n\n(b) Compute the total head movement for FCFS, and for SCAN assuming the head travels to cylinder 199 before reversing.`,
    explanation: "FCFS: listed order, 421 cylinders. SCAN: 100, 116, 185, 87, 75, 22, 11, 3 — 307 cylinders. C-SCAN: 100, 116, 185, 3, 11, 22, 75, 87.",
    sampleAnswer: "(a)\n- **FCFS:** 116, 22, 3, 11, 75, 185, 100, 87 (arrival order).\n- **SCAN:** up from 88 serving 100, 116, 185; reach 199; reverse and serve 87, 75, 22, 11, 3.\n- **C-SCAN:** up from 88 serving 100, 116, 185; reach 199; return to 0 without serving; serve 3, 11, 22, 75, 87.\n\n(b)\n- **FCFS:** 28 + 94 + 19 + 8 + 64 + 110 + 85 + 13 = **421 cylinders**.\n- **SCAN:** up 88 → 199 = 111, then down 199 → 3 = 196; total **307 cylinders**.",
    hintSteps: ["Split the requests into those above and below the head first.", "SCAN reverses and keeps serving; C-SCAN jumps back and serves only on the way up."],
    walkthroughSteps: ["Above 88: 100, 116, 185. Below 88: 87, 75, 22, 11, 3.", "SCAN = above ascending, then below descending. C-SCAN = above ascending, then below ascending.", "FCFS movement: sum of consecutive distances = 421.", "SCAN movement: (199 − 88) + (199 − 3) = 307."],
    references: ["Ch9 Storage.pdf, PDF pages 7-13"], tags: ["chapter-9", "disk-scheduling", "slide-exercise"], difficulty: "hard", homeworkFormat: "multi-step"
  },
  {
    id: "os-fin-c9-32", type: "free",
    prompt: "(a) A 1 TB disk uses 4 KB blocks and a bit vector for free-space management. Calculate the bit vector size in MB.\n\n(b) A file system uses single-level indexed allocation: each file has one index block of pointers to data blocks. The block size is 4 KB and each index entry is 4 bytes. What is the maximum file size this design supports?",
    explanation: "(a) 2^40 / 2^12 = 2^28 blocks → 2^28 bits = 2^25 bytes = 32 MB. (b) 4096 / 4 = 1024 pointers × 4 KB = 4 MB.",
    sampleAnswer: "(a) 1 TB = 2^40 bytes and 4 KB = 2^12 bytes, so there are 2^40 / 2^12 = **2^28 blocks**. One bit per block gives 2^28 bits = 2^28 / 2^3 = 2^25 bytes = 2^25 / 2^20 = **32 MB**.\n\n(b) One 4 KB index block holds 4096 / 4 = **1024 pointers**. Each points to one 4 KB data block, so the largest file is 1024 × 4 KB = 4,194,304 bytes = **4 MB** — even if the file system could otherwise address 2^32-byte files, the single index block is the limit.",
    hintSteps: ["Keep everything in powers of two: bits → bytes is ÷ 2^3, bytes → MB is ÷ 2^20.", "How many 4-byte entries fit in one block?"],
    walkthroughSteps: ["Blocks on the disk: 2^40 / 2^12 = 2^28.", "Bit vector: 2^28 bits = 2^25 bytes = 32 MB.", "Pointers per index block: 4096 / 4 = 1024.", "Maximum file: 1024 × 4 KB = 4 MB."],
    references: ["Assignment 5, Q16-17", "Ch9 Storage.pdf, PDF pages 34, 36-37"], tags: ["chapter-9", "free-space", "allocation-methods", "assignment"], difficulty: "med", homeworkFormat: "calc"
  },
  {
    id: "os-fin-c9-33", type: "free",
    prompt: "Briefly describe the steps involved in the handshaking process between the host and a device controller during a write operation, and explain the role of the command-ready and busy bits in this interaction.",
    explanation: "Six steps from the slides: poll busy; set write + fill data-out; set command-ready; controller sets busy; controller reads command and data-out and does the I/O; controller clears command-ready, error and busy.",
    sampleAnswer: "1. The host repeatedly reads the **busy bit** until it is clear (polling) — the device is ready.\n2. The host sets the **write bit** in the command register and writes a byte into the **data-out register**.\n3. The host sets the **command-ready bit**.\n4. When the controller notices command-ready is set, it sets the **busy bit**.\n5. The controller reads the command register, sees the write command, reads the byte from data-out and does the I/O to the device.\n6. The controller clears command-ready, clears the **error bit** in the status register to show the I/O succeeded, and clears the busy bit to show it is finished.\n\n**Command-ready** is set by the host to say a command is available for the controller to execute. **Busy** is set by the controller while it is working and cleared when it can accept the next command, so the host knows when it may issue one.",
    hintSteps: ["Who sets each bit? The host sets command-ready; the controller sets busy.", "The host must know the device is available before it starts."],
    walkthroughSteps: ["Host polls busy until clear.", "Host sets write and fills data-out, then sets command-ready.", "Controller sets busy, reads the command and data-out, performs the write.", "Controller clears command-ready, error and busy."],
    references: ["Assignment 5, Q19", "Ch9 Storage.pdf, PDF pages 48-51"], tags: ["chapter-9", "io-handshaking", "assignment"], difficulty: "med", homeworkFormat: "multi-step"
  }
];

export const networkSecurityQuestions: Question[] = [
  {
    id: "os-fin-c10-01", type: "single",
    prompt: "A distributed system can continue its operation after failure if enough hardware and data redundancy have been provided.",
    options: ["True", "False"], correct: [0],
    explanation: "True. Reliability is one of the reasons for distributed systems: with redundancy, the system detects a site failure and keeps running.",
    references: ["Ch10 Network Security.pdf, PDF pages 5-6"], tags: ["chapter-10", "distributed-systems", "slide-exercise"]
  },
  {
    id: "os-fin-c10-02", type: "single",
    prompt: "What is NOT a major reason to build a distributed system?",
    options: ["computational speed-up", "security", "resource sharing", "reliability"], correct: [1],
    explanation: "The slide's three reasons are resource sharing, computation speedup and reliability. Security is not one of them.",
    references: ["Ch10 Network Security.pdf, PDF pages 5, 7"], tags: ["chapter-10", "distributed-systems", "slide-exercise"]
  },
  {
    id: "os-fin-c10-03", type: "single",
    prompt: "Which feature of distributed systems helps detect and recover from site failure?",
    options: ["Computation speed-up", "Resource sharing", "Reliability", "Transparency"], correct: [2],
    explanation: "Reliability: detect and recover from site failure, with function transfer to other sites.",
    references: ["Assignment 5, Q6", "Ch10 Network Security.pdf, PDF page 5"], tags: ["chapter-10", "distributed-systems", "assignment"]
  },
  {
    id: "os-fin-c10-04", type: "single",
    prompt: "In which configuration does each node share equal responsibilities and act as both a client and a server?",
    options: ["Peer-to-peer", "Client-server", "Host-attached", "Storage-area network"], correct: [0],
    explanation: "In client-server, the server has the resource the client wants. In peer-to-peer, every node can act as either.",
    references: ["Ch10 Network Security.pdf, PDF page 4"], tags: ["chapter-10", "distributed-systems", "exam-style"]
  },
  {
    id: "os-fin-c10-05", type: "single",
    prompt: "Which type of network covers a small geographical area such as a single building?",
    options: ["WAN", "LAN", "MAN", "PAN"], correct: [1],
    explanation: "A LAN covers a single building or adjacent buildings, usually built with Ethernet or Wi-Fi. A WAN links geographically separated sites.",
    references: ["Assignment 5, Q8", "Ch10 Network Security.pdf, PDF page 8"], tags: ["chapter-10", "network-structure", "assignment"]
  },
  {
    id: "os-fin-c10-06", type: "single",
    prompt: "WAN architecture should be used for a single company building.",
    options: ["True", "False"], correct: [1],
    explanation: "False. A single building is a LAN's job; a WAN links geographically separated sites through routers.",
    references: ["Ch10 Network Security.pdf, PDF pages 8-10"], tags: ["chapter-10", "network-structure", "slide-exercise"]
  },
  {
    id: "os-fin-c10-07", type: "single",
    prompt: "Specialized network communication processors are known as:",
    options: ["ethernet ports", "routers", "network nodes", "network hosts"], correct: [1],
    explanation: "Routers direct traffic from one network to another; WANs are implemented with them.",
    references: ["Ch10 Network Security.pdf, PDF pages 9, 11", "Assignment 5, Q9"], tags: ["chapter-10", "network-structure", "slide-exercise"]
  },
  {
    id: "os-fin-c10-08", type: "single",
    prompt: "Which design issue of a distributed system asks whether a user can tell local resources from remote ones?",
    options: ["Transparency", "Robustness", "Scalability", "Reliability"], correct: [0],
    explanation: "Transparency: the system should look like a conventional, centralized system. Robustness asks whether it withstands failures; scalability asks whether it accepts more resources as demand grows.",
    references: ["Ch10 Network Security.pdf, PDF pages 12, 16"], tags: ["chapter-10", "distributed-systems", "exam-style"]
  },
  {
    id: "os-fin-c10-09", type: "single",
    prompt: "What procedure is used to detect link and site failure?",
    options: ["intrusion detection", "heartbeat", "anomaly detection", "sniffing"], correct: [1],
    explanation: "The heartbeat protocol: at fixed intervals linked sites exchange I-am-up messages.",
    references: ["Ch10 Network Security.pdf, PDF pages 14, 18", "Assignment 5, Q7"], tags: ["chapter-10", "heartbeat", "slide-exercise"]
  },
  {
    id: "os-fin-c10-10", type: "single",
    prompt: "In the heartbeat protocol, Site A does not receive an I-am-up message from Site B within the fixed interval. What does A conclude, and what does it do next?",
    options: ["B is down or the message was lost; A sends an Are-you-up? message", "B is definitely down; A shuts the link", "The message was lost; A ignores it until the next interval", "A is down; A restarts itself"], correct: [0],
    explanation: "A cannot tell a dead site from a lost message, so it asks: Are-you-up?. With no reply it can repeat the message or try an alternate route to B.",
    references: ["Ch10 Network Security.pdf, PDF page 14"], tags: ["chapter-10", "heartbeat", "exam-style"]
  },
  {
    id: "os-fin-c10-11", type: "single",
    prompt: "Site A discovers that the link from A to B has failed. What must happen next?",
    options: ["The failure is broadcast to every site so routing tables can be updated", "Only B is told, so it can reconnect", "Nothing, until the link returns", "All sites shut down until the link is repaired"], correct: [0],
    explanation: "Reconfiguration: a link failure is broadcast to every site so routing tables are updated; a site failure is broadcast so others stop using its services. When it recovers, that is broadcast too.",
    references: ["Ch10 Network Security.pdf, PDF page 15"], tags: ["chapter-10", "heartbeat", "exam-style"]
  },
  {
    id: "os-fin-c10-12", type: "single",
    prompt: "For what purposes do cloud storage systems use deduplication?",
    options: ["load balancing", "security", "storage space management", "user identification"], correct: [2],
    explanation: "Scalability: data compression or deduplication cuts the storage and network resources used.",
    references: ["Ch10 Network Security.pdf, PDF pages 17, 19"], tags: ["chapter-10", "distributed-systems", "slide-exercise"]
  },
  {
    id: "os-fin-c10-13", type: "single",
    prompt: "In a symmetric encryption algorithm,",
    options: ["the sender encrypts with a public key and the receiver decrypts with a private key.", "the same key is used for both encryption and decryption, and it must be kept secret by both parties.", "the key used for decryption can be derived from the ciphertext alone.", "no key is needed; security comes from keeping the algorithm itself secret."], correct: [1],
    explanation: "Symmetric: Ek(m) = c and Dk(c) = m with the same key k, which must be kept secret and shared securely. Option A describes asymmetric encryption.",
    references: ["Assignment 5, Q10", "Ch10 Network Security.pdf, PDF page 22"], tags: ["chapter-10", "cryptography", "assignment"]
  },
  {
    id: "os-fin-c10-14", type: "single",
    prompt: "Symmetric encryption algorithm does not require a key secrecy.",
    options: ["True", "False"], correct: [1],
    explanation: "False. With one key for both directions, anyone holding it can decrypt, so it must be kept secret.",
    references: ["Ch10 Network Security.pdf, PDF pages 22, 28"], tags: ["chapter-10", "cryptography", "slide-exercise"]
  },
  {
    id: "os-fin-c10-15", type: "single",
    prompt: "Can encryption algorithms be used for malicious purposes?",
    options: ["True", "False"], correct: [0],
    explanation: "True. Encryption only protects confidentiality; attackers can use it too, for example to hide their traffic or to hold data for ransom.",
    references: ["Ch10 Network Security.pdf, PDF pages 20, 29"], tags: ["chapter-10", "cryptography", "slide-exercise"]
  },
  {
    id: "os-fin-c10-16", type: "multi",
    prompt: "Which statements about symmetric ciphers are correct? Select all that apply.",
    options: ["DES uses 64-bit blocks and a 56-bit key, which is now too short to be secure", "Triple-DES runs DES three times with two or three keys", "AES uses 128-bit blocks with 128-, 192- or 256-bit keys", "AES is a public-key algorithm"], correct: [0, 1, 2],
    explanation: "DES, 3DES and AES are all symmetric block ciphers. AES, adopted by NIST in 2001, is today's standard for HTTPS and Wi-Fi.",
    references: ["Ch10 Network Security.pdf, PDF page 22"], tags: ["chapter-10", "cryptography", "exam-style"]
  },
  {
    id: "os-fin-c10-17", type: "single",
    prompt: "In RSA, ke and kd must satisfy which condition?",
    options: ["ke × kd mod (p − 1)(q − 1) = 1", "ke × kd mod N = 1", "ke + kd = N", "ke × kd = p × q"], correct: [0],
    explanation: "N = p × q and ke·kd mod (p − 1)(q − 1) = 1. Encryption is c = m^ke mod N; decryption is m = c^kd mod N.",
    references: ["Ch10 Network Security.pdf, PDF page 25"], tags: ["chapter-10", "cryptography", "exam-style"]
  },
  {
    id: "os-fin-c10-18", type: "single",
    prompt: "Why is asymmetric encryption usually used to exchange a symmetric session key rather than to encrypt bulk data?",
    options: ["It is roughly 1000× slower than symmetric encryption", "It cannot encrypt more than one byte", "Public keys must be kept secret", "It needs no keys at all"], correct: [0],
    explanation: "Asymmetric encryption solves key distribution (the public key can be published) but is far slower, so it carries the session key and the fast symmetric cipher carries the data.",
    references: ["Ch10 Network Security.pdf, PDF pages 24, 27"], tags: ["chapter-10", "cryptography", "exam-style"]
  },
  {
    id: "os-fin-c10-19", type: "fill",
    prompt: "The slide's RSA example has public key {ke, N} = {5, 91}. Encrypt the message m = 69. What is the ciphertext? Enter a number.",
    correct: ["62"],
    explanation: "c = 69^5 mod 91. 69^2 mod 91 = 29; 69^4 mod 91 = 29^2 mod 91 = 22; 69^5 mod 91 = 22 × 69 mod 91 = 1518 mod 91 = 62.",
    hintSteps: ["Reduce mod 91 after every multiplication: square, square again, then multiply by 69 once more."],
    walkthroughSteps: ["69^2 = 4761; 4761 mod 91 = 29.", "69^4 ≡ 29^2 = 841; 841 mod 91 = 22.", "69^5 ≡ 22 × 69 = 1518; 1518 mod 91 = 62."],
    references: ["Ch10 Network Security.pdf, PDF pages 25-26", "Assignment 5, Q20"], tags: ["chapter-10", "cryptography", "slide-example"], difficulty: "hard"
  },
  {
    id: "os-fin-c10-20", type: "fill",
    prompt: "RSA with p = 3, q = 11 and public exponent ke = 7. What is the private exponent kd (the smallest positive value)? Enter a number.",
    correct: ["3"],
    explanation: "(p − 1)(q − 1) = 2 × 10 = 20. 7 × 3 = 21, and 21 mod 20 = 1, so kd = 3.",
    hintSteps: ["Find kd with 7 × kd mod 20 = 1; try kd = 1, 2, 3, …"],
    walkthroughSteps: ["N = 33; (p − 1)(q − 1) = 20.", "7 × 1 = 7, 7 × 2 = 14, 7 × 3 = 21 ≡ 1 (mod 20).", "kd = 3."],
    references: ["Ch10 Network Security.pdf, PDF pages 25-26"], tags: ["chapter-10", "cryptography", "exam-style"], difficulty: "med"
  },
  {
    id: "os-fin-c10-21", type: "fill",
    prompt: "Using the public key {ke, N} = {7, 33}, encrypt the message m = 4. What is the ciphertext? Enter a number.",
    correct: ["16"],
    explanation: "4^7 = 16384, and 16384 mod 33 = 16. Check: decrypting with kd = 3 gives 16^3 = 4096, and 4096 mod 33 = 4.",
    hintSteps: ["4^2 = 16, 4^4 ≡ 16^2 = 256 ≡ 25 (mod 33). Combine 4^4 × 4^2 × 4."],
    walkthroughSteps: ["4^2 = 16; 4^4 ≡ 256 mod 33 = 25.", "4^7 = 4^4 × 4^2 × 4 ≡ 25 × 16 × 4 = 1600.", "1600 mod 33 = 16."],
    references: ["Ch10 Network Security.pdf, PDF page 25"], tags: ["chapter-10", "cryptography", "exam-style"], difficulty: "hard"
  },
  {
    id: "os-fin-c10-22", type: "single",
    prompt: "Imagine that a host with IP address 150.55.66.77 wishes to download a file from the web server at IP address 202.28.15.123. Select a valid socket pair for a connection between this pair of hosts.",
    options: ["150.55.66.77:80 and 202.28.15.123:80", "150.55.66.77:150 and 202.28.15.123:80", "150.55.66.77:2000 and 202.28.15.123:80", "150.55.66.77:80 and 202.28.15.123:3500"], correct: [2],
    explanation: "The web server listens on well-known port 80. The client gets an arbitrary port above 1024 — 2000 here. Ports below 1024 such as 80 or 150 are reserved for standard services.",
    references: ["Ch3 Process.pdf, PDF pages 58, 63"], tags: ["chapter-10", "sockets", "slide-exercise"]
  },
  {
    id: "os-fin-c10-23", type: "single",
    prompt: "When communicating with sockets, a client process initiates a request for a connection and is assigned a port by the host computer. Which of the following would be a valid port assignment for the host computer?",
    options: ["21", "23", "80", "1625"], correct: [3],
    explanation: "Client ports come from above 1024. 21 (FTP), 23 and 80 (HTTP) are well-known service ports.",
    references: ["Ch3 Process.pdf, PDF pages 58-59, 64"], tags: ["chapter-10", "sockets", "slide-exercise"]
  },
  {
    id: "os-fin-c10-24", type: "single",
    prompt: "A socket is identified by an IP address concatenated with a port number.",
    options: ["True", "False"], correct: [0],
    explanation: "True. The socket 161.25.19.8:1625 refers to port 1625 on host 161.25.19.8, and communication takes place between a pair of sockets.",
    references: ["Ch3 Process.pdf, PDF pages 58, 65"], tags: ["chapter-10", "sockets", "slide-exercise"]
  },
  {
    id: "os-fin-c10-25", type: "single",
    prompt: "Which pairing of service and well-known port is correct, according to the Sockets slide?",
    options: ["SSH 22, FTP 21, HTTP 80", "SSH 21, FTP 22, HTTP 8080", "SSH 80, FTP 21, HTTP 22", "SSH 22, FTP 80, HTTP 21"], correct: [0],
    explanation: "SSH listens on 22, FTP on 21, HTTP on 80. All ports below 1024 are well known; 127.0.0.1 is the loopback address for the machine itself.",
    references: ["Ch3 Process.pdf, PDF page 58"], tags: ["chapter-10", "sockets", "exam-style"]
  },
  {
    id: "os-fin-c10-26", type: "free",
    prompt: "**The socket figure.** Host X, with IP address 146.86.5.20, requests a web page from a web server at 161.25.19.8.\n\n(a) Sketch the figure: label both hosts, both sockets and both ports.\n\n(b) Explain why each side gets the port it does.\n\n(c) If a second process on host X opens another connection to the same server, what changes?",
    explanation: "Host X socket 146.86.5.20:1625 ↔ web server socket 161.25.19.8:80. The server uses well-known port 80; the client is assigned an arbitrary port above 1024.",
    sampleAnswer: "(a)\n\n```\nhost X (146.86.5.20)                 web server (161.25.19.8)\n  socket 146.86.5.20:1625  <------->  socket 161.25.19.8:80\n```\n\n(b) The **web server listens on port 80**, the well-known HTTP port (all ports below 1024 are reserved for standard services). The **client's port, 1625, is assigned by host X** and is any unused number above 1024. A socket is the IP address concatenated with the port, and the connection is the pair of sockets.\n\n(c) The new connection gets a **different client port** (for example 146.86.5.20:1626). The server side is still 161.25.19.8:80, so every connection is a unique socket pair.",
    hintSteps: ["Which side has a fixed, well-known port?", "A connection is identified by BOTH sockets."],
    walkthroughSteps: ["Write each socket as IP:port.", "Server: well-known port 80.", "Client: assigned port above 1024, e.g. 1625.", "A second connection differs in the client port, keeping every socket pair unique."],
    references: ["Ch3 Process.pdf, PDF pages 58-59", "Class review notes: \"memorize socket, memorize the figure\""], tags: ["chapter-10", "sockets", "exam-style"], difficulty: "med", homeworkFormat: "multi-step"
  },
  {
    id: "os-fin-c10-27", type: "free",
    prompt: "Given the RSA setup where two primes p = 7 and q = 13, and a public exponent ke = 5, are used to generate public and private keys, explain how the public and private keys are computed, and demonstrate how to encrypt and decrypt the message m = 69 using these keys.",
    explanation: "N = 91, (p − 1)(q − 1) = 72, kd = 29. Public {5, 91}, private {29, 91}. 69 encrypts to 62, and 62 decrypts back to 69.",
    sampleAnswer: "**Keys.** N = p × q = 7 × 13 = **91**. (p − 1)(q − 1) = 6 × 12 = **72**. ke = 5 is relatively prime to 72 and less than 72. Find kd with ke·kd mod 72 = 1: 5 × 29 = 145 = 2 × 72 + 1, so **kd = 29**.\n\nPublic key {ke, N} = **{5, 91}**; private key {kd, N} = **{29, 91}**.\n\n**Encrypt** with the public key: c = 69^5 mod 91. 69^2 mod 91 = 29; 69^4 mod 91 = 29^2 mod 91 = 22; 69^5 mod 91 = 22 × 69 mod 91 = 1518 mod 91 = **62**.\n\n**Decrypt** with the private key: m = 62^29 mod 91. 62^2 ≡ 22, 62^4 ≡ 29, 62^8 ≡ 22, 62^16 ≡ 29 (mod 91). 29 = 16 + 8 + 4 + 1, so 62^29 ≡ 29 × 22 × 29 × 62. 29 × 22 = 638 ≡ 1, leaving 29 × 62 = 1798 ≡ **69**.",
    hintSteps: ["Compute N and (p − 1)(q − 1) first.", "kd is the number with 5 × kd ≡ 1 (mod 72).", "Reduce mod 91 after each multiplication."],
    walkthroughSteps: ["N = 91 and (p − 1)(q − 1) = 72.", "kd = 29 because 5 × 29 mod 72 = 1.", "Encrypt: 69^5 mod 91 = 62.", "Decrypt: 62^29 mod 91 = 69, by repeated squaring."],
    references: ["Assignment 5, Q20", "Ch10 Network Security.pdf, PDF pages 24-26"], tags: ["chapter-10", "cryptography", "assignment"], difficulty: "hard", homeworkFormat: "calc"
  },
  {
    id: "os-fin-c10-28", type: "free",
    prompt: "(a) Explain how the heartbeat protocol detects a failure between Site A and Site B.\n\n(b) What must happen after a link failure, after a site failure, and when either recovers?",
    explanation: "I-am-up messages at fixed intervals; on a miss, Are-you-up?, then retry or an alternate route. Failures and recoveries are broadcast so routing tables and service lists stay correct.",
    sampleAnswer: "(a) At fixed intervals A and B each send an **I-am-up** message. If A receives none within the interval, it assumes either B is down or the message was lost, so it sends **Are-you-up?**. With no reply, A can repeat the message or try an **alternate route** to B. If an alternate route reaches B, the link failed; if nothing reaches B, the site probably failed.\n\n(b) **Link failure:** broadcast to every site so **routing tables** can be updated. **Site failure:** every other site is notified that B's services are no longer available. **Recovery:** the return is broadcast again so routing tables and the list of available services are restored.",
    hintSteps: ["A silent site and a lost message look the same to A. How does A tell them apart?"],
    walkthroughSteps: ["Describe the periodic I-am-up exchange.", "A missed message triggers Are-you-up?.", "No reply: repeat, or try an alternate route.", "Broadcast failures and recoveries for reconfiguration."],
    references: ["Ch10 Network Security.pdf, PDF pages 13-15"], tags: ["chapter-10", "heartbeat", "exam-style"], difficulty: "med", homeworkFormat: "multi-step"
  },
  {
    id: "os-fin-c10-29", type: "free",
    prompt: "Compare symmetric and asymmetric encryption: keys, which key encrypts and decrypts, speed, key distribution and typical use. Write the encryption and decryption functions for each, and explain why real systems use both together.",
    explanation: "Symmetric: one shared secret key, Ek(m) = c, Dk(c) = m, fast, bulk data. Asymmetric: public/private pair, c = m^ke mod N, m = c^kd mod N, ~1000× slower, used for key exchange and signatures.",
    sampleAnswer: "| | Symmetric | Asymmetric |\n|---|---|---|\n| Keys | One shared secret key k | Key pair: public {ke, N}, private {kd, N} |\n| Functions | Ek(m) = c, Dk(c) = m | c = m^ke mod N, m = c^kd mod N |\n| Speed | Fast | About 1000× slower |\n| Key distribution | The key must be shared securely first | The public key can be published |\n| Typical use | Bulk data: files, disks, Wi-Fi, TLS payload | Session-key exchange, signatures, certificates |\n\nExamples: DES (56-bit key, insecure), 3DES, AES (today's standard) are symmetric; RSA is asymmetric. Systems use asymmetric encryption to exchange a symmetric **session key**, then encrypt the data with the fast symmetric cipher — getting easy key distribution and speed together.",
    hintSteps: ["Start from the number of keys each uses."],
    walkthroughSteps: ["Symmetric: one secret key, same for both directions.", "Asymmetric: public encrypts, private decrypts; private cannot be derived from public.", "Compare speed and key distribution.", "Hybrid: RSA carries the session key, AES carries the data."],
    references: ["Ch10 Network Security.pdf, PDF pages 20-27"], tags: ["chapter-10", "cryptography", "exam-style"], difficulty: "med", homeworkFormat: "multi-step"
  }
];
