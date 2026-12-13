/* Arctic terrain tiles. Copyright (c) 2026 Jeff (ledlogic). MIT License, see LICENSE.txt */
/* adjustment lines */

// Each line lives in the layout model (L.lines) and is saved with it:
// {id, name, pts:[[x,y],...] in map inches, width (in), power, start, end (height change x RMS), low, high (pull 0..1)}
// Around a line, the terrain's root mean square (RMS) deviation from the line's smoothed height is measured.
// The line's target height is its smoothed height plus a height change that ramps from start x RMS to end x RMS.
// Pull: along the line a smooth random strength k varies between low and high. Each point's deviation from the
// target is scaled by (1 - k w), so ground is drawn toward the line height. If low > high, k is negative and
// deviations grow instead, pushing ground away from the line height.
// Everything is weighted by inverse distance from the line: w = 1 / (1 + (d / width)^power).

const LINE_PRESETS={
 ridge:{l:'Mountain ridge',width:1.2,power:2,start:3,end:3,low:0,high:0.2},
 highland:{l:'Highland',width:2.5,power:4,start:2,end:2,low:0.7,high:0.9},
 valley:{l:'Valley',width:1.8,power:2,start:-2.5,end:-2.5,low:0.2,high:0.4},
 slope:{l:'Rising ramp',width:2,power:3,start:-1.5,end:2.5,low:0.5,high:0.7},
 level:{l:'Level ground',width:1.5,power:3,start:0,end:0,low:0.85,high:0.95},
 rugged:{l:'Rugged (push away)',width:1.8,power:2,start:0,end:0,low:0.6,high:0.2}};
const LKEYS=['width','power','start','end','low','high'];
let LN=null;
const LS={draw:null,hover:null,sel:0,drag:-1,dragged:false};

function newLine(pts){const id=L.lineSeq=(L.lineSeq||0)+1,l={id,name:'Line '+id,pts};for(const k of LKEYS)l[k]=LINE_PRESETS.ridge[k];return l}
function lineById(id){return(L.lines||[]).find(l=>l.id===id)}

function ensureLines(){
 for(const l of L.lines||[]){if(l.start==null){l.start=l.amount??0;l.end=l.amount??0}if(l.flatten!=null&&l.low==null){l.low=l.high=l.flatten}delete l.amount;delete l.flatten}
 const lines=S.linesOn===false?[]:(L.lines||[]).filter(l=>l.pts&&l.pts.length>1);
 if(!lines.length){if(LN){LN=null;dropCarved()}return}
 const sig=JSON.stringify([lines,S.cols,S.rows,S.tileW,S.tileH,L.cells,L.regen,genV]);
 if(LN&&LN.sig===sig)return;
 dropCarved();
 const W=S.tileW,H=S.tileH,MW=S.cols*W,MH=S.rows*H;
 const prep=lines.map(l=>{
  const P=catmull(l.pts,0.1),n=P.length,hs=P.map(q=>mapHeight(q[0],q[1]));
  // smoothed height along the line
  const sg=Math.min(60,Math.max(2,l.width/0.1)),rad=Math.ceil(sg*2.5),T=new Float32Array(n);
  for(let i=0;i<n;i++){let a=0,w=0;for(let t=-rad;t<=rad;t++){const j=clamp(i+t,0,n-1),ww=Math.exp(-t*t/(2*sg*sg));a+=hs[j]*ww;w+=ww}T[i]=a/w}
  const N=P.map((_,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(n-1,i+1)],t=nrm([b[0]-a[0],b[1]-a[1]]);return[-t[1],t[0]]});
  // RMS deviation from the line height, measured across the line out to 1.5 widths
  let ss=0,cnt=0;
  for(let i=0;i<n;i+=3)for(let o=-1.5;o<=1.5001;o+=0.25){const x=P[i][0]+N[i][0]*o*l.width,y=P[i][1]+N[i][1]*o*l.width;if(x<0||y<0||x>MW||y>MH)continue;const d=mapHeight(x,y)-T[i];ss+=d*d;cnt++}
  const rms=Math.max(Math.sqrt(ss/(cnt||1)),S.relief*0.02);
  const pw=Math.max(0.3,l.power),R=Math.min(l.width*Math.pow(49,1/pw),12);
  // target height: smoothed height plus a start-to-end height change; pull strength varies at random along the line
  const nz=makeNoise(makeRng(hash(S.seed,'line',l.id))),wave=Math.max(1.5,l.width*2.5),Kv=new Float32Array(n),Hv=new Float32Array(n),lo=l.low??0,hi=l.high??0,push=lo>hi,a=Math.min(lo,hi),b=Math.max(lo,hi);
  let total=0;const sa=[0];for(let i=1;i<n;i++){total+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);sa.push(total)}
  for(let i=0;i<n;i++){const f=clamp(fbm(nz,sa[i]/wave,0.5,2)*1.8,-1,1)*0.5+0.5,k=a+(b-a)*f;Kv[i]=push?-k:k;Hv[i]=((l.start??0)+((l.end??0)-(l.start??0))*sa[i]/(total||1))*rms}
  const Pc=[],Tc=[],Hc=[],Kc=[],add=i=>{Pc.push(P[i]);Tc.push(T[i]);Hc.push(Hv[i]);Kc.push(Kv[i])};for(let i=0;i<n;i+=2)add(i);if((n-1)%2)add(n-1);
  return{id:l.id,Pc,Tc,Hc,Kc,R,rms,width:l.width,power:pw,push};
 });
 const hits=L.cells.map((_,ci)=>{const x0=(ci%S.cols)*W,y0=Math.floor(ci/S.cols)*H;
  return prep.some(q=>q.Pc.some(p=>p[0]>x0-q.R&&p[0]<x0+W+q.R&&p[1]>y0-q.R&&p[1]<y0+H+q.R))});
 LN={sig,lines:prep,hits};
}

function applyLines(g0,nx,ny,dx,dy,ox,oy){
 // new height = old + w (height change - pull (old - line height)), w = 1 / (1 + (d / width)^power)
 const g=new Float32Array(g0),st=4,cx=Math.ceil((nx-1)/st)+1,cy=Math.ceil((ny-1)/st)+1;
 for(const q of LN.lines){
  // distance, line height, height change and pull on a coarse grid, interpolated to the full grid
  const D=new Float32Array(cx*cy),TT=new Float32Array(cx*cy),HH=new Float32Array(cx*cy),KK=new Float32Array(cx*cy),{Pc,Tc,Hc,Kc}=q;
  for(let j=0;j<cy;j++)for(let i=0;i<cx;i++){const x=ox+Math.min(i*st,nx-1)*dx,y=oy+Math.min(j*st,ny-1)*dy;let bd=1e9,bk=0,bt=0;
   for(let k=0;k<Pc.length-1;k++){const a=Pc[k],b=Pc[k+1],ex=b[0]-a[0],ey=b[1]-a[1],l2=ex*ex+ey*ey||1e-9,t=clamp(((x-a[0])*ex+(y-a[1])*ey)/l2,0,1),px=a[0]+ex*t-x,py=a[1]+ey*t-y,d=px*px+py*py;
    if(d<bd){bd=d;bk=k;bt=t}}
   const c=j*cx+i,lerp=A=>A[bk]+(A[bk+1]-A[bk])*bt;D[c]=Math.sqrt(bd);TT[c]=lerp(Tc);HH[c]=lerp(Hc);KK[c]=lerp(Kc)}
  for(let j=0;j<ny;j++){const fy=j/st,j0=Math.min(cy-2,Math.floor(fy)),ty=Math.min(1,fy-j0);
   for(let i=0;i<nx;i++){const fx=i/st,i0=Math.min(cx-2,Math.floor(fx)),tx=Math.min(1,fx-i0),a=j0*cx+i0;
    const bi=A=>(A[a]*(1-tx)+A[a+1]*tx)*(1-ty)+(A[a+cx]*(1-tx)+A[a+cx+1]*tx)*ty,d=bi(D);if(d>=q.R)continue;
    const w=(1/(1+Math.pow(d/q.width,q.power)))*(1-sstep((d-0.8*q.R)/(0.2*q.R))),k=j*nx+i;
    g[k]+=w*(bi(HH)-bi(KK)*(g[k]-bi(TT)))}}
 }
 return g;
}

/* ----- side panel list ----- */
function renderLineList(){
 const box=$('#lineList'),lines=L.lines||[];
 $('#lineDraw').textContent=LS.draw?'Finish line':'Draw line';
 $('#lineShow').checked=S.showLines!==false;$('#lineOn').checked=S.linesOn!==false;
 renderLineLinks();
 if(!lines.length){box.innerHTML='<p class="sub">No lines yet.</p>';return}
 const rows=[['width','Width',0.2,6,0.05],['power','Falloff power',0.5,8,0.1],['start','Height change at start',-6,6,0.1],['end','Height change at end',-6,6,0.1],['low','Pull low',0,1,0.01],['high','Pull high',0,1,0.01]];
 box.innerHTML=lines.map(l=>`<div class="ln${l.id===LS.sel?' on':''}" data-id="${l.id}">
  <div class="lnh"><button class="lnsel">${esc2(l.name)}</button><select class="lnpre" aria-label="Preset"><option value="">Preset</option>${Object.entries(LINE_PRESETS).map(([k,v])=>`<option value="${k}">${v.l}</option>`).join('')}</select><button class="lndel">Delete</button></div>
  ${rows.map(([k,lab,mn,mx,stp])=>`<div class="row"><span class="lab"><label>${lab}</label><button class="rst" type="button" data-r="${k}" aria-label="Reset ${lab} to default">${RESET_ICON}</button></span><span class="val" data-v="${k}"></span><input type="range" data-k="${k}" min="${mn}" max="${mx}" step="${stp}" value="${l[k]??0}"></div>`).join('')}
  <p class="sub lninfo"></p></div>`).join('');
 for(const el of box.querySelectorAll('.ln')){const l=lineById(+el.dataset.id);
  el.querySelector('.lnsel').onclick=()=>{LS.sel=LS.sel===l.id?0:l.id;renderLineList();composeView()};
  el.querySelector('.lndel').onclick=()=>deleteLine(l.id);
  el.querySelector('.lnpre').onchange=e=>{const p=LINE_PRESETS[e.target.value];if(!p)return;for(const k of LKEYS)l[k]=p[k];renderLineList();redraw()};
  for(const inp of el.querySelectorAll('input[type=range]'))inp.oninput=()=>{l[inp.dataset.k]=parseFloat(inp.value);updateLineVals();redraw()};
  for(const b of el.querySelectorAll('.rst'))b.onclick=()=>{const k=b.dataset.r;l[k]=LINE_PRESETS.ridge[k];el.querySelector(`input[data-k="${k}"]`).value=l[k];updateLineVals();redraw()}}
 updateLineVals();
}
// links beside the map that jump to a line's settings in the side panel and select it
function renderLineLinks(){
 const box=$('#lineLinks'),lines=L.lines||[];
 box.innerHTML=lines.map(l=>`<button class="lnk${l.id===LS.sel?' on':''}" data-id="${l.id}" title="Go to ${esc2(l.name)} settings">${esc2(l.name)}</button>`).join('');
 for(const b of box.querySelectorAll('.lnk'))b.onclick=()=>jumpToLine(+b.dataset.id);
}
function jumpToLine(id){
 LS.sel=id;renderLineList();composeView();
 const sec=$('#linesSec');sec.open=true;
 const el=$(`#lineList .ln[data-id="${id}"]`);if(!el)return;
 const calm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 el.scrollIntoView({block:'center',behavior:calm?'auto':'smooth'});
 el.classList.remove('flash');void el.offsetWidth;el.classList.add('flash');
 el.querySelector('.lnsel').focus({preventScroll:true});
}
function esc2(t){return String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c])}
function updateLineVals(){
 for(const el of document.querySelectorAll('#lineList .ln')){const l=lineById(+el.dataset.id);if(!l)continue;
  for(const b of el.querySelectorAll('.rst')){const k=b.dataset.r,d=LINE_PRESETS.ridge[k];b.disabled=(l[k]??0)===d;b.title=b.disabled?'At default':`Reset to ${fmt(d)}`}
  for(const v of el.querySelectorAll('[data-v]')){const k=v.dataset.v;v.textContent=fmt(l[k]??0)+(k==='width'?` in (${lenTxt(l[k]*S.scale)})`:k==='start'||k==='end'?' x RMS':'')}
  const q=LN&&LN.lines.find(z=>z.id===l.id);
  const r2=v=>fmt(Math.round(v*100)/100),lo=l.low??0,hi=l.high??0;
  el.querySelector('.lninfo').textContent=q?`RMS here ${lenTxt(q.rms)}. Height change ${lenTxt((l.start??0)*q.rms)} at the start to ${lenTxt((l.end??0)*q.rms)} at the end. `+(lo>hi?`Low is above high, so it pushes ground away from the line height (${Math.round(hi*100)} to ${Math.round(lo*100)}%).`:`Pulls ground toward the line height by ${Math.round(lo*100)} to ${Math.round(hi*100)}%.`)+` Reaches about ${fmt(Math.round(q.R*10)/10)} in.`:''}
}
function deleteLine(id){L.lines=(L.lines||[]).filter(l=>l.id!==id);if(LS.sel===id)LS.sel=0;renderLineList();redraw()}

/* ----- drawing and editing on the map ----- */
function startLine(){LS.draw=[];LS.hover=null;$('#view').style.cursor='crosshair';renderLineList();composeView()}
function finishLine(){
 const pts=[];for(const p of LS.draw||[])if(!pts.length||Math.hypot(p[0]-pts[pts.length-1][0],p[1]-pts[pts.length-1][1])>0.05)pts.push(p);
 LS.draw=null;LS.hover=null;$('#view').style.cursor='';
 if(pts.length>1){L.lines=L.lines||[];const l=newLine(pts);L.lines.push(l);LS.sel=l.id}
 renderLineList();redraw();
}
function cancelLine(){LS.draw=null;LS.hover=null;$('#view').style.cursor='';renderLineList();composeView()}
function toScr(p){const W=S.tileW,H=S.tileH,c=clamp(Math.floor(p[0]/W),0,S.cols-1),r=clamp(Math.floor(p[1]/H),0,S.rows-1);return[(p[0]+c*view.gap)*view.ppi,(p[1]+r*view.gap)*view.ppi]}
function fromScr(x,y){const W=S.tileW,H=S.tileH,c=clamp(Math.floor(x/((W+view.gap)*view.ppi)),0,S.cols-1),r=clamp(Math.floor(y/((H+view.gap)*view.ppi)),0,S.rows-1);
 return[clamp(x/view.ppi-c*view.gap,c*W,(c+1)*W),clamp(y/view.ppi-r*view.gap,r*H,(r+1)*H)]}
function drawLineOverlay(ctx){
 if(S.showLines===false&&!LS.draw)return;
 const path=(pts,extra)=>{ctx.beginPath();pts.forEach((p,i)=>{const s=toScr(p);i?ctx.lineTo(s[0],s[1]):ctx.moveTo(s[0],s[1])});if(extra){const s=toScr(extra);ctx.lineTo(s[0],s[1])}};
 ctx.save();ctx.lineJoin='round';ctx.lineCap='round';
 const act=S.linesOn!==false;
 // glow: purple, darker where the height change is stronger; the line itself is dark purple with a white border
 // along the line, and its width follows the line's reach (where the weight falls to one half)
 if(act)for(const l of L.lines||[]){if(l.pts.length<2)continue;const P=catmull(l.pts,0.1),n=P.length,s0=l.start??0,s1=l.end??0;
  let tot=0;const sa=[0];for(let i=1;i<n;i++){tot+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);sa.push(tot)}
  // overlapping soft round stamps give an even glow with rounded ends
  const R=Math.max(4,2*l.width*view.ppi),gap=Math.max(2,R/6),pxlen=tot*view.ppi;ctx.setLineDash([]);
  for(let d=0;d<=pxlen;d+=gap){const s=d/view.ppi;let i=1;while(i<n-1&&sa[i]<s)i++;
   // purple: light where the height change is weak, dark where it is strong; never below 30% opacity
   const h=s0+(s1-s0)*s/(tot||1),mag=Math.min(1,Math.abs(h)/5),lt=[196,168,232],dk=[74,28,120];
   const c=toScr(P[i]),col=lt.map((v,q)=>Math.round(v+(dk[q]-v)*mag)).join(','),a=Math.min(0.6,(0.3+0.45*mag)*1.6*gap/R),gr=ctx.createRadialGradient(c[0],c[1],0,c[0],c[1],R);
   gr.addColorStop(0,`rgba(${col},${a})`);gr.addColorStop(0.45,`rgba(${col},${a*0.55})`);gr.addColorStop(1,`rgba(${col},0)`);
   ctx.fillStyle=gr;ctx.beginPath();ctx.arc(c[0],c[1],R,0,Math.PI*2);ctx.fill()}}
 for(const l of L.lines||[]){if(l.pts.length<2)continue;const on=l.id===LS.sel,push=(l.low??0)>(l.high??0);
  ctx.setLineDash(!act?[4,6]:push?[2,5]:[]);ctx.strokeStyle='#ffffff';ctx.lineWidth=on?7:6;path(catmull(l.pts,0.1));ctx.stroke();
  ctx.strokeStyle=!act?'#8a99a8':'#4a1c78';ctx.lineWidth=on?3.5:2.8;ctx.stroke();
  if(on)for(const p of l.pts){const s=toScr(p);ctx.setLineDash([]);ctx.beginPath();ctx.arc(s[0],s[1],5,0,Math.PI*2);ctx.fillStyle='#fff';ctx.fill();ctx.lineWidth=2.5;ctx.strokeStyle='#4a1c78';ctx.stroke()}}
 // small elevation labels at each end of an active line (screen only, never printed)
 if(act&&LN)for(const l of L.lines||[]){const q=LN.lines.find(z=>z.id===l.id);if(!q||q.Pc.length<2)continue;const m=q.Pc.length;
  for(const[i,j]of[[0,1],[m-1,m-2]]){const p=toScr(q.Pc[i]),o=toScr(q.Pc[j]),d=nrm([p[0]-o[0],p[1]-o[1]]),t=lenTxt(q.Tc[i]+q.Hc[i],1);
   ctx.font='600 10px system-ui,sans-serif';ctx.textAlign=d[0]<-0.3?'right':d[0]>0.3?'left':'center';ctx.textBaseline=d[1]<-0.3?'bottom':d[1]>0.3?'top':'middle';
   const x=p[0]+d[0]*9,y=p[1]+d[1]*9;ctx.setLineDash([]);ctx.lineWidth=3;ctx.strokeStyle='rgba(255,255,255,.95)';ctx.strokeText(t,x,y);ctx.fillStyle='#4a1c78';ctx.fillText(t,x,y)}}
 if(LS.draw&&LS.draw.length){ctx.setLineDash([4,4]);ctx.strokeStyle='#ffffff';ctx.lineWidth=5;path(LS.draw,LS.hover);ctx.stroke();ctx.strokeStyle='#4a1c78';ctx.lineWidth=2.5;ctx.stroke();ctx.setLineDash([]);
  for(const p of LS.draw){const s=toScr(p);ctx.beginPath();ctx.arc(s[0],s[1],5,0,Math.PI*2);ctx.fillStyle='#4a1c78';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#ffffff';ctx.stroke()}}
 ctx.restore();
}
