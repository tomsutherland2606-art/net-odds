(async()=>{
  "use strict";
  const m=globalThis.NetOddsOC,$=id=>document.getElementById(id);
  const controls={"oc-enabled":"enabled","oc-book":"showBook","oc-overround":"showOverround","oc-margin":"showMargin","oc-place":"showPlace"};
  let s=m.config(),serial=0;
  try{s=m.config((await chrome.storage.local.get({oddscheckerSettings:{}})).oddscheckerSettings);}catch{}
  for(const [id,key] of Object.entries(controls))$(id).checked=s[key];
  $("oc-source").value=s.source;$("oc-bf").value=s.betfair;$("oc-ma").value=s.matchbook;
  const layout=()=>{$("oc-rates").hidden=$("oc-source").value!=="gross";};
  layout();
  async function save(){
    layout();
    const bf=$("oc-bf").valueAsNumber,ma=$("oc-ma").valueAsNumber;
    if(!Number.isFinite(bf)||bf<0||bf>20||!Number.isFinite(ma)||ma<0||ma>20){$("status").textContent="Enter commission rates from 0–20%.";return;}
    const next=m.config({...Object.fromEntries(Object.entries(controls).map(([id,key])=>[key,$(id).checked])),source:$("oc-source").value,betfair:bf,matchbook:ma});
    const id=++serial;
    try{await chrome.storage.local.set({oddscheckerSettings:next});s=next;if(id===serial)$("status").textContent="Saved · updates automatically";}
    catch{if(id===serial)$("status").textContent="Could not save settings.";}
  }
  for(const id of [...Object.keys(controls),"oc-source","oc-bf","oc-ma"])$(id).addEventListener("change",save);
})();
