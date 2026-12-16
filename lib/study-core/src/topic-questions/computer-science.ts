/**
 * Original Computer Science 2210 topic questions with worked answers. Pseudocode follows the
 * Cambridge 2210 conventions (← for assignment, SUBSTRING(string, start, length), 1-based).
 * Binary and arithmetic answers checked by computation.
 */
import type { QuestionSet } from "../questions";
import { maker, part } from "./helpers";

export const csTopicSet: QuestionSet = { id: "cs-topic-practice", subjectId: "computer-science", title: "Computer Science 2210 topic practice", description: "Binary, networks, hardware, pseudocode traces, SQL and logic for every topic." };
const q = maker("cs-topic-practice", "computer-science");

export const csTopicQuestions = [
  // ───────────── Data representation ─────────────
  q("data-representation", "1", "easy", undefined, [
    part("a", "Convert the binary number 10110101 to denary.", 1, "181", ["128 + 32 + 16 + 4 + 1."]),
    part("b", "Convert the denary number 77 to 8-bit binary.", 1, "01001101", ["64 + 8 + 4 + 1."]),
    part("c", "Convert the hexadecimal number 2F to denary.", 1, "47", ["2 × 16 + 15."]),
    part("d", "Convert the binary number 11001110 to hexadecimal.", 1, "CE", ["1100 = C, 1110 = E."]),
  ]),
  q("data-representation", "2", "medium", undefined, [
    part("a", "Add the 8-bit binary numbers 01101100 and 01011010.", 2, "11000110", ["108 + 90 = 198 = 11000110."]),
    part("b", "Add 11110000 and 00100000 using 8 bits. What problem happens?", 2, "Overflow: the result 272 needs 9 bits; the 8-bit register holds 00010000.", []),
  ]),
  q("data-representation", "3", "medium", "The 8-bit register holds 00101100.", [
    part("a", "Show the result of a logical left shift of 2 places.", 1, "10110000", []),
    part("b", "What has happened to the denary value?", 1, "It has been multiplied by 4 (44 → 176).", []),
    part("c", "Show the result of a logical right shift of 1 place from the original value.", 1, "00010110 (22)", []),
  ]),
  q("data-representation", "4", "hard", undefined, [
    part("a", "Write −45 as an 8-bit two's complement integer.", 2, "11010011", ["+45 = 00101101; invert → 11010010; add 1."]),
    part("b", "Convert the two's complement number 11100110 to denary.", 2, "−26", ["−128 + 64 + 32 + 4 + 2 = −26."]),
  ]),
  q("data-representation", "5", "medium", undefined, [
    part("a", "An image is 1200 × 800 pixels with a colour depth of 24 bits. Find its file size in MiB to 2 decimal places.", 3, "2.75 MiB", ["1200 × 800 × 24 = 23 040 000 bits.", "÷ 8 = 2 880 000 bytes.", "÷ 1024 ÷ 1024 = 2.7466…"]),
    part("b", "A mono sound is sampled 44 100 times a second with 16-bit resolution for 60 s. Find the file size in MiB to 2 decimal places.", 3, "5.05 MiB", ["44 100 × 16 × 60 = 42 336 000 bits = 5 292 000 bytes.", "÷ 1 048 576."]),
  ]),
  q("data-representation", "6", "medium", undefined, [
    part("a", "Compress AAAABBBCC using run-length encoding.", 1, "4A3B2C", []),
    part("b", "Explain the difference between lossy and lossless compression.", 2, "Lossy permanently removes some data (e.g. detail people won't notice) so the original can't be rebuilt exactly; lossless keeps all data so the original can be rebuilt exactly.", []),
    part("c", "Why does Unicode use more bits per character than ASCII?", 1, "It represents many more characters (all world alphabets and symbols), so it needs more bits.", []),
  ]),

  // ───────────── Data transmission ─────────────
  q("data-transmission", "1", "easy", undefined, [
    part("", "Name the three parts of a data packet and give one item stored in the first part.", 3, "Header, payload, trailer. Header holds e.g. the destination IP address, the originator's address, or the packet number.", []),
  ]),
  q("data-transmission", "2", "medium", undefined, [
    part("", "Describe how packet switching sends a file across the internet.", 4, "The file is split into packets; each packet may take a different route chosen by routers; packets may arrive out of order; they are put back in order using packet numbers; missing packets are requested again.", []),
  ]),
  q("data-transmission", "3", "medium", undefined, [
    part("a", "Give one advantage of serial transmission over parallel transmission.", 1, "Fewer wires, so cheaper and no skew of bits over long distances.", []),
    part("b", "Describe half-duplex and give an example.", 2, "Data travels both ways but only one way at a time, e.g. a walkie-talkie.", []),
  ]),
  q("data-transmission", "4", "medium", "Even parity is used.", [
    part("a", "The 7 data bits are 1011001. What is the parity bit?", 1, "0", ["There are four 1s already: an even number."]),
    part("b", "The byte 10110110 is received. Has an error occurred? Explain.", 2, "Yes: it contains five 1s, an odd number.", []),
    part("c", "Name one error-detection method other than a parity check.", 1, "Checksum, echo check or check digit.", []),
  ]),
  q("data-transmission", "5", "medium", undefined, [
    part("", "Explain how an automatic repeat request (ARQ) works.", 3, "The receiver checks the data and sends a positive acknowledgement if it is correct; the sender waits a set time (timeout); if no acknowledgement arrives (or a negative one does), the data is sent again.", []),
  ]),
  q("data-transmission", "6", "medium", undefined, [
    part("", "Explain how asymmetric encryption keeps a message secret.", 3, "The receiver has a public key and a private key; the sender encrypts with the receiver's public key; only the matching private key, kept by the receiver, can decrypt it.", []),
  ]),

  // ───────────── Hardware ─────────────
  q("hardware", "1", "easy", undefined, [
    part("", "Name three registers used in the fetch–decode–execute cycle.", 3, "Any three: program counter (PC), memory address register (MAR), memory data register (MDR), current instruction register (CIR), accumulator (ACC).", []),
  ]),
  q("hardware", "2", "hard", undefined, [
    part("", "Describe the fetch stage of the fetch–decode–execute cycle.", 4, "The address in the PC is copied to the MAR via the address bus; the PC is incremented; the instruction at that address is sent along the data bus to the MDR; it is copied into the CIR.", []),
  ]),
  q("hardware", "3", "medium", undefined, [
    part("a", "State three factors that affect CPU performance.", 3, "Clock speed, number of cores, size of cache.", []),
    part("b", "Explain why doubling the cores does not always double performance.", 1, "Some programs can't be split into parts that run at the same time, and cores must communicate, which takes time.", []),
  ]),
  q("hardware", "4", "easy", undefined, [
    part("a", "State one difference between RAM and ROM.", 1, "RAM is volatile (loses data when off) and can be written to; ROM is non-volatile and read-only.", []),
    part("b", "Give one advantage of solid-state storage over magnetic storage.", 1, "Faster access, no moving parts (more robust), or lower power use.", []),
  ]),
  q("hardware", "5", "medium", "A greenhouse system keeps the temperature between 20 °C and 25 °C.", [
    part("", "Describe how a microprocessor, a sensor and an actuator work together to keep it in range.", 4, "A temperature sensor sends readings (converted by an ADC) to the microprocessor; the microprocessor compares each reading with the stored range; if it is above 25 °C it signals an actuator to open a window (or turn on a fan); if below 20 °C it closes the window or turns on a heater; this repeats continuously.", []),
  ]),
  q("hardware", "6", "medium", undefined, [
    part("a", "What is a MAC address and how is it usually written?", 2, "A unique 48-bit hardware identifier for a network interface card, written as 12 hexadecimal digits.", []),
    part("b", "How many bits are in an IPv4 address and an IPv6 address?", 2, "IPv4: 32 bits; IPv6: 128 bits", []),
    part("c", "What does a router do?", 1, "It forwards data packets between networks, using the destination IP address.", []),
  ]),

  // ───────────── Software ─────────────
  q("software", "1", "easy", undefined, [
    part("", "State three functions of an operating system.", 3, "Any three: memory management; file management; managing peripherals and drivers; handling interrupts; providing a user interface; security/user accounts; multitasking.", []),
  ]),
  q("software", "2", "medium", undefined, [
    part("", "Describe what happens when an interrupt is received.", 3, "The CPU checks for interrupts at the end of each cycle; the current task is saved; the interrupt service routine runs; then the saved task is resumed (if priority allows).", []),
  ]),
  q("software", "3", "medium", undefined, [
    part("a", "Give two differences between a compiler and an interpreter.", 2, "A compiler translates the whole program at once into an executable file; an interpreter translates and runs one line at a time. A compiler reports all errors at the end; an interpreter stops at the first error.", []),
    part("b", "Why is an interpreter useful while writing a program?", 1, "Errors are shown line by line as soon as they are reached, so they are easier to find and fix.", []),
  ]),
  q("software", "4", "easy", undefined, [
    part("", "Give two reasons a programmer might use assembly language instead of a high-level language.", 2, "Direct control of hardware/registers; faster or smaller programs; for embedded systems with limited memory.", []),
  ]),
  q("software", "5", "easy", undefined, [
    part("", "Name three features of an IDE that help a programmer.", 3, "Any three: code editor; run-time environment; translator; error diagnostics; auto-completion; auto-correction; prettyprint.", []),
  ]),
  q("software", "6", "medium", undefined, [
    part("", "Explain the difference between system software and application software, with an example of each.", 2, "System software runs and manages the computer (e.g. an operating system or utility); application software does a task for the user (e.g. a word processor or browser).", []),
  ]),

  // ───────────── The internet ─────────────
  q("internet", "1", "easy", undefined, [
    part("", "Explain the difference between the internet and the World Wide Web.", 2, "The internet is the worldwide network of connected computers (infrastructure); the WWW is the collection of web pages and resources accessed over it.", []),
  ]),
  q("internet", "2", "easy", "https://www.example.com/news/index.html", [
    part("", "Identify the protocol, the domain name and the file name in this URL.", 3, "Protocol: https; domain name: www.example.com; file name: index.html", []),
  ]),
  q("internet", "3", "medium", undefined, [
    part("", "Describe how the Domain Name System finds a website.", 4, "The browser sends the URL/domain to a DNS server; the DNS server looks up the matching IP address (asking other DNS servers if needed); the IP address is returned to the browser; the browser then sends a request to the web server at that IP address.", []),
  ]),
  q("internet", "4", "medium", undefined, [
    part("a", "What is the difference between HTTP and HTTPS?", 1, "HTTPS is HTTP made secure: data is encrypted using SSL/TLS.", []),
    part("b", "Give two uses of cookies.", 2, "Any two: keeping a user logged in; storing items in a shopping basket; remembering preferences; tracking browsing for adverts.", []),
  ]),
  q("internet", "5", "medium", undefined, [
    part("a", "Describe phishing.", 2, "Emails or messages that pretend to come from a trusted source, tricking users into giving personal details or clicking a fake link.", []),
    part("b", "Give two ways to protect against unauthorised access to an account.", 2, "Strong passwords; two-step verification; firewalls; biometrics; keeping software updated.", []),
  ]),
  q("internet", "6", "hard", undefined, [
    part("", "Explain how blockchain records digital currency transactions.", 3, "Each transaction is a block linked to the previous one by a hash, forming a chain; copies are held by many computers (decentralised), so changing one block would break the chain and is detected.", []),
  ]),

  // ───────────── Automated and emerging technologies ─────────────
  q("emerging-tech", "1", "easy", undefined, [
    part("", "Name three components of an automated system.", 3, "Sensors, a microprocessor, actuators.", []),
  ]),
  q("emerging-tech", "2", "medium", "Traffic lights at a junction are automated.", [
    part("", "Give two advantages and one disadvantage of the automated system.", 3, "Advantages: works 24 hours without a person; responds quickly to traffic (smoother flow, safer). Disadvantage: expensive to install/maintain, or fails if sensors break.", []),
  ]),
  q("emerging-tech", "3", "medium", undefined, [
    part("", "State three characteristics of a robot.", 3, "A mechanical structure/framework; electrical components (sensors, microprocessors, actuators); it is programmable.", []),
  ]),
  q("emerging-tech", "4", "medium", undefined, [
    part("", "Name the main parts of an expert system.", 4, "Knowledge base, rule base, inference engine, user interface.", []),
  ]),
  q("emerging-tech", "5", "medium", undefined, [
    part("", "What is machine learning?", 2, "A type of AI where a program changes its own rules or data based on experience (training data) to improve its performance.", []),
  ]),
  q("emerging-tech", "6", "easy", undefined, [
    part("", "Give one use of robots in medicine and one in agriculture.", 2, "Medicine: surgical robots/disinfecting rooms. Agriculture: fruit picking, weeding or harvesting.", []),
  ]),

  // ───────────── Algorithm design and problem solving ─────────────
  q("algorithms", "1", "easy", undefined, [
    part("", "Name the four stages of the program development life cycle in order.", 2, "Analysis, design, coding, testing", []),
  ]),
  q("algorithms", "2", "medium", "Complete a trace table for this algorithm.", [
    part("", "What value is output?", 3, "30", ["Total: 1, 5, 14, 30 (adding 1, 4, 9, 16)."]),
  ], { diagram: { kind: "code", lines: ["Total ← 0", "FOR Count ← 1 TO 4", "    Total ← Total + Count * Count", "NEXT Count", "OUTPUT Total"] } }),
  q("algorithms", "3", "medium", "A bubble sort puts [5, 3, 8, 1] into ascending order.", [
    part("a", "Show the list after the first pass.", 2, "[3, 5, 1, 8]", ["Swap 5 and 3; 5 and 8 stay; swap 8 and 1."]),
    part("b", "How does the algorithm know the list is sorted?", 1, "A complete pass happens with no swaps.", []),
  ]),
  q("algorithms", "4", "medium", "An age must be a whole number from 11 to 18 inclusive.", [
    part("a", "Name two validation checks to use.", 2, "Type check (integer) and range check (11 to 18).", []),
    part("b", "Give one example each of normal, extreme and abnormal test data.", 3, "Normal: 15; extreme: 11 or 18; abnormal: 25 (or 'abc').", []),
    part("c", "Give the two boundary values just outside the range.", 1, "10 and 19", []),
  ]),
  q("algorithms", "5", "medium", "This algorithm should count how many of 10 entered numbers are positive, but it has an error.", [
    part("", "Identify the error and correct it.", 2, "Line 4 should be Positive ← Positive + 1 (it resets the count to 1).", []),
  ], { diagram: { kind: "code", lines: ["Positive ← 0", "FOR Count ← 1 TO 10", "    INPUT Number", "    IF Number > 0 THEN Positive ← 1", "    ENDIF", "NEXT Count", "OUTPUT Positive"] } }),
  q("algorithms", "6", "easy", undefined, [
    part("a", "Describe how a linear search finds an item in a list.", 2, "Check each item in turn from the start until the item is found or the end of the list is reached.", []),
    part("b", "What is decomposition?", 1, "Breaking a problem down into smaller sub-problems.", []),
  ]),

  // ───────────── Programming ─────────────
  q("programming", "1", "easy", undefined, [
    part("", "Give the best data type for: (i) a student's age, (ii) a price, (iii) whether fees are paid, (iv) a grade like 'A'.", 4, "Integer; real; Boolean; char", []),
  ]),
  q("programming", "2", "medium", 'Word ← "Computer"', [
    part("a", "State the value of LENGTH(Word).", 1, "8", []),
    part("b", "State the value of SUBSTRING(Word, 1, 3).", 1, '"Com"', []),
    part("c", "State the value of UCASE(SUBSTRING(Word, 4, 2)).", 1, '"PU"', ["Characters 4 and 5 are 'p' and 'u'."]),
  ]),
  q("programming", "3", "medium", undefined, [
    part("a", "Which loop is best when the number of repetitions is known in advance?", 1, "A count-controlled FOR loop", []),
    part("b", "What is the difference between a WHILE loop and a REPEAT…UNTIL loop?", 2, "WHILE checks the condition before each loop, so it may run zero times; REPEAT…UNTIL checks after, so it always runs at least once.", []),
  ]),
  q("programming", "4", "hard", "An array Marks[1:5] holds 12, 18, 7, 20, 15.", [
    part("", "What does the algorithm output?", 3, "72 and 20", ["Total = 12 + 18 + 7 + 20 + 15 = 72.", "Highest becomes 12, then 18, then 20."]),
  ], { diagram: { kind: "code", lines: ["Total ← 0", "Highest ← Marks[1]", "FOR Index ← 1 TO 5", "    Total ← Total + Marks[Index]", "    IF Marks[Index] > Highest THEN Highest ← Marks[Index]", "    ENDIF", "NEXT Index", "OUTPUT Total, Highest"] } }),
  q("programming", "5", "medium", undefined, [
    part("a", "What is the difference between a procedure and a function?", 1, "A function returns a value; a procedure does not.", []),
    part("b", "What is the difference between a local and a global variable?", 2, "A local variable can only be used inside the module where it is declared; a global variable can be used anywhere in the program.", []),
  ]),
  q("programming", "6", "medium", undefined, [
    part("", "Write pseudocode to open a file Scores.txt, write the value of the variable Score to it, then close it.", 3, 'OPENFILE "Scores.txt" FOR WRITE / WRITEFILE "Scores.txt", Score / CLOSEFILE "Scores.txt"', []),
  ]),

  // ───────────── Databases ─────────────
  q("databases", "1", "easy", "The table STUDENT stores data about students.", [
    part("a", "How many records and how many fields are shown?", 2, "4 records, 4 fields", []),
    part("b", "Which field is the most suitable primary key? Why?", 2, "StudentID, because every value is unique.", []),
  ], { diagram: { kind: "table", head: ["StudentID", "Name", "Age", "House"], rows: [["S101", "Ali", "15", "Red"], ["S102", "Sara", "16", "Blue"], ["S103", "Omar", "15", "Blue"], ["S104", "Ali", "17", "Green"]] } }),
  q("databases", "2", "medium", "Using the STUDENT table from question 1.", [
    part("", "Write the output of: SELECT Name FROM STUDENT WHERE House = 'Blue' ORDER BY Name;", 2, "Omar, Sara", ["Two blue-house students, sorted alphabetically."]),
  ]),
  q("databases", "3", "medium", "Using the STUDENT table from question 1.", [
    part("a", "Write an SQL query to show the Name and Age of students older than 15.", 3, "SELECT Name, Age FROM STUDENT WHERE Age > 15;", []),
    part("b", "What does SELECT COUNT(*) FROM STUDENT WHERE Age = 15; return?", 1, "2", []),
  ]),
  q("databases", "4", "easy", undefined, [
    part("", "Suggest a data type for these fields: Name, Age, FeesPaid, DateOfBirth.", 4, "Text; integer; Boolean; date/time", []),
  ]),
  q("databases", "5", "medium", undefined, [
    part("", "Why can't the Name field be a primary key in the STUDENT table?", 1, "Names are not unique: two students are called Ali.", []),
  ]),
  q("databases", "6", "medium", undefined, [
    part("", "Write a query to give the total of all ages, using SUM.", 2, "SELECT SUM(Age) FROM STUDENT;", []),
  ]),

  // ───────────── Boolean logic ─────────────
  q("boolean-logic", "1", "easy", undefined, [
    part("a", "Which gate outputs 1 only when both inputs are 1?", 1, "AND", []),
    part("b", "Which gate outputs 1 when exactly one input is 1?", 1, "XOR", []),
    part("c", "Which gate outputs 0 only when both inputs are 1?", 1, "NAND", []),
  ]),
  q("boolean-logic", "2", "medium", "X = (A AND B) OR (NOT C)", [
    part("", "Complete the output column X for the truth table.", 4, "1, 0, 1, 0, 1, 0, 1, 1", ["NOT C is 1 whenever C = 0; A AND B is 1 only for rows 7 and 8."]),
  ], { diagram: { kind: "table", head: ["A", "B", "C", "X"], rows: [["0", "0", "0", "?"], ["0", "0", "1", "?"], ["0", "1", "0", "?"], ["0", "1", "1", "?"], ["1", "0", "0", "?"], ["1", "0", "1", "?"], ["1", "1", "0", "?"], ["1", "1", "1", "?"]] } }),
  q("boolean-logic", "3", "medium", "An alarm X sounds if the system is armed (S = 1) and the door is open (D = 1), or if the window is open (W = 1).", [
    part("", "Write the logic expression for X.", 2, "X = (S AND D) OR W", []),
  ]),
  q("boolean-logic", "4", "medium", "A truth table has output 1 only when A = 1 and B = 0.", [
    part("", "Write a logic expression for the output.", 2, "A AND (NOT B)", []),
  ]),
  q("boolean-logic", "5", "hard", "X = NOT (A OR B)", [
    part("a", "Name the single gate that does this.", 1, "NOR", []),
    part("b", "Write the outputs for A, B = 00, 01, 10, 11.", 2, "1, 0, 0, 0", []),
  ]),
  q("boolean-logic", "6", "medium", "X = (A XOR B) AND C", [
    part("", "For which inputs is X = 1?", 2, "A = 0, B = 1, C = 1 and A = 1, B = 0, C = 1", []),
  ]),

  // ───────────── Exam-style questions in the style of the expert notes ─────────────
  q("data-representation", "7", "easy", undefined, [
    part("", "Convert denary 201 into 8-bit binary and into hexadecimal.", 2, "11001001; C9", ["201 = 128 + 64 + 8 + 1 → 11001001.", "Split into 1100 1001 → C and 9."]),
  ]),
  q("data-representation", "8", "easy", undefined, [
    part("", "Give two reasons why programmers use hexadecimal instead of binary.", 2, "It is shorter (fewer digits to write); it is easier for people to read and remember, so fewer errors are made when copying; it converts easily because one hex digit = 4 bits. Not: “it uses less memory”.", []),
  ]),
  q("data-representation", "9", "medium", undefined, [
    part("", "An image is 512 × 256 pixels with a colour depth of 8 bits. Calculate its size in KiB, showing the working.", 2, "128 KiB", ["512 × 256 × 8 = 1 048 576 bits; ÷ 8 = 131 072 bytes.", "131 072 ÷ 1024 = 128 KiB."]),
  ]),
  q("data-transmission", "7", "easy", undefined, [
    part("", "Describe the structure of a data packet.", 3, "Header: the destination address, the originator's (source) address and the packet number. Payload: the actual data. Trailer: an error check and an end-of-packet marker.", []),
  ]),
  q("data-transmission", "8", "medium", undefined, [
    part("", "Describe how an automatic repeat query (ARQ) makes sure data is received without error.", 4, "The sender starts a timer when it sends the data. The receiver checks the data for errors. If there is no error it sends a positive acknowledgement; if there is an error it sends a negative acknowledgement. If no acknowledgement arrives before the timeout, or a negative one arrives, the data is resent.", []),
  ]),
  q("data-transmission", "9", "medium", undefined, [
    part("", "Explain why USB uses serial rather than parallel transmission.", 2, "Serial sends one bit at a time down one wire, so the bits can't arrive out of sync (no skew); this makes it reliable over longer cables, with less interference and a cheaper cable.", []),
  ]),
  q("hardware", "7", "medium", undefined, [
    part("", "Describe how the PC, MAR, MDR and CIR are used in the fetch stage.", 4, "The PC holds the address of the next instruction. The address is copied to the MAR. The PC is incremented. The instruction at that address is fetched along the data bus into the MDR, then copied into the CIR.", []),
  ]),
  q("hardware", "8", "medium", undefined, [
    part("", "Explain why a computer needs both RAM and ROM.", 4, "ROM is non-volatile, so it keeps the start-up instructions when the power is off; RAM is volatile and empty at start-up, so it can't hold them. RAM is read/write, so it can hold the programs and data currently in use, which change constantly.", []),
  ]),
  q("hardware", "9", "easy", undefined, [
    part("", "A greenhouse waters its plants automatically. Identify two sensors it could use and what each one measures.", 4, "Moisture sensor: how wet the soil is. Humidity sensor: water vapour in the air. (Also: temperature sensor, air temperature; light sensor, light intensity.)", []),
  ]),
  q("software", "7", "medium", undefined, [
    part("", "Describe how the CPU handles an interrupt.", 4, "The CPU checks for interrupts at the end of each FDE cycle and checks the interrupt's priority. If it is higher, the current task's state is saved, the interrupt service routine is run, then the saved state is restored and the original task continues.", []),
  ]),
  q("software", "8", "easy", undefined, [
    part("", "Give two differences between a compiler and an interpreter.", 4, "A compiler translates the whole program in one go; an interpreter translates one line at a time. A compiler produces an executable file; an interpreter does not. (Also: a compiler reports all errors at the end; an interpreter stops at the first error.)", []),
  ]),
  q("software", "9", "medium", undefined, [
    part("", "Explain two benefits of using a high-level language rather than a low-level language.", 4, "Easier to read and write, because it is close to English. Easier to debug, so errors are found and fixed faster. (Also: machine independent, so the program can run on different types of computer.)", []),
  ]),
  q("internet", "7", "medium", undefined, [
    part("", "Describe how a web page is located, retrieved and displayed when a user enters a URL.", 5, "The browser sends the domain name to a DNS server. The DNS finds the matching IP address and sends it back to the browser. The browser sends a request to the web server at that IP address. The web server sends the page as HTML. The browser renders the HTML and displays the page.", []),
  ]),
  q("internet", "8", "medium", undefined, [
    part("", "Explain the difference between phishing and pharming.", 4, "Phishing: a fake email or message is sent to the user, containing a link to a fake website that the user has to click. Pharming: malicious code is installed on the computer or a DNS server, which redirects the user to a fake website even when they type the correct URL.", []),
  ]),
  q("internet", "9", "easy", undefined, [
    part("", "Describe how two-step verification helps protect an online bank account.", 3, "After the password is entered, a second check is needed, e.g. a one-time code sent to the user's phone or email. A hacker who has stolen or guessed the password still can't log in without the phone.", []),
  ]),
  q("emerging-tech", "7", "medium", undefined, [
    part("", "Describe how sensors, a microprocessor and actuators keep a greenhouse at the right temperature.", 5, "A temperature sensor measures the temperature and an ADC converts the reading to digital. The microprocessor compares it with a preset value. If it is too high, it sends a signal to an actuator to open a window or turn on a fan; if too low, it turns on a heater. The process repeats continuously.", []),
  ]),
  q("emerging-tech", "8", "easy", undefined, [
    part("", "State the three characteristics of a robot.", 3, "A mechanical structure or framework; electrical components such as sensors, microprocessors and actuators; it is programmable.", []),
  ]),
  q("emerging-tech", "9", "medium", undefined, [
    part("", "Name the four components of an expert system, and describe the role of the inference engine.", 5, "Knowledge base, rule base, inference engine and interface. The inference engine applies the rules in the rule base to the facts in the knowledge base to reach a conclusion, and decides which question to ask the user next.", []),
  ]),
  q("algorithms", "7", "easy", undefined, [
    part("", "A program accepts ages from 16 to 65. Give two sets of boundary test data.", 2, "16 and 15; 65 and 66.", []),
  ]),
  q("algorithms", "8", "easy", undefined, [
    part("", "Explain the difference between validation and verification.", 2, "Validation is an automatic check that the data is reasonable and follows set rules. Verification checks that the data has been entered or copied accurately from the original.", []),
  ]),
  q("algorithms", "9", "medium", undefined, [
    part("", "Write pseudocode to input 10 numbers and output the largest.", 4, "INPUT the first number and store it as Max. FOR Count ← 2 TO 10: INPUT Number; IF Number > Max THEN Max ← Number. After the loop, OUTPUT Max.", []),
  ]),
  q("programming", "7", "easy", undefined, [
    part("", "Explain the difference between a procedure and a function.", 2, "A function returns a single value to where it was called; a procedure does not return a value and is called as a statement with CALL.", []),
  ]),
  q("programming", "8", "medium", undefined, [
    part("", "Write pseudocode that inputs a word and outputs how many times the letter 'a' appears in it.", 4, "INPUT Word; Count ← 0. FOR Position ← 1 TO LENGTH(Word): IF SUBSTRING(Word, Position, 1) = 'a' THEN Count ← Count + 1. After the loop, OUTPUT Count.", []),
  ]),
  q("programming", "9", "easy", undefined, [
    part("", "Which loop would be used to validate an input, and why?", 2, "A REPEAT … UNTIL (post-condition) loop, because it always runs at least once, so the input is always asked for before it is checked.", []),
  ]),
  q("databases", "7", "easy", "The table PRODUCT.", [
    part("a", "Identify the primary key of PRODUCT and explain why it is suitable.", 2, "ProductID: each product has a different value, so it uniquely identifies each record.", []),
    part("b", "Write an SQL query to show the Name and Stock of every product priced under 5.00, in alphabetical order of Name.", 4, "SELECT Name, Stock FROM PRODUCT WHERE Price < 5.00 ORDER BY Name; (Output: Notebook 50, Pen 200.)", []),
    part("c", "Give the output of: SELECT COUNT(*) FROM PRODUCT WHERE Price > 1.00;", 1, "3", ["Notebook, Mouse and Cable cost more than 1.00."]),
  ], { diagram: { kind: "table", head: ["ProductID", "Name", "Category", "Price", "Stock"], rows: [["P01", "Pen", "Stationery", "0.50", "200"], ["P02", "Notebook", "Stationery", "2.00", "50"], ["P03", "Mouse", "Electronics", "12.00", "15"], ["P04", "Cable", "Electronics", "5.00", "0"]] } }),
  q("boolean-logic", "7", "medium", "X = (A OR B) AND NOT C", [
    part("", "Give the output X for each row, in the order A B C = 000 to 111.", 4, "0, 0, 1, 0, 1, 0, 1, 0", ["X is 1 only when A or B is 1 and C is 0: rows 010, 100 and 110."]),
  ]),
  q("boolean-logic", "8", "easy", undefined, [
    part("", "Which single logic gate outputs 1 only when its two inputs are different?", 1, "XOR (EOR)", []),
  ]),
  q("boolean-logic", "9", "medium", undefined, [
    part("", "A pump P switches on if the level sensor L is 1 and the manual switch M is 0, or if the emergency switch E is 1. Write the logic expression.", 3, "P = (L AND NOT M) OR E", []),
  ]),
];
