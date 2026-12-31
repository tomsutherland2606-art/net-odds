# Net Odds · 1.0.3

Independent desktop Chrome extension for **Betfair Exchange** and **Oddschecker** only. All calculations run locally. It does not place, amend or cancel bets, contact APIs, transmit betting information, poll prices, or modify original odds/stakes.

## Install / update
1. Extract the ZIP.
2. Open `chrome://extensions` on desktop Chrome and enable Developer mode.
3. Use **Load unpacked** and select the `NetOdds` folder containing manifest.json. To update an unpacked installation, replace its files and click Reload, then refresh the website.
4. Choose Betfair or Oddschecker in the popup. Enable the Oddschecker overlay for authorised testing. The unpacked extension is not reviewed or distributed through the Chrome Web Store. Keep only one version enabled at a time.

## Betfair
- The cash-out display is left alone; unsupported sports overview pages and unfamiliar layouts are skipped.
- Original exchange odds remain visible beside estimates of effective isolated back or lay prices after commission. The mode switch is for hypothetical orders; bet slip/matched rows follow their actual side.
- Existing win-only grid, inline order and bet slip handling is retained.
- Each-way (EW) bets: in the standard editable slip, estimates for **If Win**, **If Placed**, and **If Unplaced** are added only when the displayed gross settlement values agree with the entered odds, EW stake, and visible terms. EW stakes are per leg.
- Matched EW rows with visible odds and stake receive an effective price label and an isolated win/place estimate (unplaced is shown only when positive, e.g. for a lay); rounded average odds can introduce rounding differences.
- Optional runner P&L supports both actual and potential EW scenarios. It remains off by default: enable only if Betfair's runner figures are gross. Positive displayed outcomes are adjusted, losses are unchanged. The compact summary omits non-positive unplaced values and uses NET labels without EST. The runner estimate is not a model of every possible multi-runner finishing combination.
- EW price labels reflect the effective win odds (back) or equivalent lay price, not a separate place quote; the settlement estimates are more informative. EW inline order layouts not shown in the reference screenshots are not supported for monetary estimates.
- Commission on actual exchange net market winnings can differ from isolated bet estimates when multiple positions exist. Confirm your own rate. Figures are not guaranteed payouts.

## Oddschecker
- Winner and Top 2 through Top 20 Finish racing markets.
- Win/Top-N book, overround, theoretical margin; normalised each-way place book on Winner markets only.
- Top-N books sum the implied decimal probabilities and divide by N, making 100% the fair baseline. Overround is book minus 100; theoretical margin is 100 × (1 − 100/book).
- Oddschecker normally displays net exchange prices; the exchange heading says so, and duplicate price labels are removed. If you have turned off its own commission settings, you can select Gross in the popup and enter your own rates to adjust the **book metrics** (original displayed prices are never changed).
- Incomplete fixed prices, or an unverified active runner count, produce a dash. Unsupported layouts/markets are skipped.

See [ODDSCHECKER.md](ODDSCHECKER.md) for definitions and [CHANGELOG.md](CHANGELOG.md) for changes. No direct Smarkets, Matchbook, Kalshi, Polymarket or other site integrations are included. The Matchbook column on Oddschecker is still treated as an exchange column.

## Testing and scope
Verified live Winner structure and arithmetic from the previous Oddschecker beta; Top 2 DOM structure and Betfair EW slip/matched DOM structure from user screenshots. Automated tests cover Top 2–20 arithmetic, simulated DOM updates and cleanup, EW back/lay math, and bet slip/runner DOM models. The developer confirmed the EW back matched-bet and runner summaries on a live Betfair market. Oddschecker Top 3–20 layouts, EW lay and multiple matched positions still need broader live validation. Treat the racing features as beta.

Use only for authorised purposes. Review applicable website terms before public distribution; permission from any site operator has not been established. No affiliation with Betfair or Oddschecker.
