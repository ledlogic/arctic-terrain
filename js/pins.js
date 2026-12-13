/* Arctic terrain tiles. Copyright (c) 2026 Jeff (ledlogic). MIT License, see LICENSE.txt */
/* elevation pins */

// Each pin lives in the layout model (L.pins) and is saved with it:
// {id, x, y in map inches, z elevation above mean level (m), reach (m on the ground)}
// The base terrain passes exactly through every pin and every set map corner; see fixedField in patterns.js.
// A pin bends the ground within its reach and leaves the rest of the map alone.
const PIN_REACH=12;
const PS={add:false,sel:0,drag:0,dragged:false};
function pinById(id){return(L.pins||[]).find(p=>p.id===id)}
const pinStep=()=>S.units==='ft'?0.1*FT:0.1;
const roundElev=v=>Math.round(v/pinStep())*pinStep();
const reachRange=()=>S.units==='ft'?[10,200,5]:[3,60,1];

function addPin(pt){
 const id=L.pinSeq=(L.pinSeq||0)+1,p={id,x:pt[0],y:pt[1],z:roundElev(mapHeight(pt[0],pt[1])),reach:S.units==='ft'?40*FT:PIN_REACH};
 L.pins=L.pins||[];L.pins.push(p);PS.sel=id;renderPinList();scheduleRegen();
}
function deletePin(id){L.pins=(L.pins||[]).filter(p=>p.id!==id);if(PS.sel===id)PS.sel=0;renderPinList();scheduleRegen()}
function setPinAdd(on){PS.add=on;$('#view').style.cursor=on?'crosshair':'';renderPinList();composeView()}

/* ----- side panel list ----- */
function renderPinList(){
 const box=$('#pinList'),pins=L.pins||[];if(!box)return;
 $('#pinAdd').textContent=PS.add?'Done adding pins':'Add pins';$('#pinShow').checked=S.showPins!==false;
 if(!pins.length){box.innerHTML='<p class="sub">No pins yet.</p>';return}
 const[rmn,rmx,rst]=reachRange();
 box.innerHTML=pins.map(p=>`<div class="ln pn${p.id===PS.sel?' on':''}" data-id="${p.id}">
  <div class="lnh"><button class="lnsel">Pin ${p.id}</button><button class="lndel">Delete</button></div>
  <div class="row"><span class="lab"><label for="pz${p.id}">Elevation (${un()} AML)</label></span><input type="number" class="pz" id="pz${p.id}" step="0.1" value="${lenNum(p.z,1)}"></div>
  <div class="row"><span class="lab"><label for="pr${p.id}">Reach</label><button class="rst" type="button" aria-label="Reset reach to default">${RESET_ICON}</button></span><span class="val"></span><input type="range" class="pr" id="pr${p.id}" min="${rmn}" max="${rmx}" step="${rst}" value="${Math.round(p.reach*uf()/rst)*rst}"></div>
  <p class="sub lninfo"></p></div>`).join('');
 for(const el of box.querySelectorAll('.ln')){const p=pinById(+el.dataset.id);
  el.querySelector('.lnsel').onclick=()=>{PS.sel=PS.sel===p.id?0:p.id;renderPinList();composeView()};
  el.querySelector('.lndel').onclick=()=>deletePin(p.id);
  el.querySelector('.pz').onchange=e=>{const v=parseFloat(e.target.value);if(!isFinite(v))return;p.z=v/uf();PS.sel=p.id;scheduleRegen()};
  const r=el.querySelector('.pr');r.oninput=()=>{p.reach=parseFloat(r.value)/uf();updatePinVals()};r.onchange=()=>scheduleRegen();
  el.querySelector('.rst').onclick=()=>{p.reach=S.units==='ft'?40*FT:PIN_REACH;r.value=Math.round(p.reach*uf()/rst)*rst;updatePinVals();scheduleRegen()}}
 updatePinVals();
}
function updatePinVals(){
 for(const el of document.querySelectorAll('#pinList .ln')){const p=pinById(+el.dataset.id);if(!p)continue;
  const d=S.units==='ft'?40*FT:PIN_REACH,b=el.querySelector('.rst');b.disabled=Math.abs(p.reach-d)<1e-6;b.title=b.disabled?'At default':`Reset to ${lenTxt(d,0)}`;
  el.querySelector('.val').textContent=`${lenTxt(p.reach,0)} (${fmt(Math.round(p.reach/S.scale*10)/10)} in)`;
  const r=FX&&FX.pinRes?FX.pinRes[p.id]:null,MW=S.cols*S.tileW,MH=S.rows*S.tileH,out=!(p.x>=0&&p.y>=0&&p.x<=MW&&p.y<=MH);
  el.querySelector('.lninfo').textContent=out?'Outside the map, so it has no effect. Drag it back or delete it.':
   `At ${lenTxt(p.x*S.scale,1)}, ${lenTxt(p.y*S.scale,1)} from the top left.`+(r==null?'':` Without pins the ground here is ${elevTxt(p.z-r)}, so this pin ${Math.abs(r)<0.005?'changes nothing':(r>0?'raises':'lowers')+' it by '+lenTxt(Math.abs(r),1)}.`)}
}

/* ----- on the map (screen only, never printed) ----- */
function drawPins(ctx){
 if(S.showPins===false)return;const pins=L.pins||[];if(!pins.length)return;
 ctx.save();ctx.setLineDash([]);
 for(const p of pins)if(p.id===PS.sel){const s=toScr([p.x,p.y]),r=p.reach/S.scale*view.ppi;
  ctx.beginPath();ctx.arc(s[0],s[1],r,0,Math.PI*2);ctx.fillStyle='rgba(11,79,122,.07)';ctx.fill();ctx.setLineDash([5,5]);ctx.lineWidth=1.5;ctx.strokeStyle='#0b4f7a';ctx.stroke();ctx.setLineDash([])}
 ctx.font='600 11px system-ui,sans-serif';ctx.textBaseline='middle';ctx.textAlign='left';
 for(const p of pins){const s=toScr([p.x,p.y]),on=p.id===PS.sel;
  ctx.beginPath();ctx.arc(s[0],s[1],on?6.5:5.5,0,Math.PI*2);ctx.fillStyle='#0b4f7a';ctx.fill();ctx.lineWidth=2.5;ctx.strokeStyle='#fff';ctx.stroke();
  ctx.beginPath();ctx.arc(s[0],s[1],1.6,0,Math.PI*2);ctx.fillStyle='#fff';ctx.fill();
  const t=elevTxt(p.z);ctx.lineWidth=3.5;ctx.strokeStyle='rgba(255,255,255,.95)';ctx.strokeText(t,s[0]+10,s[1]);ctx.fillStyle='#0b4f7a';ctx.fillText(t,s[0]+10,s[1])}
 ctx.restore();
}
function pinAt(x,y){if(S.showPins===false)return null;let best=null,bd=11;for(const p of L.pins||[]){const s=toScr([p.x,p.y]),d=Math.hypot(s[0]-x,s[1]-y);if(d<bd){bd=d;best=p}}return best}

// registered before events.js, so these run first and can keep a pin drag or pin click from also panning or selecting a tile
{const V=$('#view'),pt=e=>{const r=V.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
 V.addEventListener('mousedown',e=>{if(e.button!==0||LS.draw||PS.add)return;const p=pinAt(...pt(e));if(!p)return;
  PS.drag=p.id;PS.dragged=false;if(PS.sel!==p.id){PS.sel=p.id;LS.sel=0;renderLineList();renderPinList()}composeView();e.preventDefault();e.stopImmediatePropagation()});
 window.addEventListener('mousemove',e=>{
  if(PS.drag){const p=pinById(PS.drag);if(!p)return;const[x,y]=pt(e),q=fromScr(x,y);p.x=q[0];p.y=q[1];PS.dragged=true;V.style.cursor='grabbing';composeView();e.stopImmediatePropagation();return}
  if(PS.add){if(e.target===V){V.style.cursor='crosshair';e.stopImmediatePropagation()}return}
  if(e.target===V&&!LS.draw&&pinAt(...pt(e))){V.style.cursor='move';e.stopImmediatePropagation()}});
 window.addEventListener('mouseup',e=>{if(!PS.drag)return;PS.drag=0;V.style.cursor='';if(PS.dragged){renderPinList();scheduleRegen()}e.stopImmediatePropagation()});
 V.addEventListener('click',e=>{
  if(PS.dragged){PS.dragged=false;e.stopImmediatePropagation();return}
  if(typeof PAN_SKIP!=='undefined'&&PAN_SKIP)return;
  if(PS.add){addPin(fromScr(...pt(e)));e.stopImmediatePropagation();return}
  if(!LS.draw&&pinAt(...pt(e)))e.stopImmediatePropagation()});
 document.addEventListener('keydown',e=>{if(e.target.matches('input,select,textarea')||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase();
  if(k==='escape'&&PS.add){setPinAdd(false);return}
  if((k==='delete'||k==='backspace')&&PS.sel&&!LS.sel){deletePin(PS.sel);e.stopImmediatePropagation()}});
 $('#pinAdd').onclick=()=>setPinAdd(!PS.add);
 $('#pinShow').onchange=e=>{S.showPins=e.target.checked;composeView();saveState()};
}
