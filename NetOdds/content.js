(() => {
  "use strict";
  const math = globalThis.NetOddsMath;
  // Betfair desktop Exchange: the first direct label is the displayed odds;
  // the second label is available liquidity. Keep fallback selectors for other layouts.
  const BACK = '.bet-back,.back-button,.bet-button-back,.back-price,button.back,[data-side="back"],[data-bet-type="back"],[data-bet-type="BACK"]';
  const LAY = '.bet-lay,.lay-button,.bet-button-lay,.lay-price,button.lay,[data-side="lay"],[data-bet-type="lay"],[data-bet-type="LAY"]';
  const SIDE = BACK + ',' + LAY;
  const PRICE = 'td.bet-buttons ours-price-button > button.back > label:first-of-type,td.bet-buttons ours-price-button > button.lay > label:first-of-type,.bet-button-price,.bet-price,.odds-price,.back-price,.lay-price,[data-testid="bet-button-price"],[data-testid="odds-price"],[data-role="odds"],.price';
  const EXCLUDE = '.mod-inline-betting,.betslip,.bet-slip,[data-testid="bet-slip"],[data-testid="betslip"],input,textarea,betslip-editable-bet,betslip-bet';
  const ATTR = 'data-netodds-estimate';
  const BOXATTR = 'data-netodds-cell';
  let options = math.defaults;
  const marked = new Set();
  const boxes = new Set();
  function clear() {
    for (const node of marked) node.removeAttribute(ATTR);
    for (const node of boxes) node.removeAttribute(BOXATTR);
    marked.clear(); boxes.clear();
  }
  function sideOf(container) {
    const back = container.matches(BACK), lay = container.matches(LAY);
    return back === lay ? null : back ? "back" : "lay";
  }
  function render() {
    if (!options.enabled) { clear(); return; }
    const next = new Set(), nextBoxes = new Set();
    for (const node of document.querySelectorAll(PRICE)) {
      const container = node.closest(SIDE);
      if (!container || node.closest(EXCLUDE)) continue;
      if (container.matches('[is-sp="true"], [disabled]') || container.closest('[bet-is-sp="true"]')) continue;
      const side = sideOf(container);
      if (!side || (side === 'lay' && !options.showLay)) continue;
      // Prefer a leaf price node if nested candidates match.
      if (node.querySelector(PRICE)) continue;
      const price = math.readPrice(node.textContent);
      if (price === null) continue;
      const mode = math.quoteMode(side, options);
      const net = math.adjust(price, options.commission, mode);
      if (net === null) continue;
      const label = (options.showLabels ? (mode === 'lay' ? 'NET LAY ' : 'NET BACK ') : '') + math.formatOdds(net);
      if (node.getAttribute(ATTR) !== label) node.setAttribute(ATTR, label);
      next.add(node);
      const button = node.closest('button,[role="button"]') || container;
      if (button && button !== node) {
        if (!button.hasAttribute(BOXATTR)) button.setAttribute(BOXATTR, '');
        nextBoxes.add(button);
      }
    }
    for (const node of marked) if (!next.has(node)) node.removeAttribute(ATTR);
    for (const node of boxes) if (!nextBoxes.has(node)) node.removeAttribute(BOXATTR);
    marked.clear(); for (const node of next) marked.add(node);
    boxes.clear(); for (const node of nextBoxes) boxes.add(node);
  }
  // The observer runs in the microtask checkpoint before the next paint.
  // No timers, external requests, or network polling. Attribute filter avoids
  // reacting to our own labels and avoids looping on extension changes.
  const observer = new MutationObserver(render);
  observer.observe(document.documentElement, {
    subtree:true, childList:true, characterData:true, attributes:true,
    attributeFilter:['class','data-side','data-bet-type','data-role','data-testid','disabled','is-sp','bet-is-sp']
  });
  chrome.storage.local.get(math.defaults).then(raw => {
    options = math.settings(raw); render();
  }).catch(() => render());
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local') return;
    const next = {...options};
    for (const key of Object.keys(math.defaults)) if (changes[key]) next[key] = changes[key].newValue ?? math.defaults[key];
    options = math.settings(next); render();
  });
})();
