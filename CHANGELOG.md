# Changelog

## 1.0.3 — 2026-12-31
- Adds Oddschecker racing Winner and Top 2–20 Finish book percentages, overround and theoretical margin, with each-way place book metrics for Winner markets.
- Adds Betfair each-way editable slip, matched-bet and optional runner net P&L estimates, retaining original figures and removing redundant unplaced losses from compact summaries.
- Updates the site selector and retains existing win-market and commission settings. No other site integrations are enabled.
- The two sites' racing enhancements are beta; all automated tests pass and the developer confirmed the live Betfair matched and runner display.

## 1.0.2 — 2026-12-30
- Always label lay net winnings as NET WIN in supported editable, matched and inline bet displays, even when optional text labels are disabled.
- Distinguishes net winnings from the original liability, which remains unchanged.
- Back labels, commission formulas and market price calculation modes remain unchanged.

## 1.0.1 — 2026-12-30
- Added commission-adjusted odds and validated net win estimates to supported inline secondary-market order panels.
- Positioned both estimates directly below the original odds and stake fields, with a safe fallback for unfamiliar layouts.
- Respects the existing commission settings, actual back/lay order side, bet slip and text-label toggles.
- Original prices, stakes, liability and action controls remain unchanged.
- First non-beta release; consolidates the inline-panel development iterations.

## 1.0.0 beta — 2026-12-30
- Release candidate based on version 0.8.
- Corrected quick-select commission rates to 2%, 6% and 9% as shown in the current Betfair rewards screen; custom rates retained.
- Added extension toolbar and management-page icons.
- Market and bet slip labels toggle between full text and compact highlighted values.
- Added a guarded average-odds matched-back profit calculation, using gross displayed profit if the visible average-odds setting is selected and the difference is consistent with rounded odds. Requires live validation.
- Cash-out commission calculations are expressly excluded.
- Added installation, calculation and privacy documentation.
