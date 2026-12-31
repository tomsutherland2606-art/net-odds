# Oddschecker racing beta
Supported URL market suffixes: /winner and /top-2-finish through /top-20-finish.

## Calculations
- Winner book = 100 × sum of 1/decimal odds.
- Top-N normalised book = (100 × sum of 1/decimal odds) / N. A raw Top-N book is fair at N × 100%, so normalisation gives a 100% fair baseline.
- Overround = normalised book − 100.
- Theoretical margin = 100 × (1 − 100/normalised book), an equal-payout price metric, not realised bookmaker profit or exchange commission.
- On Winner grids only, normalised place book = 100 × sum of inverse EW place odds / common number of paid places. EW decimal place odds = 1 + (win decimal odds − 1) × the EW fraction. Top-N grids have no separate EW place calculation; those prices already represent place outcomes.

https://www.oddschecker.com/exchange-settings states that exchange prices include commission by default. The default source mode trusts those displayed prices and does not deduct commission again. Gross mode is available only for users who turned off the site's own commission adjustment; in that mode, estimated commission is applied to the exchange book metrics. The original prices remain visible, and the duplicate green annotations from 1.2.0 have been removed.

The extension uses the displayed grid's data-odig decimal price and data-bk bookmaker code. This supports the observed decimal and fractional presentation. It checks the active runner field using the displayed non-runner count; absent/inconsistent counts or missing prices produce an incomplete book, not misleading partial sums.

Only known desktop racing grid structure is supported. Win grid was verified live in 1.2.0 and Top 2 structure from user-provided HTML screenshot. Other Top 3–20 market layouts must be checked live; available prices vary by race. No API or interval is required.
