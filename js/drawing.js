/* Arctic terrain tiles. Copyright (c) 2026 Jeff (ledlogic). MIT License, see LICENSE.txt */
/* drawing */

let _grain;function grain(){if(_grain)return _grain;const c=document.createElement('canvas');c.width=c.height=192;const x=c.getContext('2d'),d=x.createImageData(192,192),r=makeRng(7);
 for(let i=0;i<d.data.length;i+=4)if(r()<0.22){d.data[i]=120;d.data[i+1]=148;d.data[i+2]=176;d.data[i+3]=40+Math.floor(r()*120)}x.putImageData(d,0,0);return _grain=c}
function smoothPath(ctx,p,closed){const n=p.length;if(n<2)return;
 if(closed){ctx.moveTo((p[n-1][0]+p[0][0])/2,(p[n-1][1]+p[0][1])/2);for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n];ctx.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2)}ctx.closePath()}
 else{ctx.moveTo(p[0][0],p[0][1]);for(let i=1;i<n-1;i++){const a=p[i],b=p[i+1];ctx.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2)}ctx.lineTo(p[n-1][0],p[n-1][1])}}
function polyline(ctx,p){ctx.beginPath();ctx.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)ctx.lineTo(p[i][0],p[i][1])}
function crackPoly(ctx,p,w){const n=p.length,cum=[0];for(let i=1;i<n;i++)cum.push(cum[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));const T=cum[n-1]||1,Lp=[],Rp=[];
 for(let i=0;i<n;i++){const a=p[Math.max(0,i-1)],b=p[Math.min(n-1,i+1)],d=nrm([b[0]-a[0],b[1]-a[1]]),k=Math.pow(Math.sin(Math.PI*cum[i]/T),0.5),hw=w*0.5*(0.08+0.92*k)*(0.85+0.15*Math.sin(i*2.3));
  Lp.push([p[i][0]-d[1]*hw,p[i][1]+d[0]*hw]);Rp.push([p[i][0]+d[1]*hw,p[i][1]-d[0]*hw])}
 ctx.beginPath();ctx.moveTo(Lp[0][0],Lp[0][1]);for(const q of Lp)ctx.lineTo(q[0],q[1]);for(let i=n-1;i>=0;i--)ctx.lineTo(Rp[i][0],Rp[i][1]);ctx.closePath()}
function renderTile(ctx,ox,oy,ppi,p,m,minPx=0.6,cell=-1){
 const W=S.tileW,H=S.tileH,pl=getPlaced(p,m,cell),tw=W*ppi,th=H*ppi;
 ctx.save();ctx.beginPath();ctx.rect(ox,oy,tw,th);ctx.clip();
 ctx.fillStyle='#fff';ctx.fillRect(ox,oy,tw,th);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
 ctx.drawImage(pl.shade,0.5,0.5,pl.nx-1,pl.ny-1,ox,oy,tw,th);
 if(S.grain>0){const pt=ctx.createPattern(grain(),'repeat'),s=ppi/150;pt.setTransform(new DOMMatrix([s,0,0,s,ox,oy]));ctx.globalAlpha=S.grain;ctx.fillStyle=pt;ctx.fillRect(ox,oy,tw,th);ctx.globalAlpha=1}
 ctx.translate(ox,oy);ctx.scale(ppi,ppi);ctx.lineJoin='round';ctx.lineCap='round';const mw=minPx/ppi;
 for(const lv of pl.levels){ctx.strokeStyle=lv.idx?S.indexColor:S.contourColor;ctx.lineWidth=Math.max((lv.idx?0.011:0.0065)*S.lineWeight,mw*(lv.idx?1.4:1));ctx.beginPath();for(const ln of lv.lines)smoothPath(ctx,ln.pts,ln.closed);ctx.stroke()}
 if(cell>=0&&CH&&CH.hits[cell]){const tx=(cell%S.cols)*W,ty=Math.floor(cell/S.cols)*H;ctx.save();ctx.translate(-tx,-ty);
  for(const d of CH.dec){if(d.bb[2]<tx-0.2||d.bb[0]>tx+W+0.2||d.bb[3]<ty-0.2||d.bb[1]>ty+H+0.2)continue;
   if(d.kind==='flow'){ctx.globalAlpha=0.55;ctx.strokeStyle=S.contourColor;ctx.lineWidth=Math.max(0.005*S.lineWeight,mw);ctx.beginPath();smoothPath(ctx,d.pts,false);ctx.stroke()}
   else if(d.kind==='braid'){ctx.globalAlpha=0.4;ctx.strokeStyle=S.crackColor;ctx.lineWidth=Math.max(d.w*S.lineWeight,mw);ctx.beginPath();smoothPath(ctx,d.pts,false);ctx.stroke()}
   else{const w=d.w*S.crackWidth;ctx.globalAlpha=0.5;ctx.strokeStyle=S.haloColor;ctx.lineWidth=Math.max(w*3.2,1.5/ppi);polyline(ctx,d.pts);ctx.stroke();ctx.globalAlpha=0.9;ctx.fillStyle=S.crackColor;crackPoly(ctx,d.pts,w);ctx.fill()}}
  ctx.globalAlpha=1;ctx.restore()}
 for(const c of pl.cracks){const w=c.w*S.crackWidth,hair=c.kind==='hair';
  ctx.globalAlpha=hair?0.22:0.5;ctx.strokeStyle=S.haloColor;ctx.lineWidth=Math.max(w*3.2,1.5/ppi);polyline(ctx,c.pts);ctx.stroke();
  ctx.globalAlpha=hair?0.55:0.92;ctx.fillStyle=S.crackColor;crackPoly(ctx,c.pts,w);ctx.fill();
  if(w*ppi<1){ctx.globalAlpha=hair?0.35:0.6;ctx.strokeStyle=S.crackColor;ctx.lineWidth=0.7/ppi;polyline(ctx,c.pts);ctx.stroke()}}
 ctx.globalAlpha=1;ctx.restore();
 const fs=0.085*ppi;
 if(S.labels&&fs>=5){ctx.save();ctx.beginPath();ctx.rect(ox,oy,tw,th);ctx.clip();ctx.font=`600 ${fs}px system-ui,sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';
  for(const lv of pl.levels){if(!lv.idx)continue;for(const ln of lv.lines){const q=ln.pts,cum=[0];for(let i=1;i<q.length;i++)cum.push(cum[i-1]+Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]));const T=cum[cum.length-1];if(T<1.5)continue;
   for(const f of[0.35,0.65]){const tgt=T*f;let i=1;while(i<q.length-1&&cum[i]<tgt)i++;const x=q[i][0],y=q[i][1];if(x<0.35||y<0.35||x>W-0.35||y>H-0.35)continue;
    let a=Math.atan2(q[i][1]-q[i-1][1],q[i][0]-q[i-1][0]);if(a>Math.PI/2)a-=Math.PI;if(a<-Math.PI/2)a+=Math.PI;
    ctx.save();ctx.translate(ox+x*ppi,oy+y*ppi);ctx.rotate(a);const t=String(Math.round(lv.level));ctx.lineWidth=fs*0.45;ctx.strokeStyle='#fff';ctx.strokeText(t,0,0);ctx.fillStyle=S.indexColor;ctx.fillText(t,0,0);ctx.restore();break}}}
  ctx.restore()}
}
let view={ppi:1,gap:0};
function drawView(){
 const cv=$('#view'),st=$('#stage'),gap=S.showSeams?0.15:0,W=S.tileW,H=S.tileH,totW=S.cols*W+(S.cols-1)*gap,totH=S.rows*H+(S.rows-1)*gap;
 const ppi=Math.max(3,Math.min((st.clientWidth-28)/totW,(st.clientHeight-28)/totH)),dpr=window.devicePixelRatio||1;
 cv.width=Math.round(totW*ppi*dpr);cv.height=Math.round(totH*ppi*dpr);cv.style.width=totW*ppi+'px';cv.style.height=totH*ppi+'px';
 const ctx=cv.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle='#c9d3dc';ctx.fillRect(0,0,totW*ppi,totH*ppi);view={ppi,gap};
 L.cells.forEach((c,idx)=>{const r=Math.floor(idx/S.cols),k=idx%S.cols,ox=k*(W+gap)*ppi,oy=r*(H+gap)*ppi;renderTile(ctx,ox,oy,ppi,c.p,c.m,0.6/dpr*1.2,idx);
  if(S.showIds){const t=pname(c.p)+(S.physical&&det(c.m)<0?' back':'')+(MSHORT[c.m.join(',')]?' '+MSHORT[c.m.join(',')]:'')+(CH&&CH.hits[idx]?' ~':'');ctx.font='600 12px system-ui,sans-serif';const tw=ctx.measureText(t).width;
   ctx.fillStyle='rgba(255,255,255,.85)';ctx.fillRect(ox+5,oy+5,tw+10,18);ctx.fillStyle='#34506b';ctx.fillText(t,ox+10,oy+18)}
  if(idx===sel){ctx.strokeStyle='#3a78ad';ctx.lineWidth=3;ctx.strokeRect(ox+1.5,oy+1.5,W*ppi-3,H*ppi-3)}});
}
function drawLib(){
 const lib=$('#lib');lib.innerHTML='';const dpr=window.devicePixelRatio||1,tw=120,ppi=tw/S.tileW,th=S.tileH*ppi,cur=sel>=0?L.cells[sel].p:-1;
 for(let i=0;i<S.patterns;i++){const b=document.createElement('button');b.className='th'+(i===cur?' on':'');b.title=sel>=0?'Use this pattern on the selected tile':'Pattern '+pname(i);
  const c=document.createElement('canvas');c.width=Math.round(tw*dpr);c.height=Math.round(th*dpr);c.style.width=tw+'px';c.style.height=th+'px';const x=c.getContext('2d');x.scale(dpr,dpr);renderTile(x,0,0,ppi,i,M.I,0.5);
  const used=L.cells.filter(z=>z.p===i).length;const cap=document.createElement('span');cap.textContent=`${pname(i)}, used ${used}`;b.append(c,cap);
  b.onclick=()=>{if(sel>=0){L.cells[sel].p=i;redraw()}};lib.appendChild(b)}
}
function updateSel(){
 const on=sel>=0,sq=isSquare();$('#rotBtn').textContent=sq?'Rotate 90°':'Rotate 180°';
 for(const b of document.querySelectorAll('#selbar button,#selbar select'))b.disabled=!on;
 $('#pdfSel').disabled=$('#pngSel').disabled=!on;
 const sp=$('#selPat');sp.innerHTML=Array.from({length:S.patterns},(_,i)=>`<option value="${i}">${pname(i)}</option>`).join('');
 if(!on){$('#selinfo').textContent='Click a tile to edit it';$('#selnote').textContent='';return}
 const c=L.cells[sel];sp.value=c.p;$('#selinfo').textContent=`Row ${Math.floor(sel/S.cols)+1}, column ${sel%S.cols+1}`;
 if(S.physical&&!S.backs)for(const k of['fh','fv'])document.querySelector(`[data-x=${k}]`).disabled=true;
 let note=(S.physical&&det(c.m)<0?'Back side, ':'')+MNAME[c.m.join(',')];
 if(S.physical&&L.cells.filter(z=>z.p===c.p).length>1)note+=`. Pattern ${pname(c.p)} is used more than once, but the set has one of each`;
 $('#selnote').textContent=note;
}
function updateInfo(){
 const o=planPanels(),n=o.nc*o.nr;
 const nc=CH?CH.hits.filter(Boolean).length:0,cn=nc?` The channel crosses ${nc} tiles (marked ~); print those with PDF: every grid tile, since "each pattern once" leaves the channel out.`:'';
 $('#printInfo').textContent=(n===1?`Each tile prints on one ${PAGES[S.page][2]} sheet, ${o.pw>o.ph?'landscape':'portrait'}.`:`Each tile is split across ${n} ${PAGES[S.page][2]} sheets (${o.nc} x ${o.nr}, ${o.pw>o.ph?'landscape':'portrait'}). A larger paper size reduces joins.`)+cn;
}
let drawT;function redraw(){cancelAnimationFrame(drawT);drawT=requestAnimationFrame(()=>{ensureChannel();drawView();drawLib();updateSel();updateInfo();saveState()})}
