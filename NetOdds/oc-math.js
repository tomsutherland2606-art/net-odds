/* Oddschecker full-book arithmetic; no API or network traffic. */
(() => {
  "use strict";
  const defaults=Object.freeze({enabled:false,showBook:true,showOverround:true,showMargin:true,showPlace:true,source:"site",betfair:2,matchbook:2});
  const rate=(n,d)=>typeof n==="number"&&Number.isFinite(n)&&n>=0&&n<=20?n:d;
  function config(raw={}) {
    raw=raw||{};
    return {...defaults,enabled:raw.enabled===true,showBook:raw.showBook!==false,showOverround:raw.showOverround!==false,
      showMargin:raw.showMargin!==false,showPlace:raw.showPlace!==false,
      source:raw.source==="gross"?"gross":"site",betfair:rate(raw.betfair,2),matchbook:rate(raw.matchbook,2)};
  }
  function decimal(value,siteQuote) {
    // data-odig is the site's decimal equivalent in either odds format.
    if (/^(?:SP|N\/?A|NR|SUSPENDED|SCRATCHED|WITHDRAWN|[-–—]+)$/i.test(String(siteQuote||"").trim())) return null;
    const s=String(value??"").trim();
    if(!/^\d+(?:\.\d+)?$/.test(s)) return null;
    const n=Number(s);
    return Number.isFinite(n)&&n>1&&n<=1000000?n:null;
  }
  function net(odds,code,s,exchange) {
    if(odds===null)return null;
    if(!exchange||s.source!=="gross")return odds;
    const c=code==="BF"?s.betfair:code==="MA"?s.matchbook:null;
    return c===null?null:1+(odds-1)*(1-c/100);
  }
  function marketPlaces(path) {
    const m=String(path).match(/^\/horse-racing\/.+\/(winner|top-([2-9]|1[0-9]|20)-finish)\/?$/);
    return m?(m[2]?Number(m[2]):1):null;
  }
  function book(prices,places=1) {
    if(!Number.isInteger(places)||places<1||places>=prices.length||prices.some(x=>!Number.isFinite(x)||x<=1))return null;
    const sum=prices.reduce((total,x)=>total+1/x,0)/places;
    return {book:100*sum,overround:100*(sum-1),margin:100*(1-1/sum)};
  }
  function place(prices,terms) {
    if(!prices.length||prices.length!==terms.length||prices.some(x=>!Number.isFinite(x)||x<=1))return null;
    const p=terms[0]?.places;
    if(!Number.isInteger(p)||p<1||p>prices.length||terms.some(t=>!t||t.places!==p||!Number.isFinite(t.fraction)||t.fraction<=0||t.fraction>1))return null;
    return prices.reduce((sum,x,i)=>sum+1/(1+(x-1)*terms[i].fraction),0)*100/p;
  }
  function terms(div,places,denom) {
    const p=Number(places),d=Number(denom);
    const f=String(div||"").trim().match(/^(\d+)\/(\d+)$/);
    const fraction=denom&&Number.isFinite(d)&&d>0?1/d:(f&&Number(f[2])>0?Number(f[1])/Number(f[2]):NaN);
    return Number.isInteger(p)&&p>0&&Number.isFinite(fraction)&&fraction>0&&fraction<=1?{places:p,fraction}:null;
  }
  const percent=n=>Number.isFinite(n)?(Math.abs(n)<.05?0:n).toFixed(1)+"%":"—";
  globalThis.NetOddsOC=Object.freeze({defaults,config,decimal,net,marketPlaces,book,place,terms,percent});
})();
