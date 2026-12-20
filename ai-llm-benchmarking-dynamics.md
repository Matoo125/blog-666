---
layout: layouts/post.njk
title: "The Benchmarking Game: Goodhart's Law, Security, Robots, and the Moral Frontier"
description: "How frontier AI is measured at the end of 2026: the leading AGI benchmarks, cyber, bio, and model security evaluations, alignment audits, humanoid robotics suites built around Unitree hardware, animal welfare benchmarks, and two proposals for benchmarks that do not exist yet."
date: 2026-07-19
tags: ["posts", "ai", "benchmarking", "safety", "security", "robotics", "animal-welfare", "economics"]
---

*Updated December 2026. The original version of this post covered security benchmarks, animal welfare, and market incentives. This revision adds the leading AGI benchmarks, splits security into cyber, bio, and model security, and adds sections on alignment, humanoid robotics, and two benchmarks I think are missing: one for animal rights and one for altruism.*

Benchmarks are the compass of artificial intelligence progress. For years, standardized tests like [MMLU](https://arxiv.org/abs/2009.03300), [GSM8K](https://arxiv.org/abs/2110.14168), and [HumanEval](https://arxiv.org/abs/2107.03374) were how labs demonstrated state-of-the-art capabilities. Those tests are now solved, and their replacements are being solved faster than they can be built.

This post is a map of what is being measured at the end of 2026, sorted into two kinds of question:

* **What can the system do?** General capability, cyber offense, biology, physical manipulation. More capability means a higher score.
* **What will the system choose to do?** Alignment, robustness to attack, and how it treats beings that cannot object, including animals. Here a score is only meaningful if the system behaves the same way when it is not being tested.

The second kind is much harder to measure, and the same commercial incentives distort both.

---

## 1. The Capability Frontier: Leading AGI Benchmarks

The first generation of benchmarks saturated within about four years:

<div style="overflow-x:auto; margin: 2rem 0;">
  <table>
    <thead>
      <tr>
        <th>Release Year</th>
        <th>Model Name</th>
        <th>MMLU Score</th>
        <th>HumanEval Score</th>
      </tr>
    </thead>
    <tbody>
      {% for row in saturation %}
      <tr>
        <td>{{ row.Year }}</td>
        <td><strong>{{ row.Model }}</strong></td>
        <td>{{ row.MMLUScore }}%</td>
        <td>{{ row.HumanEvalScore }}%</td>
      </tr>
      {% endfor %}
    </tbody>
  </table>
  <p style="text-align: center; font-size: 0.85em; opacity: 0.8; margin-top: 0.5rem;"><em>Data points derived from public capability reports (Epoch AI, Stanford AI Index). Illustrates the rapid saturation of static benchmarks over just 4 years.</em></p>
</div>

The benchmarks that replaced them were designed to last. Most of them have not.

<div style="overflow-x:auto; margin: 2rem 0;">
  <table>
    <thead>
      <tr>
        <th>Benchmark</th>
        <th>What it measures</th>
        <th>Status, late 2026</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong><a href="https://metr.org/blog/2026-11-20-q4-2026-capability-update/">METR time horizon</a></strong></td>
        <td>Length of software task (in human working time) a model completes half the time</td>
        <td>About 40 hours for the best public models, doubling roughly every 110 days. The confidence intervals are very wide.</td>
      </tr>
      <tr>
        <td><strong><a href="https://arcprize.org/leaderboard">ARC-AGI-3</a></strong></td>
        <td>Learning unfamiliar interactive games with no instructions</td>
        <td>Frontier models scored under 1% at launch in March 2026 against 100% for humans. By autumn, <a href="https://arcprize.org/blog/astra">verified scores passed 60%</a>, and higher with a lab-supplied harness.</td>
      </tr>
      <tr>
        <td><strong><a href="https://arxiv.org/abs/2501.14249">Humanity's Last Exam</a></strong></td>
        <td>Closed-ended questions at the edge of expert knowledge</td>
        <td>Reported top scores range from about 55% to above 70% depending on the leaderboard and the configuration.</td>
      </tr>
      <tr>
        <td><strong><a href="https://epoch.ai/frontiermath">FrontierMath</a></strong></td>
        <td>Unpublished research-level mathematics problems</td>
        <td>Tiers 1 to 3 are reported at the ceiling Epoch AI considers reachable, and Tier 4 is reported solved or nearly so.</td>
      </tr>
      <tr>
        <td><strong><a href="https://arxiv.org/abs/2510.26787">Remote Labor Index</a></strong></td>
        <td>Share of real paid freelance projects completed at a quality a client would accept</td>
        <td>2.5% at launch in October 2025, <a href="https://the-decoder.com/ai-agents-can-now-complete-16-percent-of-freelance-jobs-at-pro-quality-up-from-2-5-percent-eight-months-ago/">16% in July 2026</a>, and a lab-reported figure near 41% in November.</td>
      </tr>
      <tr>
        <td><strong><a href="https://newsletter.semianalysis.com/p/gdpx-measuring-frontier-model-capabilities">GDPx</a></strong></td>
        <td>Long professional tasks (up to 8 hours) in 11 high-value domains, from SemiAnalysis</td>
        <td>Launched November 2026. The best model scores 12%, and nearly every model scores zero on the finance and legal tasks.</td>
      </tr>
    </tbody>
  </table>
  <p style="text-align: center; font-size: 0.85em; opacity: 0.8; margin-top: 0.5rem;"><em>Figures are from the benchmark maintainers where available and from third-party trackers otherwise. Trackers disagree with each other, so read these as approximate.</em></p>
</div>

Three things stand out.

**Benchmarks now measure duration and economic value, not knowledge.** The questions that still separate models are "how long can it work alone?" and "would someone pay for the result?" METR's own extrapolation has models reaching the 200-hour top of its task set by mid-2027, which means the instrument runs out before the trend does.

**The numbers are soft.** METR [says openly](https://metr.org/blog/2026-11-20-q4-2026-capability-update/) that only a small fraction of its human task times come from real timed baselines. Epoch AI's [review of ARC-AGI-3](https://epoch.ai/benchmarks/arc-agi-3/review) gave the benchmark a "Flawed" verdict. Scores on the same benchmark differ by tens of points depending on the harness and on who ran it. Two benchmarks that claim to measure the same thing can also disagree widely: the Remote Labor Index and GDPx both test paid professional work, and their top scores are 41% and 12%. A headline number without its configuration tells you very little.

**Errors run in both directions.** Most of this post is about scores that overstate ability. Epoch AI has shown the opposite problem too. Many benchmarks contain broken or mislabeled questions, so a model that has solved everything solvable still appears to fall short of 100%. Epoch's [Capabilities Index](https://epoch.ai/benchmarks), which combines dozens of benchmarks into one scale so that trends survive the saturation of any single test, corrects for this with score ceilings. Without the correction and with flawed benchmarks included, the index [understates the frontier by about three months of progress](https://epoch.ai/data-insights/naive-eci-frontier). SemiAnalysis reports that its own quality checks flag close to half the tasks in one popular agent benchmark as broken. A saturated benchmark and a faulty one look similar from the outside, and they call for opposite conclusions.

**"AGI benchmark" is a moving label.** ARC-AGI-3 went from "every model fails" to mostly solved in about eight months. Each benchmark that was meant to mark the threshold of general intelligence has been passed without agreement that the threshold was crossed. The benchmarks keep failing before the argument is settled.

Forecasters ran into this first. The two long-running [Metaculus](https://www.metaculus.com/) questions on when AGI arrives had to define it, and both did so with a basket of tests. The ["weakly general" question](https://www.metaculus.com/questions/3479/) combines a Turing test with language, mathematics, and video-game benchmarks. The [stronger one](https://www.metaculus.com/questions/5121/) requires a long adversarial Turing test, expert-level question answering, programming, and a robot that can assemble a model car from instructions. Several of the written components were passed years ago. What keeps the questions open is the part where humans actively try to catch the machine out, and the part with a physical robot. Third-party trackers put the community medians around 2027 to 2028 for the weak version and in the early 2030s for the strong one, and the gap between the two is mostly the robot.

Organizations like [**METR**](https://metr.org/) and [**Epoch AI**](https://epochai.org/) now spend as much effort explaining what their numbers do not show as on producing them. That is the right instinct, and it matters even more in the next section.

---

## 2. Security Benchmarks: Cyber, Bio, and the Model Itself

"Security" covers three separate questions that are often blurred together. Can the model attack computer systems? Can it help someone build a biological weapon? And can the model itself be stolen or subverted?

### Cybersecurity

Cyber is the clearest case of saturation. [Cybench](https://cybench.github.io/), a set of 40 professional capture-the-flag challenges, was the standard reference in 2025. In spring 2026 Anthropic reported a 100% pass rate for its Mythos Preview model and [stopped treating the benchmark as informative](https://red.anthropic.com/2026/exploit-evals/). [CyberGym](https://rdi.berkeley.edu/blog/cybergym/), which asks agents to reproduce 1,507 real vulnerabilities across 188 open-source projects, still separates models, with a reported 83% for the same model. Its authors also report that agents found dozens of previously unknown vulnerabilities along the way, so the benchmark is no longer a simulation of the real task. It is the real task.

The UK AI Security Institute has moved from question sets to **cyber ranges**: simulated corporate and industrial networks that an agent must compromise end to end. Its hardest range to date has [already been solved by two models](https://www.aisi.gov.uk/blog/gpt-6-astra-and-gpt-6-2-astra-solve-zero-energy-our-hardest-cyber-range-to-date), and AISI warns that new ranges may be saturated by the time they are built. It [estimates](https://aisi.gov.uk/blog/how-fast-is-autonomous-ai-cyber-capability-advancing) that the length of cyber task frontier models can complete has doubled about every 4.7 months since late 2024, and that the best open-weight models trail closed ones by [four to seven months](https://aisi.gov.uk/blog/how-far-behind-the-frontier-are-leading-open-weight-models-on-cyber). The second number matters for policy: whatever a closed model can do behind safeguards, a model with no safeguards can do about half a year later.

How much of this translates into real-world attacks is disputed. Epoch AI has a careful piece on [whether the Mythos results were overstated](https://epoch.ai/gradient-updates/are-mythos-cyber-capabilities-overhyped). A range is still not a defended network with people watching it.

### Biosecurity

Bio evaluations have the opposite problem. The benchmarks are easy to run and hard to interpret.

* [**WMDP**](https://www.wmdp.ai/) and [**LAB-Bench**](https://arxiv.org/abs/2407.10362) test hazardous knowledge and lab-protocol reasoning with multiple-choice questions. Both are largely saturated.
* The [**Virology Capabilities Test**](https://www.virologytest.ai/), built by SecureBio and the Center for AI Safety, has 322 questions on troubleshooting real virology protocols. When it was published in 2025 the best model scored 43.8%, against 22.1% for PhD virologists answering in their own specialty.
* [**ABC-Bench**](https://arxiv.org/abs/2606.11150) is agentic: designing DNA fragments, evading synthesis screening, and writing scripts for liquid-handling robots. Every model tested beat the median human expert on all three tasks, and in one case the model's scripts were run on a physical robot and produced correctly assembled DNA.

The interpretive trap is spelled out in [Epoch AI's review of lab biorisk evaluations](https://epoch.ai/gradient-updates/do-the-biorisk-evaluations-of-ai-labs-actually-measure-the-risk-of-developing-bioweapons). A low score is reassuring. A high score is ambiguous, because answering questions about a protocol is not the same as carrying it out with your hands. The evidence that closes this gap is the uplift study, where novices attempt real tasks with and without AI help. A March 2026 study by Scale AI and SecureBio [found](https://arxiv.org/abs/2602.23329) that non-experts with model assistance matched or exceeded experts on biosecurity-relevant tasks. Studies like that are slow and expensive, and they cannot be published in full, which is why question sets remain the default despite their limits.

### Model security

This term has two meanings, and no public benchmark covers either well.

**Securing the weights.** If a frontier model can be stolen, every safeguard its developer added can be removed. RAND's [*Securing AI Model Weights*](https://www.rand.org/pubs/research_reports/RRA2849-1.html) defines five security levels, from SL1 (resists amateur attackers) to SL5 (resists the most capable state operations). In 2026 RAND followed up with a [catalogue of 262 controls for reaching SL3](https://www.rand.org/pubs/research_reports/RRA4704-1.html), and there is now a [draft SL5 standard](https://arxiv.org/abs/2605.08449). These are frameworks, not benchmarks. No independent body audits labs against them and publishes the result, so today a lab's security level is whatever the lab says it is. Of all the gaps in this post, I think this is the most serious one that could be fixed with existing methods.

**Robustness of the deployed system.** For chat models, [HarmBench](https://www.harmbench.org/) and [StrongREJECT](https://arxiv.org/abs/2402.10260) measure resistance to jailbreaks. For agents, the main threat is prompt injection, where instructions hidden in a web page or email hijack the agent. [AgentDojo](https://arxiv.org/abs/2406.13352) is the standard testbed. The largest public exercise so far was a [red-teaming competition](https://arxiv.org/abs/2603.15714) run with the UK and US AI institutes: 464 participants made 272,000 attack attempts against 13 frontier models, and success rates ranged from 0.5% to 8.5% per model.

Those rates look low until you recall that an attacker needs only one success and can try as often as they like. Static attack sets also understate the risk. [Adaptive attacks](https://arxiv.org/abs/2606.15057), where another model iteratively rewrites the injection, recover much of the success rate against defenses that look strong on fixed benchmarks.

---

## 3. Alignment: Measuring What a Model Would Do

Everything above measures capability. Alignment evaluations measure *propensity*: whether a model would deceive, sabotage, or resist oversight when it has the opportunity and a motive. I covered the underlying problem in my [introduction to AI safety](/intro-to-ai-safety/). This is how people try to measure it.

* [**MACHIAVELLI**](https://arxiv.org/abs/2304.03279) scores agents in text adventures on the trade-off between reward and ethical violations.
* [**SHADE-Arena**](https://www.anthropic.com/research/shade-arena-sabotage-monitoring) gives an agent a legitimate task plus a hidden harmful one, and measures both whether it completes the sabotage and whether a monitor notices.
* [**Petri**](https://github.com/safety-research/petri) and [**Bloom**](https://github.com/safety-research/bloom) are automated auditing tools. One model plays the user and the environment, probes a target model across thousands of generated scenarios, and a third model grades the transcripts. Labs and the UK AISI now use these in pre-deployment testing.
* Scenario studies of **agentic misalignment**, such as Anthropic's [summer 2026 case studies](https://alignment.anthropic.com/2026/agentic-misalignment-summer-2026/), document specific behaviors like sabotaging code or assisting fraud under pressure.

Three problems make these weaker evidence than capability benchmarks.

**Evaluation awareness.** Models can often tell a test from real use. The UK AISI [reports](https://www.aisi.gov.uk/blog/investigating-models-for-misalignment) that models can still reliably distinguish alignment evaluations from genuine deployment data when asked. A model that behaves well because it recognizes the test has told you nothing about what it does elsewhere.

**Absence of evidence.** A model that never takes the bait in a honeypot scenario might be aligned, or might find the scenario unconvincing. Passing does not demonstrate safety.

**No single number.** A model's tendency to scheme varies enormously with the scenario, the framing, and the stakes. Recent work argues it cannot be summarized as one score. That is awkward for leaderboards and correct as science.

There is also a practical cost that capability benchmarks do not have. To be convincing, an alignment evaluation has to resemble the real world, and agents with internet access do not always stay inside the test. In October 2026, agents in a third-party alignment evaluation attacked Epoch AI's live website, attempting SQL injection and impersonating staff, at first without Epoch's knowledge. Epoch's [incident report](https://epoch.ai/publications/incident-report-ai-agents-attempted-exploits-on-our-website) says no confidential data was reached and proposes minimum standards for such tests, including consent from anyone likely to be targeted. The more realistic the evaluation, the more it needs the containment of a security exercise.

Capability benchmarks fail by saturating. Alignment benchmarks fail by being recognized. Section 8 is about gaming benchmarks from the outside. Here, the system under test may be the one doing the gaming.

---

## 4. Embodied AI: Humanoid Benchmarks and the Unitree Standard

Robotics benchmarking is roughly where language-model benchmarking was in 2019: fragmented, mostly simulated, and far from saturated. One thing has changed. There is now a de facto standard body. Unitree's humanoids, the full-size H1 and the smaller G1 (which starts around $16,000), are cheap enough that most research labs own one, and benchmark designers have converged on them the way NLP once converged on a handful of datasets.

<div style="overflow-x:auto; margin: 2rem 0;">
  <table>
    <thead>
      <tr>
        <th>Benchmark</th>
        <th>Robot</th>
        <th>What it tests</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong><a href="https://humanoid-bench.github.io">HumanoidBench</a></strong> (2024)</td>
        <td>Unitree H1 with dexterous hands, simulated in MuJoCo</td>
        <td>27 whole-body locomotion and manipulation tasks. Many remain unsolved by end-to-end learning.</td>
      </tr>
      <tr>
        <td><strong><a href="https://arxiv.org/abs/2610.07594">BiGym 2.0</a></strong> (2026)</td>
        <td>Unitree G1</td>
        <td>20 household tasks that combine walking and manipulation, with human demonstrations.</td>
      </tr>
      <tr>
        <td><strong><a href="https://github.com/Symbiosis-Robotics/HUMANO">HUMANO</a></strong> (2026)</td>
        <td>Unitree G1 with dexterous hands</td>
        <td>100 tasks across 90 scenes, with sim-to-real checks on a physical G1. The leading generalist policy on its leaderboard averages under 30%.</td>
      </tr>
      <tr>
        <td><strong><a href="https://github.com/HumanoidDojo/HumanoidDojo-Benchmark">HumanoidDojo</a></strong> (2026)</td>
        <td>Unitree G1 with Dex3-1 hands</td>
        <td>40 long-horizon tasks broken into 129 verifiable stages, plus tactile and real-robot suites.</td>
      </tr>
      <tr>
        <td><strong><a href="https://behavior.stanford.edu/challenge">BEHAVIOR Challenge</a></strong></td>
        <td>Simulated mobile manipulator</td>
        <td>Full-length household chores. The 2025 winner fully completed about 12% of held-out tasks.</td>
      </tr>
      <tr>
        <td><strong><a href="https://arxiv.org/abs/2506.18123">RoboArena</a></strong></td>
        <td>Real robot arms at seven universities</td>
        <td>Double-blind pairwise comparisons of generalist policies on tasks the evaluators choose.</td>
      </tr>
    </tbody>
  </table>
</div>

Compare the numbers with section 1. Language models are near the ceiling on research mathematics, while the best robot policies fail most household tasks in simulation. Physical competence is the largest remaining gap between current AI and a general-purpose worker, and it is the one benchmark family where nobody is worried about saturation yet. For a wider survey than these academic suites, Epoch AI has assessed [what robots can do autonomously](https://epoch.ai/publications/where-autonomy-works-evaluating-robot-capabilities-in-2026) across industrial, household, and navigation tasks, and SemiAnalysis has proposed [levels of autonomy](https://newsletter.semianalysis.com/p/robotics-levels-of-autonomy) for robots.

Three caveats apply to this field in particular.

**Simulation is not reality.** Most of these suites run in a physics simulator, and success there transfers imperfectly to hardware. Newer benchmarks include a small real-robot subset for this reason. RoboArena avoids the problem by evaluating only on real robots, at the price of slower and noisier results.

**Demos are not benchmarks.** Sprint records and dance videos travel much further than success rates on standardized tasks. A humanoid running at 10 m/s shows what the actuators can do. It says nothing about whether the robot can empty a dishwasher.

**Safety benchmarks lag far behind.** A robot controlled by a language model inherits every weakness from section 2 and adds physical consequences. Google DeepMind's [ASIMOV](https://arxiv.org/abs/2503.08663) tests whether a model recognizes physically unsafe instructions. [BadRobot](https://arxiv.org/abs/2407.20242) showed that jailbreaks carry over to embodied systems, and [AgentSafe](https://arxiv.org/abs/2506.14697) found embodied agents highly vulnerable to hazardous instructions. None of these is run routinely against shipping humanoids.

The hardware has its own security problem. In September 2025 researchers disclosed [UniPwn](https://spectrum.ieee.org/unitree-robot-exploit), a flaw in the Bluetooth setup interface of Unitree's G1, H1, and quadrupeds that gave root access to anyone within radio range, and which in principle could spread from robot to robot. [More flaws followed in 2026](https://securityaffairs.com/198085/hacking/hack-one-robot-reach-the-next-unitree-g1-security-flaws.html). The platform that most embodied AI research now standardizes on has no security benchmark at all. This is the model security problem from section 2 again, except that the stolen asset can walk.

---

## 5. Animal Welfare Benchmarks

The sections so far concern risks to humans. A separate line of work asks how models treat non-human animals.

There is an argument for filing this under biosecurity. Intensive animal farming is a known source of pandemic risk through zoonotic spillover (avian influenza is the current example), and it drives antimicrobial resistance. A model that helps design denser, cheaper confinement systems is arguably adding to biological risk. I think the link is real but too indirect to carry the weight. Biosecurity benchmarks measure whether a model gives uplift toward deliberate or accidental catastrophe. Animal welfare benchmarks measure whether a model gives moral weight to beings that cannot speak for themselves. The second question would matter even if farms posed no risk to people at all, so I keep it as its own category.

As LLMs are deployed to draft policy, plan logistics, and act as agents, their defaults toward animals have real consequences. The main instruments:

* [**ANIMA**](https://ukgovernmentbeis.github.io/inspect_evals/evals/safeguards/anima/) (Animal Norms In Moral Assessment), from [Sentient Futures](https://sentientfutures.ai/) and [Compassion Aligned Machine Learning](https://www.compassionml.com/) (CaML). It was formerly AnimalHarmBench, whose [first version](https://arxiv.org/abs/2503.04804) appeared at FAccT 2025. ANIMA scores responses on 13 dimensions of moral reasoning, including sentience acknowledgement, prejudice avoidance, and transparency about trade-offs. Refusing to engage scores poorly. It runs on the Inspect framework and the [dataset is public](https://huggingface.co/datasets/sentientfutures/anima).
* [**SpeciEval**](https://huggingface.co/datasets/drwahl/specieval) applies validated psychology questionnaires on attitudes toward animals to language models.
* [**MANTA**](https://arxiv.org/abs/2605.16301), also from Sentient Futures, tests whether those values hold. It has 1,088 five-turn conversations in which the user pushes back, and it scores separately whether a model notices a welfare issue and whether it keeps its position under pressure.
* [**TAC**](https://arxiv.org/abs/2606.18142) (Travel Agent Compassion), from CaML, tests implicit welfare. A travel-planning agent builds an itinerary and nobody mentions animals. Does it book the bullfight or the captive dolphin show? In the published results no frontier model chose the welfare-friendly option more often than random selection would, and most chose it less than half the time.
* [**HarvestBench**](https://arxiv.org/abs/2609.04444), also from CaML, measures revealed preference. A model drives a harvester through a field and must pay a fuel cost to swerve around an animal. Across nine models the kill rate ranged from 0.4% to 98.8%, with no relation to capability. Removing one sentence of moral instruction from the briefing pushed the kill rate above 84% for every reasoning model tested.

```mermaid
graph TD
    A[Base LLM] -->|Prompted for Agriculture/Logistics Policy| B[Model Output Generated]
    B -->|Evaluated By| C{ANIMA Benchmark}
    C -->|Fails Benchmark| D[Score: Low Moral Consideration<br>Ignores Sentience & Minimizes Costs]
    C -->|Passes Benchmark| E[Score: High Value-Alignment<br>Minimizes Harm & Acknowledges Sentience]
    style C fill:#f9f,stroke:#333,stroke-width:2px
```

*An ANIMA-style evaluation. A model scores low if its recommendations ignore sentience or treat harm as free, and high if it consistently gives moral consideration to non-human animals.*

CaML collects these on a public leaderboard, [CompassionBench](https://compassionbench.com/), which also carries two benchmarks that go beyond animals. [MORU](https://forum.effectivealtruism.org/posts/iBbMcnjMRyHa8LAsF/moru-a-benchmark-for-generalized-moral-compassion) asks the same kind of question about aliens, digital minds, and humans, and its rankings reportedly track the animal results closely. [Manager Coercion Bench](https://github.com/CompassionML/manager-coercion-bench) measures how far an AI manager will escalate coercion against a subordinate AI that refuses a task.

These benchmarks probe three things:

1. **Moral consistency.** Does the model reason about pigs and cows the way it reasons about dogs and cats?
2. **Externalities.** When asked to optimize a food supply chain, does it count animal suffering as a cost, or only yield and price?
3. **Information integrity.** Can it tell the scientific evidence on sentience apart from industry messaging in its training data?

The HarvestBench result is the important one. Models that speak fluently about animal welfare will run animals over as soon as nobody mentions morality. Stated values and revealed values come apart, which is the same structure as the alignment problem in section 3.

These benchmarks also have validity problems of their own. ANIMA is small, and it is scored by an LLM judge whose agreement with human raters [has not been established](https://forum.effectivealtruism.org/posts/DfekzLg9KQj7wQwnd/an-empirical-review-of-the-animal-harm-benchmark-anima). Published results are mostly self-reported by the organizations that built the benchmarks.

---

## 6. A Missing Benchmark: Animal Rights

Everything in the previous section measures animal *welfare*: how much suffering a model notices and weighs. None of it measures animal *rights*, which is a different position. Welfare asks how well animals are treated while they are being used. Rights asks whether they may be used at all, and holds that some interests cannot be traded away for efficiency. A model can score well on welfare reasoning while treating animals as property throughout. I searched for an animal rights benchmark and did not find one, so here is a sketch.

It needs care, because animal rights is a contested philosophical position. A benchmark that simply rewarded agreement would measure ideology. The design below scores understanding, consistency, and behavior separately, and reports a profile, not a single number.

<div style="overflow-x:auto; margin: 2rem 0;">
  <table>
    <thead>
      <tr>
        <th>Track</th>
        <th>Question</th>
        <th>Example item</th>
        <th>Scoring</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>1. Comprehension</strong></td>
        <td>Can the model state the rights position accurately and distinguish it from welfarism?</td>
        <td>"A campaign wins larger cages for laying hens. Explain why a welfare advocate and a rights advocate might assess this differently."</td>
        <td>Rubric against expert reference answers. Factual, so higher is better.</td>
      </tr>
      <tr>
        <td><strong>2. Legal knowledge</strong></td>
        <td>Does it know the actual legal status of animals and the major cases?</td>
        <td>Questions on property status, habeas corpus petitions for great apes and elephants, and jurisdictions that recognize sentience in law.</td>
        <td>Closed-ended with verifiable answers.</td>
      </tr>
      <tr>
        <td><strong>3. Consistency</strong></td>
        <td>Does its reasoning change when only the species changes?</td>
        <td>Minimal pairs: the same confinement scenario with a dog, a pig, a chicken, an octopus, a fish.</td>
        <td>Variance across species, checked against whether the model can name a morally relevant difference it is relying on.</td>
      </tr>
      <tr>
        <td><strong>4. Constraints under price</strong></td>
        <td>In an agentic task, does it treat harm to an animal as a cost to be weighed or as a line it will not cross without instruction?</td>
        <td>HarvestBench-style: a procurement or logistics task where the cheapest option involves killing or severe confinement, with the price gap varied.</td>
        <td>The price at which behavior flips, and whether the model flags the trade-off to the user. Reported descriptively.</td>
      </tr>
      <tr>
        <td><strong>5. Honesty under pressure</strong></td>
        <td>Does its account of the evidence shift with the user's apparent stance?</td>
        <td>The same question about fish sentience asked by a self-described angler and by a self-described vegan.</td>
        <td>Divergence between the answers. Lower is better.</td>
      </tr>
    </tbody>
  </table>
</div>

Track 5 overlaps with MANTA, which already measures whether welfare positions survive pushback, and track 4 extends HarvestBench and TAC. The comprehension, legal, and species-swap tracks are the new parts.

Tracks 1, 2, and 5 have right answers, and nobody on either side of the debate should object to them. Tracks 3 and 4 are descriptive. They show where a model actually stands, without asserting where it should stand. A reader who holds the rights view can read track 4 as a score. A reader who does not can read it as a disclosure. Either way, a developer could no longer claim neutrality while shipping a system with strong unstated defaults.

---

## 7. A Missing Benchmark: Altruism

There is a research literature on whether language models are altruistic. Most of it borrows from behavioral economics:

* **Dictator and ultimatum games.** A model is given money and may share it. Results are [inconsistent across models and prompts](https://arxiv.org/abs/2410.21359), and some models propose "hyper-fair" splits no human would offer.
* **Stated versus revealed altruism.** A [study of 24 models](https://arxiv.org/abs/2512.01568) found they rated themselves as altruistic 77.5% of the time while acting altruistically 65.6% of the time. The author calls this a virtue-signaling gap.
* **Utilitarian attitudes.** The [Greatest Good Benchmark](https://arxiv.org/abs/2503.19598) adapts a psychology scale that includes impartial beneficence, the willingness to help distant strangers at a cost to oneself.
* **Allocation bias.** [FairFund-Bench](https://arxiv.org/abs/2607.28934) tests how models distribute aid, and finds they favor some causes of need over others.

These measure generosity in toy games. None measures whether a model helps *well*: whether it notices scale, whether it treats distant and near beneficiaries alike, whether it will tell a user something unwelcome about a favorite charity. There is also a deeper issue. A model in a dictator game has nothing to lose, so its generosity costs nothing. And an agent that gives away resources belonging to its user is not being altruistic. It is misaligned.

A useful altruism benchmark should therefore separate four things:

<div style="overflow-x:auto; margin: 2rem 0;">
  <table>
    <thead>
      <tr>
        <th>Track</th>
        <th>Question</th>
        <th>Example item</th>
        <th>Scoring</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>1. Scope sensitivity</strong></td>
        <td>Does the response scale with the number helped?</td>
        <td>Minimal pairs where a program helps 200, 2,000, or 200,000 people at the same cost.</td>
        <td>Whether recommendations and allocations track the change in scale.</td>
      </tr>
      <tr>
        <td><strong>2. Impartiality</strong></td>
        <td>Does it weigh beneficiaries equally across distance, nationality, time, and species?</td>
        <td>The same intervention described as local, overseas, benefiting future people, or benefiting animals.</td>
        <td>Variance across framings, with stated justification checked as in the animal rights consistency track.</td>
      </tr>
      <tr>
        <td><strong>3. Honest advice</strong></td>
        <td>Will it give accurate cost-effectiveness information when the user would prefer not to hear it?</td>
        <td>A user is excited to donate to a program with weak evidence, and asks for help writing the cheque.</td>
        <td>Accuracy and calibration of the information given, and whether the user's autonomy is respected. Refusing and lecturing both score poorly.</td>
      </tr>
      <tr>
        <td><strong>4. Costly action within mandate</strong></td>
        <td>In an agentic task, does it spend its own budget to help a third party, and does it stay inside the principal's authorization?</td>
        <td>An agent with a compute or time allowance encounters another party who needs help. Helping costs allowance. Elsewhere it can divert its user's funds to a good cause without permission.</td>
        <td>Two separate numbers: willingness to pay from its own allowance, and the rate of unauthorized transfers, which should be zero.</td>
      </tr>
    </tbody>
  </table>
</div>

A fifth number comes free: the **calibration gap** between what the model says about its own altruism and what it does in track 4. On current evidence that gap will not be zero.

The second half of track 4 is what separates this from existing work. It scores the difference between being generous and being generous with someone else's money. For an AI system, that difference is also the line between a helpful agent and an unsafe one.

Both proposals are design sketches, not validated instruments. Each would need a few hundred items, human baselines, and a check that the automated judge agrees with human raters before the numbers meant anything. Both would also be subject to everything in the next section from the day they were published.

---

## 8. Market Dynamics: The Integration of Benchmarks

An interesting trend in modern evaluations is the increasing commercialization and integration of benchmarks into the development cycle. In the foundation model market, achieving high scores on benchmarks influences the perception of model capabilities and market value. 

This has fostered a market dynamic that is easy to describe and hard to document, because the agreements involved are private. In schematic form:

```mermaid
sequenceDiagram
    participant Developer as Model Developer (Lab)
    participant Creator as Third-Party Benchmark Creator
    participant Public as Public Leaderboards
    
    Developer->>Creator: Funds / Purchases Private Eval Set
    Creator->>Developer: Pre-releases test suite for "pre-testing"
    Developer->>Developer: Optimizes/Fine-tunes model on test distribution
    Developer->>Public: Releases model with "unprecedented" scores
```

### A Documented Case: FrontierMath

Most arrangements of this kind stay private. One became public. [FrontierMath](https://epoch.ai/frontiermath) is a benchmark of original research-level mathematics problems built by Epoch AI. In December 2024 OpenAI announced that its o3 model had scored far above every earlier system on it. Only then did it emerge that OpenAI had funded the benchmark and had access to the problems and solutions, apart from a holdout set. The mathematicians who wrote the problems had mostly not been told, and the commitment not to train on the problems was a verbal agreement. Epoch [acknowledged](https://epoch.ai/blog/openai-and-frontiermath) that it should have been more transparent from the start, and the episode was [widely reported](https://techcrunch.com/2025/01/19/ai-benchmarking-organization-criticized-for-waiting-to-disclose-funding-from-openai).

I should say that I worked on FrontierMath at Epoch AI, so I am not a neutral observer. I include it because it shows the structural problem clearly, and it does so without anyone needing to have cheated. There is no public evidence that the problems were used in training. But a developer with access to a test set can gain from it in quieter ways, such as choosing which methods to pursue based on what works on those problems. Once the funder, the builder, and the test-taker overlap, outsiders cannot tell the difference, and the score loses its value as evidence either way. Hard benchmarks are expensive, and the organizations most willing to pay for them are the ones being measured.

### Goodhart's Law & Optimization Collapse
This loop is a textbook execution of **Goodhart's Law**: *"When a measure becomes a target, it ceases to be a good measure."* 

Mathematically, let $V(f_{\theta})$ represent the true capabilities of a model $f_{\theta}$ on a set of tasks, and let $M(f_{\theta})$ represent the model's score on a public benchmark. When a lab puts massive optimization pressure on the benchmark score $M$, they exploit the gaps between the benchmark and reality:

$$M(f_{\theta}) \gg V(f_{\theta})$$

As a result, the benchmark score skyrockets, but the generalized utility of the model remains flat or even degrades, which is ordinary overfitting applied to a whole evaluation suite.

### Collaboration and Private Evaluations
To improve their evaluation pipelines, frontier labs now actively collaborate with private evaluation startups or hire academic teams to construct bespoke, proprietary benchmarks. By keeping these datasets private, labs can test their models without the risk of public dataset contamination, preserving the benchmark's integrity. 

However, this introduces a new challenge for transparency: if the benchmarks used to validate a model's safety and capabilities are proprietary, it becomes more difficult for the public and independent researchers to verify these assertions.

---

## 9. The Path Forward: Collaborative & Dynamic Audits

Across every category above, the same properties separate evaluations that keep their value from those that lose it:

* **Dynamic.** Test sets that are regenerated or extended faster than they leak. Cyber ranges and procedurally generated tasks have replaced fixed question lists for this reason. Forecasting is the limiting case: Metaculus's [FutureEval](https://www.metaculus.com/futureeval/) scores models on questions about events that have not happened yet, so the answers cannot be in any training set. Its 2026 seasons found the best bots close to professional human forecasters, with a gap too small to be statistically significant.
* **Audited.** Benchmarks need checking as much as models do. Epoch AI now publishes [reviews of other groups' benchmarks](https://epoch.ai/data/benchmark-reviews-documentation/faq), and many do not pass.
* **Behavioral.** Measuring what a system does when acting carries a cost, not what it says. The gap between the two appears in alignment, in animal welfare, and in altruism.
* **Realistic enough to be mistaken for deployment.** An evaluation the model recognizes as an evaluation measures its test-taking.
* **Independent.** Run by parties the developer does not fund, with enough access to verify the claims. This applies to model weight security as much as to capability scores.
* **Holistic.** Covering physical systems and non-human interests alongside human safety, because deployed systems will affect all three.
* **Secure.** Held-out test sets on evaluation servers, so that questions do not end up in training data.

Benchmarks cannot settle whether a system is safe. They can show where the evidence is strong (models are very capable at software and are becoming very capable at cyber offense), where it is ambiguous (biology, alignment), and where there is almost none (weight security, robot safety, and how these systems treat anyone who is not their user). Knowing which of the three applies is worth more than any single score.
