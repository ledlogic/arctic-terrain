/* Arctic terrain tiles. Copyright (c) 2026 Jeff Conrad. MIT License, see LICENSE */
/* drawing */

let _grain,_grainC;function grain(){if(_grain&&_grainC===S.contourColor)return _grain;_grainC=S.contourColor;const gc=hexRgb(S.contourColor);const c=document.createElement('canvas');c.width=c.height=192;const x=c.getContext('2d'),d=x.createImageData(192,192),r=makeRng(7);
 for(let i=0;i<d.data.length;i+=4)if(r()<0.22){d.data[i]=gc[0];d.data[i+1]=gc[1];d.data[i+2]=gc[2];d.data[i+3]=40+Math.floor(r()*120)}x.putImageData(d,0,0);return _grain=c}
function smoothPath(ctx,p,closed){const n=p.length;if(n<2)return;
 if(closed){ctx.moveTo((p[n-1][0]+p[0][0])/2,(p[n-1][1]+p[0][1])/2);for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n];ctx.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2)}ctx.closePath()}
 else{ctx.moveTo(p[0][0],p[0][1]);for(let i=1;i<n-1;i++){const a=p[i],b=p[i+1];ctx.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2)}ctx.lineTo(p[n-1][0],p[n-1][1])}}
function polyline(ctx,p){ctx.beginPath();ctx.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)ctx.lineTo(p[i][0],p[i][1])}
// width profile: pinched to a point at both ends, swelling and narrowing smoothly along the length.
// The variation is seeded from the crack's length and point count, which survive flips and turns.
function crackPoly(ctx,p,w){const n=p.length,cum=[0];for(let i=1;i<n;i++)cum.push(cum[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));const T=cum[n-1]||1,Lp=[],Rp=[];
 const sd=Math.abs(Math.sin(T*91.7+n*7.3)*43758.5)%1,l1=0.3+sd*0.4,l2=0.9+((sd*7.13)%1)*0.9,f1=sd*6.28,f2=sd*17.1;
 for(let i=0;i<n;i++){const a=p[Math.max(0,i-1)],b=p[Math.min(n-1,i+1)],d=nrm([b[0]-a[0],b[1]-a[1]]),s=cum[i],k=Math.pow(Math.sin(Math.PI*s/T),0.75),
  v=0.5+0.5*(0.6*Math.sin(2*Math.PI*s/l1+f1)+0.4*Math.sin(2*Math.PI*s/l2+f2)),hw=w*0.5*(0.04+0.96*k)*(0.35+1.3*v);
  Lp.push([p[i][0]-d[1]*hw,p[i][1]+d[0]*hw]);Rp.push([p[i][0]+d[1]*hw,p[i][1]-d[0]*hw])}
 ctx.beginPath();ctx.moveTo(Lp[0][0],Lp[0][1]);for(const q of Lp)ctx.lineTo(q[0],q[1]);for(let i=n-1;i>=0;i--)ctx.lineTo(Rp[i][0],Rp[i][1]);ctx.closePath()}
function renderTile(ctx,ox,oy,ppi,p,m,minPx=0.6,cell=-1){
 const W=S.tileW,H=S.tileH,pl=getPlaced(p,m,cell),tw=W*ppi,th=H*ppi;
 ctx.save();ctx.beginPath();ctx.rect(ox,oy,tw,th);ctx.clip();
 ctx.fillStyle=S.paperColor;ctx.fillRect(ox,oy,tw,th);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
 ctx.drawImage(pl.shade,0.5,0.5,pl.nx-1,pl.ny-1,ox,oy,tw,th);
 if(S.grain>0){const pt=ctx.createPattern(grain(),'repeat'),s=ppi/150;pt.setTransform(new DOMMatrix([s,0,0,s,ox,oy]));ctx.globalAlpha=S.grain;ctx.fillStyle=pt;ctx.fillRect(ox,oy,tw,th);ctx.globalAlpha=1}
 ctx.translate(ox,oy);ctx.scale(ppi,ppi);ctx.lineJoin='round';ctx.lineCap='round';const mw=minPx/ppi;
 for(const lv of pl.levels){ctx.strokeStyle=lv.idx?S.indexColor:S.contourColor;ctx.lineWidth=Math.max((lv.idx?0.011:0.0065)*S.lineWeight,mw*(lv.idx?1.4:1));ctx.beginPath();for(const ln of lv.lines)smoothPath(ctx,ln.pts,ln.closed);ctx.stroke()}
 // square grid (drawn into the tile, so it prints): continuous from the map's top-left, from each tile's top-left, or centred on each tile
 if(S.gridOn&&S.gridSize>0){const g=S.gridSize,mapA=S.gridAlign==='map'&&cell>=0;
  const org=S.gridAlign==='origin',x0=mapA?(((-(cell%S.cols)*W)%g)+g)%g:org?0:(W-Math.floor(W/g+1e-9)*g)/2,y0=mapA?(((-Math.floor(cell/S.cols)*H)%g)+g)%g:org?0:(H-Math.floor(H/g+1e-9)*g)/2;
  ctx.save();ctx.globalAlpha=0.55;ctx.strokeStyle=S.indexColor;ctx.lineWidth=Math.max(0.006*S.lineWeight,mw);ctx.lineCap='butt';ctx.beginPath();
  for(let x=x0;x<=W+1e-6;x+=g){ctx.moveTo(x,0);ctx.lineTo(x,H)}for(let y=y0;y<=H+1e-6;y+=g){ctx.moveTo(0,y);ctx.lineTo(W,y)}ctx.stroke();ctx.restore()}
 if(cell>=0&&CH&&CH.hits[cell]){const tx=(cell%S.cols)*W,ty=Math.floor(cell/S.cols)*H;ctx.save();ctx.translate(-tx,-ty);
  for(const d of CH.dec){if(d.bb[2]<tx-0.2||d.bb[0]>tx+W+0.2||d.bb[3]<ty-0.2||d.bb[1]>ty+H+0.2)continue;
   if(d.kind==='flow'){ctx.globalAlpha=0.55;ctx.strokeStyle=S.contourColor;ctx.lineWidth=Math.max(0.005*S.lineWeight,mw);ctx.beginPath();smoothPath(ctx,d.pts,false);ctx.stroke()}
   else if(d.kind==='braid'){ctx.globalAlpha=0.4;ctx.strokeStyle=S.crackColor;ctx.lineWidth=Math.max(d.w*S.lineWeight,mw);ctx.beginPath();smoothPath(ctx,d.pts,false);ctx.stroke()}
   else{const w=d.w*S.crackWidth;ctx.globalAlpha=0.5;ctx.strokeStyle=S.haloColor;ctx.lineWidth=Math.max(w*3.2,1.5/ppi);polyline(ctx,d.pts);ctx.stroke();ctx.globalAlpha=0.9;ctx.fillStyle=S.crackColor;crackPoly(ctx,d.pts,w);ctx.fill()}}
  ctx.globalAlpha=1;ctx.restore()}
 for(const c of pl.cracks){if(c.kind==='gap'){drawGap(ctx,c,ppi);continue}const w=Math.min(c.w*S.crackWidth,c.cap??Infinity),hair=c.kind==='hair';
  ctx.globalAlpha=hair?0.22:0.5;ctx.strokeStyle=S.haloColor;ctx.lineWidth=Math.max(w*3.2,1.5/ppi);polyline(ctx,c.pts);ctx.stroke();
  ctx.globalAlpha=hair?0.55:0.92;ctx.fillStyle=S.crackColor;crackPoly(ctx,c.pts,w);ctx.fill();
  if(w*ppi<1){ctx.globalAlpha=hair?0.35:0.6;ctx.strokeStyle=S.crackColor;ctx.lineWidth=0.7/ppi;polyline(ctx,c.pts);ctx.stroke()}}
 ctx.globalAlpha=1;ctx.restore();
 const fs=Math.max(0.085*ppi,9);   // printed 0.085 in tall; at least 9 px on screen so the fitted map shows them
 if(S.labels&&ppi>=20){ctx.save();ctx.beginPath();ctx.rect(ox,oy,tw,th);ctx.clip();ctx.font=`600 ${fs}px system-ui,sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';
  for(const lv of pl.levels){if(!lv.idx)continue;for(const ln of lv.lines){const q=ln.pts,cum=[0];for(let i=1;i<q.length;i++)cum.push(cum[i-1]+Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]));const T=cum[cum.length-1];if(T<1.5)continue;
   for(const f of[0.35,0.65]){const tgt=T*f;let i=1;while(i<q.length-1&&cum[i]<tgt)i++;const x=q[i][0],y=q[i][1];if(x<0.35||y<0.35||x>W-0.35||y>H-0.35)continue;
    let a=Math.atan2(q[i][1]-q[i-1][1],q[i][0]-q[i-1][0]);
    // read from low to high: the top of the text faces uphill (USGS style), even if that turns it upside down
    // compare the ground a little way to each side of the label (0.25 in), which is steadier than a one-cell gradient
    {const gx0=W/(pl.nx-1),gy0=H/(pl.ny-1),G=pl.g,n=pl.nx,hAt=(px,py)=>{const fx=clamp(px/gx0,0,pl.nx-1.001),fy=clamp(py/gy0,0,pl.ny-1.001),i0=fx|0,j0=fy|0,tx=fx-i0,ty=fy-j0;
      return(G[j0*n+i0]*(1-tx)+G[j0*n+i0+1]*tx)*(1-ty)+(G[(j0+1)*n+i0]*(1-tx)+G[(j0+1)*n+i0+1]*tx)*ty},ux=Math.sin(a),uy=-Math.cos(a),d=0.25;
     if(hAt(x+ux*d,y+uy*d)<hAt(x-ux*d,y-uy*d))a+=Math.PI}
    ctx.save();ctx.translate(ox+x*ppi,oy+y*ppi);ctx.rotate(a);const t=elevNum(lv.level);ctx.lineWidth=fs*0.45;ctx.strokeStyle=S.paperColor;ctx.strokeText(t,0,0);ctx.fillStyle=S.indexColor;ctx.fillText(t,0,0);ctx.restore();break}}}
  ctx.restore()}
 // very small map name and tile name in the bottom-right corner of every tile (prints too)
 {const nm=S.mapName?S.mapName.trim():'',tn=cell>=0?`R${Math.floor(cell/S.cols)+1} C${cell%S.cols+1}`:'',t=[nm,tn].filter(Boolean).join(' · ');
  if(t){const fs2=ppi<150?Math.max(0.06*ppi,7):0.06*ppi,pad=0.1*ppi;ctx.save();ctx.font=`500 ${fs2}px system-ui,sans-serif`;ctx.textAlign='right';ctx.textBaseline='alphabetic';
   ctx.lineWidth=fs2*0.35;ctx.lineJoin='round';ctx.strokeStyle=S.paperColor;ctx.strokeText(t,ox+tw-pad,oy+th-pad);ctx.fillStyle=S.indexColor;ctx.fillText(t,ox+tw-pad,oy+th-pad);ctx.restore()}}
}
// the tile's name as shown in its corner on the map
function tileLabel(idx){const c=L.cells[idx],r=Math.floor(idx/S.cols),k=idx%S.cols;
 return(`R${r+1} C${k+1}`)+(CH&&CH.hits[idx]?' ~':'')+(LN&&LN.hits[idx]?' |':'')}
let view={ppi:1,gap:0,off:null};
// map zoom: multiples of the fit-to-window size, capped so the canvas stays a sensible size
const ZOOMS=[1,1.5,2,3,4];let ZOOM=1;
function zoomCap(totW,totH,base,dpr){return Math.max(1,Math.sqrt(40e6/(totW*totH))/(base*dpr))}
function setZoom(z){const st=$('#stage'),cx=(st.scrollLeft+st.clientWidth/2)/Math.max(1,st.scrollWidth),cy=(st.scrollTop+st.clientHeight/2)/Math.max(1,st.scrollHeight);
 ZOOM=z;drawView();st.scrollLeft=cx*st.scrollWidth-st.clientWidth/2;st.scrollTop=cy*st.scrollHeight-st.clientHeight/2}
function drawView(){
 const cv=document.createElement('canvas'),st=$('#stage'),gap=0,W=S.tileW,H=S.tileH,totW=S.cols*W+(S.cols-1)*gap,totH=S.rows*H+(S.rows-1)*gap;
 const dpr=window.devicePixelRatio||1,base=Math.max(3,Math.min((st.clientWidth-28)/totW,(st.clientHeight-28)/totH)),cap=zoomCap(totW,totH,base,dpr);if(ZOOM>cap)ZOOM=cap;const ppi=base*ZOOM;
 $('#zoomPct').textContent=Math.round(ZOOM*100)+'%';$('#zoomIn').disabled=!ZOOMS.some(z=>z>ZOOM+1e-6&&z<=cap+1e-6);$('#zoomOut').disabled=ZOOM<=1;$('#zoomFit').disabled=ZOOM===1;
 cv.width=Math.round(totW*ppi*dpr);cv.height=Math.round(totH*ppi*dpr);const vc=$('#view');vc.width=cv.width;vc.height=cv.height;vc.style.width=totW*ppi+'px';vc.style.height=totH*ppi+'px';
 const ctx=cv.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle=gap?'#c9d3dc':S.paperColor;ctx.fillRect(0,0,totW*ppi,totH*ppi);view={ppi,gap,off:cv,dpr};
 L.cells.forEach((c,idx)=>{const r=Math.floor(idx/S.cols),k=idx%S.cols,ox=k*(W+gap)*ppi,oy=r*(H+gap)*ppi;renderTile(ctx,ox,oy,ppi,c.p,c.m,0.6/dpr*1.2,idx);
  if(S.showIds){const t=tileLabel(idx);ctx.font='600 12px system-ui,sans-serif';const tw=ctx.measureText(t).width;
   ctx.fillStyle='rgba(255,255,255,.85)';ctx.fillRect(ox+5,oy+5,tw+10,18);ctx.fillStyle=S.tileEdges?'#137a36':'#34506b';ctx.fillText(t,ox+10,oy+18)}});
 // tile edges in green (screen only, never printed)
 if(S.tileEdges){ctx.save();ctx.strokeStyle='rgba(29,154,74,.28)';ctx.lineWidth=1.5;ctx.beginPath();
  for(let k=0;k<=S.cols;k++){const x=Math.min(Math.max(k*W*ppi,0.75),totW*ppi-0.75);ctx.moveTo(x,0);ctx.lineTo(x,totH*ppi)}
  for(let r=0;r<=S.rows;r++){const y=Math.min(Math.max(r*H*ppi,0.75),totH*ppi-0.75);ctx.moveTo(0,y);ctx.lineTo(totW*ppi,y)}
  ctx.stroke();ctx.restore()}
 // the selected tile: the same 1.5 px border on the tile's own edges, in a brighter green, so nothing shifts
 if(sel>=0){const k=sel%S.cols,r=Math.floor(sel/S.cols),cl=(v,m)=>Math.min(Math.max(v,0.75),m-0.75),x0=cl(k*W*ppi,totW*ppi),x1=cl((k+1)*W*ppi,totW*ppi),y0=cl(r*H*ppi,totH*ppi),y1=cl((r+1)*H*ppi,totH*ppi);
  ctx.save();ctx.strokeStyle='#1fbf55';ctx.lineWidth=1.5;ctx.strokeRect(x0,y0,x1-x0,y1-y0);ctx.restore()}
 composeView();drawScaleBar(ppi);
}
// topo-style scale bar: alternating segments in metres sized to the current zoom, with ratio and contour interval
function scaleRatio(){return Math.round(S.scale/0.0254)}
function drawScaleBar(ppi){
 const box=$('#scalebar'),mpp=S.scale*uf()/ppi,target=170*mpp,k=Math.pow(10,Math.floor(Math.log10(target))),f=target/k,len=(f>=5?5:f>=2?2:1)*k,px=len/mpp,seg=4,sw=px/seg;
 const lab=v=>fmt(Math.round(v*1000)/1000);
 let svg=`<svg width="${Math.ceil(px+40)}" height="30" viewBox="0 0 ${Math.ceil(px+40)} 30" aria-hidden="true"><g transform="translate(8,6)">`;
 for(let i=0;i<seg;i++)svg+=`<rect x="${i*sw}" y="0" width="${sw}" height="7" fill="${i%2?'#fff':'#1d2a36'}" stroke="#1d2a36" stroke-width="1"/>`;
 for(const[i,v]of[[0,0],[seg/2,len/2],[seg,len]])svg+=`<line x1="${i*sw}" y1="0" x2="${i*sw}" y2="11" stroke="#1d2a36"/><text x="${i*sw}" y="22" text-anchor="middle" font-size="11" fill="#1d2a36">${lab(v)}${i===seg?' '+un():''}</text>`;
 svg+='</g></svg>';
 box.innerHTML=svg+`<div class="cap">Scale 1:${scaleRatio()} (1 in = ${lenTxt(S.scale)}) · Contour interval: ${S.indexEvery>0?`major ${lenTxt(S.interval*Math.round(S.indexEvery))}, minor ${lenTxt(S.interval)}`:lenTxt(S.interval)} · Elevations in ${S.units==='ft'?'feet':'metres'} above mean level (AML)</div>`;
 box.setAttribute('aria-label',`Map scale: bar of ${lab(len)} ${S.units==='ft'?'feet':'metres'}; scale 1 to ${scaleRatio()}; contour interval ${lenTxt(S.interval)}`);
}
// screen only: the tiles plus the adjustment-line overlay, which never goes into exports
function composeView(){const vc=$('#view');if(!view.off)return;const ctx=vc.getContext('2d');ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,vc.width,vc.height);ctx.drawImage(view.off,0,0);ctx.setTransform(view.dpr,0,0,view.dpr,0,0);if(typeof drawHL==='function')drawHL(ctx);drawCornerLabels(ctx);drawLineOverlay(ctx);drawChanEnds(ctx);drawPins(ctx)}
// italic elevation labels at map corners set to an elevation (screen only, never printed)
function drawCornerLabels(ctx){
 const MW=S.cols*S.tileW,MH=S.rows*S.tileH,cs=[['elevTL',0,0],['elevTR',MW,0],['elevBL',0,MH],['elevBR',MW,MH]].filter(c=>S[c[0]]!=null);if(!cs.length)return;
 ctx.save();ctx.font='italic 600 12px system-ui,sans-serif';ctx.lineWidth=3.5;ctx.strokeStyle='rgba(255,255,255,.95)';ctx.fillStyle='#22323f';
 for(const[k,x,y]of cs){const s=toScr([x,y]),t=`(${elevTxt(S[k])})`;ctx.textAlign=x?'right':'left';ctx.textBaseline=y?'bottom':'top';
  const px=s[0]+(x?-6:6),py=s[1]+(y?-6:6+(S.showIds?24:0));ctx.strokeText(t,px,py);ctx.fillText(t,px,py)}
 ctx.restore();
}
function drawLib(){
 const lib=$('#lib');lib.innerHTML='';lib.style.display=S.fixed?'none':'';if(S.fixed)return;const dpr=window.devicePixelRatio||1,tw=120,ppi=tw/S.tileW,th=S.tileH*ppi,cur=sel>=0?L.cells[sel].p:-1;
 for(let i=0;i<S.patterns;i++){const b=document.createElement('button');b.className='th'+(i===cur?' on':'');b.title='Pattern '+pname(i);
  const c=document.createElement('canvas');c.width=Math.round(tw*dpr);c.height=Math.round(th*dpr);c.style.width=tw+'px';c.style.height=th+'px';const x=c.getContext('2d');x.scale(dpr,dpr);renderTile(x,0,0,ppi,i,M.I,0.5);
  const used=L.cells.filter(z=>z.p===i).length;const cap=document.createElement('span');cap.textContent=`${pname(i)}, used ${used}`;b.append(c,cap);
  b.tabIndex=-1;lib.appendChild(b)}
}
function updateSel(){
 const on=sel>=0;$('#pdfSel').disabled=$('#pngSel').disabled=!on;$('#mapTitle').textContent=S.mapName||'';
}
function drawGap(ctx,c,ppi){
 // a true-width crevasse: pale lip, blue ice walls, dark slot, ragged edges
 const p=c.pts,n=p.length,r=makeRng(c.seed),cum=[0];for(let i=1;i<n;i++)cum.push(cum[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));
 const T=cum[n-1]||1,rough=p.map(()=>0.8+r()*0.4),N=p.map((_,i)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(n-1,i+1)],d=nrm([b[0]-a[0],b[1]-a[1]]);return[-d[1],d[0]]});
 const f1=r()*6.28,f2=r()*6.28,l1=0.6+r()*0.6,l2=1.6+r()*1.2,wv=s=>0.6+0.8*(0.5+0.5*(0.6*Math.sin(2*Math.PI*s/l1+f1)+0.4*Math.sin(2*Math.PI*s/l2+f2)));
 const hwAt=i=>c.w/2*Math.pow(Math.sin(Math.PI*cum[i]/T),1.1)*wv(cum[i])*(rough[Math.max(0,i-1)]+rough[i]+rough[Math.min(n-1,i+1)])/3;
 const shape=(k,off)=>{ctx.beginPath();for(let i=0;i<n;i++){const h=hwAt(i)*k,o=hwAt(i)*off;ctx.lineTo(p[i][0]+N[i][0]*(o+h),p[i][1]+N[i][1]*(o+h))}
  for(let i=n-1;i>=0;i--){const h=hwAt(i)*k,o=hwAt(i)*off;ctx.lineTo(p[i][0]+N[i][0]*(o-h),p[i][1]+N[i][1]*(o-h))}ctx.closePath()};
 const cc=hexRgb(S.crackColor),dk=S.crackColor;
 ctx.globalAlpha=0.85;ctx.fillStyle=S.haloColor;shape(1.3,0);ctx.fill();
 const mix=(t)=>{const a=hexRgb(S.haloColor);return`rgb(${a.map((v,i)=>Math.round(v+(cc[i]-v)*t)).join(',')})`};
 ctx.globalAlpha=1;ctx.fillStyle=mix(0.2);shape(1,0);ctx.fill();
 ctx.fillStyle=mix(0.5);shape(0.72,0.12);ctx.fill();
 ctx.fillStyle=dk;shape(0.3,0.22);ctx.fill();
 ctx.strokeStyle=S.crackColor;ctx.lineWidth=Math.max(0.012*S.lineWeight,0.8/ppi);shape(1,0);ctx.stroke();
}
function slopeInfo(){
 let all=[];for(const pt of patterns){if(!pt)continue;const{nx,ny,dx,dy,grid:g}=pt;
  for(let j=1;j<ny-1;j+=2)for(let i=1;i<nx-1;i+=2){const gx=(g[j*nx+i+1]-g[j*nx+i-1])/(2*dx),gy=(g[(j+1)*nx+i]-g[(j-1)*nx+i])/(2*dy);all.push(Math.hypot(gx,gy)/S.scale)}}
 if(!all.length)return'';all.sort((a,b)=>a-b);const deg=v=>Math.round(Math.atan(v)*180/Math.PI);
 return ` Slopes: most under ${deg(all[Math.floor(all.length*0.9)])}°, steepest ${deg(all[all.length-1])}°.`;
}
function updateInfo(){
 for(const k of['gridSize']){$('#c_'+k).disabled=!S.gridOn;$('#c_'+k).closest('.row').style.opacity=S.gridOn?'':'.45'}
 {const g=S.gridSize,wq=Math.floor(S.tileW/g+1e-9),hq=Math.floor(S.tileH/g+1e-9),even=Math.abs(wq*g-S.tileW)<1e-6&&Math.abs(hq*g-S.tileH)<1e-6;
  const rw=fmt(Math.round((S.tileW-wq*g)*100)/100),rh=fmt(Math.round((S.tileH-hq*g)*100)/100);
  $('#c_gridInfo').textContent=!S.gridOn?'Thin square grid, for movement and range. Off.':even?`Each tile holds exactly ${wq} x ${hq} squares, so the grid lines up on every tile.`:`Squares run unbroken across the whole map. A tile isn't a whole number of squares, so each tile's grid depends on its place: print with PDF: every grid tile.`}
 for(const k of['gapAngleMin','gapAngleMax']){$('#c_'+k).disabled=!S.gapAngleOn;$('#c_'+k).closest('.row').style.opacity=S.gapAngleOn?'':'.45'}
 $('#c_gapAngleInfo').textContent=S.gapAngleOn?'Each crevasse runs at a random angle between min and max: 0° is left to right, 90° top to bottom. After touching an angle, + and − change it by 10° (hold Ctrl for 1°) and 0 resets it.':'Unchecked: crevasses follow the contours and the angles are ignored.';
 {const p=MAP_PRESETS[S.mapPreset];$('#c_mapPresetInfo').textContent=p?p.d:'Your own mix of settings. Pick a preset to start from one.'}
 {const h=$('#c_chanRouteHint');h.className='hint2';h.textContent=S.chanRoute==='custom'?'Custom route: you dragged the ends on the map. Drag the + or − square to move an end; pick another route or New channel route to go back to random ends.':'';h.hidden=S.chanRoute!=='custom'}
 $('#c_cornerInfo').textContent='Elevations above mean level (AML). Type an elevation for any corner; leave it blank to leave it free. One set corner raises or lowers the whole map to it; two or more tilt the map between them. Set corners are labelled on the map (screen only). After touching a corner, + and − change it by 1 '+un()+' (hold Ctrl for 0.1 '+un()+') and 0 clears it.';
 $('#c_scaleInfo').textContent=`Each tile covers ${lenNum(S.tileW*S.scale,1)} x ${lenTxt(S.tileH*S.scale,1)}.`+slopeInfo();
 for(const sec of CTRL)for(const c of sec.items)if(c.mm||c.mOnly||c.perM)showVal(c);
 const o=planPanels(),n=o.nc*o.nr;
 const cn='';
 $('#printInfo').textContent=(n===1?`Each tile prints on one ${PAGES[S.page][2]} sheet, ${o.pw>o.ph?'landscape':'portrait'}.`:`Each tile is split across ${n} ${PAGES[S.page][2]} sheets (${o.nc} x ${o.nr}, ${o.pw>o.ph?'landscape':'portrait'}). A larger paper size reduces joins.`)+cn;
}
// spinner while recalculating; the work runs a frame later so the spinner is painted first
function busy(on){const b=$('#busy');if(b)b.classList.toggle('on',on)}
let drawT;function redraw(){cancelAnimationFrame(drawT);busy(true);drawT=requestAnimationFrame(()=>{drawT=requestAnimationFrame(()=>{
 try{ensureLines();ensureChannel();CONTOUR_THIN=1;drawView();if(CONTOUR_THIN>1)setStatus(`Some tiles are very steep, so they show every ${CONTOUR_THIN}th contour (${lenTxt(S.interval*CONTOUR_THIN)} apart)`);updateLineVals();updatePinVals();updateStats();drawLib();updateSel();updateInfo();saveState()}finally{busy(false)}})})}
