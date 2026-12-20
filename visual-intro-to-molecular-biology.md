---
layout: layouts/post.njk
title: "A Visual Introduction to Molecular Biology"
description: "DNA, RNA, and proteins explained with diagrams and interactive widgets: build a double strand, transcribe and translate a gene, break it with mutations, flip a genetic switch, and run a PCR."
date: 2026-12-20
tags: ["posts", "biology", "molecular-biology", "interactive"]
---

Every cell in your body carries the same text, about three billion letters long, written in an alphabet of four letters. Molecular biology is the study of how that text is stored, copied, read, and turned into the machines that do the work of being alive.

The subject has a reputation for vocabulary. Underneath the vocabulary there are only a few ideas, and most of them are easier to see than to read about. So this guide is built around pictures, and you can play with several of them. It assumes no biology beyond what you remember from school.

<link rel="stylesheet" href="/assets/molbio/molbio.css?v={{ buildId }}">
<div aria-hidden="true"><svg width="0" height="0" style="position:absolute"><defs>
<marker id="mb-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" class="mb-ah"/></marker>
<marker id="mb-arr-new" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L10 5L0 10z" class="mb-ah-new"/></marker>
<marker id="mb-arr-rna" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L10 5L0 10z" class="mb-ah-rna"/></marker>
<marker id="mb-arr-protein" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="3.2" markerHeight="3.2" orient="auto"><path d="M0 0L10 5L0 10z" class="mb-ah-protein"/></marker>
</defs></svg></div>
<figure class="mb-fig tex2jax_ignore">
<div id="mb-helix"><noscript>The interactive figures in this post need JavaScript. The static diagrams and the text work without it.</noscript></div>
<figcaption>The DNA double helix. Two backbones wind around each other, and the coloured rungs between them are pairs of letters. The sequence shown is the start of the human gene for β-globin, a part of haemoglobin.</figcaption>
</figure>
<script type="module" src="/assets/molbio/molbio.js?v={{ buildId }}"></script>

---

## How Small Is Small

The things in this guide are far too small to see, even with a good light microscope. The ruler below is logarithmic: each step to the right is ten times bigger.

<figure class="mb-fig tex2jax_ignore">
<div class="mb-scroll"><svg viewBox="0 0 720 196" role="img" aria-label="A logarithmic ruler from 0.1 nanometres to 100 micrometres. Water molecule 0.3 nm, DNA helix 2 nm wide, haemoglobin 5.5 nm, ribosome 25 nm, coronavirus 100 nm, E. coli bacterium 2 micrometres, red blood cell 7.5 micrometres, typical human cell 20 micrometres.">
<rect class="mb-band" x="40" y="89" width="352" height="12" rx="3"/>
<path class="mb-line" d="M40 95H680M40 90v10M146.7 90v10M253.3 90v10M360 90v10M466.7 90v10M573.3 90v10M680 90v10"/>
<g class="mb-sm mb-muted" text-anchor="middle"><text class="mb-sm mb-muted" x="40" y="115">0.1 nm</text><text class="mb-sm mb-muted" x="146.7" y="115">1 nm</text><text class="mb-sm mb-muted" x="253.3" y="115">10 nm</text><text class="mb-sm mb-muted" x="360" y="115">100 nm</text><text class="mb-sm mb-muted" x="466.7" y="115">1 µm</text><text class="mb-sm mb-muted" x="573.3" y="115">10 µm</text><text class="mb-sm mb-muted" x="680" y="115">100 µm</text></g>
<path class="mb-line" d="M87.7 62V95M225.6 62V95M360 62V95M560 62V95M178.8 95V128M295.8 95V128M498.8 95V128M605.5 95V128" stroke-dasharray="2 3"/>
<circle class="mb-dot" cx="87.7" cy="95" r="4.5"/><circle class="mb-dot" cx="225.6" cy="95" r="4.5"/><circle class="mb-dot" cx="360" cy="95" r="4.5"/><circle class="mb-dot" cx="560" cy="95" r="4.5"/><circle class="mb-dot" cx="178.8" cy="95" r="4.5"/><circle class="mb-dot" cx="295.8" cy="95" r="4.5"/><circle class="mb-dot" cx="498.8" cy="95" r="4.5"/><circle class="mb-dot" cx="605.5" cy="95" r="4.5"/>
<g text-anchor="middle"><text class="mb-b" x="87.7" y="38">Water molecule</text><text class="mb-sm mb-muted" x="87.7" y="54">0.3 nm</text>
<text class="mb-b" x="225.6" y="38">Haemoglobin</text><text class="mb-sm mb-muted" x="225.6" y="54">5.5 nm</text>
<text class="mb-b" x="360" y="38">Coronavirus</text><text class="mb-sm mb-muted" x="360" y="54">100 nm</text>
<text class="mb-b" x="560" y="38">Red blood cell</text><text class="mb-sm mb-muted" x="560" y="54">7.5 µm</text>
<text class="mb-b" x="178.8" y="143">DNA helix</text><text class="mb-sm mb-muted" x="178.8" y="159">2 nm wide</text>
<text class="mb-b" x="295.8" y="143">Ribosome</text><text class="mb-sm mb-muted" x="295.8" y="159">25 nm</text>
<text class="mb-b" x="492" y="143">Bacterium</text><text class="mb-sm mb-muted" x="492" y="159">2 µm</text>
<text class="mb-b" x="612" y="143">Human cell</text><text class="mb-sm mb-muted" x="612" y="159">about 20 µm</text>
<text class="mb-sm mb-muted" x="216" y="186">shaded: too small for a light microscope (under about 200 nm)</text></g>
</svg></div>
<figcaption>One nanometre (nm) is a millionth of a millimetre. A micrometre (µm) is a thousand nanometres. A human hair is about 80 µm thick.</figcaption>
</figure>

A cell is a crowded bag of water, and at this scale everything in it is shaking. Molecules do not travel to their targets on purpose. They bump around at random, millions of times a second, and stick when they happen to fit. Keep that in mind whenever a diagram shows a neat arrow.

---

## The Central Dogma

The whole field hangs on one diagram. Francis Crick drew it in 1958 and gave it a grander name than it needed.

<figure class="mb-fig tex2jax_ignore">
<div class="mb-scroll"><svg viewBox="0 0 720 176" role="img" aria-label="The central dogma. DNA is copied into DNA by replication. DNA is transcribed into RNA. RNA is translated into protein. A dashed arrow shows reverse transcription from RNA back to DNA.">
<rect class="mb-box-dna" x="70" y="62" width="130" height="56" rx="8"/><text class="mb-t-dna" x="135" y="87" text-anchor="middle" style="font-size:17px">DNA</text><text class="mb-sm mb-muted" x="135" y="105" text-anchor="middle">the archive</text>
<rect class="mb-box-rna" x="295" y="62" width="130" height="56" rx="8"/><text class="mb-t-rna" x="360" y="87" text-anchor="middle" style="font-size:17px">RNA</text><text class="mb-sm mb-muted" x="360" y="105" text-anchor="middle">a working copy</text>
<rect class="mb-box-protein" x="520" y="62" width="130" height="56" rx="8"/><text class="mb-t-protein" x="585" y="87" text-anchor="middle" style="font-size:17px">Protein</text><text class="mb-sm mb-muted" x="585" y="105" text-anchor="middle">the machine</text>
<path class="mb-line" d="M204 90H289" marker-end="url(#mb-arr)"/><text x="247" y="80" text-anchor="middle" class="mb-sm">transcription</text>
<path class="mb-line" d="M429 90H514" marker-end="url(#mb-arr)"/><text x="472" y="80" text-anchor="middle" class="mb-sm">translation</text>
<path class="mb-line" d="M110 58C100 22 170 22 160 56" marker-end="url(#mb-arr)"/><text x="135" y="20" text-anchor="middle" class="mb-sm">replication</text>
<path class="mb-line mb-dash" d="M335 122C310 152 190 152 162 124" marker-end="url(#mb-arr)"/><text x="248" y="166" text-anchor="middle" class="mb-sm mb-muted">reverse transcription (some viruses)</text>
</svg></div>
<figcaption>Information flows from DNA to RNA to protein. It never flows back out of a protein.</figcaption>
</figure>

* **DNA** is the archive. It is stable, it is kept safe, and it is copied in full every time a cell divides.
* **RNA** is a working copy of one small part of the archive, a single gene. It is made when needed and destroyed soon after.
* **Proteins** are the machines built from those copies. They digest food, carry oxygen, contract muscles, and copy DNA. Almost everything a cell does is done by a protein.

There are exceptions. Retroviruses such as HIV copy RNA back into DNA, and many RNA molecules do useful work without ever being translated. But the main road runs left to right, and the rest of this guide follows it.

---

## DNA: A Text in Four Letters

DNA is a chain of units called **nucleotides**. Each one has three parts: a phosphate, a sugar, and a base. The phosphate and the sugar are the same in every unit, and they link up to form the backbone of the chain. The base is the part that varies. There are four of them: **A**denine, **C**ytosine, **G**uanine, and **T**hymine.

<figure class="mb-fig tex2jax_ignore">
<div class="mb-scroll"><svg viewBox="0 0 720 200" role="img" aria-label="Three nucleotides joined in a chain. Each has a phosphate, a five-sided sugar, and a base. The chain has a 5 prime end, where a phosphate is free, and a 3 prime end, where new nucleotides are added.">
<path class="mb-line" d="M157 113L179 103M213 128L273 117M297 113L319 103M353 128L413 117M437 113L459 103M493 128L540 120" stroke-width="2.5"/>
<path class="mb-line" d="M200 88V84M340 88V84M480 88V84" stroke-width="2.5"/>
<circle class="mb-blob" cx="145" cy="115" r="13"/><text x="145" y="119.5" text-anchor="middle" class="mb-sm mb-b">P</text>
<circle class="mb-blob" cx="285" cy="115" r="13"/><text x="285" y="119.5" text-anchor="middle" class="mb-sm mb-b">P</text>
<circle class="mb-blob" cx="425" cy="115" r="13"/><text x="425" y="119.5" text-anchor="middle" class="mb-sm mb-b">P</text>
<path class="mb-blob" d="M200 88L221 103L213 128H187L179 103zM340 88L361 103L353 128H327L319 103zM480 88L501 103L493 128H467L459 103z"/>
<rect class="mb-f-a" x="182" y="40" width="36" height="44" rx="5"/><text class="mb-on" x="200" y="67" text-anchor="middle">A</text>
<rect class="mb-f-c" x="322" y="40" width="36" height="44" rx="5"/><text class="mb-on" x="340" y="67" text-anchor="middle">C</text>
<rect class="mb-f-g" x="462" y="40" width="36" height="44" rx="5"/><text class="mb-on" x="480" y="67" text-anchor="middle">G</text>
<text class="mb-b" x="104" y="110" text-anchor="end">5′ end</text><text class="mb-b" x="550" y="125">3′ end</text>
<text class="mb-sm mb-muted" x="145" y="146" text-anchor="middle">phosphate</text><text class="mb-sm mb-muted" x="200" y="146" text-anchor="middle">sugar</text><text class="mb-sm mb-muted" x="232" y="66">base</text>
<path class="mb-line" d="M150 176H548" marker-end="url(#mb-arr)"/><text class="mb-sm mb-muted" x="350" y="194" text-anchor="middle">a chain can only grow in this direction</text>
</svg></div>
<figcaption>A strand of DNA has a direction. One end has a free phosphate and is called the 5′ end (“five prime”). The other is the 3′ end. The names come from the numbering of the carbon atoms in the sugar.</figcaption>
</figure>

The direction matters more than it seems. Every enzyme that builds DNA or RNA adds new units to the 3′ end and nowhere else. Sequences are always written from 5′ to 3′, the way they are made.

### Two Strands, One Rule

DNA almost never exists as a single strand. Two strands lie side by side, running in opposite directions, with their bases pointing inward. The bases pair up according to one rule:

* **A pairs with T**, held by two hydrogen bonds.
* **G pairs with C**, held by three.

Nothing else fits. An A–T pair and a G–C pair have the same width, so the two backbones stay a constant distance apart, and the whole ladder twists into the helix that James Watson and Francis Crick described in 1953, using X-ray images made by Rosalind Franklin.

<div id="mb-pair" class="tex2jax_ignore"></div>

The pairing rule is the most important fact in biology. Because of it, each strand holds all the information needed to rebuild the other. Split the two apart and you have two templates. That is how the text gets copied.

Try a strand made only of G and C, then one made only of A and T. The first has half again as many hydrogen bonds, and takes more heat to pull apart. Regions of DNA that need to open easily, such as the places where copying begins, tend to be rich in A and T.

---

## Copying DNA

Before a cell divides it has to copy its entire genome. The machinery does this by unzipping the helix and building a new partner for each old strand. Every daughter helix ends up with one old strand and one new one.

<figure class="mb-fig tex2jax_ignore">
<div class="mb-scroll"><svg viewBox="0 0 720 246" role="img" aria-label="A replication fork. Helicase unzips the double helix. On the upper strand, DNA polymerase builds one continuous new strand toward the fork: the leading strand. On the lower strand, the new DNA is built away from the fork in short pieces that each start from an RNA primer and are later joined by ligase: the lagging strand.">
<path class="mb-rungs" stroke-width="18" stroke-dasharray="2 12" d="M50 130H240"/>
<path class="mb-rungs" stroke-width="14" stroke-dasharray="2 12" d="M366 68H680M358 192H438M454 192H548M566 192H680"/>
<path class="mb-s-dna" d="M40 120H250C290 120 300 60 340 60H680"/>
<path class="mb-s-dna" d="M40 140H250C290 140 300 200 340 200H680"/>
<path class="mb-s-new" d="M680 76H362" marker-end="url(#mb-arr-new)"/>
<path class="mb-s-new" d="M376 184H430" marker-end="url(#mb-arr-new)"/><path class="mb-s-rna" d="M358 184H374"/>
<path class="mb-s-new" d="M472 184H546"/><path class="mb-s-rna" d="M454 184H470"/>
<path class="mb-s-new" d="M566 184H680"/>
<circle class="mb-blob" cx="262" cy="130" r="27"/><text class="mb-sm" x="262" y="134" text-anchor="middle">helicase</text>
<ellipse class="mb-blob" cx="346" cy="70" rx="15" ry="17"/><text class="mb-sm" x="346" y="42" text-anchor="middle">DNA polymerase</text>
<ellipse class="mb-blob" cx="444" cy="190" rx="13" ry="16"/><text class="mb-sm" x="462" y="232" text-anchor="middle">DNA polymerase</text><path class="mb-line" d="M448 208L456 220" stroke-width="1"/>
<circle class="mb-blob" cx="556" cy="188" r="9"/><text class="mb-sm" x="556" y="232" text-anchor="middle">ligase</text><path class="mb-line" d="M556 199V220" stroke-width="1"/>
<text class="mb-sm mb-t-rna" x="366" y="232" text-anchor="middle">RNA primer</text><path class="mb-line" d="M366 190V220" stroke-width="1"/>
<path class="mb-line" d="M200 88H70" marker-end="url(#mb-arr)"/><text class="mb-sm mb-muted" x="135" y="80" text-anchor="middle">the fork moves this way</text>
<text class="mb-sm mb-t-new" x="530" y="98" text-anchor="middle">leading strand: one continuous piece</text>
<text class="mb-sm mb-t-new" x="530" y="166" text-anchor="middle">lagging strand: built in short pieces</text>
<text class="mb-sm mb-muted" x="30" y="118" text-anchor="end">5′</text><text class="mb-sm mb-muted" x="30" y="148" text-anchor="end">3′</text>
<text class="mb-sm mb-muted" x="690" y="62">3′</text><text class="mb-sm mb-muted" x="690" y="82">5′</text><text class="mb-sm mb-muted" x="690" y="188">3′</text><text class="mb-sm mb-muted" x="690" y="208">5′</text>
</svg></div>
<figcaption>A replication fork. Old strands are drawn in indigo and new DNA in pink. Arrowheads mark the growing 3′ ends.</figcaption>
</figure>

The picture is lopsided, and the reason is the direction rule. The enzyme that builds new DNA, **DNA polymerase**, can only add to a 3′ end. The two old strands run in opposite directions, so only one of the new strands can be built smoothly toward the opening fork. This is the **leading strand**.

The other new strand has to be built backwards, away from the fork, in short pieces. Each piece starts from a small **RNA primer**, because DNA polymerase cannot begin a chain from nothing. The primers are later replaced with DNA, and an enzyme called **ligase** joins the pieces. This is the **lagging strand**.

The machinery is fast and careful. In the bacterium *E. coli* each fork copies about a thousand letters a second. The polymerase checks each letter it adds and removes the wrong ones, and a second system repairs most of what the first one misses. The result is roughly one mistake per billion letters copied. The mistakes that remain are mutations, the raw material of both evolution and cancer.

---

## From Gene to Protein

A **gene** is a stretch of DNA that holds the instructions for one product, usually a protein. Using a gene takes two steps.

**Transcription.** An enzyme called **RNA polymerase** opens a short stretch of the helix and builds a strand of RNA that matches one of the DNA strands. RNA is a close cousin of DNA. It has a slightly different sugar, it is usually single-stranded, and it uses the base **U** (uracil) where DNA uses T. The copy is called **messenger RNA**, or mRNA.

**Translation.** A large machine called the **ribosome** reads the mRNA three letters at a time. Each group of three is a **codon**, and each codon stands for one **amino acid**, the building block of proteins. The ribosome joins the amino acids into a chain in the order the message gives. It starts at the codon AUG and ends at a stop codon.

The widget below does both steps. It starts with the opening of a real human gene. Press play to watch the message being made and read. Then break it.

<div id="mb-express" class="tex2jax_ignore"></div>

Some things to try:

1. Press **Apply the sickle-cell mutation**. One letter out of three billion changes, one amino acid changes with it, and the result is a serious inherited disease.
2. Select the last letter of any codon and change it. Often nothing happens to the protein. This is a **silent** mutation.
3. Switch to the short gene and change the first letter of the codon `CAG` to `T`. The codon becomes a stop signal and the protein is cut short. This is a **nonsense** mutation.
4. Delete any single letter near the start. Every codon after it is read wrongly. This is a **frameshift**, and it is usually the most damaging kind.

### The Genetic Code

The table that links codons to amino acids is the **genetic code**. There are 64 possible codons and only 20 amino acids, so most amino acids have several codons. Three codons mean “stop”.

<div id="mb-codons" class="tex2jax_ignore"></div>

Two patterns are worth noticing. Codons for the same amino acid usually differ only in their third letter, which is why so many mutations there are silent. And codons that differ in one letter often stand for amino acids of the same chemical type, so even a mutation that changes the protein tends to change it gently. The code is laid out in a way that limits the damage of errors.

The code is also nearly universal. Bacteria, mushrooms, oak trees, and people all read codons the same way. That is strong evidence that all life on Earth shares one ancestor, and it is the reason a bacterium can be given a human gene and will produce human insulin.

### Inside the Ribosome

How does a codon get matched to its amino acid? The work is done by small adapter molecules called **transfer RNA**, or tRNA. Each tRNA carries one amino acid at one end. At the other end it has three letters, the **anticodon**, that pair with one codon according to the same pairing rule that holds DNA together.

<figure class="mb-fig tex2jax_ignore">
<div class="mb-scroll"><svg viewBox="0 0 720 246" role="img" aria-label="A ribosome on a strand of messenger RNA. Two transfer RNAs sit inside it, paired with the codons GUG and CAU. The first holds a chain of two amino acids, methionine and valine. The second carries histidine, which will be added next. An empty tRNA leaves on the left, and a tRNA carrying leucine arrives on the right.">
<ellipse class="mb-blob" cx="360" cy="112" rx="102" ry="66"/><ellipse class="mb-blob" cx="360" cy="172" rx="130" ry="27"/>
<path class="mb-s-rna" d="M48 170H672" stroke-width="3"/>
<rect class="mb-box-rna mb-dash" x="183" y="160" width="54" height="20" rx="4" style="fill:var(--bg-card);fill-opacity:1"/><text class="mb-sm mb-muted" x="210" y="174.5" text-anchor="middle">ACC</text>
<g text-anchor="middle"><rect class="mb-f-rna" x="243" y="160" width="54" height="20" rx="4"/><text class="mb-sm mb-on" x="270" y="174.5">AUG</text>
<rect class="mb-f-rna" x="303" y="160" width="54" height="20" rx="4"/><text class="mb-sm mb-on" x="330" y="174.5">GUG</text>
<rect class="mb-f-rna" x="363" y="160" width="54" height="20" rx="4"/><text class="mb-sm mb-on" x="390" y="174.5">CAU</text>
<rect class="mb-f-rna" x="423" y="160" width="54" height="20" rx="4"/><text class="mb-sm mb-on" x="450" y="174.5">CUG</text>
<rect class="mb-f-rna" x="483" y="160" width="54" height="20" rx="4"/><text class="mb-sm mb-on" x="510" y="174.5">ACU</text>
<rect class="mb-f-rna" x="543" y="160" width="54" height="20" rx="4"/><text class="mb-sm mb-on" x="570" y="174.5">CCU</text>
<rect class="mb-f-rna" x="603" y="160" width="54" height="20" rx="4"/><text class="mb-sm mb-on" x="630" y="174.5">GAG</text>
<rect class="mb-box-rna" x="314" y="106" width="32" height="52" rx="7"/><text class="mb-sm" x="330" y="149">CAC</text>
<rect class="mb-box-rna" x="374" y="106" width="32" height="52" rx="7"/><text class="mb-sm" x="390" y="149">GUA</text>
<rect class="mb-box-rna" x="499" y="62" width="32" height="52" rx="7"/><text class="mb-sm" x="515" y="105">GAC</text>
<g class="mb-faded"><rect class="mb-box-rna" x="160" y="84" width="32" height="52" rx="7"/><text class="mb-sm" x="176" y="127">UAC</text></g>
<path class="mb-s-protein" d="M330 91L306 70" stroke-width="3"/>
<circle class="mb-f-protein" cx="330" cy="91" r="14"/><text class="mb-sm mb-on" x="330" y="95">Val</text>
<circle class="mb-f-protein" cx="306" cy="68" r="14"/><text class="mb-sm mb-on" x="306" y="72">Met</text>
<circle class="mb-f-protein" cx="390" cy="91" r="14"/><text class="mb-sm mb-on" x="390" y="95">His</text>
<circle class="mb-f-protein" cx="515" cy="47" r="14"/><text class="mb-sm mb-on" x="515" y="51">Leu</text>
<text class="mb-sm mb-t-protein" x="306" y="30">growing protein</text><path class="mb-line" d="M306 36V52" stroke-width="1"/>
<text class="mb-sm mb-muted" x="176" y="74">empty tRNA leaves</text>
<text class="mb-sm mb-muted" x="590" y="22">tRNA bringing the next amino acid</text>
<text class="mb-sm" x="360" y="216">ribosome</text>
<text class="mb-sm mb-muted" x="360" y="240">the ribosome moves along the mRNA, one codon at a time</text></g>
<path class="mb-line mb-dash" d="M497 108Q470 126 440 128" marker-end="url(#mb-arr)"/>
<path class="mb-line mb-dash" d="M300 128Q250 132 198 122" marker-end="url(#mb-arr)"/>
<path class="mb-line" d="M534 236H584" marker-end="url(#mb-arr)"/>
<text class="mb-sm mb-t-rna" x="48" y="152">mRNA</text><text class="mb-sm mb-muted" x="40" y="174" text-anchor="end">5′</text><text class="mb-sm mb-muted" x="680" y="174">3′</text>
</svg></div>
<figcaption>Translation of the same gene, two amino acids in. The three letters at the bottom of each tRNA are its anticodon. The ribosome is about to move the chain onto histidine (His) and step one codon to the right.</figcaption>
</figure>

The ribosome holds two tRNAs next to each other, moves the growing chain from one onto the amino acid of the next, and steps forward by one codon. A bacterial ribosome does this 15 to 20 times a second.

One detail is easy to miss and says a lot about where life came from. The ribosome is built from both protein and RNA, but the part that joins the amino acids is made of RNA. The machine that makes all proteins is not itself a protein at its core. Many researchers take this as a sign that life went through an early stage in which RNA did both jobs, storing information and doing the work.

---

## Proteins: Shape Is Function

A newly made protein is a floppy chain. Within moments it folds, and the fold is set by the order of its amino acids. Some amino acids avoid water and end up buried in the middle. Others carry a charge and stay on the surface. The chain settles into the one shape that satisfies as many of these preferences as it can.

<figure class="mb-fig tex2jax_ignore">
<div class="mb-scroll"><svg viewBox="0 0 720 196" role="img" aria-label="Four levels of protein structure. Primary: the sequence of amino acids. Secondary: local shapes, the alpha helix and the beta sheet. Tertiary: the full three-dimensional fold of one chain. Quaternary: several folded chains fitted together.">
<path class="mb-s-protein" d="M40 78L65 98L90 78L115 98L140 78" stroke-width="3"/>
<g text-anchor="middle"><circle class="mb-f-protein" cx="40" cy="78" r="13"/><text class="mb-sm mb-on" x="40" y="82">M</text><circle class="mb-f-protein" cx="65" cy="98" r="13"/><text class="mb-sm mb-on" x="65" y="102">V</text><circle class="mb-f-protein" cx="90" cy="78" r="13"/><text class="mb-sm mb-on" x="90" y="82">H</text><circle class="mb-f-protein" cx="115" cy="98" r="13"/><text class="mb-sm mb-on" x="115" y="102">L</text><circle class="mb-f-protein" cx="140" cy="78" r="13"/><text class="mb-sm mb-on" x="140" y="82">T</text>
<path class="mb-s-protein" d="M222 60c5 -20 13 -20 18 0s13 20 18 0s13 -20 18 0s13 20 18 0s13 -20 18 0"/>
<text class="mb-sm mb-muted" x="267" y="32">α helix</text>
<path class="mb-s-protein" d="M226 100H300" stroke-width="8" stroke-linecap="butt" marker-end="url(#mb-arr-protein)"/><path class="mb-s-protein" d="M312 120H238" stroke-width="8" stroke-linecap="butt" marker-end="url(#mb-arr-protein)"/>
<text class="mb-sm mb-muted" x="267" y="144">β sheet</text>
<path class="mb-s-protein" d="M404 112c-12 -30 8 -62 36 -56c26 6 12 32 -4 30c-20 -3 -10 32 16 30c24 -2 36 -22 31 -44c-4 -19 13 -24 16 -6c4 24 -13 56 -43 60c-27 4 -45 -1 -52 -14"/>
<circle class="mb-f-protein" cx="610" cy="72" r="24"/><circle class="mb-f-protein2" cx="652" cy="72" r="24"/><circle class="mb-f-protein2" cx="610" cy="114" r="24"/><circle class="mb-f-protein" cx="652" cy="114" r="24"/>
<text class="mb-b" x="90" y="170">Primary</text><text class="mb-sm mb-muted" x="90" y="187">the sequence</text>
<text class="mb-b" x="267" y="170">Secondary</text><text class="mb-sm mb-muted" x="267" y="187">local coils and strands</text>
<text class="mb-b" x="450" y="170">Tertiary</text><text class="mb-sm mb-muted" x="450" y="187">one folded chain</text>
<text class="mb-b" x="631" y="170">Quaternary</text><text class="mb-sm mb-muted" x="631" y="187">several chains together</text></g>
</svg></div>
<figcaption>The four levels at which a protein's structure is described. Haemoglobin is an example of the last one: it is made of four chains, two of one kind and two of another.</figcaption>
</figure>

The shape is what makes a protein useful. An enzyme has a pocket that fits one particular molecule. An antibody has a surface that matches one particular virus. Haemoglobin has a slot that holds an iron atom, which holds oxygen. Change the shape and the function goes with it. That is what happened in the sickle-cell example above: one charged amino acid on the surface was replaced by one that avoids water, and the molecules began to stick to each other.

Predicting the shape from the sequence was an open problem for fifty years. In 2020 the AI system [AlphaFold](https://alphafold.ebi.ac.uk/) largely solved it for single proteins, and its makers shared the 2024 Nobel Prize in Chemistry. I mention it because it shows the two sides of AI in biology that I discuss in my [introduction to AI safety](/intro-to-ai-safety/): the same understanding that speeds up drug discovery also lowers the barrier to misuse.

---

## Switching Genes On and Off

Every cell in your body has the same genes, yet a neuron and a liver cell could hardly be more different. The difference is in which genes are switched on. Controlling that is called **gene regulation**, and most of it happens at the first step: whether a gene is transcribed at all.

The first genetic switch to be understood was found in *E. coli* by François Jacob and Jacques Monod in 1961, and it is still the clearest example. The bacterium has three genes for digesting the milk sugar lactose. They sit in a row and are transcribed together as one unit, called the **lac operon**. Making these enzymes is wasteful unless lactose is present and nothing better is on offer. The bacterium prefers glucose.

<div id="mb-lac" class="tex2jax_ignore"></div>

The switch uses two proteins that bind to DNA near the start of the genes.

* The **repressor** is a brake. It sits on a stretch of DNA called the operator and physically blocks RNA polymerase. When lactose is around, a slightly altered form of it binds to the repressor and changes its shape, so that it lets go of the DNA.
* **CAP** is an accelerator. When glucose runs low, a signal molecule called cAMP builds up and binds to CAP, which then attaches next to the **promoter**, the landing site for RNA polymerase, and helps the polymerase bind.

Together they make the genes fully active only when lactose is present and glucose is absent. Two proteins compute a small piece of logic by changing shape and sticking to DNA.

### Genes in Pieces

Your own cells regulate genes on the same principle, with many more parts. A human gene may be controlled by dozens of proteins binding to stretches of DNA that can lie far away from it. DNA is also wound around proteins and packed tightly, and a gene that is packed away cannot be read.

Human genes have another feature that bacteria lack. The coding parts, called **exons**, are interrupted by long non-coding stretches called **introns**. The whole gene is transcribed, and then the introns are cut out and the exons are joined. This is **splicing**.

<figure class="mb-fig tex2jax_ignore">
<div class="mb-scroll"><svg viewBox="0 0 720 226" role="img" aria-label="A gene in DNA with a promoter, three exons, and two introns. It is transcribed into a pre-messenger RNA that still contains the introns. Splicing removes the introns, and a cap and a tail of A letters are added to make the mature messenger RNA.">
<text class="mb-t-dna" x="40" y="28">DNA</text>
<path class="mb-s-dna" d="M40 50H680" stroke-width="3"/>
<rect class="mb-blob" x="60" y="40" width="54" height="20" rx="3"/><text class="mb-sm mb-muted" x="87" y="78" text-anchor="middle">promoter</text>
<path class="mb-line" d="M122 40V26H142" marker-end="url(#mb-arr)"/>
<g text-anchor="middle"><rect class="mb-f-dna" x="130" y="40" width="100" height="20" rx="3"/><text class="mb-sm mb-on" x="180" y="54.5">exon 1</text><rect class="mb-f-dna" x="320" y="40" width="80" height="20" rx="3"/><text class="mb-sm mb-on" x="360" y="54.5">exon 2</text><rect class="mb-f-dna" x="500" y="40" width="120" height="20" rx="3"/><text class="mb-sm mb-on" x="560" y="54.5">exon 3</text>
<text class="mb-sm mb-muted" x="275" y="40">intron</text><text class="mb-sm mb-muted" x="450" y="40">intron</text>
<path class="mb-s-rna" d="M130 122H620" stroke-width="3"/>
<rect class="mb-f-rna" x="130" y="112" width="100" height="20" rx="3"/><text class="mb-sm mb-on" x="180" y="126.5">exon 1</text><rect class="mb-f-rna" x="320" y="112" width="80" height="20" rx="3"/><text class="mb-sm mb-on" x="360" y="126.5">exon 2</text><rect class="mb-f-rna" x="500" y="112" width="120" height="20" rx="3"/><text class="mb-sm mb-on" x="560" y="126.5">exon 3</text>
<rect class="mb-f-rna" x="210" y="180" width="100" height="20" rx="3"/><text class="mb-sm mb-on" x="260" y="194.5">exon 1</text><rect class="mb-f-rna" x="311" y="180" width="80" height="20" rx="3"/><text class="mb-sm mb-on" x="351" y="194.5">exon 2</text><rect class="mb-f-rna" x="392" y="180" width="120" height="20" rx="3"/><text class="mb-sm mb-on" x="452" y="194.5">exon 3</text>
<circle class="mb-f-rna" cx="198" cy="190" r="9"/><text class="mb-sm mb-muted" x="198" y="218">cap</text><text class="mb-sm mb-muted" x="552" y="218">tail</text></g>
<text class="mb-b mb-t-rna" x="518" y="195" style="font-family:var(--font-mono)">AAAAAAAA…</text>
<path class="mb-line" d="M300 70V100" marker-end="url(#mb-arr)"/><text class="mb-sm" x="310" y="90">transcription</text>
<path class="mb-line" d="M300 140V168" marker-end="url(#mb-arr)"/><text class="mb-sm" x="310" y="159">splicing: introns removed, cap and tail added</text>
<text class="mb-t-rna" x="40" y="127">pre-mRNA</text><text class="mb-t-rna" x="40" y="195">mature mRNA</text>
</svg></div>
<figcaption>From a human gene to a finished message. Real introns are usually far longer than the exons they separate.</figcaption>
</figure>

Splicing looks like wasted effort, but it gives the cell a choice. By including some exons and skipping others, it can make several different proteins from one gene. Almost all human genes with more than one exon are spliced in more than one way. This is part of the answer to an old puzzle: humans have only about 20,000 protein-coding genes, roughly as many as a tiny worm.

---

## Reading, Copying, and Editing DNA

Most of the tools of modern biology are enzymes that were found in nature and put to work in a test tube. Two of them changed the field.

### PCR: Copying DNA in a Tube

The **polymerase chain reaction**, invented by Kary Mullis in 1983, makes huge numbers of copies of one chosen stretch of DNA. It is replication reduced to the essentials: a DNA polymerase, a supply of nucleotides, and two short **primers** that mark the ends of the stretch to copy. Heat does the unzipping that helicase does in a cell.

<figure class="mb-fig tex2jax_ignore">
<div class="mb-scroll"><svg viewBox="0 0 720 160" role="img" aria-label="One cycle of PCR in three steps. Step one, at 95 degrees, the two strands separate. Step two, at about 60 degrees, a short primer attaches to each strand. Step three, at 72 degrees, DNA polymerase extends each primer into a full new strand, giving two copies where there was one.">
<g text-anchor="middle"><text class="mb-b" x="130" y="26">1. Separate (95 °C)</text><text class="mb-b" x="360" y="26">2. Attach primers (about 60 °C)</text><text class="mb-b" x="590" y="26">3. Extend (72 °C)</text>
<text class="mb-sm mb-muted" x="590" y="150">two copies where there was one</text></g>
<path class="mb-s-dna" d="M50 66H210M50 114H210M280 66H440M280 114H440M510 66H670M510 114H670"/>
<path class="mb-s-new" d="M404 78H440M280 102H316"/>
<path class="mb-s-new" d="M670 78H520" marker-end="url(#mb-arr-new)"/><path class="mb-s-new" d="M510 102H660" marker-end="url(#mb-arr-new)"/>
<path class="mb-rungs" stroke-width="8" stroke-dasharray="2 10" d="M408 72H440M284 108H316M518 72H670M514 108H664"/>
<path class="mb-line" d="M226 90H262" marker-end="url(#mb-arr)"/><path class="mb-line" d="M456 90H492" marker-end="url(#mb-arr)"/>
<text class="mb-sm mb-muted" x="42" y="70" text-anchor="end">5′</text><text class="mb-sm mb-muted" x="218" y="70">3′</text><text class="mb-sm mb-muted" x="42" y="118" text-anchor="end">3′</text><text class="mb-sm mb-muted" x="218" y="118">5′</text>
</svg></div>
<figcaption>One cycle of PCR. The polymerase comes from a bacterium that lives in hot springs, so it survives the heating.</figcaption>
</figure>

Each cycle doubles the amount of DNA, and the products of one cycle are templates for the next.

<div id="mb-pcr" class="tex2jax_ignore"></div>

This is how a laboratory can detect a virus from a nose swab or identify a person from a single hair. Whatever is there to begin with, thirty cycles turn it into enough to measure.

### CRISPR: Editing the Text

**CRISPR-Cas9** started as a defence system that bacteria use against viruses. In 2012 Jennifer Doudna and Emmanuelle Charpentier showed that it could be reprogrammed to cut any DNA sequence you choose.

<figure class="mb-fig tex2jax_ignore">
<div class="mb-scroll"><svg viewBox="0 0 720 226" role="img" aria-label="CRISPR-Cas9. The Cas9 protein holds a guide RNA. Twenty letters of the guide pair with one strand of the target DNA, which is unwound inside the protein. Cas9 cuts both DNA strands three letters before a short marker sequence called the PAM.">
<ellipse class="mb-blob" cx="375" cy="122" rx="152" ry="78"/>
<path class="mb-rungs" stroke-width="22" stroke-dasharray="2 12" d="M48 135H246M488 135H680"/>
<path class="mb-rungs" stroke-width="10" stroke-dasharray="2 10" d="M284 143H436"/>
<path class="mb-s-dna" d="M40 122H250C275 122 280 84 305 84H425C450 84 455 122 480 122H680"/>
<path class="mb-s-dna" d="M40 150H680"/>
<path class="mb-s-new" d="M484 122H516" stroke-width="7"/>
<path class="mb-s-rna" d="M280 136H436C460 136 466 160 466 184c0 16 24 16 24 0v-16"/>
<path class="mb-f-t" d="M407 66h14l-7 12zM407 172h14l-7 -12z"/>
<text class="mb-b" x="330" y="70" text-anchor="middle">Cas9</text>
<text class="mb-sm mb-t-new" x="500" y="108" text-anchor="middle">PAM</text>
<text class="mb-sm" x="414" y="190" text-anchor="middle">cut</text><text class="mb-sm" x="427" y="76">cut</text>
<text class="mb-sm mb-t-rna" x="356" y="126" text-anchor="middle">guide RNA</text>
<text class="mb-sm mb-t-dna" x="112" y="178" text-anchor="middle">target DNA</text>
<text class="mb-sm mb-muted" x="30" y="126" text-anchor="end">5′</text><text class="mb-sm mb-muted" x="30" y="154" text-anchor="end">3′</text><text class="mb-sm mb-muted" x="690" y="126">3′</text><text class="mb-sm mb-muted" x="690" y="154">5′</text>
</svg></div>
<figcaption>Cas9 opens the DNA and checks it against its guide RNA. If twenty letters match, and a short marker sequence called the PAM sits next to them, it cuts both strands.</figcaption>
</figure>

The system has two parts. **Cas9** is a protein that cuts DNA. The **guide RNA** tells it where. Twenty letters of the guide pair with the target by the usual rule, A with T (or U) and G with C. To aim at a different gene you only need to write a different guide, which is cheap and takes days.

The cut itself is not the edit. The cell rushes to repair the break, and the editing happens during the repair. If the cell simply glues the ends back together, it often adds or loses a few letters, which causes a frameshift and disables the gene. If a template is supplied along with Cas9, the cell may copy from it and write in a new sequence.

The first CRISPR medicine was approved in 2023, for sickle-cell disease. It does not fix the mutated letter. It disables a switch in blood stem cells that normally turns off the fetal form of haemoglobin after birth, and the fetal form, which has no sickle mutation, takes over. Understanding gene regulation turned out to be as useful as being able to edit.

---

## Numbers Worth Remembering

| What | How much |
|---|---|
| **Human genome** | about 3.1 billion base pairs, and most cells carry two copies |
| **DNA in one human cell, stretched out** | about 2 metres |
| **Protein-coding genes in humans** | about 20,000 |
| **Share of the genome that codes for protein** | 1 to 2 percent |
| **Width of the double helix** | 2 nanometres |
| **One turn of the helix** | about 10.5 base pairs |
| **Speed of DNA copying in *E. coli*** | about 1,000 letters per second at each fork |
| **Errors left after copying and repair** | roughly 1 per billion letters |
| **Speed of a bacterial ribosome** | 15 to 20 amino acids per second |
| **Typical protein** | 300 to 400 amino acids |
| **Codons** | 64: 61 for amino acids and 3 for stop |

---

## Further Reading

* [*Molecular Biology of the Cell*](https://www.ncbi.nlm.nih.gov/books/NBK21054/) by Bruce Alberts and others, the standard textbook. The fourth edition is free to search and read online.
* [*Cell Biology by the Numbers*](http://book.bionumbers.org/) by Ron Milo and Rob Phillips. It answers questions such as how big, how fast, and how many, and it is the source for several of the numbers above.
* [Molecule of the Month](https://pdb101.rcsb.org/motm/motm-by-date) from the Protein Data Bank, with David Goodsell's paintings of molecules drawn to scale.
* [DNA Learning Center animations](https://dnalc.cshl.edu/resources/3d/), which show replication, transcription, and translation in three dimensions.
* [AlphaFold Protein Structure Database](https://alphafold.ebi.ac.uk/), where you can look up the predicted shape of almost any known protein.
