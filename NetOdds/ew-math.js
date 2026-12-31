/* Isolated Betfair each-way settlement estimates. Both legs in the EW market,
   with commission on the combined positive outcome rather than each leg. */
(()=>{
  "use strict";
  const unicode={"½":"1/2","⅓":"1/3","⅔":"2/3","¼":"1/4","¾":"3/4","⅕":"1/5","⅖":"2/5","⅗":"3/5","⅘":"4/5","⅙":"1/6","⅚":"5/6","⅛":"1/8","⅜":"3/8","⅝":"5/8","⅞":"7/8"};
  function parseTerms(text){
    const normal=String(text||"").replace(/[½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞]/g,c=>unicode[c]);
    // Restrict detection to explicit visible EW terms/market label.
    const found=[...normal.matchAll(/\bEW\s+(?:Terms\s*:|Market\s*[-–—:]?)\s*(\d+)\s*[\/⁄]\s*(\d+)\s*(?:odds)?\s*,?\s*(\d+)\s+places?\b/gi)];
    if(!found.length)return null;
    const parsed=found.map(m=>({fraction:Number(m[1])/Number(m[2]),places:Number(m[3])}));
    const t=parsed[0];
    if(!Number.isFinite(t.fraction)||t.fraction<=0||t.fraction>1||!Number.isInteger(t.places)||t.places<1||parsed.some(p=>p.fraction!==t.fraction||p.places!==t.places))return null;
    return t;
  }
  function gross(odds,stake,fraction,side){
    if(!Number.isFinite(odds)||odds<=1||!Number.isFinite(stake)||stake<=0||!Number.isFinite(fraction)||fraction<=0||fraction>1||!["back","lay"].includes(side))return null;
    const p=stake*(odds-1)*fraction,w=stake*(odds-1),sign=side==="back"?1:-1;
    return {win:sign*(w+p),place:sign*(p-stake),unplaced:sign*(-2*stake)};
  }
  function netAmount(gross,rate){
    return Number.isFinite(gross)&&Number.isFinite(rate)&&rate>=0&&rate<=20?(gross>0?gross*(1-rate/100):gross):null;
  }
  function net(grossValues,rate){
    if(!grossValues)return null;
    const v=Object.fromEntries(["win","place","unplaced"].map(k=>[k,netAmount(grossValues[k],rate)]));
    return Object.values(v).some(x=>x===null)?null:v;
  }
  globalThis.NetOddsEW=Object.freeze({parseTerms,gross,netAmount,net});
})();
