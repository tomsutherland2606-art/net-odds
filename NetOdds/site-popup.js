(async()=>{
  "use strict";
  const select=document.getElementById("exchange"),bf=document.getElementById("betfair-panel"),oc=document.getElementById("oddschecker-panel");
  let key="betfair";
  try{
    const saved=await chrome.storage.local.get({selectedExchange:"betfair"});
    key=saved.selectedExchange==="oddschecker"?"oddschecker":"betfair";
  }catch{}
  function draw(){select.value=key;bf.hidden=key!=="betfair";oc.hidden=key!=="oddschecker";}
  draw();
  select.addEventListener("change",()=>{key=select.value==="oddschecker"?"oddschecker":"betfair";draw();chrome.storage.local.set({selectedExchange:key}).catch(()=>{});});
})();
