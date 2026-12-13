/* Arctic terrain tiles. Copyright (c) 2026 Jeff Conrad. MIT License, see LICENSE */
/* slope statistics */

// Speight natural-log slope classes (Australian Soil and Land Survey Field Handbook), in degrees,
// with informal terrain descriptions for game use.
const SLOPE_CLASSES=[
 {n:'Level',max:0.57,d:'flats, frozen lakes, valley floors'},
 {n:'Very gentle',max:1.72,d:'gradual valley floors, broad plains'},
 {n:'Gentle',max:5.71,d:'gentle rises, easy going'},
 {n:'Moderate',max:17.7,d:'rolling to rugged hills'},
 {n:'Steep',max:29.25,d:'hill and drift faces, hard climbing'},
 {n:'Very steep',max:45,d:'mountainside; on snow, most avalanches start at 30 to 45°'},
 {n:'Precipitous',max:71.6,d:'crags and ice walls'},
 {n:'Cliffed',max:90,d:'cliffs'}];
let STATS={key:'',map:null};

function slopeHist(grids){
 const cnt=new Array(SLOPE_CLASSES.length).fill(0),all=[];
 for(const{g,nx,ny,dx,dy}of grids)
  for(let j=0;j<ny;j+=2)for(let i=0;i<nx;i+=2){const i0=Math.max(0,i-1),i1=Math.min(nx-1,i+1),j0=Math.max(0,j-1),j1=Math.min(ny-1,j+1);
   const gx=(g[j*nx+i1]-g[j*nx+i0])/((i1-i0)*dx),gy=(g[j1*nx+i]-g[j0*nx+i])/((j1-j0)*dy),deg=Math.atan(Math.hypot(gx,gy)/S.scale)*180/Math.PI;
   all.push(deg);let c=0;while(c<SLOPE_CLASSES.length-1&&deg>SLOPE_CLASSES[c].max)c++;cnt[c]++}
 all.sort((a,b)=>a-b);const n=all.length||1,pct=q=>all[Math.min(all.length-1,Math.floor(all.length*q))]||0;
 return{pc:cnt.map(c=>c/n*100),mean:all.reduce((a,b)=>a+b,0)/n,med:pct(0.5),p90:pct(0.9),max:all[all.length-1]||0};
}
function tileGrid(idx){const c=L.cells[idx],pl=getPlaced(c.p,c.m,idx),pat=patterns[c.p];return{g:pl.g,nx:pl.nx,ny:pl.ny,dx:pat.dx,dy:pat.dy}}
function statsTable(map,tile){
 const r=v=>Math.round(v),cell=p=>`<td><div class="bar"><i style="width:${Math.min(100,p)}%"></i></div>${p<0.05?'0':p<1?'<1':r(p)}%</td>`,sum=(t,st)=>`<p class="sub st-h">${t}: mean ${r(st.mean)}°, median ${r(st.med)}°, 90% under ${r(st.p90)}°, steepest ${r(st.max)}°</p>`;
 return sum('Whole map',map)+(tile?sum(`Selected tile (row ${Math.floor(sel/S.cols)+1}, column ${sel%S.cols+1})`,tile):'')+
 `<table class="st"><thead><tr><th>Class</th><th>Slope</th><th>Map</th>${tile?`<th>Tile<span class="tn">${esc2(tileLabel(sel))}</span></th>`:''}</tr></thead><tbody>${SLOPE_CLASSES.map((c,i)=>{const lo=i?SLOPE_CLASSES[i-1].max:0,p=map.pc[i];
  return`<tr${p<0.05&&(!tile||tile.pc[i]<0.05)?' class="dim"':''}><td><b>${c.n}</b><span>${c.d}</span></td><td>${fmt(lo)} to ${i===SLOPE_CLASSES.length-1?'90':fmt(c.max)}°</td>${cell(p)}${tile?cell(tile.pc[i]):''}</tr>`}).join('')}</tbody></table>`;
}
function updateStats(){
 const box=$('#slopeStats');if(!box||!patterns.length||!L.cells.length)return;
 const key=JSON.stringify([genV,S.scale,CH&&CH.sig,LN&&LN.sig,L.cells]);
 if(STATS.key!==key){STATS={key,map:slopeHist(L.cells.map((_,i)=>tileGrid(i)))}}
 updateLayerInfo();
 const html=statsTable(STATS.map,sel>=0?slopeHist([tileGrid(sel)]):null);
 const tl=S.fixed&&FX&&FX.tiltDeg>3?`<p class="st-warn">Corner elevations tilt the whole map by about ${Math.round(FX.tiltDeg)}°, which ${FX.tiltDeg>15?'dominates':'adds to'} these slopes. Bring the corner elevations closer together for flatter ground.</p>`:'';
 box.innerHTML=tl+html;
}

// layered print estimate: one board per major (index) contour, stacked from the lowest major line on the map
const BOARDS={card:{l:'1/8 in cardboard',t:0.125},foam:{l:'3/16 in foamboard',t:0.1875}};
let LAYERS={key:'',r:null};
function layerEstimate(){
 const key=JSON.stringify([STATS.key,S.interval,S.indexEvery,S.layerBoard,S.layerVEOn,S.layerVEN,S.page,S.margin]);if(LAYERS.key===key)return LAYERS.r;
 const major=S.interval*Math.max(1,Math.round(S.indexEvery)),b=BOARDS[S.layerBoard]||BOARDS.foam,boardM=b.t*S.scale;
 // height per board: one major contour by default, or set from the vertical exaggeration (board thickness at map scale / exaggeration)
 // as a vertical scale 1:N the stack is N times flatter than true, so each board stands for N board thicknesses of ground
 // rounded to a whole number of major contours, so every cut falls on a printed major contour (x.0 or x.5 m with the defaults)
 const step=S.layerVEOn?Math.max(1,Math.round(boardM*Math.max(1,S.layerVEN)/major))*major:major;
 const ext=L.cells.map((_,i)=>{const g=tileGrid(i).g;let lo=Infinity,hi=-Infinity;for(const v of g){if(v<lo)lo=v;if(v>hi)hi=v}return[lo,hi]});
 const zmin=Math.min(...ext.map(e=>e[0])),zmax=Math.max(...ext.map(e=>e[1])),base=Math.floor(zmin/step+1e-9);
 // a tile needs boards from the map's base level up to the highest cut line that has ground above it on that tile;
 // boards at or below the tile's own lowest ground are full, uncut sheets (its base, and any that keep it level with its neighbours)
 const per=ext.map(([lo,hi])=>{const top=Math.ceil(hi/step-1e-9)-1,n=Math.max(1,top-base+1),full=Math.max(1,Math.min(n,Math.floor(lo/step+1e-9)-base+1));
  // board k (from the bottom) is the ground at or above (base+k-1) x step: full sheets first, then one board cut on each contour up to the top
  const cuts=[];for(let k=full;k<n;k++)cuts.push((base+k)*step);return{n,full,cuts}});
 const total=per.reduce((a,p)=>a+p.n,0),full=per.reduce((a,p)=>a+p.full,0),mx=Math.max(...per.map(p=>p.n)),mn=Math.min(...per.map(p=>p.n));
 const o=planPanels(),pp=o.nc*o.nr;
 // vertical exaggeration: stack height compared with true height at the map scale = board thickness at map scale / height per board
 return LAYERS={key,r:{per,major,step,b,boardM,ve:boardM/step,levels:Math.ceil(zmax/step-1e-9)-base,zmin,zmax,base,total,full,mx,mn,pp,tiles:L.cells.length}}.r;
}
function updateLayerInfo(){
 for(const k of['layerVEN']){$('#c_'+k).disabled=!S.layerVEOn;$('#c_'+k).closest('.row').style.opacity=S.layerVEOn?'':'.45'}
 const el=$('#c_layerInfo');if(!el||!STATS.map)return;const r=layerEstimate(),ve=r.ve>=1?`${fmt(Math.round(r.ve*10)/10)}:1`:`1:${fmt(Math.round(10/r.ve)/10)}`;
 el.innerHTML=(S.layerVEOn?`<b>One board per ${lenTxt(r.step)} of height</b>, the nearest whole number of major contours to the chosen 1:${S.layerVEN}, so the stack's actual vertical scale is <b>${ve}</b> ${r.ve>0.99?'(about true height)':`(${fmt(Math.round(1/r.ve*10)/10)} times flatter than the ground)`}: a ${r.b.l} sheet is ${lenTxt(r.boardM)} at the map scale. Every cut falls on a printed major contour (every ${Math.round(r.step/r.major)} of them, ${lenTxt(r.major)} apart).<br>`:
   `<b>One board per major contour: ${lenTxt(r.major)}</b> (contour interval ${lenTxt(S.interval)} x every ${Math.max(1,Math.round(S.indexEvery))}). A ${r.b.l} sheet is ${lenTxt(r.boardM)} at the map scale, so the stack has a <b>${ve} vertical scale</b>${r.ve<0.95?' (flatter than true)':r.ve>1.05?' (taller than true)':' (about true height)'}. Check Set vertical scale to choose it instead.<br>`)+
  `The map spans ${elevNum(r.zmin)} to ${elevTxt(r.zmax)}, so it slices into ${r.levels} level${r.levels===1?'':'s'} of boards.<br>`+
  `<b>Boards: ${S.cols} x ${S.rows} tiles x ${r.mn===r.mx?r.mx:r.mn+' to '+r.mx} layer${r.mx===1?'':'s'} = ${r.total.toLocaleString()}</b>`+` (${r.full} of them full, uncut sheets: every tile's base board, plus any that keep low tiles level with their neighbours)`+`. `+
  `Tallest stack: ${r.mx} boards, ${fmt(Math.round(r.mx*r.b.t*1000)/1000)} in (${fmt(Math.round(r.mx*r.b.t*25.4*10)/10)} mm).`+
  (r.pp>1?` Each board's print is split across ${r.pp} paper sheets, so ${(r.total*r.pp).toLocaleString()} printed pages.`:` One printed page per board: ${r.total.toLocaleString()} pages.`)+
  // boards per tile, laid out like the map
  `<table class="lyrs"><caption>Boards per tile</caption>`+Array.from({length:S.rows},(_,ri)=>'<tr>'+Array.from({length:S.cols},(_,ci)=>{const q=r.per[ri*S.cols+ci];return`<td><span>R${ri+1} C${ci+1}</span><b>${q.n}</b><i>${q.cuts.length?'top '+elevNum(q.cuts[q.cuts.length-1]):'flat'}</i></td>`}).join('')+'</tr>').join('')+'</table>';
}

// the layer plan as text: for each tile, its full sheets and the contour each cut board follows
function layerPlanText(){
 const r=layerEstimate(),u=un(),ve=r.ve>=1?`${fmt(Math.round(r.ve*10)/10)}:1`:`1:${fmt(Math.round(10/r.ve)/10)}`,L1=[];
 L1.push(`${S.mapName||'Arctic terrain'}: layer plan (Arctic terrain tiles v${APP_VERSION}, seed ${S.seed})`);
 L1.push(`Board: ${r.b.l}. One board per ${lenTxt(r.step)} of height, vertical scale ${ve}${S.layerVEOn?'':' (one board per major contour)'}.`);
 L1.push(`Tiles: ${S.cols} x ${S.rows}, each ${fmt(S.tileW)} x ${fmt(S.tileH)} in. Total boards: ${r.total.toLocaleString()}, of which ${r.full} are full, uncut sheets.`);
 L1.push('Stack each tile from the bottom: its full sheets first, then each cut board, cut along the listed contour (keep the side that is higher ground).','');
 L1.push('Summary:');for(let ri=0;ri<S.rows;ri++)L1.push(Array.from({length:S.cols},(_,ci)=>`R${ri+1} C${ci+1}: ${r.per[ri*S.cols+ci].n}`).join('   '));L1.push('');
 r.per.forEach((q,i)=>{L1.push(`R${Math.floor(i/S.cols)+1} C${i%S.cols+1}: ${q.n} board${q.n===1?'':'s'}`);
  // mark the first (bottom) and last (top) layer of each tile
  const tag=k=>k===1&&q.n===1?'  <- FIRST and LAST layer (bottom and top)':k===1?'  <- FIRST layer (bottom)':k===q.n?'  <- LAST layer (top)':'';
  for(let k=1;k<=q.full;k++)L1.push(`  board ${k}: full sheet${tag(k)}`);
  q.cuts.forEach((z,j)=>{const k=q.full+j+1;L1.push(`  board ${k}: cut on the ${elevNum(z)} ${u} AML contour${tag(k)}`)})});
 return L1.join('\n')+'\n';
}
