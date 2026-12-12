---
title: Ardentum
heading: A portfolio lab that explains its own maths
menu: 1
description: Ardentum is a free, open-source web platform for building, optimising, simulating and backtesting investment portfolios, with the maths behind every result.
---

Ardentum is a free web platform for building, optimising, simulating and backtesting investment portfolios. Every result comes with the mathematics, the assumptions and the limitations behind it, so you can see why a portfolio looks the way it does and how far to trust it.

It began as an ESG model that only ran on my own computer. I turned it into a full platform with a web app, and I'm now having the model validated through industry testing. [why you started Ardentum, in a sentence or two]

<dl class="meta">
<dt>try it:</dt><dd><a href="https://ardentum-frontend.pages.dev">ardentum-frontend.pages.dev</a></dd>
<dt>code:</dt><dd><a href="https://github.com/clumstantine/ardentum">github.com/clumstantine/ardentum</a>, MIT licence</dd>
<dt>built with:</dt><dd>Python, FastAPI, Next.js, TypeScript, PostgreSQL</dd>
</dl>

## What it does

- **Optimises** for minimum volatility, the maximum Sharpe ratio, a target return, minimum CVaR or equal risk contributions, within limits on positions, sectors and ESG scores. Every solution is checked against every constraint.
- **Simulates** the future with Monte Carlo, including contributions, withdrawals and the chance of running out of money.
- **Backtests** walk-forward, with no look-ahead and with transaction costs.
- **Replays** seven crashes since 1929, and measures exposure to the Fama-French factors.
- **Teaches**, with methodology pages that show every formula, a glossary, a guided tour and a [45-minute classroom lesson](https://ardentum-frontend.pages.dev/classroom) with a printable worksheet. With an Indian NGO, I've used it to teach underserved students about investing, with worksheets for their classrooms.

It runs on free public data: US industry returns since 1926 from the Kenneth R. French Data Library, ECB exchange rates and open ESG scores from WikiRate.

<div class="shots">
<img src="images/ardentum-frontier.png" alt="Ardentum's efficient frontier page" width="1592" height="1374" loading="lazy">
<img src="images/ardentum-optimise.png" alt="Ardentum's optimisation page: a maximum-Sharpe portfolio with its expected return, its risk and a warning about estimation error" width="1592" height="1928" loading="lazy">
</div>

## How it's checked

Every financial calculation is tested against an independent answer: a closed-form solution, SciPy, scikit-learn, PyPortfolioOpt, a brute-force search, statsmodels or the KKT optimality conditions. Backtests are tested for look-ahead: changing any future return must not change a past decision. When a result is undefined, Ardentum says why instead of showing a number. There are 650+ automated tests, and 42 live checks run every day.

## What I learned

[what building Ardentum taught you, in a short paragraph]
