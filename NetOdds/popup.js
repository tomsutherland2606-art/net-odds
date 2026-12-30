(async () => {
  "use strict";
  const math = globalThis.NetOddsMath;
  const $ = id => document.getElementById(id);
  const enabled = $('enabled'), commission = $('commission'), showLay = $('showLay');
  const showBetslip = $('showBetslip'), showRunnerPnl = $('showRunnerPnl'), showLabels = $('showLabels');
  const presets = [...document.querySelectorAll('[data-rate]')];
  const modes = [...document.querySelectorAll('[name=priceMode]')];
  let current = math.defaults;
  let saveId = 0;
  function preview(rate, mode) {
    $('back').textContent = math.formatOdds(math.adjust(3, rate, mode));
    $('back-label').textContent = mode === 'lay' ? 'Blue · net lay' : 'Blue · net back';
    $('lay').textContent = math.formatOdds(math.adjust(3, rate, mode));
    $('lay-label').textContent = mode === 'lay' ? 'Pink · net lay' : 'Pink · net back';
    $('mode-note').textContent = mode === 'lay' ? 'Effective lay odds if your order matches at the displayed price.' : 'Estimated back return if your order matches at the displayed price.';
    for (const btn of presets) btn.setAttribute('aria-pressed', String(Number(btn.dataset.rate) === rate));
  }
  function setUI() {
    enabled.checked = current.enabled; commission.value = current.commission; showLay.checked = current.showLay;
    showBetslip.checked = current.showBetslip; showRunnerPnl.checked = current.showRunnerPnl; showLabels.checked = current.showLabels;
    for (const radio of modes) radio.checked = radio.value === current.priceMode;
    preview(current.commission, current.priceMode);
  }
  async function save() {
    const rate = commission.valueAsNumber;
    if (!Number.isFinite(rate) || rate < 0 || rate > 20) {
      $('status').textContent = 'Enter a commission from 0 to 20%.';
      return;
    }
    const id = ++saveId;
    current = {enabled: enabled.checked, commission: rate, showLay: showLay.checked, showBetslip: showBetslip.checked, showRunnerPnl: showRunnerPnl.checked, showLabels: showLabels.checked, priceMode: modes.find(radio => radio.checked)?.value || 'back'};
    preview(rate, current.priceMode); $('status').textContent = 'Saving…';
    try {
      await chrome.storage.local.set(current);
      if (id === saveId) $('status').textContent = 'Saved · updates automatically';
    } catch {
      if (id === saveId) $('status').textContent = 'Could not save. Try again.';
    }
  }
  try { current = math.settings(await chrome.storage.local.get(math.defaults)); }
  catch { $('status').textContent = 'Could not load saved settings.'; }
  setUI();
  enabled.addEventListener('change', save);
  showLay.addEventListener('change', save);
  showBetslip.addEventListener('change', save);
  showRunnerPnl.addEventListener('change', save);
  showLabels.addEventListener('change', save);
  commission.addEventListener('input', save);
  for (const radio of modes) radio.addEventListener('change', save);
  for (const btn of presets) btn.addEventListener('click', () => { commission.value = btn.dataset.rate; save(); });
})();
