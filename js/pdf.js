/* Arctic terrain tiles. Copyright (c) 2026 Jeff Conrad. MIT License, see LICENSE */
/* PDF with panel splitting */

function planPanels(){
 const[a,b]=PAGES[S.page],mg=S.margin,ov=0.25,W=S.tileW,H=S.tileH;
 const opts=[[Math.max(a,b),Math.min(a,b)],[Math.min(a,b),Math.max(a,b)]].map(([pw,ph])=>{const aw=pw-2*mg,ah=ph-2*mg,nc=W<=aw?1:Math.ceil((W-ov)/(aw-ov)),nr=H<=ah?1:Math.ceil((H-ov)/(ah-ov));return{pw,ph,aw,ah,nc,nr}});
 const pref=o=>((o.pw>o.ph)===(W>=H))?0:1;opts.sort((p,q)=>p.nc*p.nr-q.nc*q.nr||pref(p)-pref(q));
 const o=opts[0];o.panW=Math.min(W,o.aw);o.panH=Math.min(H,o.ah);
 o.xs=[...Array(o.nc).keys()].map(k=>o.nc===1?0:k*(W-o.panW)/(o.nc-1));o.ys=[...Array(o.nr).keys()].map(k=>o.nr===1?0:k*(H-o.panH)/(o.nr-1));return o;
}
function buildPDF(pages,pw,ph){
 const enc=new TextEncoder(),parts=[],offs=[];let off=0;const push=x=>{const b=typeof x==='string'?enc.encode(x):x;parts.push(b);off+=b.length};
 const f=v=>(+v).toFixed(2),n=pages.length,total=3+3*n;
 push(new Uint8Array([37,80,68,70,45,49,46,52,10,37,226,227,207,211,10]));
 const obj=(id,body)=>{offs[id]=off;push(`${id} 0 obj\n`);for(const b of body)push(b);push('\nendobj\n')};
 obj(1,['<< /Type /Catalog /Pages 2 0 R >>']);obj(2,[`<< /Type /Pages /Kids [${pages.map((_,k)=>`${4+3*k} 0 R`).join(' ')}] /Count ${n} >>`]);
 obj(3,['<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>']);
 pages.forEach((pg,k)=>{const P=4+3*k,C=5+3*k,I=6+3*k;
  obj(P,[`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${f(pw*72)} ${f(ph*72)}] /Resources << /XObject << /Im0 ${I} 0 R >> /Font << /F1 3 0 R >> >> /Contents ${C} 0 R >>`]);
  const cb=enc.encode(pg.content);obj(C,[`<< /Length ${cb.length} >>\nstream\n`,cb,'\nendstream']);
  obj(I,[`<< /Type /XObject /Subtype /Image /Width ${pg.w} /Height ${pg.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${pg.jpg.length} >>\nstream\n`,pg.jpg,'\nendstream'])});
 const x=off;push(`xref\n0 ${total+1}\n0000000000 65535 f \n`);for(let i=1;i<=total;i++)push(String(offs[i]).padStart(10,'0')+' 00000 n \n');
 push(`trailer\n<< /Size ${total+1} /Root 1 0 R >>\nstartxref\n${x}\n%%EOF\n`);return new Blob(parts,{type:'application/pdf'});
}
const esc=s=>s.replace(/[\\()]/g,'\\$&').replace(/[^\x20-\x7e]/g,'');
// progress bar shown in the bar above the map while an export runs
const EXPORT_BTNS=['#pdfGrid','#pdfSel','#pngSel'];
function progress(done,total,text){const p=$('#prog');if(total==null){p.hidden=true;for(const b of EXPORT_BTNS)$(b).disabled=b==='#pdfSel'||b==='#pngSel'?sel<0:false;return}
 p.hidden=false;$('#pbar').max=total;$('#pbar').value=done;$('#ptext').textContent=`${text} ${Math.round(done/total*100)}%`;for(const b of EXPORT_BTNS)$(b).disabled=true}
async function exportPDF(items,name){
 if(!$('#prog').hidden)return;
 try{
 ensureLines();ensureChannel();const o=planPanels(),dpi=+S.dpi,pages=[],W=S.tileW,H=S.tileH,pt=72,f=v=>(+v).toFixed(2),nsh=o.nc*o.nr,total=items.length*(1+nsh)+1;let done=0;
 setStatus('');progress(0,total,'Starting PDF…');await tick();
 for(let t=0;t<items.length;t++){progress(done,total,`Rendering tile ${t+1} of ${items.length}…`);await tick();
  const full=renderHi(items[t].p,items[t].m,items[t].cell??-1);done++;
  for(let r=0;r<o.nr;r++)for(let c=0;c<o.nc;c++){
   const sx=o.xs[c],sy=o.ys[r],pc=document.createElement('canvas');pc.width=Math.round(o.panW*dpi);pc.height=Math.round(o.panH*dpi);
   const x=pc.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,pc.width,pc.height);x.drawImage(full,-Math.round(sx*dpi),-Math.round(sy*dpi));
   const jpg=new Uint8Array(await(await toBlob(pc,'image/jpeg',0.95)).arrayBuffer());pc.width=pc.height=0;
   // image placement (PDF origin bottom-left)
   const X0=(o.pw-o.panW)/2*pt,X1=X0+o.panW*pt,Y1=(o.ph-(o.ph-o.panH)/2)*pt,Y0=Y1-o.panH*pt;
   let cs=`q ${f(o.panW*pt)} 0 0 ${f(o.panH*pt)} ${f(X0)} ${f(Y0)} cm /Im0 Do Q\n`;
   if(S.cropMarks){const g=0.04*pt,l=0.2*pt,
     cutL=c===0?0:(o.xs[c]+o.xs[c-1]+o.panW)/2-sx,cutR=c===o.nc-1?o.panW:(o.xs[c+1]+sx+o.panW)/2-sx,
     cutT=r===0?0:(o.ys[r]+o.ys[r-1]+o.panH)/2-sy,cutB=r===o.nr-1?o.panH:(o.ys[r+1]+sy+o.panH)/2-sy;
    cs+='q 0.35 G 0.4 w\n';
    for(const cx of[cutL,cutR]){const X=X0+cx*pt;cs+=`${f(X)} ${f(Y1+g)} m ${f(X)} ${f(Y1+g+l)} l S ${f(X)} ${f(Y0-g)} m ${f(X)} ${f(Y0-g-l)} l S\n`}
    for(const cy of[cutT,cutB]){const Y=Y1-cy*pt;cs+=`${f(X0-g)} ${f(Y)} m ${f(X0-g-l)} ${f(Y)} l S ${f(X1+g)} ${f(Y)} m ${f(X1+g+l)} ${f(Y)} l S\n`}
    cs+='Q\n'}
   if(S.printLabels){const lab=`${items[t].label} | ${fmt(W)} x ${fmt(H)} in | scale 1:${scaleRatio()} (1 in = ${lenTxt(S.scale)}), contours ${lenTxt(S.interval)} | seed ${S.seed} | v${APP_VERSION}`+(o.nc*o.nr>1?` | sheet ${r*o.nc+c+1} of ${o.nc*o.nr} (row ${r+1}, col ${c+1}), trim at join marks`:'');
    cs+=`BT /F1 6 Tf 0.45 g ${f(X0+0.3*pt)} ${f(Y1+3)} Td (${esc(lab)}) Tj ET\n`}
   pages.push({jpg,w:Math.round(o.panW*dpi),h:Math.round(o.panH*dpi),content:cs});done++;
   progress(done,total,`Rendering tile ${t+1} of ${items.length}`+(nsh>1?` (sheet ${r*o.nc+c+1} of ${nsh})…`:'…'));await tick()}
  full.width=full.height=0}
 progress(done,total,'Building PDF…');await tick();const pdf=buildPDF(pages,o.pw,o.ph);progress(total,total,'PDF ready');await tick();
 progress();await saveFile(name,pdf);
 }catch(err){progress();setStatus('PDF failed: '+(err&&err.message||err))}
}
const label=(p,m)=>`Pattern ${pname(p)}`+(S.physical&&det(m)<0?' back (mirrored)':'')+(MNAME[m.join(',')]!=='Upright'?', '+MNAME[m.join(',')]:'');
$('#pdfGrid').onclick=()=>exportPDF(L.cells.map((c,i)=>({p:c.p,m:c.m,cell:i,label:`Tile R${Math.floor(i/S.cols)+1} C${i%S.cols+1}`})),`arctic-grid-${S.seed}.pdf`);
$('#pdfSel').onclick=()=>{if(sel<0)return;const c=L.cells[sel];exportPDF([{p:c.p,m:c.m,cell:sel,label:`Tile R${Math.floor(sel/S.cols)+1} C${sel%S.cols+1}`}],`arctic-tile-r${Math.floor(sel/S.cols)+1}c${sel%S.cols+1}-${S.seed}.pdf`)};
$('#pngSel').onclick=async()=>{if(sel<0)return;const c=L.cells[sel];setStatus('Rendering PNG…');await tick();ensureLines();ensureChannel();const cv=renderHi(c.p,c.m,sel);const b=await pngDpi(await toBlob(cv,'image/png'),+S.dpi);cv.width=cv.height=0;
 saveFile(`arctic-tile-r${Math.floor(sel/S.cols)+1}c${sel%S.cols+1}-${S.dpi}dpi.png`,b)};
$('#saveJson').onclick=()=>saveFile(`arctic-terrain-${S.seed}.json`,new Blob([JSON.stringify({version:1,appVersion:APP_VERSION,S,L},null,1)],{type:'application/json'}));
$('#loadJson').onclick=()=>$('#file').click();
$('#file').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{loadState(JSON.parse(await f.text()));setStatus('Loaded '+f.name)}catch(err){setStatus('That file is not a saved terrain')}e.target.value=''};
function loadState(d){if(d.S&&d.S.scale==null)for(const k of['relief','interval','chanDepth'])if(d.S[k]!=null)d.S[k]=Math.round(d.S[k]/15*100)/100;
 S=Object.assign({},DEF,d.S||{});
 // older saves: edge elevations become corner elevations (the mean of the two set edges at each corner)
 {const o=d.S||{};if(o.edgeMode==='abs'){const av=(a,b)=>{const v=[o[a],o[b]].filter(x=>x!=null);return v.length?v.reduce((s,x)=>s+x,0)/v.length:null};
  if(S.elevTL==null)S.elevTL=av('edgeAN','edgeAW');if(S.elevTR==null)S.elevTR=av('edgeAN','edgeAE');if(S.elevBL==null)S.elevBL=av('edgeAS','edgeAW');if(S.elevBR==null)S.elevBR=av('edgeAS','edgeAE')}
  if(o.layerVE!=null&&o.layerVEN==null)S.layerVEN=Math.min(20,Math.max(1,Math.round(1/o.layerVE)));
  for(const q of['layerVE','edgeMode','edgeAN','edgeAS','edgeAW','edgeAE','edgeN','edgeS','edgeW','edgeE','band','backs'])delete S[q]}
 if(S.crackColor==='#57728d')S.crackColor='#000000';if(d.S&&d.S.gapAngleOn==null&&S.gapWidth===1)S.gapWidth=0.6;matchMapPreset();S.fixed=true;if(S.chanRoute==='custom'&&!(d.L&&d.L.chanEnds))S.chanRoute=(d.L&&d.L.chanBaseRoute)||'lr';S.physical=false;S.showSeams=false;S.gridAlign='map';if(!(d.S&&d.S.palette))S.palette=Object.keys(PALETTES).find(k=>PKEYS.every(c=>PALETTES[k][c].toLowerCase()===String(S[c]).toLowerCase()))||'custom';L=Object.assign({regen:[],shuffle:0,cells:[],lines:[],lineSeq:0},d.L||{});syncControls();regenAll();
 const n=S.cols*S.rows;if(!Array.isArray(L.lines))L.lines=[];if(!Array.isArray(L.pins))L.pins=[];PS.sel=0;PS.add=false;renderPinList();LS.sel=0;LS.draw=null;renderLineList();S.patterns=n;shuffleLayout();sel=-1;redraw()}
