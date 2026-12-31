const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
require("../NetOdds/oc-math.js");
const m=globalThis.NetOddsOC,close=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,a+" != "+b);
const defaultConfig=m.config(),gross=m.config({source:"gross",betfair:2,matchbook:4});
const exeter=[2.75,3.5,6.5,7.5,11,15,19,21]; // observed bet365 example from the inspected race
const b=m.book(exeter);
close(b.book,100*exeter.reduce((n,x)=>n+1/x,0));close(b.overround,b.book-100);close(b.margin,100*(1-100/b.book));
assert.equal(m.book([2,3,null]),null);assert.equal(m.book([]),null);
const field=Array.from({length:22},(_,i)=>i+2),fieldBook=m.book(field);
for(let k=2;k<=20;k++){assert.equal(m.marketPlaces("/horse-racing/2027-01-01-exeter/11:45/top-"+k+"-finish"),k);close(m.book(field,k).book,fieldBook.book/k);close(m.book(field,k).overround,fieldBook.book/k-100);}
assert.equal(m.marketPlaces("/horse-racing/test/12:00/top-20-finish/"),20);
assert.equal(m.marketPlaces("/horse-racing/test/12:00/top-1-finish"),null);
assert.equal(m.marketPlaces("/horse-racing/test/12:00/top-0-finish"),null);
assert.equal(m.book(exeter,20),null);
assert.equal(m.book(field.slice(0,20),20),null);
assert.equal(m.marketPlaces("/horse-racing/test/12:00/winner"),1);assert.equal(m.marketPlaces("/horse-racing/test/12:00/top-21-finish"),null);assert.equal(m.marketPlaces("/football/test/winner"),null);
for(const val of ["0","1","SP","-","NaN",""])assert.equal(m.decimal(val),null);
assert.equal(m.decimal("3.16","21/10"),3.16);assert.equal(m.decimal("3.16","SP"),null);
close(m.net(3.16,"BF",defaultConfig,true),3.16);
close(m.net(3,"BF",gross,true),2.96);
close(m.net(3,"MA",gross,true),2.92);
close(m.net(3,"FB",gross,false),3);
const terms=m.terms("1/5","3","5");
close(m.place(exeter,exeter.map(()=>terms)),100/3*exeter.reduce((a,x)=>a+1/(1+(x-1)/5),0));
assert.equal(m.place(exeter,exeter.map((_,i)=>i?terms:null)),null);
assert.equal(m.place(exeter,exeter.map((_,i)=>i?terms:{...terms,places:2})),null);
assert.equal(m.place(exeter,exeter.map(()=>({...terms,places:9}))),null);
assert.equal(m.terms("","",null),null);
console.log("PASS Oddschecker arithmetic, incomplete book/place safeguards, commission modes, sportsbook exclusion.");
console.log("Exeter bet365 example:",Object.fromEntries(Object.entries(b).map(([k,v])=>[k,m.percent(v)])),"place",m.percent(m.place(exeter,exeter.map(()=>terms))));

/* Small DOM model with the inspected grid structure; tests event-driven integration without website access. */
class Element {
  constructor(tag="td",data={},text="") {this.tagName=tag.toUpperCase();this.dataset=data;this._text=text;this.children=[];this.attrs={};this.className="";this.nodeType=1;this.isConnected=true;this.colSpan=1;this.style={};this.classList={add:c=>{this.className+=" "+c;}};}
  get textContent(){return this._text||this.children.map(n=>n.textContent).join("");}
  set textContent(v){this._text=v;}
  get cells(){return this.children;}
  get rows(){return this.children;}
  getClientRects(){return this.isConnected&&this.style.display!=="none"?[1]:[];}
  closest(){return null;}
  hasAttribute(k){if(k==="data-bid")return "bid" in this.dataset;return Object.hasOwn(this.attrs,k);}
  setAttribute(k,v){this.attrs[k]=v;}
  getAttribute(k){return this.attrs[k]??null;}
  removeAttribute(k){delete this.attrs[k];}
  append(n){this.children.push(n);n.parentElement=this;}
  insertBefore(n,ref){const i=this.children.indexOf(ref);if(i<0)this.children.push(n);else this.children.splice(i,0,n);n.parentElement=this;}
  remove(){if(this.parentElement){const p=this.parentElement;p.children=p.children.filter(c=>c!==this);this.parentElement=null;}}
  querySelector(s){if(s==="p")return this.children.find(n=>n.tagName==="P"); if(s==="td[data-bk][data-odig]")return this.children.find(n=>n.dataset.bk&&n.dataset.odig!==undefined);return this.q?.[s]||null;}
  querySelectorAll(s){return s==="td[data-bk][data-odig]"?this.children.filter(n=>n.dataset.bk&&n.dataset.odig!==undefined):[];}
}
const make=(tag,data,text)=>new Element(tag,data,text);
const t=make("table"),h=make("thead"),body=make("tbody"),f=make("tfoot");t.tHead=h;t.tFoot=f;
const heading=make("tr"),group=make("tr"),termsRow=make("tr"),ewt=make("td"),sp=make("td",{},"Sportsbooks"),ex=make("td",{},"Exchanges"),name=make("td"),gap=make("td");
name.colSpan=2;sp.colSpan=2;ex.colSpan=2;group.append(name);group.append(sp);group.append(gap);group.append(ex);
const codes=["B3","FB","BF","MA"];
const colname=make("td");colname.colSpan=2;heading.append(colname);
for(const k of codes){if(k==="BF")heading.append(make("td"));heading.append(make("td",{bk:k}));termsRow.append(make("td",{bk:k,ewDiv:k==="B3"?"1/5":"",ewPlaces:k==="B3"?"2":""}));}
ewt.parentElement=termsRow;
h.q={"tr.eventTableHeader":heading,"tr.all-odds-bookie-labels-row":group,"#ewt":ewt};
t.q={"tbody#t1":body};
const footer=make("tr"),count=make("span",{},"Non-Runners: 0 / 3");f.q={".footerNonRunText":count,"tr.eventTableFooter":footer};f.append(footer);
for(let i=0;i<3;i++){
  const r=make("tr",{bid:String(i)});r.className="diff-row evTabRow bc";body.append(r);
  for(const k of codes){const cell=make("td",{bk:k,odig:String([2,3,5][i]),o:String([1,2,4][i]),ewDenom:"5",ewPlaces:"2"});cell.append(make("p",{},String([1,2,4][i])));r.append(cell);}
}
let callback,listener,observeCount=0,queryCount=0;
const doc={documentElement:{},createElement:tag=>make(tag),querySelectorAll(){queryCount++;return [t];}};
const context=vm.createContext({document:doc,location:{pathname:"/horse-racing/test/12:00/winner"},getComputedStyle:()=>({visibility:"visible"}),
  MutationObserver:class{constructor(fn){callback=fn;}observe(){observeCount=1;}disconnect(){observeCount=0;}},
  chrome:{storage:{local:{get:async()=>({enabled:true,oddscheckerSettings:{}})},onChanged:{addListener(fn){listener=fn;}}}}});
for(const file of ["oc-math.js","oc-content.js"])vm.runInContext(fs.readFileSync(__dirname+"/../NetOdds/"+file,"utf8"),context);
const label=(row,code)=>body.rows[row].children.find(n=>n.dataset.bk===code).querySelector("p").getAttribute("data-netodds-oc-net");
const note=()=>ex.getAttribute("data-netodds-oc-exchange-note");
const value=(metric,index)=>f.rows.find(r=>r.cells[0]?.textContent===metric)?.cells[index]?.textContent;
const change=()=>callback([{type:"attributes",target:body.rows[0],addedNodes:[],removedNodes:[]}]);
(async()=>{
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(queryCount,0,"No quotes read while disabled");
 listener({oddscheckerSettings:{newValue:{enabled:true}}},"local");
 assert.equal(observeCount,1);
 assert.equal(value("Win book",1),"103.3%");
 assert.equal(value("Win book",2),"103.3%");
 assert.equal(label(0,"FB"),null);assert.equal(label(0,"BF"),null);assert.equal(label(0,"MA"),null);assert.equal(note(),"Commission included by default");
 assert.equal(value("Place book",4),"—");
 listener({oddscheckerSettings:{newValue:{enabled:true,source:"gross",betfair:2,matchbook:4}}},"local");
 assert.equal(label(0,"BF"),null);assert.equal(label(0,"MA"),null);assert.equal(note(),"Gross prices · books net");
 assert.equal(value("Win book",1),"103.3%");assert.equal(value("Win book",2),"103.3%");assert.notEqual(value("Win book",4),"103.3%");
 body.rows[0].children[0].dataset.odig="4";change();
 assert.equal(value("Win book",1),"78.3%");
 body.rows[0].children[0].dataset.odig="0";body.rows[0].children[0].dataset.o="SP";change();
 assert.equal(value("Win book",1),"—");assert.equal(value("Theoretical margin",1),"—");
 count.textContent="Non-Runners: 1 / 3";change();assert.equal(value("Win book",2),"—");
 body.rows[2].className="non-runner";change();assert.equal(value("Win book",2),"83.3%");
 listener({enabled:{newValue:false}},"local");
 assert.equal(label(0,"BF"),null);assert.equal(note(),null);assert.equal(f.rows.length,1);assert.equal(observeCount,0);
 listener({enabled:{newValue:true}},"local");assert.equal(note(),"Gross prices · books net");
 for(let i=3;i<22;i++){
  const r=make("tr",{bid:String(i)});r.className="diff-row evTabRow bc";body.append(r);
  for(const k of codes){const cell=make("td",{bk:k,odig:"4",o:"3",ewDenom:"5",ewPlaces:"2"});cell.append(make("p",{},"3"));r.append(cell);}
 }
 body.rows[2].className="diff-row evTabRow bc";body.rows[0].children[0].dataset.odig="2";body.rows[0].children[0].dataset.o="1";
 count.textContent="Non-Runners: 0 / 22";
 for(let k=2;k<=20;k++){
   context.location.pathname="/horse-racing/test/12:00/top-"+k+"-finish";change();
   assert.equal(value("Top "+k+" book",1),m.percent(m.book([2,3,5,...Array(19).fill(4)],k).book));
   assert.equal(value("Place book",1),undefined);
   assert.equal(value("Theoretical margin",1),m.percent(m.book([2,3,5,...Array(19).fill(4)],k).margin));
 }
 context.location.pathname="/horse-racing/test/12:00/top-21-finish";change();assert.equal(f.rows.length,1);assert.equal(note(),null);
 listener({oddscheckerSettings:{newValue:{enabled:false}}},"local");
 assert.equal(f.rows.length,1);assert.equal(label(0,"BF"),null);
 console.log("PASS Oddschecker DOM model: opt-in, alignment, price changes, SP handling, non-runners, commission, toggles and cleanup.");
})().catch(e=>{console.error(e);process.exitCode=1;});
