/* Arctic terrain tiles. Copyright (c) 2026 Jeff Conrad. MIT License, see LICENSE */
/* events */

$('#newMap').onclick=()=>newMap(Math.floor(Math.random()*1e9));
$('#seed').onchange=e=>{const v=parseInt(e.target.value,10);if(!isNaN(v))newMap(v)};
const V=$('#view'),evPt=e=>{const r=V.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
V.addEventListener('mousedown',e=>{if(LS.draw||!LS.sel)return;const l=lineById(LS.sel);if(!l||S.showLines===false)return;const[x,y]=evPt(e);
 let best=-1,bd=10;l.pts.forEach((p,i)=>{const s=toScr(p),d=Math.hypot(s[0]-x,s[1]-y);if(d<bd){bd=d;best=i}});if(best>=0){LS.drag=best;LS.dragged=false;e.preventDefault()}});
// grab-and-slide panning when the map is zoomed: left drag (middle button while drawing a line)
let PAN=null,PAN_SKIP=false;
const canPan=()=>{const st=$('#stage');return st.scrollWidth>st.clientWidth+1||st.scrollHeight>st.clientHeight+1};
V.addEventListener('mousedown',e=>{if(LS.drag>=0||!canPan())return;if(!(e.button===1||(e.button===0&&!LS.draw)))return;
 const st=$('#stage');PAN={x:e.clientX,y:e.clientY,sl:st.scrollLeft,stp:st.scrollTop,moved:false,mid:e.button===1};if(e.button===1)e.preventDefault()});
window.addEventListener('mousemove',e=>{if(!PAN)return;const dx=e.clientX-PAN.x,dy=e.clientY-PAN.y;if(!PAN.moved&&Math.hypot(dx,dy)<5)return;
 PAN.moved=true;const st=$('#stage');st.scrollLeft=PAN.sl-dx;st.scrollTop=PAN.stp-dy;V.style.cursor='grabbing'});
window.addEventListener('mouseup',e=>{if(!PAN)return;if(PAN.moved)PAN_SKIP=true;const wasMid=PAN.mid;PAN=null;if(LS.draw)V.style.cursor='crosshair';else lineHover(e);if(wasMid)PAN_SKIP=true});
window.addEventListener('mousemove',e=>{if(PAN)return;if(LS.drag>=0){V.style.cursor='crosshair';const l=lineById(LS.sel);if(!l)return;const[x,y]=evPt(e);l.pts[LS.drag]=fromScr(x,y);LS.dragged=true;composeView()}
 else if(LS.draw){const[x,y]=evPt(e);LS.hover=fromScr(x,y);composeView()}
 else lineHover(e)});
// in line-editing mode (a line selected), show a crosshair while the pointer is over that line or its points
function lineHover(e){
 let on=false;const l=LS.sel&&S.showLines!==false?lineById(LS.sel):null;
 if(l&&l.pts.length>1&&e.target===V){const[x,y]=evPt(e),P=catmull(l.pts,0.1).map(toScr);
  for(let i=0;i<P.length-1&&!on;i++){const a=P[i],b=P[i+1],ex=b[0]-a[0],ey=b[1]-a[1],l2=ex*ex+ey*ey||1e-9,t=clamp(((x-a[0])*ex+(y-a[1])*ey)/l2,0,1);
   if(Math.hypot(a[0]+ex*t-x,a[1]+ey*t-y)<8)on=true}
  if(!on)on=l.pts.some(p=>{const s=toScr(p);return Math.hypot(s[0]-x,s[1]-y)<10})}
 V.style.cursor=on?'crosshair':canPan()?'grab':'';
}
window.addEventListener('mouseup',e=>{if(LS.drag>=0){LS.drag=-1;if(LS.dragged)redraw();lineHover(e)}});
V.addEventListener('dblclick',e=>{if(LS.draw){e.preventDefault();finishLine()}});
$('#lineDraw').onclick=()=>LS.draw?finishLine():startLine();
$('#lineShow').onchange=e=>{S.showLines=e.target.checked;composeView();saveState()};
$('#lineOn').onchange=e=>{S.linesOn=e.target.checked;redraw()};
$('#view').onclick=e=>{if(PAN_SKIP){PAN_SKIP=false;return}if(LS.dragged){LS.dragged=false;return}if(LS.draw){const[x,y]=evPt(e);LS.draw.push(fromScr(x,y));composeView();return}const r=e.currentTarget.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,c=Math.floor(x/((S.tileW+view.gap)*view.ppi)),rw=Math.floor(y/((S.tileH+view.gap)*view.ppi));
 const i=rw*S.cols+c;sel=(c>=0&&c<S.cols&&rw>=0&&rw<S.rows&&i!==sel)?i:-1;setStatus(sel>=0?`Tile ${tileLabel(sel).replace(/ [~|]+/g,'').trim()} selected. Click it again or press Esc to clear.`:'');redraw()};
// keyboard nudging for the last-touched corner elevation or crevasse angle: + or = up, - down, 0 reset;
// edges step 1 m (Ctrl 0.1 m), angles 10 degrees (Ctrl 1 degree)
let EDGE_LT=null;
const EDGE_KEYS=['elevTL','elevTR','elevBL','elevBR','gapAngleMin','gapAngleMax'];
const NUDGE_STEP=k=>k.startsWith('gapAngle')?[10,1]:S.units==='ft'?[FT,0.1*FT]:[1,0.1];
for(const ev of['focusin','input','pointerdown'])document.addEventListener(ev,e=>{const id=(e.target&&e.target.closest&&e.target.closest('[id]')||{}).id||'';
 if(!id.startsWith('c_')){if(e.target.closest&&e.target.closest('input,select,button'))EDGE_LT=null;return}
 const k=id.slice(2).replace(/_[rv]$/,'');EDGE_LT=EDGE_KEYS.includes(k)?k:null},true);
function cornerHeight(k){const MW=S.cols*S.tileW,MH=S.rows*S.tileH,p={elevTL:[0,0],elevTR:[MW,0],elevBL:[0,MH],elevBR:[MW,MH]}[k];return mapHeight(p[0],p[1])}
function edgeNudge(key,fine=false){
 if(!EDGE_LT)return false;const k=EDGE_LT,c=CTRL.flatMap(s=>s.items).find(z=>z.k===k),ang=k.startsWith('gapAngle'),abs=k.startsWith('elev'),step=NUDGE_STEP(k)[fine?1:0];
 if(ang&&!S.gapAngleOn)return false;
 if(key==='0')S[k]=ang?DEF[k]:abs?null:0;
 else{const d=key==='-'?-step:step,base=abs?(S[k]??cornerHeight(k)):S[k],q=ang?1:NUDGE_STEP(k)[1];S[k]=Math.max(c.min,Math.min(c.max,Math.round((base+d)/q)*q))}
 syncControls();onChange(c.a);setStatus(`${ang?c.l:c.l+' corner'}: ${S[k]==null?'not set':ang?fmt(S[k])+'°':elevTxt(S[k])}`);return true;
}
document.addEventListener('keydown',e=>{
 if(EDGE_LT&&!e.metaKey&&!e.altKey&&['+','=','-','_','0'].includes(e.key)&&!e.target.matches('input[type=number],input[type=text],textarea,select')){
  // Ctrl with + or - steps by 0.1 m instead of 1 m (and stops the browser zooming)
  const key=e.key==='='||e.key==='+'?'+':e.key==='_'?'-':e.key;if(edgeNudge(key,e.ctrlKey)){e.preventDefault();return}}
 if(e.key==='Escape')EDGE_LT=null;
 if(e.target.matches('input,select,textarea')||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase();
 if(LS.draw){if(k==='enter')finishLine();else if(k==='escape')cancelLine();return}
 if((k==='delete'||k==='backspace')&&LS.sel){deleteLine(LS.sel);return}
 if(k==='escape'){if(sel>=0)setStatus('');sel=-1;redraw()}});
new ResizeObserver(()=>drawView()).observe($('#stage'));
// full reset: settings to defaults, lines removed, default map rebuilt (click twice to confirm)
{let armT=0;const rb=$('#resetAll');
 rb.onclick=()=>{
  if(!rb.classList.contains('arm')){rb.classList.add('arm');rb.textContent='Click again to reset everything';clearTimeout(armT);armT=setTimeout(()=>{rb.classList.remove('arm');rb.textContent='Reset all'},4000);return}
  clearTimeout(armT);rb.classList.remove('arm');rb.textContent='Reset all';
  S=Object.assign({},DEF);L={regen:[],shuffle:0,cells:[],lines:[],lineSeq:0,pins:[],pinSeq:0};LS.sel=0;LS.draw=null;PS.sel=0;PS.add=false;sel=-1;
  syncControls();newMap(DEF.seed);renderLineList();renderPinList();setStatus('Everything reset to defaults')}}
$('#zoomIn').onclick=()=>{const n=ZOOMS.find(z=>z>ZOOM+1e-6);if(n)setZoom(n)};
$('#zoomOut').onclick=()=>{const n=[...ZOOMS].reverse().find(z=>z<ZOOM-1e-6);setZoom(n||1)};
$('#zoomFit').onclick=()=>setZoom(1);
V.addEventListener('auxclick',e=>{if(e.button===1)e.preventDefault()});
// x, y, z readout under the pointer: x and y from the map's top-left (y runs down), z the ground height there
function groundAt(mx,my){const W=S.tileW,H=S.tileH,ci=clamp(Math.floor(mx/W),0,S.cols-1),ri=clamp(Math.floor(my/H),0,S.rows-1),idx=ri*S.cols+ci,c=L.cells[idx];if(!c)return null;
 const pl=getPlaced(c.p,c.m,idx),pat=patterns[c.p],fx=clamp((mx-ci*W)/pat.dx,0,pl.nx-1.001),fy=clamp((my-ri*H)/pat.dy,0,pl.ny-1.001),i=fx|0,j=fy|0,tx=fx-i,ty=fy-j,g=pl.g,n=pl.nx;
 return{z:(g[j*n+i]*(1-tx)+g[j*n+i+1]*tx)*(1-ty)+(g[(j+1)*n+i]*(1-tx)+g[(j+1)*n+i+1]*tx)*ty,idx}}
// the contour line nearest the pointer (within 8 px on screen), as its elevation; null when no line is that close
function contourAt(mx,my,idx){const W=S.tileW,H=S.tileH,c=L.cells[idx],pl=getPlaced(c.p,c.m,idx),lx=mx-(idx%S.cols)*W,ly=my-Math.floor(idx/S.cols)*H,thr=8/view.ppi;let best=null,bd=thr*thr;
 for(const lv of pl.levels)for(const ln of lv.lines){if(!ln.bb){let a=1e9,b=1e9,cc=-1e9,d=-1e9;for(const p of ln.pts){a=Math.min(a,p[0]);b=Math.min(b,p[1]);cc=Math.max(cc,p[0]);d=Math.max(d,p[1])}ln.bb=[a,b,cc,d]}
  if(lx<ln.bb[0]-thr||lx>ln.bb[2]+thr||ly<ln.bb[1]-thr||ly>ln.bb[3]+thr)continue;const P=ln.pts;
  for(let k=0;k<P.length-1;k++){const a=P[k],b=P[k+1],ex=b[0]-a[0],ey=b[1]-a[1],l2=ex*ex+ey*ey||1e-12,t=clamp(((lx-a[0])*ex+(ly-a[1])*ey)/l2,0,1),px=a[0]+ex*t-lx,py=a[1]+ey*t-ly,dd=px*px+py*py;if(dd<bd){bd=dd;best=lv.level}}}
 return best}
let HL=null;
function setHL(v){if(v!==HL){HL=v;composeView()}}
// every line at the highlighted elevation, across all tiles, in orange (screen only, never printed)
function drawHL(ctx){if(HL==null)return;const W=S.tileW,H=S.tileH,ppi=view.ppi;ctx.save();ctx.lineJoin='round';ctx.lineCap='round';
 L.cells.forEach((c,idx)=>{const pl=getPlaced(c.p,c.m,idx),ox=(idx%S.cols)*W,oy=Math.floor(idx/S.cols)*H;
  for(const lv of pl.levels){if(Math.abs(lv.level-HL)>1e-6)continue;for(const ln of lv.lines){ctx.beginPath();ln.pts.forEach((p,i)=>{const x=(ox+p[0])*ppi,y=(oy+p[1])*ppi;i?ctx.lineTo(x,y):ctx.moveTo(x,y)});if(ln.closed)ctx.closePath();
   ctx.strokeStyle='rgba(255,255,255,.9)';ctx.lineWidth=5;ctx.stroke();ctx.strokeStyle='#f08a00';ctx.lineWidth=2.5;ctx.stroke()}}});ctx.restore()}
V.addEventListener('mousemove',e=>{const box=$('#hoverinfo');if(S.showInfo===false||(PAN&&PAN.moved)){box.hidden=true;setHL(null);return}
 const[x,y]=evPt(e),p=fromScr(x,y),q=groundAt(p[0],p[1]);if(!q){box.hidden=true;setHL(null);return}
 setHL(LS.draw||PS.add?null:contourAt(p[0],p[1],q.idx));
 const m=v=>(Math.round(v*100)/100).toFixed(2);
 box.innerHTML=`<div class="tn2">${esc2(tileLabel(q.idx))}</div><div><b>x</b> ${m(p[0]*S.scale*uf())} ${un()} <span class="sub2">(${m(p[0])} in)</span></div><div><b>y</b> ${m(p[1]*S.scale*uf())} ${un()} <span class="sub2">(${m(p[1])} in)</span></div><div><b>z</b> ${m(q.z*uf())} ${un()} AML</div>`+(HL!=null?`<div class="hlc"><b>contour</b> ${elevNum(HL)} ${un()} AML</div>`:'');
 const wr=$('#stagewrap').getBoundingClientRect();box.hidden=false;let bx=e.clientX-wr.left+16,by=e.clientY-wr.top+16;
 if(bx+box.offsetWidth>wr.width-8)bx=e.clientX-wr.left-box.offsetWidth-12;if(by+box.offsetHeight>wr.height-8)by=e.clientY-wr.top-box.offsetHeight-12;
 box.style.left=bx+'px';box.style.top=by+'px'});
V.addEventListener('mouseleave',()=>{$('#hoverinfo').hidden=true;setHL(null)});
$('#infoOn').onchange=e=>{S.showInfo=e.target.checked;if(!S.showInfo){$('#hoverinfo').hidden=true;setHL(null)}saveState()};
// Tile labels guide: a pop-up beside the map, opened from the bottom-left corner
// open or close every side-panel section at once (nested info blocks keep their own state)
const panelSections=()=>[...document.querySelectorAll('aside details')].filter(d=>!d.classList.contains('info'));
$('#openAll').onclick=()=>{for(const d of panelSections())d.open=true};
$('#closeAll').onclick=()=>{for(const d of panelSections())d.open=false};
