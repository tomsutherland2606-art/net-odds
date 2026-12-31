const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
class El{
 constructor(cls="",attrs={},text=""){this.className=cls;this.attrs={...attrs};this.textContent=text;this.q={};this.qa={};this.parents={};this.matchesSet=new Set();this.classList={contains:c=>this.className.split(" ").includes(c)};this.type="text";}
 getAttribute(k){return this.attrs[k]??null;}
 setAttribute(k,v){this.attrs[k]=v;}
 removeAttribute(k){delete this.attrs[k];}
 querySelector(q){return this.q[q]||null;}
 querySelectorAll(q){return this.qa[q]||[];}
 closest(q){return this.parents[q]||null;}
 matches(q){return this.matchesSet.has(q);}
}
const row=new El("",{side:"back"});row.matchesSet.add("betslip-editable-bet");
const price=new El(),stake=new El(),ladder=new El();price.value="4.3";stake.value="10";
price.parents["betslip-price-ladder"]=ladder;
row.q["input.betslip-price-ladder__input"]=price;row.qa.input=[price,stake];
const section=new El();row.parentElement=section;
const pnl=["If Win","If Placed","If Unplaced"].map((label,i)=>{
 const n=new El();n.q['[ng-bind="pnl.label"]']=new El("",{},label);n.q[".pnl__value"]=new El("",{},["£39.60","-£3.40","-£20.00"][i]);return n;
});
section.qa["betslip-pnl .pnl__row"]=pnl;section.qa["betslip-editable-bet"]=[row];
const matched=new El("",{"ng-repeat":"bet in $ctrl.matchedBackBets track by bet.id"});
const list=new El(),odds=new El("",{},"9.2"),matchedStake=new El("",{},"£3.00");
list.qa[":scope > .betslip-bet__runner-detail"]=[odds,matchedStake];
matched.q[".betslip-bet__runner-details"]=list;
const actual=new El(),potential=new El();
actual.qa[".pnl-value"]=["£29.52","£1.92","-£6.00"].map(x=>new El("",{},x));
potential.qa[".pnl-value"]=["£39.60","-£3.40","-£20.00"].map(x=>new El("",{},x));
const body={innerText:"EW Terms: 1/5 odds, 3 places\nEW Market - ⅕ odds, 3 places"};
section.parentElement=body;
const query={
  "betslip-editable-bet,betslip-bet":[row,matched],
  'runner-pnl[type="actual"] .actual-pnl':[actual],
  'runner-pnl[type="potential"] .potential-pnl':[potential]
};
const document={body,documentElement:{},querySelectorAll:q=>query[q]||[],addEventListener(){}};
let callback,listener;
const context=vm.createContext({document,location:{pathname:"/exchange/plus/horse-racing/market/1.267431146"},Element:El,requestAnimationFrame:()=>{},MutationObserver:class{constructor(fn){callback=fn;}observe(){}},chrome:{storage:{local:{get:async()=>({enabled:true,commission:2,showBetslip:true,showRunnerPnl:true})},onChanged:{addListener(fn){listener=fn;}}}}});
for(const f of ["odds.js","ew-math.js","betslip.js"])vm.runInContext(fs.readFileSync(__dirname+"/../NetOdds/"+f,"utf8"),context);
(async()=>{
 await new Promise(resolve=>setImmediate(resolve));
 const A="data-netodds-slip",EW="data-netodds-ew-pnl";
 const values=()=>pnl.map(n=>n.q[".pnl__value"].getAttribute(A));
 assert.equal(ladder.getAttribute(A),"NET WIN ODDS 4.23");
 assert.deepEqual(values(),["NET £38.81","NET -£3.40","NET -£20.00"]);
 assert.equal(odds.getAttribute(A),"NET WIN ODDS 9.04");
 assert.equal(matched.getAttribute(EW),"NET W £28.93 · P £1.88");
 assert.equal(actual.getAttribute(EW),"NET W £28.93 · P £1.88");
 assert.equal(potential.getAttribute(EW),"NET IF MATCHED W £38.81 · P -£3.40");
 // On a lay position the unplaced outcome is positive: keep that net return.
 matched.setAttribute("ng-repeat","bet in $ctrl.matchedLayBets track by bet.id");
 actual.qa[".pnl-value"]=["-£29.52","-£1.92","£6.00"].map(x=>new El("",{},x));
 callback();
 assert.equal(matched.getAttribute(EW),"NET W -£29.52 · P -£1.92 · U £5.88");
 assert.equal(actual.getAttribute(EW),"NET W -£29.52 · P -£1.92 · U £5.88");
 matched.setAttribute("ng-repeat","bet in $ctrl.matchedBackBets track by bet.id");
 actual.qa[".pnl-value"]=["£29.52","£1.92","-£6.00"].map(x=>new El("",{},x));
 callback();
 // Eliminate any double-deduction from already-net or inconsistent bet slip P&L.
 pnl[0].q[".pnl__value"].textContent="£38.81";callback();
 assert.deepEqual(values(),[null,null,null]);
 // Stake change and synchronous site P&L mutations.
 stake.value="5";["£19.80","-£1.70","-£10.00"].forEach((v,i)=>pnl[i].q[".pnl__value"].textContent=v);callback();
 assert.deepEqual(values(),["NET £19.40","NET -£1.70","NET -£10.00"]);
 // Settings updates; losses unaffected.
 listener({commission:{newValue:6}},"local");
 assert.deepEqual(values(),["NET £18.61","NET -£1.70","NET -£10.00"]);
 listener({showRunnerPnl:{newValue:false}},"local");assert.equal(actual.getAttribute(EW),null);assert.equal(potential.getAttribute(EW),null);
 assert.ok(matched.getAttribute(EW));
 // Unconfirmed terms or different market: no position settlement calculation.
 body.innerText="EW Terms: unavailable";callback();assert.equal(matched.getAttribute(EW),null);assert.deepEqual(values(),[null,null,null]);
 body.innerText="Win market";callback();assert.equal(matched.getAttribute(EW),null);assert.equal(odds.getAttribute(A),null);
 body.innerText="EW Terms: 1/5 odds, 3 places";callback();
 assert.ok(matched.getAttribute(EW));
 listener({enabled:{newValue:false}},"local");assert.equal(ladder.getAttribute(A),null);assert.equal(matched.getAttribute(EW),null);
 console.log("PASS Betfair EW DOM model: three outcomes, matched rows, actual/potential P&L, input/commission updates, validation and toggle cleanup.");
})().catch(e=>{console.error(e);process.exitCode=1;});
