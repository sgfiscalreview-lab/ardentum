---
title: Research
heading: Two papers and three reproducible studies
menu: 2
description: Papers on Singapore's welfare schemes and on AI model efficiency, and three reproducible portfolio studies built on Ardentum.
---

Each piece asks whether something does what it promises for the people relying on it: a welfare scheme for the households it's meant to help, a lighter AI model for people without powerful computers, and an optimised portfolio for the investor who trusts it.

## Papers

### Comparing Singapore's welfare schemes

*Workfare, GST Vouchers and ComCare.* I built a Python model of how the three schemes work out their payouts, and tested it on 200,000 scenarios. The main finding is a trade-off between how easy a scheme is to get and how far its payout goes: Workfare is easy to access but covers less of what people need, and ComCare is the other way round.

<dl class="meta">
<dt>published:</dt><dd>OJSS, 2026</dd>
<dt>award:</dt><dd>CREST Gold, November 2026</dd>
<dt>read:</dt><dd>[link to the paper]</dd>
</dl>

### Does a lighter AI model run faster?

*Two AI models compared in PyTorch, as their inputs grow.* I built a framework in PyTorch to compare two AI models on larger and larger inputs. The model that needed less computation was not always faster, and did not always learn better: computational complexity, how well a model uses its hardware and how easily it trains all matter for AI that scales and stays accessible.

<dl class="meta">
<dt>published:</dt><dd>Global Confluence Review Journal, 2026</dd>
<dt>read:</dt><dd>[link to the paper]</dd>
</dl>

## Ardentum Research Notes

Three empirical studies built on Ardentum's engine and free public data. Each one is reproducible: a single script downloads the data, runs every calculation and writes every table and figure, and a GitHub workflow reruns it when the study code changes.

<dl class="meta">
<dt>series:</dt><dd>Ardentum Research Notes, No. 1 to 3</dd>
<dt>published:</dt><dd>November 2026</dd>
<dt>author:</dt><dd>Atharv Gupta</dd>
<dt>code:</dt><dd><a href="https://github.com/clumstantine/ardentum/tree/main/research">github.com/clumstantine/ardentum</a></dd>
</dl>

### Optimal versus naive diversification revisited

*US industry portfolios since 1970.* Does any optimised portfolio beat simply splitting money equally? A walk-forward test of five optimised strategies against 1/N on 12 US industries, including the two decades since the original study.

No optimised strategy has a Sharpe ratio significantly different from 1/N at the 5% level, in any of four specifications. Minimum-variance portfolios earn modestly higher Sharpe ratios, with smaller drawdowns. The original result has survived two further decades of data.

<dl class="meta">
<dt>note:</dt><dd>No. 1</dd>
<dt>read:</dt><dd><a href="https://ardentum-frontend.pages.dev/research/studies/one-over-n">online</a></dd>
</dl>

### Should a European investor hedge the dollar?

*Currency risk in US equities, 1999 to present.* For euro and sterling investors in US shares, full currency hedging barely lowers risk, because the dollar tends to rise when shares fall. Evidence from 13 US equity portfolios and four crises, including one in which the dollar fell.

<dl class="meta">
<dt>note:</dt><dd>No. 2</dd>
<dt>read:</dt><dd><a href="https://ardentum-frontend.pages.dev/research/studies/currency-hedging">online</a></dd>
</dl>

### The optimiser's promise

*In-sample and out-of-sample Sharpe ratios of mean-variance portfolios.* Maximum-Sharpe portfolios promise far more than they deliver. The study measures the gap at every year end since 1969, and how much shrinkage estimators close it.

<dl class="meta">
<dt>note:</dt><dd>No. 3</dd>
<dt>read:</dt><dd><a href="https://ardentum-frontend.pages.dev/research/studies/promised-versus-realised">online</a></dd>
</dl>
