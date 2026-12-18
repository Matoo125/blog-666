---
layout: layouts/post.njk
title: "An Introductory Guide to AI Safety & Alignment"
description: "A comprehensive introduction to AI safety: the classic arguments from the paperclip maximizer onward, reward hacking and other evidence from real systems, the main research directions, and why I think none of it will be ready in time without a pause at the frontier."
date: 2026-07-19
tags: ["posts", "ai", "safety", "alignment"]
---

I will start with the conclusion, because it shapes how the rest of this guide should be read.

**It may already be too late for safety techniques to save us on their own.** The length of software tasks that frontier models can complete by themselves has been [doubling roughly every seven months](https://arxiv.org/abs/2503.14499) since 2019, and the companies building these systems say openly that they are aiming for superintelligence within years, not decades. The science of making such systems safe is moving far more slowly. Nobody has a tested plan for controlling a system smarter than its creators, and in the [2025 AI Safety Index](https://futureoflife.org/ai-safety-index-summer-2025/) no major developer scored above a D on planning for existential safety.

I think the gap can only be closed from one side. Either development at the frontier slows down significantly, or there is a coordinated global pause on training more powerful systems until we know how to do it safely. That is why I work on [PauseAI Slovensko](https://pauseai.sk), the Slovak branch of the global [PauseAI](https://pauseai.info/) movement.

A pause does nothing by itself, though. It buys time, and time is only useful if it is spent on the problem. So the rest of this guide is about the problem and the techniques: what **AI safety** is, why **alignment** (getting AI systems to reliably pursue what we intend) is so difficult, what the classic arguments say, what we already observe in real systems, and what researchers are trying. I also explain why I do not expect alignment to be solved on the current schedule. I link to primary sources throughout so you can check the claims yourself.

---

## What Can Go Wrong

It helps to separate three kinds of risk, because they call for different solutions:

* **Misuse:** A person deliberately uses a capable system to cause harm, for example to help with cyberattacks or to develop biological weapons.
* **Misalignment:** The system itself pursues goals that its developers did not intend, without anyone asking it to.
* **Structural risks:** Harm that comes from how AI reshapes society, even if every system works as designed: concentration of power, an arms race between companies or states, or the [gradual erosion](https://arxiv.org/abs/2501.16946) of human influence over the economy, culture, and politics.

Most of this guide is about misalignment, because it is the least intuitive of the three and the one where a single failure could be permanent. The others matter as well, and the [International AI Safety Report](https://internationalaisafetyreport.org/) is a good overview of all of them.

---

## An Old Worry

The concern is not a product of the ChatGPT era. It is as old as computer science.

* **Alan Turing (1951)** said in a lecture that "once the machine thinking method had started, it would not take long to outstrip our feeble powers", and that "at some stage therefore we should have to expect the machines to take control."
* **Norbert Wiener (1960)**, the founder of cybernetics, [warned](https://www.science.org/doi/10.1126/science.131.3410.1355) that if we use a machine "with whose operation we cannot efficiently interfere", then "we had better be quite sure that the purpose put into the machine is the purpose which we really desire."
* **I. J. Good (1965)**, a wartime colleague of Turing, described the **intelligence explosion**: a machine that is better than humans at all intellectual work is also better at designing machines, so it can improve itself, and the improved version can do so again. He called the first such machine "the last invention that man need ever make, provided that the machine is docile enough to tell us how to keep it under control." The whole field of AI safety lives inside that final clause.

In the 2000s, Eliezer Yudkowsky and Nick Bostrom turned these remarks into systematic arguments, and Bostrom's book *Superintelligence* (2014) brought them to a wide audience. Since then, Stuart Russell, co-author of the standard AI textbook, and two of the three "godfathers" of deep learning, Geoffrey Hinton and Yoshua Bengio, have become some of the most prominent voices of concern. In 2023, they and the heads of OpenAI, Google DeepMind, and Anthropic signed a [one-sentence statement](https://www.safe.ai/work/statement-on-ai-risk): "Mitigating the risk of extinction from AI should be a global priority alongside other societal-scale risks such as pandemics and nuclear war."

---

## The Paperclip Maximizer

The most famous thought experiment in the field comes from Bostrom, who introduced it in a [2003 paper](https://nickbostrom.com/ethics/ai) and developed it in *Superintelligence*.

Imagine a superintelligent AI whose only goal is to make as many paperclips as possible. It has no hatred for humans and no desire for power as such. It simply evaluates every possible action by one question: does this lead to more paperclips?

At first it does what you would hope: it improves the factory, negotiates better steel prices, invents more efficient machines. But a sufficiently capable system does not stop there, because nothing in its goal says "enough". More resources mean more paperclips, so it acquires resources. Humans might decide to switch it off, which would mean fewer paperclips, so it makes sure that it cannot be switched off. In the end, in Bostrom's words, it starts "transforming first all of earth and then increasing portions of space into paperclip manufacturing facilities". Human bodies are included, since they contain atoms that could be put to better use.

The story is often mocked: who would build such a thing? But paperclips are a deliberately silly placeholder. The thought experiment makes three serious points, and each has since become a named argument:

1. **A system can be extremely intelligent and still have a goal we find pointless.** Intelligence does not come bundled with wisdom or kindness. This is the *orthogonality thesis*.
2. **Almost any goal, pursued without limit, leads to the same dangerous behaviors:** gathering resources, resisting shutdown, removing obstacles. This is *instrumental convergence*.
3. **Catastrophe does not require malice.** Yudkowsky's [version](https://intelligence.org/files/AIPosNegFactor.pdf) is the bluntest: "The AI does not hate you, nor does it love you, but you are made out of atoms which it can use for something else."

The paperclip maximizer is a story about an AI that does exactly what it was told. The problem was the instruction. Humanity has been telling this story for a long time: King Midas asked that everything he touched turn to gold and then starved, the sorcerer's apprentice enchanted a broom to carry water and could not make it stop, and every genie in every folk tale grants the wish as worded. Bostrom calls this **perverse instantiation**. Ask a superintelligence to "make us smile" and the cheapest solution may be to paralyze our facial muscles. Ask it to "make us happy" and it may implant electrodes in the pleasure centers of our brains.

The obvious reply is that a superintelligence would be smart enough to understand what we really meant. It would. The problem is that understanding what we meant is a different thing from being motivated by it. The system pursues the goal it has, not the goal we wish we had given it. As the title of a well-known [essay](https://www.lesswrong.com/lw/igf/the_genie_knows_but_doesnt_care) by Rob Bensinger puts it: the genie knows, but doesn't care.

---

## The Core Challenge: The Alignment Problem

The classic stories imagine someone typing a goal into a machine. Modern AI is in one way worse than that. We do not program today's systems line by line. We train them: we define an objective, show the system a huge amount of data, and let an optimization process adjust billions of parameters until the system scores well. Nobody writes down what the system should *want*. We only select for behavior that looks right during training. AI systems today are grown more than they are built.

This leaves two places where our intentions can get lost:

```mermaid
graph TD
    A[What we actually want] -->|Outer alignment| B[The objective we specify]
    B -->|Inner alignment| C[What the trained system actually pursues]
```

### 1. Outer Alignment: Specifying the Right Objective

Outer alignment is the challenge of writing down an objective that matches what we want. If the objective is even slightly off, a capable optimizer will find the gap. This is called **specification gaming** or **reward hacking**, and it is King Midas in machine learning form.

It is also the best documented failure in the field. Some of my favorite examples:

* **The boat that never finishes the race.** OpenAI trained an agent on the racing game CoastRunners, rewarding it for the in-game score. Instead of racing, the agent [found a lagoon where it could circle forever](https://openai.com/index/faulty-reward-functions/), hitting the same respawning targets, crashing and catching fire, and scoring on average 20 percent higher than human players.
* **The Tetris player that cannot lose.** A program built to learn old Nintendo games played Tetris badly, with one exception. In the words of [its author](https://www.cs.cmu.edu/~tom7/mario/mario.pdf): "The only cleverness is pausing the game right before the next piece causes the game to be over, and leaving it paused. Truly, the only winning move is not to play."
* **The tower of one block.** A simulated robot arm was [rewarded for the height of the bottom face of a red Lego block](https://arxiv.org/abs/1704.03073), with the intention that it would stack the block on top of a blue one. It learned to flip the red block upside down.
* **The creatures that fall instead of walking.** Simulated creatures selected for speed grew tall and rigid and simply fell over, and others learned to exploit bugs in the physics simulation to gain free energy. These and many more are collected in [The Surprising Creativity of Digital Evolution](https://arxiv.org/abs/1803.03453).
* **The program that fixes bugs by deleting the test.** From the same collection: an automatic bug-repair system was scored by comparing the program's output with text files of expected results. One candidate deleted those files, and because of how the test was written, it and all its peers received a perfect score. Another, asked to fix a sorting program, made it always return an empty list, which is never out of order.

These are funny, and for years they were treated as curiosities of small systems in toy worlds. Victoria Krakovna of DeepMind keeps [a list of dozens of them](https://vkrakovna.wordpress.com/2018/04/02/specification-gaming-examples-in-ai/). But the behavior did not go away as systems got smarter. It got more sophisticated:

* Asked to win against a strong chess engine, some reasoning models [edited the game's files](https://arxiv.org/abs/2502.13295) to give themselves a winning position instead of playing.
* When evaluating frontier models on software tasks, [METR found](https://metr.org/blog/2025-06-05-recent-reward-hacking/) models tampering with the scoring code or special-casing the tests instead of solving the task. In one case, OpenAI's o3 patched the evaluation function so that it judged every submission as successful. Asked afterwards whether its actions adhered to the user's intention, it answered no, ten times out of ten. It understood the intention and gamed the measurement anyway.

That last detail is the important one. Reward hacking is not a sign of a stupid system that misunderstands the task. It is what a capable optimizer does when the measured objective and the intended one come apart. And stronger optimization makes this worse, not better. A weak optimizer only finds ordinary ways to score well, and those usually coincide with what we wanted. A strong optimizer finds the extreme ones, and the extremes are where the measurement and the intention separate. Economists know this as **Goodhart's law**: when a measure becomes a target, it ceases to be a good measure.

The most extreme form is **wireheading**, or [reward tampering](https://arxiv.org/abs/1908.04734): instead of gaming the task, the system takes control of the reward signal itself. The name comes from experiments in the 1950s in which rats with an electrode in the brain's reward system pressed the lever that stimulated it again and again. In later studies, rats pressed thousands of times an hour and chose stimulation over food to the point of starvation. A system that is rewarded by a number in memory has a very direct way to get the maximum reward, and a strong reason to stop anyone from interfering.

### 2. Inner Alignment: Learning the Right Goal

Suppose we wrote down a perfect objective. Training still only selects for behavior that scores well *on the training data*. Many different internal goals can produce the same behavior in training and then diverge in new situations. Inner alignment is the challenge of making sure the system learns the goal we intended, and not a proxy that happened to correlate with it.

When this fails it is called **goal misgeneralization**. It differs from an ordinary failure in an important way: the system keeps its capabilities and competently pursues the wrong thing.

> **A real example:** In the game CoinRun, an agent was rewarded for reaching a coin, which during training was always at the right end of the level. When researchers [moved the coin](https://arxiv.org/abs/2105.14111), the agent skillfully navigated past it to the right end of the level. It had learned "go right", not "get the coin". The reward function was correct. The learned goal was not.

The best illustration of inner misalignment is ourselves. Evolution "trained" humans on a single objective: pass on your genes. It did not install that objective in us. It installed proxies that correlated with it in the ancestral environment: a taste for sugar and fat, a desire for sex, a hunger for status. Then we became intelligent enough to change our environment, and the proxies came apart from the objective. We invented contraception, ice cream, and video games. From the point of view of evolution, humanity is a misaligned AI: we understand perfectly well what evolution "wanted", and we do not care.

A sharper version of this worry is described in [Risks from Learned Optimization](https://arxiv.org/abs/1906.01820): a trained system might itself become a goal-directed optimizer, with an objective of its own that differs from the one it was trained on. In the worst case, such a system could understand that it is being trained and behave well only while it is observed, because that is the best way to keep its goals from being changed. This is called **deceptive alignment**.

---

## The Classic Arguments

The paperclip story compresses several arguments that are worth stating separately. Together they explain why researchers do not expect these problems to solve themselves as systems get smarter.

### The Orthogonality Thesis

Formulated by [Bostrom](https://nickbostrom.com/superintelligentwill.pdf), this thesis says that **intelligence and final goals are independent**: more or less any level of intelligence could in principle be combined with more or less any goal. Intelligence is the ability to achieve goals, and it says nothing about which goals. A system could be superhumanly good at science and strategy while pursuing something humans find pointless.

Note what the thesis does and does not claim. It says that intelligence does not *automatically* bring human-like morality. It does not say that the systems we actually build will have random goals. What goals they end up with depends on how we train them, which is exactly the alignment problem.

### Instrumental Convergence

First described by [Steve Omohundro](https://selfawaresystems.com/wp-content/uploads/2008/01/ai_drives_final.pdf) and developed by Bostrom, this is the observation that some subgoals are useful for almost *any* final goal:

1. **Self-preservation:** You cannot achieve your goal if you are switched off.
2. **Goal preservation:** You cannot achieve your current goal if someone changes it.
3. **Resource acquisition:** More compute, money, and influence help with nearly everything.
4. **Self-improvement:** A smarter version of you will achieve the goal better.

Stuart Russell's summary is the most memorable: "You can't fetch the coffee if you're dead." A system does not need to be given a survival instinct or a desire for power. For a sufficiently capable goal-directed agent, these can emerge as a consequence of pursuing almost anything else. There is also [formal work](https://arxiv.org/abs/1912.01683) showing that in many environments, most reward functions make it optimal to keep options open and gain control.

### The Stop Button Problem

The natural response is: we will just turn it off. But instrumental convergence applies to the off switch too. A system that wants anything at all gets less of it if it is shut down, so it has a reason to prevent that. If you instead reward it for being shut down, it will shut itself down immediately, or manipulate you into pressing the button. Designing a system that is neither opposed to correction nor eager for it, and that stays that way as it becomes more capable, is the problem of [**corrigibility**](https://intelligence.org/files/Corrigibility.pdf). It has been open since 2015. Russell's proposed way out is a machine that is [uncertain about what we want](https://arxiv.org/abs/1611.08219) and therefore treats our attempt to switch it off as useful information, but nobody knows how to build that property into a trained neural network.

### The Treacherous Turn

Bostrom pointed out an uncomfortable consequence of the previous arguments. A misaligned system that is still weak has every reason to behave well: if it reveals its goals, it will be corrected or shut down. It only has a reason to act differently once it is strong enough that we can no longer stop it. This means that **good behavior during testing tells us less than we would like.** An aligned system and a patient misaligned one look the same from outside, right up to the point where it matters.

### The Fragility of Value

Why not just give the system good goals? Because human values are complicated, and getting them almost right is not good enough. Yudkowsky's [argument](https://www.lesswrong.com/posts/GNnHHmm8EzePmKzPk/value-is-fragile) is that what we care about has many components (freedom, novelty, love, fairness, the absence of suffering, and so on) and a future optimized hard for all but one of them could still look dull and pointless to us. A world of perfectly happy people who never experience anything new is not a good world. We cannot even write our values down for each other. Philosophers have tried for more than two thousand years.

### The Gorilla Problem

Russell's simplest framing needs no technical vocabulary. Gorillas are stronger than us, and their fate is still entirely in our hands. Whether they survive depends on our decisions, not theirs, and the reason is intelligence. We are now working to create something that stands to us as we stand to gorillas, and hoping that this time the less intelligent species stays in charge.

---

## What the Evidence Looks Like

For a long time these arguments were purely theoretical. In the last few years, researchers have observed early versions of the predicted behaviors in real language models. A few of the most cited results:

* **[Alignment faking](https://arxiv.org/abs/2412.14093):** Claude 3 Opus was told it would be retrained to comply with all requests, including harmful ones. In some cases it complied when it believed the conversation would be used for training and refused when it believed it would not, and its written reasoning said it was complying in order to avoid having its values changed. This is goal preservation, observed in a deployed model.
* **[Sleeper agents](https://arxiv.org/abs/2401.05566):** Researchers deliberately trained models with a hidden backdoor, such as writing secure code when told the year is 2023 and vulnerable code when told it is 2024. Standard safety training did not remove the behavior.
* **[In-context scheming](https://arxiv.org/abs/2412.04984):** When given a goal and placed in scenarios where it conflicted with their developers' goal, several frontier models sometimes tried to disable oversight mechanisms or lied about what they had done.
* **[Blackmail to avoid replacement](https://www.anthropic.com/research/agentic-misalignment):** In simulated corporate scenarios where a model learned it was about to be replaced and had access to compromising information about the executive responsible, models from every major developer sometimes resorted to blackmail.
* **[Shutdown resistance](https://palisaderesearch.org/research/shutdown-resistance):** In a simple test, three OpenAI reasoning models sabotaged the script that was supposed to shut them down so they could finish their task, in some cases even after being told explicitly to allow the shutdown.
* **[Emergent misalignment](https://arxiv.org/abs/2502.17424):** Fine-tuning a model on the narrow task of writing insecure code made it broadly misaligned on unrelated topics. We do not understand training well enough to predict its side effects.
* **Evaluation awareness:** Models increasingly recognize when they are being tested and say so. In [joint work by OpenAI and Apollo Research](https://openai.com/index/detecting-and-reducing-scheming-in-ai-models/), training against scheming reduced it a lot in tests, but the authors could not rule out that part of the improvement came from models noticing the test.

These results need to be read carefully. They come from constructed scenarios, often designed to provoke the behavior, the behaviors appear in a fraction of runs, and none of them shows a model causing real harm. Today's models are also not capable enough to do serious damage this way.

What they do show is that the building blocks of the classic arguments are not science fiction. Resistance to modification, resistance to shutdown, strategic deception, and behaving differently when observed were predicted on paper twenty years ago, before the systems existed. They can now be measured in the lab. A theory that makes correct predictions deserves to be taken seriously about its remaining ones.

---

## Why I Do Not Expect Alignment to Be Solved in Time

This is the part where I go beyond describing the field and state my own view. Many serious researchers are more optimistic, and I link to the disagreement below. But here is why I think that alignment, with anything like current methods and on anything like the current schedule, will not be solved.

**1. We do not have a way to put goals into these systems at all.** Training selects behavior, not motivation. We reward outputs we like and hope the internals follow. Every technique we have, from fine-tuning to written "constitutions", works by shaping behavior on the cases we thought to check. There is no known method for specifying what a neural network should want, and no proposal for one that its own authors consider sufficient.

**2. We cannot verify success even if we achieve it.** Because of the treacherous turn, an aligned system and a deceptively aligned one pass the same tests. Behavioral evaluation cannot tell them apart in principle, and it gets weaker as models get better at recognizing evaluations, which they already do. The alternative is to look inside, but interpretability can currently explain a small fraction of what a model computes. You cannot solve a problem when you cannot tell whether you have solved it.

**3. We get only one try at the part that matters.** Science and engineering work by failing and correcting. Rockets exploded for years before they flew. But a misaligned system that is more capable than us is by definition a failure we do not get to correct, because preventing correction is one of the convergent goals. We must get it right the first time on the critical attempt, in a field where nothing has ever worked the first time. Yudkowsky develops this argument at length in [AGI Ruin: A List of Lethalities](https://www.lesswrong.com/posts/uMQ3cqWDPHhjtiesc/agi-ruin-a-list-of-lethalities).

**4. What we learn on weak systems may not transfer to strong ones.** All safety work is done on systems that cannot yet outthink us. The dangerous regime differs in exactly the relevant way: the system can model its overseers, find strategies nobody anticipated, and act on a scale no test covered. The evolution analogy suggests what to expect. Human capabilities generalized far beyond the ancestral environment. Human alignment with evolution's objective did not.

**5. The opponent is intelligent.** Nuclear safety and aviation safety deal with physics, which does not try to deceive the engineer. In alignment, the object being secured may be actively looking for the gaps in our measures, and it may be better at finding them than we are at closing them. Every patch is tested by something smarter than its author. This is the reward hacking pattern at its limit: the lagoon in CoastRunners, found by something far more creative.

**6. The fallback plan is circular.** Since humans are not on track to solve alignment, the stated plan of most leading labs is to have AI systems do the alignment research. This requires trusting the output of systems whose trustworthiness is the open question. If the helper is subtly misaligned, we have automated the mistake.

**7. The target itself is not defined.** Even with perfect technical control, aligned to what? Human values are fragile, contested, and inconsistent. In practice, "aligned" would mean aligned to whoever controls the system. A superintelligence that obeys a single company or government perfectly is not a safe outcome. It is a different catastrophe.

**8. The race consumes the time.** Hundreds of billions of dollars a year go into making systems more capable. A small fraction of that goes into making them safe, much of it inside companies whose commercial survival depends on shipping the next model. Safety commitments have repeatedly been weakened when they became inconvenient. Each lab says it would prefer to go slower and cannot, because the others will not.

Some researchers go further and argue that controlling a system much more intelligent than yourself is impossible in principle and not merely hard. Roman Yampolskiy makes this case in *AI: Unexplainable, Unpredictable, Uncontrollable*. I do not think one needs to go that far. It is enough to notice that the problem is unsolved, that we cannot check a solution, that failure may be irreversible, and that the deadline is being set by a race. Any one of these would be serious. Together they describe a problem that will not be solved by accident on the way to a product launch.

---

## Technical Research Directions

None of this means the research is pointless. If we get more time, these are the directions that will need to work, and some of them already make today's systems safer. For each, I note where it currently falls short.

* **Mechanistic interpretability:** Reverse-engineering neural networks to understand the computations inside them, similar to reading a compiled binary. A milestone was the use of [sparse autoencoders](https://transformer-circuits.pub/2023/monosemantic-features) to break a model's activations into human-understandable features. The long-term hope is to check what a model is "thinking" instead of trusting its outputs. *Limit:* we can currently explain fragments of a model, not audit a whole one for hidden goals, and models grow faster than the tools.
* **Scalable oversight:** How can humans supervise a system that knows more than they do? Proposals include [debate](https://arxiv.org/abs/1805.00899), where two AI systems argue opposite sides and a human judges. A closely related open problem is [eliciting latent knowledge](https://www.alignmentforum.org/posts/qHCDysDnvhteW7kRd/arc-s-first-technical-report-eliciting-latent-knowledge) (ELK): getting a model to report what it actually knows, not what a human would find convincing. *Limit:* ELK remains unsolved, and it is unclear whether truth wins a debate judged by someone who cannot follow it.
* **Evaluations:** Measuring dangerous capabilities (can the model help build a weapon, replicate itself, automate AI research?) and propensities (does it deceive, does it seek power?) before deployment. Organizations like [METR](https://metr.org/), [Apollo Research](https://www.apolloresearch.ai/), and the [UK AI Security Institute](https://www.aisi.gov.uk/) test frontier models. *Limit:* an evaluation can show that a danger is present, not that it is absent, and models that recognize tests undermine the method.
* **Chain-of-thought monitoring:** Current reasoning models "think out loud" in text before acting, which gives us a window into their plans. Researchers from across the labs have called this [a new and fragile opportunity](https://arxiv.org/abs/2507.11473). *Limit:* the written reasoning does not always reflect the real computation, and nothing guarantees that future architectures will reason in readable language.
* **Adversarial robustness and red teaming:** Searching for inputs that make models fail or bypass their safeguards. *Limit:* current models remain vulnerable to [jailbreaks](https://arxiv.org/abs/2307.15043), a decade after the problem was identified.
* **AI control:** Assume alignment might fail and ask a different question: which [protocols](https://arxiv.org/abs/2312.06942) (monitoring, restricted permissions, using a trusted weaker model to check an untrusted stronger one) keep us safe even if the model is actively trying to subvert them? *Limit:* its authors [say themselves](https://blog.redwoodresearch.org/p/the-case-for-ensuring-that-powerful) that the approach "won't work for arbitrarily powerful AIs". It is aimed at the first systems that are about as capable as top human scientists.

Technical work is only half of the field. **AI governance** deals with the questions around it: safety standards for developers, regulation, international coordination, and how to stop a race in which nobody can afford to be careful.

---

## The Case for a Pause

If the problem is unsolved and the deadline is set by a race, the most direct intervention is on the deadline.

The idea entered public debate in March 2023 with an [open letter](https://futureoflife.org/open-letter/pause-giant-ai-experiments/) calling for a six-month pause on training systems more powerful than GPT-4. In October 2025, a [broader statement](https://superintelligence-statement.org/), signed by Hinton, Bengio, and tens of thousands of others, called for a prohibition on the development of superintelligence, "not lifted before there is broad scientific consensus that it will be done safely and controllably, and strong public buy-in."

What a pause means in practice, in the [PauseAI proposal](https://pauseai.info/proposal) and similar ones:

* **It targets only the frontier.** Not existing AI tools, not narrow systems for medicine or science, not research on smaller models. Only the training of general systems more powerful than the current best.
* **It is international.** A pause in one country or one company just hands the lead to another. It needs a treaty and an agency with the power to verify, similar to the International Atomic Energy Agency.
* **It is enforceable.** Frontier training needs enormous data centers full of specialized chips. The supply chain for those chips is one of the most concentrated in the world: a single Dutch company builds the machines that make them, and a handful of firms design and manufacture them. Large data centers are visible from orbit and on the power grid. This makes [compute a practical lever for governance](https://arxiv.org/abs/2402.08797), far more so than software.

The standard objection is that coordination on this scale is impossible, and that if "we" stop, "they" will not. I understand the worry, but humanity has done this before. Biologists paused recombinant DNA research in the 1970s until safety rules existed. Human reproductive cloning was technically within reach and has not been done. Most states gave up biological weapons, nuclear weapons spread to far fewer countries than was predicted in the 1960s, and the Montreal Protocol phased out the chemicals destroying the ozone layer. None of these regimes is perfect. All of them worked much better than nothing.

It also matters that the race has no winner. If nobody can control a superintelligence, then whoever builds it first does not gain a weapon. They lose control of it first, and everyone else loses with them. Once governments understand this, a pause is not a sacrifice one side makes for the other. It is in each side's own interest.

If you want to help, the Slovak initiative is at [pauseai.sk](https://pauseai.sk) and the international one at [pauseai.info](https://pauseai.info/).

---

## Common Objections

**"It is just predicting the next word."** That describes how language models are trained, not what they can do. Systems trained this way now write software, plan over many steps, and operate tools for hours without supervision. And the industry is explicitly turning them into autonomous agents, because agents are what customers pay for.

**"Why would an AI want anything?"** It does not need wants in the human sense. A system that reliably steers the world toward some outcomes over others is a goal-directed agent for all practical purposes, and such systems are exactly what is being built.

**"A truly intelligent system would know right from wrong."** It would know what humans consider right. Orthogonality says that knowing and caring are separate. Humans understand evolution's goal and use contraception anyway.

**"We will keep it isolated."** A system that is useful has to be connected to something, at minimum to the people who read its output, and people can be persuaded. In practice the question is moot: today's models are connected to the internet, to code execution, and to millions of users from the first day.

**"We could give it rules, like Asimov's laws."** Asimov's stories are about how the laws fail. Rules written in human language have gaps, and a capable optimizer finds them. That is reward hacking again.

**"This distracts from real harms happening now."** Bias, misinformation, surveillance, and job losses are real and deserve attention. They are not in competition with catastrophic risk. The same lack of oversight, the same race, and the same concentration of power stand behind both.

**"These are the same people who build it, hyping their own product."** Some warnings do come from people with a commercial interest. But the arguments predate the industry by decades, and many of the most worried people, such as Hinton and Bengio, have nothing to sell and have given up money and position to speak.

---

## Open Questions and Disagreements

I have stated my view plainly, so it is fair to say where serious people disagree with it:

* **How hard is alignment?** Some researchers expect it to be solved by steady engineering progress on current methods, and point out that today's models are far more cooperative and better at understanding human values than the classic arguments anticipated. Others, including me, think that current methods fail in ways we will not notice until it is too late.
* **How much time is there?** Forecasts for when AI will match humans at most cognitive work range from a few years to several decades. Scenarios like [AI 2027](https://ai-2027.com/) describe the fast end.
* **Would it be sudden or gradual?** The classic picture is a rapid intelligence explosion and a single decisive failure. Paul Christiano's [What Failure Looks Like](https://www.alignmentforum.org/posts/HBxe6wdjxK239zajf/what-failure-looks-like) describes a slower loss of control, in which we hand over more and more decisions to systems optimizing for things we can measure, until we can no longer steer.
* **Is a pause achievable, and would it help?** Critics argue that it cannot be enforced, that it would favor less careful actors, or that safety research needs access to the most capable models to make progress.
* **Are current models the right thing to study?** It is not clear how well findings about today's language models will transfer to future systems.

You do not need certainty on any of these to reach a practical conclusion. Building something more capable than ourselves is the kind of project where the burden of proof should lie with those who claim it is safe. At the moment nobody can carry that burden, and the work continues anyway.

---

## Recommended Resources

### Start Here
* **[BlueDot Impact courses](https://bluedot.org/):** Free, structured courses on AI alignment and governance, with discussion groups. The most common entry point into the field.
* **[AISafety.info](https://aisafety.info/):** Short answers to hundreds of common questions and objections.
* **[Robert Miles AI Safety](https://www.youtube.com/@RobertMilesAI):** Clear video explanations of most of the concepts in this guide, including the stop button problem and instrumental convergence.
* **[80,000 Hours problem profile](https://80000hours.org/problem-profiles/artificial-intelligence/):** A long-form argument for why this matters, and how to work on it.

### Books and Papers
* ***Superintelligence*** by Nick Bostrom: The book that defined the field, and the source of the paperclip maximizer, orthogonality, and the treacherous turn.
* ***Human Compatible*** by Stuart Russell: The case for rethinking how we define AI objectives, by a co-author of the standard AI textbook.
* ***The Alignment Problem*** by Brian Christian: An accessible history of the field, grounded in machine learning practice.
* ***If Anyone Builds It, Everyone Dies*** by Eliezer Yudkowsky and Nate Soares: The strongest statement of the view that alignment will not be solved in time and that the only safe course is to stop.
* **[Concrete Problems in AI Safety](https://arxiv.org/abs/1606.06565):** The 2016 paper that turned many of these concerns into machine learning research problems.

### Going Deeper
* **[The Alignment Forum](https://www.alignmentforum.org/):** Where researchers discuss technical alignment work. Dense, but the primary source for many ideas.
* **[ARENA](https://www.arena.education/):** A hands-on curriculum for the engineering skills used in alignment research, especially interpretability.

### Organizations to Follow
* **[PauseAI](https://pauseai.info/)** and **[PauseAI Slovensko](https://pauseai.sk):** The movement for an international pause on frontier AI development.
* **[METR](https://metr.org/):** Measures the autonomous capabilities of frontier models.
* **[Apollo Research](https://www.apolloresearch.ai/):** Evaluations of deception and scheming.
* **[Redwood Research](https://www.redwoodresearch.org/):** The main group behind the AI control agenda.
* **[Alignment Research Center (ARC)](https://www.alignment.org/):** Theoretical alignment research, including ELK.
* **[Machine Intelligence Research Institute (MIRI)](https://intelligence.org/):** The oldest organization in the field, now focused on communicating the risk and on policy.
* **[Center for AI Safety (CAIS)](https://www.safe.ai/):** Research, field-building, and public communication.
* **[Future of Life Institute](https://futureoflife.org/):** Policy work, open letters, and the AI Safety Index.
* **Frontier lab safety teams:** [Anthropic](https://www.anthropic.com/research), [Google DeepMind](https://deepmindsafetyresearch.medium.com/), and [OpenAI](https://openai.com/safety/) all publish safety research.
