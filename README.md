# Net Odds · 1.0.2

Net Odds is an independent, local-only desktop Chrome extension that displays estimated commission-adjusted decimal odds beside the original prices on supported Betfair Exchange market pages. It does not place, amend, cancel or automate bets, and it is not affiliated with Betfair.

## Development installation

Only install unpacked extensions from code you trust and have reviewed. Chrome describes this as a development workflow; Net Odds is not distributed or reviewed through the Chrome Web Store.

1. Extract the release archive, or clone/download the repository.
2. Open `chrome://extensions` in desktop Chrome.
3. Enable Developer mode and choose Load unpacked.
4. Select the `NetOdds` directory containing `manifest.json`.
5. Open the extension settings, set your actual commission rate and refresh a supported Exchange market.

Keep the original extension directory to update locally; replace its files with the next trusted version, then reload the extension and the Exchange page. Updates are manual.

## What it displays

- Original prices and liquidity stay visible beside a highlighted net price.
- The market order-mode toggle applies across all displayed quotes; a hypothetical resting order may never match.
- The bet slip and supported inline secondary-market order panels use the actual side of the bet, independent of the market toggle. Inline estimates are displayed in a two-column row beneath the odds and stake fields where the layout permits, with a panel-level fallback for unfamiliar layouts. Inline monetary estimates appear only when the displayed gross profit or liability agrees with the entered stake and odds.
- Labels can be hidden for a compact view. Lay net winnings always retain the NET WIN label, to distinguish them from the original liability. The liability itself is not changed. Adjusted odds use up to two decimals.
- The preset rates are 2%, 6% and 9%; other rates are configurable. Confirm your personal rate.
- Optional net runner profit assumes Betfair displays gross figures. It is OFF by default.
- The cash-out display is deliberately left alone.
- Sports overview pages and unrecognised layouts are not supported.

## Calculations

Let O be decimal odds and c be the commission fraction.

- Back equivalent: 1 + (O − 1)(1 − c)
- Lay equivalent: 1 + (O − 1)/(1 − c)

These are isolated-bet estimates, not exchange prices or guarantees. Actual commission is charged on net market winnings, which can differ from isolated-bet estimates when multiple positions exist. The displayed net odds are not order prices on the exchange tick ladder. Confirm that original figures are gross before using net estimates.

## Privacy and limitations

See [PRIVACY.md](PRIVACY.md). No account credentials, APIs, analytics, remote code or network requests are used by the extension. Preferences are saved locally in Chrome.

Tested on individual Betfair market screens, including inline back-order display. Matched lay orders and additional layouts require broader live validation. This release is provided as-is without guarantees. If the extension changes or obscures any original figure, turn it off.

Betfair's terms and applicable distribution rules must be observed. Public distribution is not confirmation of permission from Betfair or Google. Users must comply with their applicable age and gambling laws.

## Version history

See [CHANGELOG.md](CHANGELOG.md).
