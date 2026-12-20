---
layout: layouts/post.njk
title: "A Visual Introduction to Computer Science"
description: "How a computer works, from the bottom up, with diagrams and interactive widgets: flip bits, wire up logic gates, add numbers with a circuit, step through a tiny processor, race two search methods, and watch sorting algorithms run."
date: 2026-12-20
tags: ["posts", "computer-science", "programming", "interactive"]
---

A computer does only one kind of thing: it switches tiny electric currents on and off, very fast. Everything else, from a spreadsheet to a video call to a chatbot, is that one thing arranged in clever ways.

Computer science is the study of those arrangements. It asks how to build something complicated out of parts that are almost insultingly simple, and what can and cannot be worked out by following rules step by step. This guide climbs from the bottom to the top, and you can play with most of the steps along the way. It assumes no background.

<link rel="stylesheet" href="/assets/cs-intro/cs.css?v={{ buildId }}">
<script type="module" src="/assets/cs-intro/cs.js?v={{ buildId }}"></script>
<div aria-hidden="true"><svg width="0" height="0" style="position:absolute"><defs>
<marker id="cs-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" class="cs-ah"/></marker>
</defs></svg></div>

---

## A Tower of Layers

The trick that makes computers possible is **abstraction**. You build something simple, check that it works, and then forget how it works and use it as a building block for the next thing. Do that seven or eight times and you get from a switch to a web browser.

<figure class="cs-fig tex2jax_ignore">
<div class="cs-layers">
<div class="cs-layer" style="--d:8"><b>Applications</b><span>A browser, a game, a chatbot.</span></div>
<div class="cs-layer" style="--d:7"><b>Programming languages</b><span>Python, JavaScript, C. Instructions a person can read and write.</span></div>
<div class="cs-layer" style="--d:6"><b>Operating system</b><span>Shares one machine between many programs and looks after files, memory, and the network.</span></div>
<div class="cs-layer" style="--d:5"><b>Machine code</b><span>The numbers a processor understands directly.</span></div>
<div class="cs-layer" style="--d:4"><b>Processor</b><span>Fetches instructions one at a time and carries them out, billions per second.</span></div>
<div class="cs-layer" style="--d:3"><b>Circuits</b><span>Adders and memory cells, made of gates.</span></div>
<div class="cs-layer" style="--d:2"><b>Logic gates</b><span>AND, OR, NOT. A few transistors each.</span></div>
<div class="cs-layer" style="--d:1"><b>Transistors</b><span>Switches with no moving parts. A modern chip has tens of billions.</span></div>
</div>
<figcaption>Each layer is built only from the one below it, and nobody has to hold the whole tower in their head at once. We start at the bottom.</figcaption>
</figure>

---

## Bits

A switch is either off or on. Write those two states as **0** and **1** and you have a **bit**, the smallest possible piece of information.

One bit cannot say much. But bits can be lined up, and each one you add doubles the number of patterns. Two bits give four patterns, three give eight, and eight bits, a **byte**, give 256. To read a row of bits as a number, treat it the way you treat decimal digits, except that each place is worth twice the one to its right, not ten times.

<div id="cs-bits" class="tex2jax_ignore"></div>

Press **Add 1** a few times and watch the right-hand side. A bit that is already 1 flips back to 0 and passes a carry to its neighbour, the same way 9 rolls over to 10 in ordinary counting.

Notice that the same eight bits mean different things depending on how you choose to read them: a number, a letter, a negative number. Bits have no meaning of their own. The meaning comes from an agreement about how to interpret them.

Why two states and not ten? Because it is far easier to build a reliable part that tells "on" from "off" than one that tells ten voltage levels apart. Nature made a different choice. DNA uses four letters, so each one carries two bits, and the human genome comes to roughly 775 megabytes. I wrote about that code in my [visual introduction to molecular biology](/visual-intro-to-molecular-biology/).

---

## Everything Is a Number

If bits can stand for numbers, they can stand for anything that can be turned into numbers. That covers nearly everything.

* **Text.** Give every character a number. The old ASCII table from 1963 has 128 of them, where 65 means `A`. The modern standard, Unicode, has more than 150,000 and covers every writing system in use, plus emoji.
* **Pictures.** Divide the image into a grid of dots called pixels and store three numbers for each: how much red, green, and blue.
* **Sound.** Measure the height of the sound wave tens of thousands of times a second and store the measurements.

<div id="cs-text" class="tex2jax_ignore"></div>

Plain English letters take one byte each. Letters with accents take two, and an emoji takes four. This encoding is called UTF-8, and nearly every web page uses it.

---

## Logic From Switches

Storing numbers is not computing. For that we need parts that take bits in and produce new bits. These parts are **logic gates**, and there are only a handful of kinds.

<div id="cs-gates" class="tex2jax_ignore"></div>

A gate is made of a few **transistors**. A transistor is a switch that is flipped by electricity instead of by a finger, so the output of one can control another. That is the whole secret. Once switches can operate switches, you can chain them into anything.

The rules these gates follow were written down in the 1840s by George Boole, a mathematician who wanted to turn reasoning into algebra. For ninety years it looked like pure philosophy. Then in 1937 a student named Claude Shannon noticed that circuits made of switches obey exactly Boole's rules, and that any logical statement can therefore be built as a circuit.

### Arithmetic From Logic

Here is the first real payoff. To add two bits you need two answers: the sum, and whether there is a carry. Look at the gates again. The sum of two bits is their **XOR**, and the carry is their **AND**. A circuit that also accepts a carry from the previous column is called a **full adder**, and it takes about five gates.

Chain several full adders and you can add numbers of any size.

<div id="cs-adder" class="tex2jax_ignore"></div>

Set A to 0111 and B to 0001 and watch the carry ripple through three adders. Nothing in this circuit knows what a number is. It is a pile of switches, wired so that the pattern coming out is the sum of the patterns going in. Subtraction, multiplication, and comparison are built the same way.

---

## The Machine

A circuit that adds is a calculator, not a computer. Two more ideas are needed.

The first is **memory**: gates wired in a loop so that a bit stays put until it is changed. Memory is a long row of numbered boxes, each holding one number.

The second is the big one. The instructions that tell the machine what to do are also stored in memory, as numbers, next to the data. This is the **stored-program** idea, described by John von Neumann in 1945 and first run on a real machine in 1948. It means one machine can do any job, because changing the job is just a matter of changing the numbers in memory.

The **processor** then repeats one small loop for as long as it has power:

1. **Fetch** the instruction that the program counter points at.
2. **Decode** it: which operation, and on which box of memory?
3. **Execute** it, and move the program counter to the next line.

The machine below has thirteen boxes of memory, a program counter, and a single working register called the accumulator. It understands seven instructions.

<div id="cs-cpu" class="tex2jax_ignore"></div>

Three things are worth noticing.

* **The program is numbers.** The "In memory" column is all the processor ever sees. Words like `LOAD` are a label for people.
* **Jumping makes loops.** `JUMP` and `JUMPZ` change the program counter. Without them a program could only run straight down the page once. With them it can repeat, and it can choose.
* **Each step is trivial.** Copy a number, add two numbers, check for zero. The machine never does anything clever. Real processors have more instructions and more registers, and they run billions of steps a second, but the loop is the same.

Nobody writes programs like this any more. A **programming language** lets you write `total = total + n`, and a program called a compiler translates that into the numbers the processor wants. That is another layer of the tower.

---

## Algorithms

An **algorithm** is a method for solving a problem that is precise enough for a machine to follow. For most problems there are several, and the difference between a good one and a bad one can be larger than the difference between a fast computer and a slow one.

### Searching

Take a sorted list and look for one number. The obvious method is to start at the left and check every item. The better method is the one you use with a paper dictionary: open it in the middle, see which half the answer must be in, and throw the other half away.

<div id="cs-search" class="tex2jax_ignore"></div>

Try a target near the right-hand end. Checking one by one gets slower the further along the target is. Halving never needs more than six checks for these 32 numbers, and each time the list doubles in size it needs only one more. A million items take 20 checks. A billion take 30.

### Sorting

Halving only works on a sorted list, so sorting matters. There are dozens of sorting algorithms. Here are a simple one and a clever one.

<div id="cs-sort" class="tex2jax_ignore"></div>

Merge sort uses an idea that turns up everywhere in computer science: **divide and conquer**. Split the problem into smaller copies of itself, solve those, and combine the answers. A list of one item is already sorted, and merging two sorted lists is easy.

### How the Work Grows

On 24 bars the difference between the two methods is a few seconds. What matters is how the amount of work grows as the input gets bigger. Computer scientists describe this with a formula in *n*, the size of the input.

<div id="cs-growth" class="tex2jax_ignore"></div>

Move the slider to a million. Merge sort finishes in a blink, and bubble sort takes a quarter of an hour. No hardware upgrade closes a gap like that, and it keeps widening.

Then look at the last row. Some problems, as far as anyone knows, can only be solved by trying every combination, and the number of combinations doubles with every item you add. At a hundred items the universe is not old enough. This is why some problems stay hard however fast computers become.

---

## Data Structures

How you arrange data in memory decides which operations are quick. A **data structure** is such an arrangement, and choosing one is always a trade.

<figure class="cs-fig tex2jax_ignore">
<div class="cs-scroll"><svg viewBox="0 0 720 252" role="img" aria-label="Three data structures. An array: six numbered boxes side by side. A linked list: four boxes, each with an arrow to the next. A hash table: the key ada goes through a hash function that gives 3, and the value is stored in box 3.">
<text class="cs-b" x="30" y="39">Array</text>
<g text-anchor="middle"><rect class="cs-shape" x="150" y="18" width="44" height="32"/><text class="cs-mono" x="172" y="39">7</text><rect class="cs-shape" x="194" y="18" width="44" height="32"/><text class="cs-mono" x="216" y="39">2</text><rect class="cs-shape" x="238" y="18" width="44" height="32"/><text class="cs-mono" x="260" y="39">9</text><rect class="cs-shape" x="282" y="18" width="44" height="32"/><text class="cs-mono" x="304" y="39">4</text><rect class="cs-shape" x="326" y="18" width="44" height="32"/><text class="cs-mono" x="348" y="39">1</text><rect class="cs-shape" x="370" y="18" width="44" height="32"/><text class="cs-mono" x="392" y="39">8</text>
<text class="cs-sm cs-muted" x="172" y="66">0</text><text class="cs-sm cs-muted" x="216" y="66">1</text><text class="cs-sm cs-muted" x="260" y="66">2</text><text class="cs-sm cs-muted" x="304" y="66">3</text><text class="cs-sm cs-muted" x="348" y="66">4</text><text class="cs-sm cs-muted" x="392" y="66">5</text></g>
<text class="cs-sm cs-muted" x="436" y="38">any position in one step</text>
<text class="cs-b" x="30" y="129">Linked list</text>
<g text-anchor="middle"><rect class="cs-shape" x="150" y="108" width="70" height="32"/><text class="cs-mono" x="173" y="129">7</text><rect class="cs-shape" x="260" y="108" width="70" height="32"/><text class="cs-mono" x="283" y="129">2</text><rect class="cs-shape" x="370" y="108" width="70" height="32"/><text class="cs-mono" x="393" y="129">9</text><rect class="cs-shape" x="480" y="108" width="70" height="32"/><text class="cs-mono" x="503" y="129">4</text></g>
<path class="cs-line" d="M196 108V140M306 108V140M416 108V140M526 108V140"/>
<circle class="cs-fill-on" cx="208" cy="124" r="4"/><circle class="cs-fill-on" cx="318" cy="124" r="4"/><circle class="cs-fill-on" cx="428" cy="124" r="4"/>
<path class="cs-line" d="M208 124H256" marker-end="url(#cs-arr)"/><path class="cs-line" d="M318 124H366" marker-end="url(#cs-arr)"/><path class="cs-line" d="M428 124H476" marker-end="url(#cs-arr)"/>
<text class="cs-sm cs-muted" x="560" y="128">end</text>
<text class="cs-sm cs-muted" x="150" y="160">to insert an item, change two arrows</text>
<text class="cs-b" x="30" y="217">Hash table</text>
<g text-anchor="middle"><rect class="cs-shape" x="150" y="196" width="64" height="32" rx="16"/><text class="cs-mono" x="182" y="217">ada</text>
<rect class="cs-shape" x="254" y="196" width="112" height="32" rx="6"/><text class="cs-sm" x="310" y="216.5">hash function</text>
<text class="cs-t-on cs-mono" x="385" y="206">3</text>
<rect class="cs-shape" x="410" y="196" width="44" height="32"/><rect class="cs-shape" x="454" y="196" width="44" height="32"/><rect class="cs-shape" x="498" y="196" width="44" height="32"/><rect class="cs-shape cs-live" x="542" y="196" width="44" height="32"/><text class="cs-sm cs-t-on" x="564" y="216.5">1815</text><rect class="cs-shape" x="586" y="196" width="44" height="32"/><rect class="cs-shape" x="630" y="196" width="44" height="32"/>
<text class="cs-sm cs-muted" x="432" y="244">0</text><text class="cs-sm cs-muted" x="476" y="244">1</text><text class="cs-sm cs-muted" x="520" y="244">2</text><text class="cs-sm cs-t-on" x="564" y="244">3</text><text class="cs-sm cs-muted" x="608" y="244">4</text><text class="cs-sm cs-muted" x="652" y="244">5</text></g>
<path class="cs-line" d="M216 212H250" marker-end="url(#cs-arr)"/><path class="cs-line" d="M368 212H406" marker-end="url(#cs-arr)"/>
</svg></div>
<figcaption>Three ways to keep a collection. A hash table turns a name into a box number by arithmetic, so it can find an item by name without searching.</figcaption>
</figure>

* An **array** puts items side by side in numbered boxes. Jumping to item number 4,000 is instant. Inserting something in the middle is slow, because everything after it has to shuffle along.
* A **linked list** lets each item say where the next one is. Inserting is quick. Finding item number 4,000 means following 4,000 arrows.
* A **hash table** computes a box number from the item's name. Looking something up by name takes about one step, however many items there are. The dictionaries and objects of every modern programming language are built on it.

A fourth structure, the **tree**, keeps items in order while staying quick to search and to change. Each item has up to two children, with smaller values on the left and larger ones on the right. Finding a value means walking down from the top, and each step rules out half of what is left. It is the halving search turned into a shape.

<div id="cs-tree" class="tex2jax_ignore"></div>

Press **Insert 10 to 70 in order**. The same seven numbers now form a chain seven levels deep, and all the speed is gone. Real databases use trees that rearrange themselves on every insert so this cannot happen.

---

## What Computers Cannot Do

The surprising part of computer science is that it has proven limits.

In 1936, before any computer existed, Alan Turing described an imaginary machine that reads and writes symbols on a tape by following a table of rules. He argued that anything that can be calculated at all can be calculated by such a machine. Nobody has found a counterexample, and every computer since is, in this sense, the same machine with more speed and memory.

In the same paper he showed that some questions have no algorithm. The famous one is the **halting problem**: given a program, will it eventually finish, or run forever? Turing proved that no program can answer this correctly for every program. This is not about speed or about engineering. A method that always works cannot exist.

A second limit is practical. Some problems can be solved, but the only known methods take the "trying every combination" route from the table above. Many of them share an odd feature: a proposed answer is quick to check even though it is slow to find. A filled-in sudoku is like that. Whether every problem that is easy to check is also easy to solve is the question known as **P versus NP**. It has been open since 1971, and most researchers believe the answer is no. The encryption that protects your bank account depends on problems that seem to be of this kind.

---

## Numbers Worth Remembering

| What | How much |
|---|---|
| **Bit** | one of two values, 0 or 1 |
| **Byte** | 8 bits, 256 possible values |
| **Each extra bit** | doubles the number of patterns |
| **Ten bits** | 1,024 patterns, close to a thousand |
| **Kilobyte, megabyte, gigabyte** | about a thousand, a million, and a billion bytes |
| **Transistors in a modern processor** | tens of billions |
| **Instructions a processor runs** | billions per second |
| **Characters in Unicode** | more than 150,000 |
| **Halving search in a million items** | 20 checks |
| **Halving search in a billion items** | 30 checks |

---

## Further Reading

* [*Code: The Hidden Language of Computer Hardware and Software*](https://codehiddenlanguage.com/) by Charles Petzold. It builds a computer from telegraph relays upward, and covers the bottom half of the tower in depth.
* [Nand to Tetris](https://www.nand2tetris.org/), a free course in which you build a working computer from NAND gates, then a language and an operating system for it.
* [Building an 8-bit computer](https://eater.net/8bit) by Ben Eater, a video series that does it with real chips on a breadboard.
* [CS50](https://cs50.harvard.edu/x/), Harvard's introductory course, free online. It covers algorithms, data structures, and programming.
