/* Pure pricing functions. No network or account access. */
(() => {
  "use strict";
  const defaults = Object.freeze({ enabled: true, commission: 2, showLay: true, priceMode: "back", showBetslip: true, showRunnerPnl: false, showLabels: true });
  function settings(raw = {}) {
    const rate = Number(raw.commission);
    return {
      enabled: raw.enabled !== false,
      commission: raw.commission !== null && raw.commission !== "" && Number.isFinite(rate) && rate >= 0 && rate <= 20 ? rate : defaults.commission,
      showLay: raw.showLay !== false,
      priceMode: raw.priceMode === "lay" ? "lay" : "back",
      showBetslip: raw.showBetslip !== false,
      showRunnerPnl: raw.showRunnerPnl === true,
      showLabels: raw.showLabels !== false
    };
  }
  function readPrice(text) {
    const normalized = String(text).trim();
    if (!/^\d{1,4}(?:\.\d{1,3})?$/.test(normalized)) return null;
    const odds = Number(normalized);
    return odds >= 1.01 && odds <= 1000 ? odds : null;
  }
  function adjust(odds, percent, side) {
    const c = percent / 100;
    if (!Number.isFinite(odds) || odds < 1.01 || odds > 1000 || !Number.isFinite(c) || c < 0 || c > .2) return null;
    if (side === "back") return 1 + (odds - 1) * (1 - c);
    if (side === "lay") return 1 + (odds - 1) / (1 - c);
    return null;
  }
  function quoteMode(side, options) {
    return options.priceMode === "lay" ? "lay" : "back";
  }
  function formatOdds(value) {
    return Number.isFinite(value) ? String(Number(value.toFixed(2))) : "";
  }
  function readMoney(value, requireCurrency = true) {
    const match = String(value).trim().match(/^([+-]?)([£$€])?([+-]?)(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d{1,2}))?$/);
    if (!match || (requireCurrency && !match[2]) || (match[1] && match[3])) return null;
    const amount = Number((match[1] || match[3]) + match[4].replaceAll(',', '') + (match[5] ? '.' + match[5] : ''));
    return Number.isFinite(amount) ? { amount, currency: match[2] || '' } : null;
  }
  function netProfit(odds, stake, commission, side) {
    if (!Number.isFinite(stake) || stake < 0 || adjust(odds, commission, side) === null) return null;
    return stake * (side === 'back' ? odds - 1 : 1) * (1 - commission / 100);
  }
  function formatMoney(amount, currency) {
    return (amount < 0 ? '-' : '') + currency + Math.abs(amount).toFixed(2);
  }
  globalThis.NetOddsMath = Object.freeze({ defaults, settings, readPrice, adjust, quoteMode, formatOdds, readMoney, netProfit, formatMoney });
})();
