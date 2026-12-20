---
layout: layouts/post.njk
title: "Game Theory Quiz: 26 Problems From the Prisoner's Dilemma to the Pirate Game"
description: "An interactive quiz on game theory: Nash equilibria, dominant and mixed strategies, auctions, oligopoly, repeated games, and bargaining. Every problem comes with a worked explanation."
date: 2026-12-20
tags: ["posts", "game-theory", "economics", "quiz"]
---

Game theory is the study of decisions whose results depend on what other people decide. It explains why two rational suspects both confess, why petrol stations cluster on the same corner, and why arms races are easy to start and hard to stop. The last one is why I care about it: the competition between AI developers that I describe in my [introduction to AI safety](/intro-to-ai-safety/) is a prisoner's dilemma with more players and higher stakes.

The quickest way to learn it is to solve problems. The quiz below has 26 of them in three levels of difficulty. A quick round draws ten at random, so you can play more than once.

<link rel="stylesheet" href="/assets/game-theory-quiz/quiz.css?v={{ buildId }}">
<div id="gt-quiz" class="tex2jax_ignore"><noscript>The quiz needs JavaScript. The reference notes below work without it.</noscript></div>
<script type="module" src="/assets/game-theory-quiz/quiz.js?v={{ buildId }}"></script>

---

## Reading a Payoff Matrix

Most questions show a table like this one, the prisoner's dilemma:

| | B stays silent | B confesses |
|---|---|---|
| **A stays silent** | −1, −1 | −3, 0 |
| **A confesses** | 0, −3 | −2, −2 |

One player picks a row and the other picks a column, at the same time and without talking. Each cell lists two payoffs: the row player's first, then the column player's. Higher is always better, so −1 (a year in prison) beats −3.

To check whether a cell is stable, ask two questions. Could the row player do better by moving up or down within the same column? Could the column player do better by moving left or right within the same row? If both answers are no, the cell is a Nash equilibrium.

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
