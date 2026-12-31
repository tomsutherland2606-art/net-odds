/* Private beta: read rendered Oddschecker racing Winner and Top 2–20 grids only. */
(() => {
  "use strict";
  const m=globalThis.NetOddsOC, ATTR="data-netodds-oc-exchange-note", ROW="data-netodds-oc-summary";
  const known=new Set(["BF","MA"]);
  let master=true,opts=m.config(),active=false,marked=new Set(),summary=new Map();
  const observer=new MutationObserver(records=>{
    // Ignore our own inserted footer nodes; native text, prices, terms and structure updates render immediately.
    if(records.some(r=>!(r.target.nodeType===1&&r.target.closest("["+ROW+"]"))&&
      !(r.type==="childList"&&[...r.addedNodes,...r.removedNodes].length&&
        [...r.addedNodes,...r.removedNodes].every(n=>n.nodeType===1&&n.hasAttribute(ROW)))))render();
  });
  const visible=n=>n&&n.isConnected&&n.getClientRects().length>0&&getComputedStyle(n).visibility!=="hidden"&&!n.closest('[hidden],[aria-hidden="true"]');
  function clear() {
    for(const n of marked)n.removeAttribute(ATTR);
    marked.clear();
    for(const v of summary.values())for(const r of v.rows)r.remove();
    summary.clear();
  }
  function setup() {
    if(!master||!opts.enabled){observer.disconnect();active=false;clear();return;}
    if(!active){active=true;observer.observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,
      attributeFilter:["data-odig","data-o","data-bk","data-ew-places","data-ew-denom","data-ew-div","data-bid","data-bname","class","hidden","style","aria-hidden","colspan"]});}
    render();
  }
  function grid(t) {
    const header=t.tHead?.querySelector("tr.eventTableHeader");
    const group=t.tHead?.querySelector("tr.all-odds-bookie-labels-row");
    const foot=t.tFoot,body=t.querySelector("tbody#t1");
    if(!header||!group||!foot||!body||!visible(t))return null;
    // Locate Exchange columns from the heading's colspan; BF and MA are confirmed Exchange IDs.
    let offset=0;const exIndices=new Set(),exchangeHeadings=[];
    for(const c of group.cells){
      if(c.textContent.trim().toLowerCase()==="exchanges"){exchangeHeadings.push(c);for(let i=0;i<c.colSpan;i++)exIndices.add(offset+i);}
      offset+=c.colSpan;
    }
    offset=0;
    const columns=[...header.cells].map(cell=>{
      const code=cell.dataset.bk||null,exchange=exIndices.has(offset)&&known.has(code);
      offset+=cell.colSpan;
      return {cell,code,exchange};
    });
    if(!columns.some(c=>c.code))return null;
    const all=[...body.rows].filter(r=>r.hasAttribute("data-bid")&&r.querySelector("td[data-bk][data-odig]"));
    const rows=all.filter(r=>visible(r)&&!/(?:^|[\s_-])(?:non[\s_-]?runner|nonrun|withdrawn|scratched|nr)(?:$|[\s_-])/i.test(r.className));
    // The published race footer tells us whether the full active field is represented.
    const count=foot.querySelector(".footerNonRunText")?.textContent.match(/(\d+)\s*\/\s*(\d+)/);
    const complete=!!count&&Number(count[2])-Number(count[1])===rows.length&&rows.length>1&&new Set(rows.map(r=>r.dataset.bid)).size===rows.length;
    const termsHeader=t.tHead.querySelector("#ewt")?.parentElement;
    const byCode=rows.map(r=>new Map([...r.querySelectorAll("td[data-bk][data-odig]")].map(c=>[c.dataset.bk,c])));
    return {header,foot,rows,columns,complete,termsHeader,byCode,exchangeHeadings};
  }
  function record(g,c,places){
    if(!c.code||!visible(c.cell))return null;
    const cells=g.byCode.map(r=>r.get(c.code));
    const prices=cells.map(cell=>{
      if(!visible(cell))return null;
      const p=cell.querySelector("p");
      if(!p||!visible(p))return null;
      return m.decimal(cell.dataset.odig,cell.dataset.o);
    });
    const effective=prices.map(p=>m.net(p,c.code,opts,c.exchange));
    const b=g.complete?m.book(effective,places):null;
    let place=null;
    if(places===1&&g.complete&&!c.exchange&&b){
      const h=[...(g.termsHeader?.cells||[])].find(n=>n.dataset.bk===c.code);
      const terms=cells.map(cell=>m.terms(h?.dataset.ewDiv,cell?.dataset.ewPlaces||h?.dataset.ewPlaces,cell?.dataset.ewDenom));
      place=m.place(prices,terms);
    }
    return {book:b?.book??null,overround:b?.overround??null,margin:b?.margin??null,place,available:effective.filter(Number.isFinite).length,total:g.rows.length,exchange:c.exchange,complete:g.complete};
  }
  const metrics=[
    ["showBook","book","Win book","Sum of implied probabilities, normalised by the number of winning places. Exchange columns use commission-adjusted prices."],
    ["showOverround","overround","Overround","Normalised book minus 100 percentage points."],
    ["showMargin","margin","Theoretical margin","Theoretical equal-payout margin: 1 − 100 / normalised book percentage; not actual exchange operator profit."],
    ["showPlace","place","Place book","Sum of each-way place implied probabilities divided by the advertised number of places. Exchange win-only columns are not applicable."]
  ];
  function draw(t,g,data,places){
    const selected=metrics.filter(([toggle])=>opts[toggle]&&(places===1||toggle!=="showPlace"));
    const old=summary.get(t);
    const signature=JSON.stringify([selected.map(a=>a[0]),g.columns.map(c=>[c.code,c.cell.colSpan,visible(c.cell)]),data,opts.source,places]);
    if(old?.signature===signature&&old.rows.every(r=>r.parentElement===g.foot))return;
    if(old)for(const r of old.rows)r.remove();
    const made=[];
    for(const [,key,label,description] of selected){
      const tr=document.createElement("tr");tr.setAttribute(ROW,"");tr.className="netodds-oc-row";
      for(let i=0;i<g.columns.length;i++){
        const col=g.columns[i],value=data[i],td=document.createElement("td");
        td.colSpan=col.cell.colSpan;
        td.className=i===0?"netodds-oc-label":col.code?"netodds-oc-value":"netodds-oc-gap";
        if(!visible(col.cell))td.style.display="none";
        if(i===0){td.textContent=key==="book"&&places>1?"Top "+places+" book":label;td.title=description;}
        else if(col.code){
          td.textContent=m.percent(value?.[key]);
          if(value?.exchange)td.classList.add("netodds-oc-exchange");
          td.title=!value?.complete?"Full active field could not be verified":value.available!==value.total?"Incomplete fixed prices ("+value.available+"/"+value.total+")":key==="place"&&value.exchange?"Win-only exchange column":description;
        }
        tr.append(td);
      }
      made.push(tr);g.foot.insertBefore(tr,g.foot.querySelector("tr.eventTableFooter"));
    }
    if(selected.length){
      const tr=document.createElement("tr");tr.setAttribute(ROW,"");tr.className="netodds-oc-legend";
      const td=document.createElement("td");td.colSpan=g.columns.reduce((n,c)=>n+c.cell.colSpan,0);
      td.textContent="Net Odds · "+(places===1?"Win book": "Top "+places+" book divided by "+places)+" · "+(opts.source==="site"?"Exchange books use displayed prices":"Exchange books adjusted using your gross-source rates")+" · — = incomplete / not applicable";
      tr.append(td);made.push(tr);g.foot.insertBefore(tr,g.foot.querySelector("tr.eventTableFooter"));
    }
    summary.set(t,{signature,rows:made});
  }
  function render(){
    if(!active)return;
    const next=new Set(),tables=new Set();
    const places=m.marketPlaces(location.pathname);
    if(places)for(const t of document.querySelectorAll("table.eventTable")){
      const g=grid(t);if(!g)continue;
      tables.add(t);
      for(const h of g.exchangeHeadings){
        const note=opts.source==="site"?"Commission included by default":"Gross prices · books net";
        if(h.getAttribute(ATTR)!==note)h.setAttribute(ATTR,note);
        next.add(h);
      }
      const data=g.columns.map(c=>record(g,c,places));draw(t,g,data,places);
    }
    for(const n of marked)if(!next.has(n))n.removeAttribute(ATTR);
    marked=next;
    for(const [t,v] of summary)if(!tables.has(t)){for(const r of v.rows)r.remove();summary.delete(t);}
  }
  chrome.storage.local.get({enabled:true,oddscheckerSettings:{}}).then(raw=>{master=raw.enabled!==false;opts=m.config(raw.oddscheckerSettings);setup();}).catch(()=>{});
  chrome.storage.onChanged.addListener((changes,area)=>{
    if(area!=="local")return;
    if(changes.enabled)master=changes.enabled.newValue!==false;
    if(changes.oddscheckerSettings)opts=m.config(changes.oddscheckerSettings.newValue);
    if(changes.enabled||changes.oddscheckerSettings)setup();
  });
})();
