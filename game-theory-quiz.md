---
layout: layouts/post.njk
title: "A Visual Introduction to Game Theory, With a 26-Problem Quiz"
description: "Game theory explained with interactive widgets: test payoff matrices for Nash equilibria, find the right mix in a penalty kick, solve a game tree backwards, and run a prisoner's dilemma tournament. Then a 26-problem quiz with worked explanations."
date: 2026-12-20
tags: ["posts", "game-theory", "economics", "quiz", "interactive"]
---

Game theory is the study of decisions whose results depend on what other people decide. It explains why two rational suspects both confess, why petrol stations cluster on the same corner, and why arms races are easy to start and hard to stop. The last one is why I care about it: the competition between AI developers that I describe in my [introduction to AI safety](/intro-to-ai-safety/) is a prisoner's dilemma with more players and higher stakes.

The subject is easier to pick up by playing than by reading definitions. This guide walks through the main ideas with five things you can poke at, and then tests you with a quiz of 26 problems. If you already know the basics, [jump straight to the quiz](#the-quiz).

<link rel="stylesheet" href="/assets/game-theory-guide/guide.css?v={{ buildId }}">
<script type="module" src="/assets/game-theory-guide/guide.js?v={{ buildId }}"></script>

---

## Games in a Table

A **game** has three ingredients: players, the choices open to each of them, and a payoff for every player in every possible outcome. When two players each choose once, at the same time, all of that fits in a table called a **payoff matrix**.

One player picks a row and the other picks a column, without talking. Each cell lists two payoffs: the row player's first, then the column player's. Higher is always better, so −1 (a year in prison) beats −3.

To check whether a cell is stable, ask two questions. Could the row player do better by moving up or down within the same column? Could the column player do better by moving left or right within the same row? If both answers are no, nobody wants to move, and the cell is a **Nash equilibrium**.

<div id="gtv-matrix" class="tex2jax_ignore"><noscript>The interactive parts of this guide need JavaScript. The text and the reference notes work without it.</noscript></div>

Try all four games. They are worth knowing by name, because the same four patterns keep turning up in real life.

* In the **prisoner's dilemma**, confessing is a **dominant strategy**: it is the better choice whatever the other player does. Both players follow it, and both end up worse off than if neither had. Arms races, overfishing, and price wars have this shape.
* In the **stag hunt**, there are two equilibria, and one is better for everybody. Nothing forces the players into the good one. The problem here is trust, not temptation.
* In **chicken**, the two equilibria favour different players. Each wants to convince the other that they will not back down.
* In **matching pennies**, no cell is stable at all. That needs a new idea.

---

## Keeping Them Guessing

A penalty kick is matching pennies with a ball. The kicker wants to aim where the keeper is not, and the keeper wants to dive where the kicker aims. Any fixed habit can be exploited, so both have to be unpredictable. Choosing at random with set probabilities is called a **mixed strategy**.

The question is which probabilities. Suppose the chance of scoring looks like this:

| | Keeper dives left | Keeper dives right |
|---|---|---|
| **Kicker aims left** | 50% | 90% |
| **Kicker aims right** | 80% | 20% |

You are the kicker. Assume the keeper has studied you and knows how often you aim each way.

<div id="gtv-mixed" class="tex2jax_ignore"></div>

The best mix is the one where the two lines cross. At that point the keeper gains nothing from diving one way or the other, and that is the general rule: in a mixed equilibrium, **your probabilities are whatever makes your opponent indifferent** between their options.

Notice that the right mix is not 50–50. It depends on the whole table, including how well the keeper does. Studies of professional football have found that kickers and keepers mix in close to the predicted proportions.

---

## Games With Turns

Many games are played in turns: one player moves, the other sees it and responds. These are drawn as a tree. The way to solve a tree is to start at the end and work back, which is called **backward induction**.

Here a new firm, the entrant, is deciding whether to enter a market that an existing firm, the incumbent, has to itself. The incumbent has threatened a price war.

<div id="gtv-tree" class="tex2jax_ignore"></div>

A threat is only worth something if the threatener would want to carry it out when the time comes. An equilibrium that contains no empty threats is called **subgame-perfect**.

Then press **Let the incumbent commit in advance** and solve the tree again. The incumbent throws away its own best option and ends up better off, because the entrant now has to take the threat seriously. This is one of the least intuitive results in the subject: when others are reacting to you, having fewer choices can be an advantage. Thomas Schelling built a theory of deterrence on it.

---

## Playing Again and Again

In a single prisoner's dilemma, defecting is the only rational move. But most real relationships are not single encounters. When the same players meet over and over with no known end, a defection today can be punished tomorrow, and cooperation becomes possible.

<div id="gtv-repeated" class="tex2jax_ignore"></div>

Pit **Always defect** against each of the others. It never loses a match. Then run the tournament. It finishes behind tit for tat, which never wins a match at all. Tit for tat earns steady points from cooperating with anyone who will cooperate back, while always defect gets stuck at one point a round against every opponent that retaliates.

Robert Axelrod ran tournaments like this around 1980 and invited academics to submit strategies. The shortest entry, tit for tat, won. The strategies that did well were nice (never the first to defect), provokable (quick to punish), and forgiving. Cooperation does not need kindness or a contract. It needs a future worth protecting.

---

## Thinking About Thinking

One more game, for any number of players. Everyone picks a number from 0 to 100. The winner is whoever is closest to **two thirds of the average** of all the picks.

<div id="gtv-levels" class="tex2jax_ignore"></div>

The only Nash equilibrium is for everybody to pick 0. It is also a poor guess. When a Danish newspaper ran this contest with more than 19,000 readers, the average was about 32 and the winning number was about 22. Most people reason one or two steps and stop.

This is the gap between theory and practice in one picture. Equilibrium tells you where reasoning ends up if everyone is fully rational and knows that everyone else is. To win against actual people you also have to guess how far they will think.

---

<h2 id="the-quiz">The Quiz</h2>

Now try it yourself. The quiz has 26 problems in three levels of difficulty, and every one comes with a worked explanation. A quick round draws ten at random, so you can play more than once.

<link rel="stylesheet" href="/assets/game-theory-quiz/quiz.css?v={{ buildId }}">
<div id="gt-quiz" class="tex2jax_ignore"><noscript>The quiz needs JavaScript. The reference notes below work without it.</noscript></div>
<script type="module" src="/assets/game-theory-quiz/quiz.js?v={{ buildId }}"></script>

---

## Concepts the Quiz Covers

* **Dominant strategy.** A choice that is best for you whatever the other player does. If you have one, play it.
* **Nash equilibrium.** A set of choices, one per player, where nobody can gain by changing only their own. A game can have one, several, or none in pure strategies.
* **Mixed strategy.** Choosing at random with set probabilities. In equilibrium, your probabilities are whatever makes your opponent indifferent between their options.
* **Pareto efficiency.** An outcome is efficient if nobody can be made better off without making someone else worse off. Equilibria are often not efficient, which is the whole problem with the prisoner's dilemma.
* **Backward induction.** In a game with turns, start from the last move and work back. A threat that the threatener would not want to carry out when the time comes is not credible.
* **Subgame-perfect equilibrium.** A Nash equilibrium that survives backward induction, so it contains no empty threats.
* **Repeated games.** When the same game is played again and again with no known end, cooperation can be sustained by the threat of future punishment, provided the players care enough about the future.
* **Shapley value.** A way to divide the gains from cooperation according to each player's average marginal contribution.

---

## Theory and Behavior

Several explanations in the quiz point out that real people do not play the equilibrium. They reject unfair offers in the ultimatum game, give money away in the dictator game, and cooperate in a prisoner's dilemma with a known end. Game theory predicts what a player with given preferences will do. It does not say those preferences have to be selfish.

These same games are now used to study AI systems. Researchers put language models through dictator and ultimatum games to measure whether they behave altruistically, and whether what they do matches what they say about themselves. I wrote about that work, and about what a better altruism benchmark would look like, in [The Benchmarking Game](/ai-llm-benchmarking-dynamics/).

## Further Reading

* [*An Introduction to Game Theory*](https://www.economics.utoronto.ca/osborne/igt/) by Martin Osborne, a standard undergraduate textbook.
* [*The Strategy of Conflict*](https://www.hup.harvard.edu/books/9780674840317) by Thomas Schelling, on commitment, threats, and focal points.
* [*The Evolution of Cooperation*](https://en.wikipedia.org/wiki/The_Evolution_of_Cooperation) by Robert Axelrod, on the repeated prisoner's dilemma tournaments that made tit for tat famous.
