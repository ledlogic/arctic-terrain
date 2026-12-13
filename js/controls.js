/* Arctic terrain tiles. Copyright (c) 2026 Jeff Conrad. MIT License, see LICENSE */
/* controls */

function fmt(v){return Math.abs(v-Math.round(v))<1e-9?String(Math.round(v)):(+v).toFixed(2).replace(/0$/,'')}
function buildControls(){
 const root=$('#controls');
 root.innerHTML=CTRL.map(sec=>`<details id="sec-${sec.sec.toLowerCase().replace(/[^a-z]+/g,'-')}"${sec.open?' open':''}><summary>${sec.sec}</summary>${sec.items.map(c=>{const id='c_'+c.k;
  if(c.t==='note')return`<p class="sub" id="${id}"></p>`;
  if(c.t==='btn')return`<div class="btns"><button id="${id}">${c.l}</button></div>`;
  if(c.t==='check')return`<label class="chk"><input type="checkbox" id="${id}"> ${c.l}</label>`;
  if(c.t==='range')return`<div class="row"><span class="lab"><label for="${id}">${c.l}</label><button class="rst" id="${id}_r" type="button" aria-label="Reset ${c.l} to default">${RESET_ICON}</button></span><span class="val" id="${id}_v"></span><input type="range" id="${id}" min="${c.min}" max="${c.max}" step="${c.step}"></div>`;
  if(c.t==='numopt')return`<div class="row"><label for="${id}" id="${id}_l">${c.l}</label><input type="number" id="${id}" min="${c.min}" max="${c.max}" step="${c.step}" placeholder="not set"></div>`;
  if(c.t==='num')return`<div class="row"><label for="${id}" id="${id}_l">${c.l}</label><input type="number" id="${id}" min="${c.min}" max="${c.max}" step="${c.step}"></div>`;
  if(c.t==='text')return`<div class="row"><label for="${id}">${c.l}</label><input type="text" id="${id}" maxlength="${c.max||60}" placeholder="${c.ph||''}" autocomplete="off"></div>`;
  if(c.t==='color')return`<div class="row"><label for="${id}">${c.l}</label><span class="cv"><span class="val" id="${id}_v"></span><input type="color" id="${id}"></span></div>`;
  return`<div class="row"><label for="${id}">${c.l}</label><select id="${id}">${c.opts.map(o=>`<option value="${o[0]}">${o[1]}</option>`).join('')}</select></div>`}).join('')}</details>`).join('');
 for(const sec of CTRL)for(const c of sec.items){if(c.t==='btn'||c.t==='note')continue;const inp=$('#c_'+c.k);
  inp.addEventListener(c.t==='range'||c.t==='color'||c.t==='text'?'input':'change',()=>{
   let v=c.t==='check'?inp.checked:c.t==='color'||c.t==='select'?inp.value:c.t==='text'?inp.value.trim():parseFloat(inp.value);
   if(c.t==='numopt'){v=inp.value.trim()===''||isNaN(v)?null:Math.max(c.min,Math.min(c.max,c.len?v/uf():v))}
   if(c.t==='num'){if(isNaN(v))return syncControls();if(c.len)v=v/uf();v=Math.max(c.min,Math.min(c.max,v));if(c.step===1)v=Math.round(v)}
   if(c.num)v=+v;S[c.k]=v;showVal(c);onChange(c.a)})}

 for(const sec of CTRL)for(const c of sec.items)if(c.t==='range')$('#c_'+c.k+'_r').onclick=()=>{S[c.k]=c.len?snapLen(c,DEF[c.k]):DEF[c.k];$('#c_'+c.k).value=S[c.k];showVal(c);onChange(c.a)};
 applyUnits();syncControls();
}
// sliders stored in inches but shown in metres at the map scale (mOnly), or as samples per metre (perM)
function dispVal(c,v){if(c.len)return lenTxt(v);if(c.mOnly)return lenTxt(v*S.scale);if(c.perM)return fmt(Math.round(v/(S.scale*uf())*10)/10)+' per '+un();return(c.pre||'')+fmt(v)+(c.u||'')}
// metre-valued sliders step in clean feet in feet mode; labels and number boxes show the current unit
function lenStep(c){return S.units==='ft'?c.stepFt*FT:c.step}
function snapLen(c,v){if(c.t!=='range')return v;const st=lenStep(c),lo=Math.ceil(c.min/st-1e-9)*st,hi=Math.floor(c.max/st+1e-9)*st;return Math.min(hi,Math.max(lo,Math.round(v/st)*st))}
function applyUnits(){for(const sec of CTRL)for(const c of sec.items){if(!c.len)continue;const inp=$('#c_'+c.k);
  if(c.t==='range'){const st=lenStep(c);inp.step=st;inp.min=Math.ceil(c.min/st-1e-9)*st;inp.max=Math.floor(c.max/st+1e-9)*st}
  else{const st=S.units==='ft'?c.stepFt:c.step;inp.step=st;inp.min=Math.round(c.min*uf()*100)/100;inp.max=Math.round(c.max*uf()*100)/100;const lb=$('#c_'+c.k+'_l');if(lb)lb.textContent=c.lu!=null?`${c.l} (${un()}${c.lu})`:c.l}}}
function showVal(c){if(c.t==='color'){const v=S[c.k],n=parseInt(v.slice(1),16);$('#c_'+c.k+'_v').textContent=`${v} (${n>>16&255}, ${n>>8&255}, ${n&255})`}
 if(c.t==='range'){const r=$('#c_'+c.k+'_r');r.disabled=S[c.k]===DEF[c.k];r.title=r.disabled?'At default':`Reset to ${dispVal(c,DEF[c.k])}`}
 if(c.t==='range')$('#c_'+c.k+'_v').textContent=(c.len||c.mOnly||c.perM)?dispVal(c,S[c.k]):(c.pre||'')+fmt(S[c.k])+(c.u||'')+(c.mm?` (${lenTxt(S[c.k]*S.scale)})`:'')}
function syncControls(){for(const sec of CTRL)for(const c of sec.items){if(c.t==='btn'||c.t==='note')continue;const inp=$('#c_'+c.k);if(c.t==='check')inp.checked=!!S[c.k];else if(c.t==='text')inp.value=S[c.k]||'';else if(c.t==='numopt')inp.value=S[c.k]==null?'':(c.len?Math.round(S[c.k]*uf()*100)/100:S[c.k]);else if(c.t==='num'&&c.len)inp.value=Math.round(S[c.k]*uf()*1000)/1000;else inp.value=S[c.k];showVal(c)}$('#seed').value=S.seed;$('#infoOn').checked=S.showInfo!==false}
