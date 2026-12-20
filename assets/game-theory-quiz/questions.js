// Question bank for the game theory quiz.
// level: 1 = warm-up, 2 = intermediate, 3 = hard.
// answer: index into options. Options are shuffled when shown.
// matrix.cells[r][c] is [row player's payoff, column player's payoff],
// or a single number for a zero-sum game (the row player's payoff).

const PD = {
  rowPlayer: "Prisoner A",
  colPlayer: "Prisoner B",
  rows: ["Stay silent", "Confess"],
  cols: ["Stay silent", "Confess"],
  cells: [
    [[-1, -1], [-3, 0]],
    [[0, -3], [-2, -2]],
  ],
};

const STAG = {
  rowPlayer: "Hunter A",
  colPlayer: "Hunter B",
  rows: ["Stag", "Hare"],
  cols: ["Stag", "Hare"],
  cells: [
    [[4, 4], [0, 3]],
    [[3, 0], [3, 3]],
  ],
};

export const QUESTIONS = [
  {
    id: "pd-nash",
    level: 1,
    topic: "Prisoner's dilemma",
    prompt:
      "Two suspects are questioned separately. Payoffs are years in prison, written as negative numbers. What is the Nash equilibrium?",
    matrix: PD,
    options: [
      "Both confess",
      "Both stay silent",
      "A confesses and B stays silent",
      "There is none",
    ],
    answer: 0,
    explain:
      "Confessing is better for each prisoner whatever the other does (0 beats -1, and -2 beats -3). So both confess and serve 2 years each, although both staying silent would have cost them only 1 year each.",
  },
  {
    id: "pd-pareto",
    level: 2,
    topic: "Pareto efficiency",
    prompt:
      "In the same prisoner's dilemma, how many of the four outcomes are Pareto-efficient, meaning nobody can be made better off without making someone worse off?",
    matrix: PD,
    options: ["One", "Two", "Three", "All four"],
    answer: 2,
    explain:
      "Only (Confess, Confess) is inefficient, because both prefer (Silent, Silent). The other three are all efficient, including the lopsided ones: moving away from an outcome where one prisoner walks free always hurts that prisoner. The only inefficient outcome is the equilibrium.",
  },
  {
    id: "dominant",
    level: 1,
    topic: "Dominant strategies",
    prompt: "Which player has a strictly dominant strategy?",
    matrix: {
      rowPlayer: "Row",
      colPlayer: "Column",
      rows: ["Up", "Down"],
      cols: ["Left", "Right"],
      cells: [
        [[3, 2], [1, 1]],
        [[2, 3], [0, 4]],
      ],
    },
    options: ["Row only", "Column only", "Both players", "Neither player"],
    answer: 0,
    explain:
      "Up beats Down for Row against both columns (3 > 2 and 1 > 0). Column has no dominant strategy: Left is better against Up, Right is better against Down. Knowing Row will play Up, Column plays Left.",
  },
  {
    id: "iesds",
    level: 2,
    topic: "Iterated elimination",
    prompt:
      "Remove strictly dominated strategies one at a time until none are left. Which outcome survives?",
    matrix: {
      rowPlayer: "Row",
      colPlayer: "Column",
      rows: ["Top", "Bottom"],
      cols: ["Left", "Centre", "Right"],
      cells: [
        [[1, 0], [1, 2], [0, 1]],
        [[0, 3], [0, 1], [2, 0]],
      ],
    },
    options: [
      "(Top, Centre)",
      "(Top, Left)",
      "(Bottom, Left)",
      "(Bottom, Right)",
    ],
    answer: 0,
    explain:
      "Centre beats Right for Column in both rows, so Right goes. With Right gone, Top beats Bottom for Row (1 > 0 twice). With Bottom gone, Column picks Centre (2 > 0). Row had no dominated strategy at the start. It only appears once Column's bad option is removed.",
  },
  {
    id: "stag-count",
    level: 1,
    topic: "Stag hunt",
    prompt:
      "A stag needs both hunters. A hare can be caught alone. How many pure-strategy Nash equilibria does this game have?",
    matrix: STAG,
    options: ["None", "One", "Two", "Four"],
    answer: 2,
    explain:
      "(Stag, Stag) and (Hare, Hare) are both equilibria. If the other hunts stag, you want stag (4 > 3). If the other hunts hare, you want hare (3 > 0). Unlike the prisoner's dilemma, the good outcome is stable here. The problem is trust, not temptation.",
  },
  {
    id: "stag-risk",
    level: 3,
    topic: "Equilibrium selection",
    prompt:
      "In the stag hunt, (Stag, Stag) is payoff-dominant. Which equilibrium is risk-dominant?",
    matrix: STAG,
    options: [
      "(Hare, Hare)",
      "(Stag, Stag)",
      "Both equally",
      "Neither, risk dominance needs a mixed equilibrium",
    ],
    answer: 0,
    explain:
      "If you think the other hunter is equally likely to do either, Hare pays a certain 3 and Stag pays 4 or 0, which is 2 on average. Hare is the safer choice, so (Hare, Hare) is risk-dominant. Formally, the product of deviation losses is 3 × 3 = 9 at (Hare, Hare) against 1 × 1 = 1 at (Stag, Stag).",
  },
  {
    id: "pennies",
    level: 1,
    topic: "Mixed strategies",
    prompt:
      "Matching pennies: Row wins if the coins match, Column wins if they differ. What is the Nash equilibrium?",
    matrix: {
      rowPlayer: "Row",
      colPlayer: "Column",
      rows: ["Heads", "Tails"],
      cols: ["Heads", "Tails"],
      cells: [
        [[1, -1], [-1, 1]],
        [[-1, 1], [1, -1]],
      ],
    },
    options: [
      "Each player picks heads or tails with probability 1/2",
      "Both always play heads",
      "Row plays heads, Column plays tails",
      "The game has no Nash equilibrium",
    ],
    answer: 0,
    explain:
      "In every cell one player wants to switch, so there is no pure equilibrium. Nash proved that every finite game has at least one equilibrium once mixing is allowed. Here it is 50/50 for both, the only mix that gives the opponent nothing to exploit.",
  },
  {
    id: "bos-mixed",
    level: 2,
    topic: "Mixed strategies",
    prompt:
      "A couple want to spend the evening together but prefer different events. Besides the two pure equilibria there is a mixed one. In it, with what probability does Row choose Opera?",
    matrix: {
      rowPlayer: "Row",
      colPlayer: "Column",
      rows: ["Opera", "Football"],
      cols: ["Opera", "Football"],
      cells: [
        [[3, 1], [0, 0]],
        [[0, 0], [1, 3]],
      ],
    },
    options: ["3/4", "2/3", "1/2", "1/4"],
    answer: 0,
    explain:
      "Row's mix must make Column indifferent. If Row plays Opera with probability p, Column gets p × 1 from Opera and (1 − p) × 3 from Football. Setting them equal gives p = 3/4. Your own mixing probability is set by the other player's payoffs, not yours.",
  },
  {
    id: "chicken",
    level: 1,
    topic: "Chicken",
    prompt:
      "Two drivers head straight at each other. Which outcomes are pure-strategy Nash equilibria?",
    matrix: {
      rowPlayer: "Driver A",
      colPlayer: "Driver B",
      rows: ["Swerve", "Straight"],
      cols: ["Swerve", "Straight"],
      cells: [
        [[0, 0], [-1, 1]],
        [[1, -1], [-10, -10]],
      ],
    },
    options: [
      "The two where exactly one driver swerves",
      "Both swerve",
      "Both go straight",
      "Both swerve, and both go straight",
    ],
    answer: 0,
    explain:
      "If the other goes straight you should swerve (-1 beats -10). If the other swerves you should go straight (1 beats 0). So the equilibria are the two asymmetric outcomes. This is why visibly committing first, for example by throwing the steering wheel out of the window, wins the game.",
  },
  {
    id: "hawk-dove",
    level: 3,
    topic: "Evolutionary game theory",
    prompt:
      "Animals contest a resource worth 2. Two hawks fight, and the loser pays an injury cost of 8. In the evolutionarily stable population, what share plays Hawk?",
    matrix: {
      rowPlayer: "Animal A",
      colPlayer: "Animal B",
      rows: ["Hawk", "Dove"],
      cols: ["Hawk", "Dove"],
      cells: [
        [[-3, -3], [2, 0]],
        [[0, 2], [1, 1]],
      ],
    },
    options: ["1/4", "1/8", "1/2", "3/4"],
    answer: 0,
    explain:
      "With a share p of hawks, Hawk earns −3p + 2(1 − p) and Dove earns 1 − p. They are equal at p = 1/4, which is value divided by cost (2/8). The more dangerous the fight relative to the prize, the fewer hawks the population supports.",
  },
  {
    id: "ultimatum",
    level: 1,
    topic: "Ultimatum game",
    prompt:
      "You propose how to split $10 in whole dollars. The responder accepts or rejects, and rejection leaves both with nothing. If the responder accepts exactly those offers that leave them strictly better off than rejecting, what do you offer in the subgame-perfect equilibrium?",
    options: ["$1", "$3", "$5", "$9"],
    answer: 0,
    explain:
      "Working backwards, the responder accepts any offer of $1 or more, so the proposer offers the minimum and keeps $9. Real people do not play this way. Offers below about 20% are often rejected, and typical offers are 40 to 50%.",
  },
  {
    id: "dictator",
    level: 1,
    topic: "Dictator game",
    prompt:
      "You are given $10 and may give any part of it to an anonymous stranger, who has no say. What does the standard model of a purely self-interested player predict you give?",
    options: ["$0", "$1", "$5", "$10"],
    answer: 0,
    explain:
      "With no way for the recipient to respond, there is nothing strategic left and a selfish player keeps everything. In experiments people give roughly a quarter on average. That gap is why the dictator game became the standard test of altruism, for humans and now for language models.",
  },
  {
    id: "entry",
    level: 2,
    topic: "Credible threats",
    prompt:
      "An entrant chooses whether to enter a market. If it stays out, payoffs are (entrant 0, incumbent 2). If it enters, the incumbent either fights, giving (-1, -1), or accommodates, giving (1, 1). The incumbent announces it will fight. What is the subgame-perfect equilibrium?",
    options: [
      "Enter, and the incumbent accommodates",
      "Stay out, because the incumbent would fight",
      "Enter, and the incumbent fights",
      "The entrant is indifferent",
    ],
    answer: 0,
    explain:
      "Once entry has happened, fighting gives the incumbent -1 and accommodating gives 1, so the threat is not credible. The entrant sees this and enters. (Stay out, Fight) is a Nash equilibrium, but it relies on a threat that would never be carried out, which is exactly what subgame perfection rules out.",
  },
  {
    id: "beauty",
    level: 1,
    topic: "Iterated reasoning",
    prompt:
      "Everyone in a room picks a number from 0 to 100. Whoever is closest to two thirds of the average wins. What does everyone pick in the Nash equilibrium?",
    options: ["0", "22", "33", "67"],
    answer: 0,
    explain:
      "Nobody should pick above 67, since two thirds of any average is at most that. But then nobody should pick above 44, and so on down to 0. In real contests the winning number is usually in the teens or twenties, because people stop after a few steps of this reasoning.",
  },
  {
    id: "vickrey",
    level: 1,
    topic: "Auctions",
    prompt:
      "In a sealed-bid second-price auction the highest bidder wins and pays the second-highest bid. The item is worth $100 to you. What should you bid?",
    options: ["$100", "$50", "$90", "$120"],
    answer: 0,
    explain:
      "Bidding your true value is a dominant strategy. Your bid decides only whether you win, not what you pay. Bidding lower can only lose you auctions you wanted to win, and bidding higher can only win you auctions at a price above $100.",
  },
  {
    id: "first-price",
    level: 3,
    topic: "Auctions",
    prompt:
      "In a sealed-bid first-price auction you pay your own bid. There are two bidders, and each one's value is drawn independently and uniformly between $0 and $100. Yours is $80. What do you bid in the symmetric equilibrium?",
    options: ["$40", "$60", "$79", "$80"],
    answer: 0,
    explain:
      "With n bidders and uniform values, the equilibrium bid is (n − 1)/n of your value, so half with two bidders. Shading your bid trades a lower chance of winning for a larger profit when you do. On average the seller earns the same as in a second-price auction, which is the revenue equivalence theorem.",
  },
  {
    id: "cournot",
    level: 3,
    topic: "Oligopoly",
    prompt:
      "Two firms choose quantities at the same time. The market price is 120 − Q, where Q is total output, and each unit costs 30 to make. How much does each firm produce in the Cournot equilibrium?",
    options: ["30", "20", "45", "90"],
    answer: 0,
    explain:
      "Firm 1 maximises (120 − q1 − q2 − 30) × q1, which gives the best response q1 = (90 − q2)/2. By symmetry q = (90 − q)/2, so q = 30. Total output is 60 and the price is 60. That is more output than a monopoly (45) and less than perfect competition (90).",
  },
  {
    id: "bertrand",
    level: 2,
    topic: "Oligopoly",
    prompt:
      "Two firms sell an identical product that costs $10 a unit to make. They set prices at the same time, and customers buy from whichever is cheaper. What price results in equilibrium?",
    options: [
      "$10, equal to marginal cost",
      "The monopoly price, with the market split",
      "A little above $10, so each keeps a small margin",
      "There is no equilibrium",
    ],
    answer: 0,
    explain:
      "At any price above $10, either firm can undercut the other by a cent and take the whole market. That only stops at cost. Two firms are enough to produce the competitive price, which is the Bertrand paradox. Real markets escape it through capacity limits, product differences, or repeated interaction.",
  },
  {
    id: "grim",
    level: 3,
    topic: "Repeated games",
    prompt:
      "A prisoner's dilemma is repeated forever. Each round, mutual cooperation pays 3, mutual defection pays 1, and defecting on a cooperator pays 5. Both play grim trigger: cooperate until anyone defects, then defect forever. What is the smallest discount factor δ that sustains cooperation?",
    options: ["1/2", "1/4", "1/3", "2/3"],
    answer: 0,
    explain:
      "Cooperating forever is worth 3/(1 − δ). Defecting once is worth 5 now and then 1 forever, which is 5 + δ/(1 − δ). Cooperation holds when 3 ≥ 5(1 − δ) + δ, so δ ≥ 1/2. The future has to matter enough for the lost cooperation to outweigh the one-off gain.",
  },
  {
    id: "finite-pd",
    level: 2,
    topic: "Repeated games",
    prompt:
      "Two players play the prisoner's dilemma exactly 10 times, and both know it. What does the subgame-perfect equilibrium predict?",
    options: [
      "Both defect in every round",
      "Both cooperate until the last round, then defect",
      "Both cooperate in every round",
      "Tit for tat",
    ],
    answer: 0,
    explain:
      "In round 10 there is no future, so both defect. Knowing that, nothing in round 9 can affect round 10, so both defect there too, and the argument unravels back to round 1. People in experiments cooperate for most of the game anyway. A known end point is what breaks cooperation in theory.",
  },
  {
    id: "public-goods",
    level: 2,
    topic: "Public goods",
    prompt:
      "Four players each have 10 tokens. Whatever goes into a common pot is doubled and shared equally among all four. How much does a purely self-interested player put in?",
    options: ["0", "5", "10", "2.5"],
    answer: 0,
    explain:
      "Each token you contribute returns only half a token to you (doubled, then split four ways), so keeping it is always better. If everyone reasons this way, each ends with 10. If everyone contributed everything, each would end with 20. Climate agreements and open-source maintenance have this structure.",
  },
  {
    id: "shapley",
    level: 3,
    topic: "Cooperative games",
    prompt:
      "Alice alone can earn 10. Bob alone can earn 20. Together they earn 60. What is Alice's Shapley value?",
    options: ["25", "10", "20", "30"],
    answer: 0,
    explain:
      "Average Alice's marginal contribution over both orders of arrival. If she arrives first she adds 10. If she arrives second she adds 60 − 20 = 40. The average is 25, and Bob gets 35. Each receives their solo value plus half of the 30 they create by cooperating.",
  },
  {
    id: "saddle",
    level: 2,
    topic: "Zero-sum games",
    prompt:
      "In this zero-sum game the numbers are what Column pays Row. Row wants the number high and Column wants it low. What is the value of the game?",
    matrix: {
      rowPlayer: "Row",
      colPlayer: "Column",
      zeroSum: true,
      rows: ["R1", "R2", "R3"],
      cols: ["C1", "C2", "C3"],
      cells: [
        [3, 5, 4],
        [2, 6, 1],
        [1, 4, 7],
      ],
    },
    options: ["3", "1", "4", "6"],
    answer: 0,
    explain:
      "Row's worst cases are 3, 1 and 1, so R1 guarantees at least 3. Column's worst cases are 3, 6 and 7, so C1 guarantees paying at most 3. The two guarantees meet at the cell (R1, C1), a saddle point, so the value is 3 and neither player needs to mix.",
  },
  {
    id: "penalty",
    level: 3,
    topic: "Mixed strategies",
    prompt:
      "A penalty kick. The numbers are the kicker's chance of scoring, in percent. The kicker wants it high and the goalkeeper wants it low. How often does the kicker aim left in equilibrium?",
    matrix: {
      rowPlayer: "Kicker",
      colPlayer: "Goalkeeper",
      zeroSum: true,
      rows: ["Aim left", "Aim right"],
      cols: ["Dive left", "Dive right"],
      cells: [
        [50, 100],
        [100, 0],
      ],
    },
    options: ["2/3", "1/3", "1/2", "Always"],
    answer: 0,
    explain:
      "The kicker mixes so that the keeper is indifferent. Aiming left with probability p, the scoring chance is 50p + 100(1 − p) if the keeper dives left and 100p if the keeper dives right. These are equal at p = 2/3, and the kicker scores two times in three. The keeper also dives left 2/3 of the time.",
  },
  {
    id: "median-voter",
    level: 1,
    topic: "Hotelling and voting",
    prompt:
      "Voters are spread evenly along a line from 0 to 100 and vote for the nearer candidate. Two candidates care only about winning and choose positions at the same time. Where do they stand in equilibrium?",
    options: [
      "Both at 50",
      "At 25 and 75",
      "At 0 and 100",
      "At 33 and 67",
    ],
    answer: 0,
    explain:
      "From any other pair of positions, a candidate gains votes by moving toward the rival. Only when both sit on the median voter is there nothing to gain. The same logic explains why two ice-cream sellers end up side by side in the middle of the beach.",
  },
  {
    id: "pirates",
    level: 3,
    topic: "Backward induction",
    prompt:
      "Five pirates, A (most senior) to E, split 100 coins. The most senior proposes a split and all vote. With at least half the votes it passes. Otherwise the proposer is thrown overboard and the next pirate proposes. Each pirate wants first to survive, then as many coins as possible, and, if otherwise indifferent, to throw someone overboard. How many coins does A keep?",
    options: ["98", "97", "51", "20"],
    answer: 0,
    explain:
      "Work backwards. With two left, D takes everything, since D's own vote is half. With three, C buys E with 1 coin. With four, B buys D with 1 coin. So with five, A needs two more votes and buys the pirates who would get nothing under B: 1 coin to C and 1 to E. A keeps 98.",
  },
];
