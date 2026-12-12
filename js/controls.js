/* Arctic terrain tiles. Copyright (c) 2026 Jeff (ledlogic). MIT License, see LICENSE.txt */
/* controls */

function fmt(v){return Math.abs(v-Math.round(v))<1e-9?String(Math.round(v)):(+v).toFixed(2).replace(/0$/,'')}
function buildControls(){
 const root=$('#controls');
 root.innerHTML=CTRL.map(sec=>`<details${sec.open?' open':''}><summary>${sec.sec}</summary>${sec.items.map(c=>{const id='c_'+c.k;
  if(c.t==='btn')return`<div class="btns"><button id="${id}">${c.l}</button></div>`;
  if(c.t==='check')return`<label class="chk"><input type="checkbox" id="${id}"> ${c.l}</label>`;
  if(c.t==='range')return`<div class="row"><label for="${id}">${c.l}</label><span class="val" id="${id}_v"></span><input type="range" id="${id}" min="${c.min}" max="${c.max}" step="${c.step}"></div>`;
  if(c.t==='num')return`<div class="row"><label for="${id}">${c.l}</label><input type="number" id="${id}" min="${c.min}" max="${c.max}" step="${c.step}"></div>`;
  if(c.t==='color')return`<div class="row"><label for="${id}">${c.l}</label><input type="color" id="${id}"></div>`;
  return`<div class="row"><label for="${id}">${c.l}</label><select id="${id}">${c.opts.map(o=>`<option value="${o[0]}">${o[1]}</option>`).join('')}</select></div>`}).join('')}</details>`).join('');
 for(const sec of CTRL)for(const c of sec.items){if(c.t==='btn')continue;const inp=$('#c_'+c.k);
  inp.addEventListener(c.t==='range'||c.t==='color'?'input':'change',()=>{
   let v=c.t==='check'?inp.checked:c.t==='color'||c.t==='select'?inp.value:parseFloat(inp.value);
   if(c.t==='num'){if(isNaN(v))return syncControls();v=Math.max(c.min,Math.min(c.max,v));if(c.step===1)v=Math.round(v)}
   if(c.num)v=+v;S[c.k]=v;showVal(c);onChange(c.a)})}
 syncControls();
}
function showVal(c){if(c.t==='range')$('#c_'+c.k+'_v').textContent=fmt(S[c.k])+(c.u||'')}
function syncControls(){for(const sec of CTRL)for(const c of sec.items){if(c.t==='btn')continue;const inp=$('#c_'+c.k);if(c.t==='check')inp.checked=!!S[c.k];else inp.value=S[c.k];showVal(c)}$('#seed').value=S.seed}
