/* Display-only estimates for actual order side, independent of market mode. */
(() => {
  "use strict";
  const math = globalThis.NetOddsMath;
  const ROW = 'betslip-editable-bet,betslip-bet';
  const ATTR = 'data-netodds-slip';
  const PNL = 'data-netodds-pnl';
  const INLINE = '.mod-inline-betting';
  const INLINE_ATTR = 'data-netodds-inline';
  const INLINE_HOST = 'data-netodds-inline-host';
  const INLINE_ROW = 'data-netodds-inline-row';
  const inlineRows = new Map();
  let options = math.defaults;
  const marked = new Map();
  function annotate(next, node, attr, text) {
    if (!node || !text) return;
    if (node.getAttribute(attr) !== text) node.setAttribute(attr, text);
    next.set(node, attr);
  }
  function getSide(row) {
    const evidence = new Set();
    const nodes = [row, ...row.querySelectorAll('section')];
    const enclosing = row.parentElement?.closest('section');
    const potential = row.closest('betslip-potential-bet,betslip-unmatched-bet');
    if (enclosing) nodes.push(enclosing);
    if (potential) nodes.push(potential);
    // Inspect explicit rendered structural side markers only. Skip unknowns.
    for (const node of nodes) {
      const tokens = String(node.className || '').toLowerCase().split(/\s+/);
      for (const side of ['back','lay']) {
        if (tokens.some(t => t === side || t.endsWith('--' + side) || t === 'betslip-' + side || t.endsWith('-' + side) && t.includes('betslip'))) evidence.add(side);
        for (const name of ['side','data-side','bet-type','data-bet-type','ng-repeat']) {
          const value = (node.getAttribute(name) || '').toLowerCase();
          if (value === side || new RegExp('(?:^|[^a-z])(?:matched|unmatched|current|new)?'+side+'(?:betsside|bets|betside|side)(?:[^a-z]|$)').test(value)) evidence.add(side);
        }
      }
    }
    if (evidence.size === 1) return [...evidence][0];
    return null;
  }
  function labelFor(odds, side) {
    const net = math.adjust(odds, options.commission, side);
    return net === null ? null : (options.showLabels ? (side === 'lay' ? 'NET LAY ' : 'NET BACK ') : '') + math.formatOdds(net);
  }
  // Lay gross amount is liability, not winnings. Always label the net win
  // even in compact mode so the two distinct quantities cannot be confused.
  function winLabelFor(net, currency, side) {
    return (side === 'lay' || options.showLabels ? 'NET WIN ' : '') + math.formatMoney(net,currency);
  }
  function addProfit(next, target, odds, side, stake, gross, averaged = false) {
    if (!target || !gross || !stake || !gross.currency || stake.amount <= 0 || gross.amount < 0) return;
    if (stake.currency && stake.currency !== gross.currency) return;
    // Validate that the displayed value agrees with gross back profit or lay
    // liability. If not, do not guess whether the stake/amount is already net.
    const expected = stake.amount * (odds - 1);
    const difference = Math.abs(gross.amount - expected);
    if (difference > .021 && (!averaged || difference > stake.amount * .005 + .011)) return;
    // A displayed average is rounded; derive back winnings from the actual
    // displayed gross amount when the discrepancy is explained by rounding.
    const net = averaged && difference > .021 && side === 'back'
      ? gross.amount * (1-options.commission/100)
      : math.netProfit(odds, stake.amount, options.commission, side);
    if (net === null) return;
    annotate(next,target,ATTR,winLabelFor(net,gross.currency,side));
  }
  function editable(next,row,side) {
    const input = row.querySelector('input.betslip-price-ladder__input');
    if (!input || input.closest('.ng-invalid') === input) return;
    const odds = math.readPrice(input.value);
    if (odds === null) return;
    const host = input.closest('betslip-price-ladder') || input.closest('.betslip-price-ladder');
    annotate(next,host,ATTR,labelFor(odds,side));
    const amountNode = row.querySelector('[ng-bind="$ctrl.liabilityValue"]');
    const gross = math.readMoney(amountNode?.textContent || '');
    // The inspected editable bet includes an odds field and a separate
    // stake field. Only use the stake when there is one unambiguous candidate.
    const candidates = [...row.querySelectorAll('input')].filter(el =>
      el !== input && ['text','number','tel'].includes(el.type) && !el.classList.contains('ng-invalid') && math.readMoney(el.value,false));
    if (candidates.length === 1) addProfit(next,amountNode,odds,side,math.readMoney(candidates[0].value,false),gross);
  }
  function inlineSide(panel, message) {
    // The inline order button identifies the actual side with its gross label.
    if (message) return message[1].toLowerCase() === 'profit' ? 'back' : 'lay';
    // Before a stake is entered, use only a uniquely selected order in the
    // same market table. Do not infer the side from the global market setting.
    const table = panel.closest('table');
    if (!table || table.querySelectorAll(INLINE).length !== 1) return null;
    const pressed = [...table.querySelectorAll('button.back[is-pressed="true"],button.lay[is-pressed="true"]')];
    if (pressed.length !== 1) return null;
    const back = pressed[0].classList.contains('back'), lay = pressed[0].classList.contains('lay');
    return back === lay ? null : back ? 'back' : 'lay';
  }
  // Find the shared container where both entry fields precede the action.
  // Insert a non-interactive row between the original fields and buttons.
  function inlineAnchor(panel,price,stake,action) {
    if (!stake || !action) return null;
    for (let host=price.parentElement; host && panel.contains(host); host=host.parentElement) {
      if (!host.contains(stake) || !host.contains(action)) continue;
      const branch = node => {
        while (node && node.parentElement !== host) node=node.parentElement;
        return node;
      };
      const p=branch(price), s=branch(stake), a=branch(action);
      const children=[...host.children].filter(el=>!el.hasAttribute(INLINE_ROW));
      const last=Math.max(children.indexOf(p),children.indexOf(s));
      const actionIndex=children.indexOf(a);
      if (!p || !s || !a || last<0 || actionIndex<=last || host.matches('button,input,label,table,tbody,tr,select')) return null;
      return {host, before:children[last+1]};
    }
    return null;
  }
  function showInlineRow(next,active,panel,anchor,oddsLabel,winLabel) {
    let entry=inlineRows.get(panel);
    if (!entry) {
      const row=document.createElement('div');
      row.setAttribute(INLINE_ROW,'');
      const odds=document.createElement('span'), win=document.createElement('span');
      row.append(odds,win);
      entry={row,odds,win};inlineRows.set(panel,entry);
    }
    const {row,odds,win}=entry;
    if (odds.textContent!==oddsLabel) odds.textContent=oddsLabel;
    if (win.textContent!==(winLabel||'')) win.textContent=winLabel||'';
    if (row.parentElement!==anchor.host || row.nextElementSibling!==anchor.before) anchor.host.insertBefore(row,anchor.before);
    annotate(next,anchor.host,INLINE_HOST,'true');
    active.add(panel);
  }
  function inlineOrder(next,active,panel) {
    const inputs = [...panel.querySelectorAll('input.price-input')];
    if (inputs.length !== 1 || inputs[0].disabled || inputs[0].classList.contains('ng-invalid')) return;
    const odds = math.readPrice(inputs[0].value);
    if (odds === null) return;
    const amounts = [...panel.querySelectorAll('button.place-bet span.place-bet-profit')];
    if (amounts.length > 1) return;
    const message = (amounts[0]?.textContent || '').trim().match(/^(Profit|Liability)(?:\s+(.+))?$/i);
    const side = inlineSide(panel,message);
    if (!side) return;
    let label = labelFor(odds,side);
    if (!label) return;
    const stakes = [...panel.querySelectorAll('input.size-input')];
    let winLabel = null;
    const gross = math.readMoney(message?.[2] || '');
    if (stakes.length === 1 && !stakes[0].classList.contains('ng-invalid') && gross) {
      const stake = math.readMoney(stakes[0].value,false);
      // A lay panel can also use payout/liability input modes. Only show a
      // monetary estimate when the displayed gross agrees with ordinary stake.
      if (stake && stake.amount > 0 && gross.amount >= 0 &&
          (!stake.currency || stake.currency === gross.currency) &&
          Math.abs(gross.amount - stake.amount * (odds-1)) <= .021) {
        const net = math.netProfit(odds,stake.amount,options.commission,side);
        if (net !== null) winLabel = winLabelFor(net,gross.currency,side);
      }
    }
    const actions = [...panel.querySelectorAll('button.place-bet')];
    const anchor = stakes.length===1 && actions.length===1
      ? inlineAnchor(panel,inputs[0],stakes[0],actions[0]) : null;
    if (anchor) showInlineRow(next,active,panel,anchor,label,winLabel);
    else annotate(next,panel,INLINE_ATTR,[label,winLabel].filter(Boolean).join('  ·  '));
  }
  function averageOddsEnabled() {
    // Known UI label; no interaction with Betfair controls.
    for (const label of document.querySelectorAll('label')) {
      if (label.textContent.trim().toLowerCase() !== 'average odds') continue;
      const control = label.control || label.querySelector('input[type="checkbox"]');
      if (control?.type === 'checkbox' && control.checked) return true;
    }
    for (const control of document.querySelectorAll('input[type="checkbox"][ng-model]')) {
      if (/averageodds/i.test(control.getAttribute('ng-model') || '') && control.checked) return true;
    }
    return false;
  }
  function matched(next,row,side,averaged) {
    const list = row.querySelector('.betslip-bet__runner-details');
    if (!list) return;
    const cells = [...list.querySelectorAll(':scope > .betslip-bet__runner-detail')];
    if (cells.length < 3) return;
    const odds = math.readPrice(cells[0].textContent);
    const stake = math.readMoney(cells[1].textContent);
    const gross = math.readMoney(cells[2].textContent);
    // Strict structure prevents annotating a MatchMe, SP or other column.
    if (odds === null || !stake || !gross) return;
    annotate(next,cells[0],ATTR,labelFor(odds,side));
    addProfit(next,cells[2],odds,side,stake,gross,averaged);
  }
  function render() {
    const next = new Map();
    const activeInline = new Set();
    if (options.enabled && options.showBetslip) {
      for (const panel of document.querySelectorAll(INLINE)) inlineOrder(next,activeInline,panel);
      const averaged = averageOddsEnabled();
      for (const row of document.querySelectorAll(ROW)) {
        const side = getSide(row);
        if (!side) continue;
        if (row.matches('betslip-editable-bet')) editable(next,row,side);
        else matched(next,row,side,averaged);
      }
    }
    // This is deliberately opt-in; Betfair may already show commission-net P&L.
    if (options.enabled && options.showRunnerPnl) {
      for (const el of document.querySelectorAll('runner-pnl[type="actual"] .actual-pnl .pnl-value.positive')) {
        const gross = math.readMoney(el.textContent);
        if (!gross || gross.amount <= 0) continue;
        annotate(next,el,PNL,(options.showLabels ? 'NET PROFIT ' : '')+math.formatMoney(gross.amount*(1-options.commission/100),gross.currency));
      }
    }
    for (const [panel,entry] of inlineRows) {
      if (!activeInline.has(panel)) { entry.row.remove(); inlineRows.delete(panel); }
    }
    for (const [node,attr] of marked) if (next.get(node)!==attr) node.removeAttribute(attr);
    marked.clear(); for (const [node,attr] of next) marked.set(node,attr);
  }
  const observer = new MutationObserver(render);
  observer.observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','side','data-side','bet-type','data-bet-type','ng-repeat','value','disabled','is-pressed']});
  // Input property edits are not DOM attribute mutations.
  function updateFromInput(event) {
    if (event.target instanceof Element && (event.target.closest(ROW) || event.target.closest(INLINE) || event.target.matches('input[type="checkbox"]'))) {
      render();
      requestAnimationFrame(render);
    }
  }
  for (const name of ['input','change','click','keyup']) document.addEventListener(name,updateFromInput,true);
  chrome.storage.local.get(math.defaults).then(raw=>{ options=math.settings(raw);render(); }).catch(()=>render());
  chrome.storage.onChanged.addListener((changes,area)=>{
    if (area!=='local') return;
    const next={...options};
    for (const key of Object.keys(math.defaults)) if (changes[key]) next[key]=changes[key].newValue??math.defaults[key];
    options=math.settings(next);render();
  });
})();
