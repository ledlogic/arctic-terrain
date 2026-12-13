/* Arctic terrain tiles. Copyright (c) 2026 Jeff (ledlogic). MIT License, see LICENSE.txt */
/* pattern generation */

function blurGrid(a,nx,ny,passes){const t=new Float32Array(a.length);for(let p=0;p<passes;p++){
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const k=j*nx+i;t[k]=(a[k-(i>0)]+a[k]+a[k+(i<nx-1)])/3}
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const k=j*nx+i;a[k]=(t[j>0?k-nx:k]+t[k]+t[j<ny-1?k+nx:k])/3}}}
function genPattern(idx){
 const W=S.tileW,H=S.tileH,nx=Math.round(W*S.res)+1,ny=Math.round(H*S.res)+1,dx=W/(nx-1),dy=H/(ny-1);
 const rng=makeRng(hash(S.seed,'p',idx,L.regen[idx]||0)),nz=makeNoise(rng);
 const ang=rng()*Math.PI,ca=Math.cos(ang),sa=Math.sin(ang),st=S.stretch*(0.75+rng()*0.5),sc=1/(S.feature*(0.8+rng()*0.4)),ox=rng()*500,oy=rng()*500;
 const blobs=[];for(let k=0,nb=1+Math.floor(rng()*3);k<nb;k++)blobs.push({x:rng()*W,y:rng()*H,r:(0.25+rng()*0.35)*Math.max(W,H),a:(rng()*2-1)*0.6});
 const ridgeW=0.03+rng()*0.06,n=new Float32Array(nx*ny);
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
  const x=i*dx,y=j*dy,u=(x*ca+y*sa)*sc/st+ox,v=(-x*sa+y*ca)*sc+oy;
  const wu=u+S.warp*fbm(nz,u*0.6+3.1,v*0.6+7.7,3),wv=v+S.warp*fbm(nz,u*0.6+11.3,v*0.6+1.9,3);
  let h=fbm(nz,wu,wv,S.octaves);const rr=1-Math.abs(nz(wu*1.3+40,wv*1.3+40));h+=ridgeW*(rr*rr-0.45);
  for(const b of blobs){const ex=x-b.x,ey=y-b.y;h+=b.a*Math.exp(-(ex*ex+ey*ey)/(b.r*b.r))}
  n[j*nx+i]=h}
 blurGrid(n,nx,ny,S.smooth);
 let mn=Infinity,mx=-Infinity,sum=0;for(const v of n){if(v<mn)mn=v;if(v>mx)mx=v;sum+=v}
 const mean=sum/n.length,span=(mx-mn)||1,amp=S.relief*(0.8+rng()*0.4);
 const ph=new Float32Array(nx),pv=new Float32Array(ny);let mB=0;
 for(let i=0;i<nx;i++){ph[i]=E.Ph(i/(nx-1));mB+=ph[i]/nx}for(let j=0;j<ny;j++){pv[j]=E.Pv(j/(ny-1));mB+=pv[j]/ny}mB+=E.C;
 const I=new Float32Array(nx*ny);for(let k=0;k<I.length;k++)I[k]=mB+(n[k]-mean)/span*amp;
 // mismatch along each edge, low-passed, spread across the tile (Coons patch) so edges agree without a visible frame
 const sig=1.4*S.res,lp=a=>{const r=Math.ceil(sig*2.5),o=new Float32Array(a.length),w=[];for(let t=-r;t<=r;t++)w.push(Math.exp(-t*t/(2*sig*sig)));
  for(let i=0;i<a.length;i++){let s=0,ws=0;for(let t=-r;t<=r;t++){let q=i+t;if(q<0)q=-q;if(q>=a.length)q=2*a.length-2-q;q=Math.max(0,Math.min(a.length-1,q));s+=a[q]*w[t+r];ws+=w[t+r]}o[i]=s/ws}return o};
 const mT=new Float32Array(nx),mBt=new Float32Array(nx),mL=new Float32Array(ny),mR=new Float32Array(ny);
 for(let i=0;i<nx;i++){mT[i]=E.C+ph[i]-I[i];mBt[i]=E.C+ph[i]-I[(ny-1)*nx+i]}
 for(let j=0;j<ny;j++){mL[j]=E.C+pv[j]-I[j*nx];mR[j]=E.C+pv[j]-I[j*nx+nx-1]}
 const T=lp(mT),Bo=lp(mBt),Lf=lp(mL),Rt=lp(mR);
 const c00=(T[0]+Lf[0])/2,c10=(T[nx-1]+Rt[0])/2,c01=(Bo[0]+Lf[ny-1])/2,c11=(Bo[nx-1]+Rt[ny-1])/2;
 const g=new Float32Array(nx*ny);
 for(let j=0;j<ny;j++){const v=j/(ny-1),y=j*dy,wy=sstep(Math.min(y,H-y)/S.band);for(let i=0;i<nx;i++){
  const u=i/(nx-1),x=i*dx,k=j*nx+i;
  const D=(1-v)*T[i]+v*Bo[i]+(1-u)*Lf[j]+u*Rt[j]-((1-u)*(1-v)*c00+u*(1-v)*c10+(1-u)*v*c01+u*v*c11);
  const B=E.C+ph[i]+pv[j],w=sstep(Math.min(x,W-x)/S.band)*wy,Ic=I[k]+D;g[k]=B+(Ic-B)*w}}
 const pat={idx,nx,ny,dx,dy,W,H,grid:g};{const cr=genCracks(pat,rng);pat.cracks=withGaps(cr,genGaps(pat,rng))}return pat;
}
function sampleH(p,x,y){const fx=Math.max(0,Math.min(p.nx-1.001,x/p.dx)),fy=Math.max(0,Math.min(p.ny-1.001,y/p.dy)),i=fx|0,j=fy|0,tx=fx-i,ty=fy-j,g=p.grid,n=p.nx;
 return(g[j*n+i]*(1-tx)+g[j*n+i+1]*tx)*(1-ty)+(g[(j+1)*n+i]*(1-tx)+g[(j+1)*n+i+1]*tx)*ty}
function gradH(p,x,y){const e=0.04;return[(sampleH(p,x+e,y)-sampleH(p,x-e,y))/(2*e),(sampleH(p,x,y+e)-sampleH(p,x,y-e))/(2*e)]}
const nrm=v=>{const l=Math.hypot(v[0],v[1])||1;return[v[0]/l,v[1]/l]};
function genGaps(p,rng){
 // gameplay crevasses: true-width chasms on steeper ground, kept apart from each other.
 // They follow the contours, or, with "Set crevasse orientation", run at a random angle between min and max
 // (0 degrees = left to right, 90 = top to bottom).
 const out=[],W=p.W,H=p.H,gw=S.gapWidth/S.scale,mg=0.5+gw,sep=gw*2.5+0.35;
 const inside=(x,y)=>x>mg&&x<W-mg&&y>mg&&y<H-mg,fixedA=S.gapAngleOn;
 const trace=(x,y,hx,hy,len)=>{const pts=[[x,y]];for(let s=0;s<len;s+=0.08){let a;
   if(fixedA)a=Math.atan2(hy,hx)+(rng()-0.5)*0.06;
   else{const g=gradH(p,x,y);let t=nrm([-g[1],g[0]]);if(t[0]*hx+t[1]*hy<0)t=[-t[0],-t[1]];a=Math.atan2(hy*0.8+t[1]*0.2,hx*0.8+t[0]*0.2)+(rng()-0.5)*0.1}
   hx=Math.cos(a);hy=Math.sin(a);x+=hx*0.08;y+=hy*0.08;if(!inside(x,y))break;pts.push([x,y])}return pts};
 const clear=(q)=>out.every(o=>o.pts.every(r=>Math.hypot(q[0]-r[0],q[1]-r[1])>sep));
 for(let k=0;k<Math.round(S.gapCount);k++){
  for(let tries=0;tries<12;tries++){let best=null,bs=-1;
   for(let t=0;t<30;t++){const x=mg+rng()*(W-2*mg),y=mg+rng()*(H-2*mg);if(!inside(x,y)||!clear([x,y]))continue;const g=gradH(p,x,y),s=Math.hypot(g[0],g[1]);if(s>bs){bs=s;best=[x,y,g]}}
   if(!best)break;let dx,dy;
   if(fixedA){const lo=Math.min(S.gapAngleMin,S.gapAngleMax),hi=Math.max(S.gapAngleMin,S.gapAngleMax),a=(lo+rng()*(hi-lo))*Math.PI/180;dx=Math.cos(a);dy=Math.sin(a)}
   else{const g=nrm(best[2]);dx=g[1];dy=-g[0]}
   const len=Math.min(W,H)*(0.35+rng()*0.3);
   const pts=trace(best[0],best[1],dx,dy,len/2).reverse().concat(trace(best[0],best[1],-dx,-dy,len/2).slice(1));
   if(pts.length>5&&pts.every(clear)){out.push({pts,w:gw,kind:'gap',seed:Math.floor(rng()*1e9)});break}}}
 return out;
}
// drop ordinary cracks that would run across an open crevasse
function withGaps(cracks,gaps){
 if(!gaps.length)return cracks;
 return cracks.filter(c=>!c.pts.some(q=>gaps.some(g=>g.pts.some(r=>Math.hypot(q[0]-r[0],q[1]-r[1])<g.w*0.9+0.08)))).concat(gaps);
}
/* fixed map: one continuous terrain across the whole map, cut into tiles */
let FX=null;
function fixedField(){
 if(FX)return FX;
 const rng=makeRng(hash(S.seed,'fixed')),nz=makeNoise(rng),MW=S.cols*S.tileW,MH=S.rows*S.tileH;
 const ang=rng()*Math.PI,ca=Math.cos(ang),sa=Math.sin(ang),st=S.stretch,sc=1/S.feature,ox=rng()*500,oy=rng()*500,ridgeW=0.03+rng()*0.06;
 const blobs=[],nb=Math.max(1,Math.round(MW*MH/75.6*1.5));
 for(let k=0;k<nb;k++)blobs.push({x:rng()*MW,y:rng()*MH,r:(0.25+rng()*0.35)*Math.max(S.tileW,S.tileH),a:(rng()*2-1)*0.6});
 const h=(x,y)=>{const u=(x*ca+y*sa)*sc/st+ox,v=(-x*sa+y*ca)*sc+oy,wu=u+S.warp*fbm(nz,u*0.6+3.1,v*0.6+7.7,3),wv=v+S.warp*fbm(nz,u*0.6+11.3,v*0.6+1.9,3);
  let z=fbm(nz,wu,wv,S.octaves);const rr=1-Math.abs(nz(wu*1.3+40,wv*1.3+40));z+=ridgeW*(rr*rr-0.45);
  for(const b of blobs){const ex=x-b.x,ey=y-b.y;z+=b.a*Math.exp(-(ex*ex+ey*ey)/(b.r*b.r))}return z};
 // scale so the whole map spans about the set relief
 const smp=[];for(let i=0;i<1500;i++)smp.push(h(rng()*MW,rng()*MH));smp.sort((a,b)=>a-b);
 const lo=smp[Math.floor(smp.length*0.02)],hi=smp[Math.floor(smp.length*0.98)],mean=smp.reduce((a,b)=>a+b,0)/smp.length;
 const k=S.relief/((hi-lo)||1);
 // natural height at a point, blurred exactly as a tile is (a small padded patch around the point)
 const dxs=S.tileW/Math.round(S.tileW*S.res),dys=S.tileH/Math.round(S.tileH*S.res),pd=S.smooth+1,pm=2*pd+1;
 const nat=(x,y)=>{const a=new Float32Array(pm*pm);for(let j=0;j<pm;j++)for(let i=0;i<pm;i++)a[j*pm+i]=h(x+(i-pd)*dxs,y+(j-pd)*dys);blurGrid(a,pm,pm,S.smooth);return E.C+(a[pd*pm+pd]-mean)*k};
 // control points: corners with a set elevation, and elevation pins. The base surface added to the natural terrain
 // passes exactly through each one: c0 + sum of corner bilinear terms + sum of pin bumps (Wendland C2, radius = reach)
 const cs=[['elevTL',0,0],['elevTR',MW,0],['elevBL',0,MH],['elevBR',MW,MH]].filter(c=>S[c[0]]!=null&&isFinite(S[c[0]])).map(c=>({x:c[1],y:c[2],z:S[c[0]]}));
 const pins=[];for(const p of L.pins||[]){if(!(p.x>=0&&p.y>=0&&p.x<=MW&&p.y<=MH&&isFinite(p.z)))continue;
  if(cs.concat(pins).some(q=>Math.hypot(q.x-p.x,q.y-p.y)<0.05))continue;pins.push(p)}
 const R=pins.map(p=>Math.max(0.3,(p.reach??PIN_REACH)/S.scale));
 const phi=(d,r)=>{const q=d/r;return q>=1?0:(1-q)**4*(4*q+1)};
 const B=(c,x,y)=>{const u=x/MW,v=y/MH;return(c.x?u:1-u)*(c.y?v:1-v)};
 const ctl=[...cs,...pins],nc=ctl.length,res=ctl.map(p=>p.z-nat(p.x,p.y));
 // one set corner shifts the whole map; the differences between set corners tilt it; pins only bend the ground locally
 const c0=cs.length?res.slice(0,cs.length).reduce((a,b)=>a+b,0)/cs.length:0;
 const A=ctl.map(p=>[...cs.map(c=>B(c,p.x,p.y)),...pins.map((q,n)=>phi(Math.hypot(p.x-q.x,p.y-q.y),R[n]))]),b=res.map(r=>r-c0);
 for(let c=0;c<nc;c++){let p=c;for(let r=c+1;r<nc;r++)if(Math.abs(A[r][c])>Math.abs(A[p][c]))p=r;[A[c],A[p]]=[A[p],A[c]];[b[c],b[p]]=[b[p],b[c]];
  if(Math.abs(A[c][c])<1e-9)A[c][c]=1e-9;for(let r=0;r<nc;r++)if(r!==c){const f=A[r][c]/A[c][c];if(!f)continue;for(let q=c;q<nc;q++)A[r][q]-=f*A[c][q];b[r]-=f*b[c]}}
 const co=b.map((v,i)=>v/A[i][i]),bc=co.slice(0,cs.length),bp=co.slice(cs.length);
 const tilt=(x,y)=>{let s=c0;for(let i=0;i<cs.length;i++)s+=bc[i]*B(cs[i],x,y);
  for(let n=0;n<pins.length;n++){const ex=x-pins[n].x,ey=y-pins[n].y,r=R[n];if(ex>r||ex<-r||ey>r||ey<-r)continue;s+=bp[n]*phi(Math.hypot(ex,ey),r)}return s};
 // overall tilt from the corners alone
 const cv=[0,0,0,0];cs.forEach((c,i)=>cv[(c.y?2:0)+(c.x?1:0)]=bc[i]);
 const tiltDeg=Math.atan(Math.hypot((cv[1]+cv[3]-cv[0]-cv[2])/2/MW,(cv[2]+cv[3]-cv[0]-cv[1])/2/MH)/S.scale)*180/Math.PI;
 // ground at each pin from the terrain and corners alone, before any pin bends it
 const pinRes={};pins.forEach((p,n)=>{let s=c0;for(let i=0;i<cs.length;i++)s+=bc[i]*B(cs[i],p.x,p.y);pinRes[p.id]=res[cs.length+n]-s});
 return FX={h,k,mean,tilt,tiltDeg,nat,pinRes};
}
function genPatternFixed(idx){
 const W=S.tileW,H=S.tileH,nx=Math.round(W*S.res)+1,ny=Math.round(H*S.res)+1,dx=W/(nx-1),dy=H/(ny-1);
 const ox=(idx%S.cols)*W,oy=Math.floor(idx/S.cols)*H,F=fixedField(),pad=S.smooth+1,px=nx+2*pad,py=ny+2*pad,n=new Float32Array(px*py);
 for(let j=0;j<py;j++)for(let i=0;i<px;i++)n[j*px+i]=F.h(ox+(i-pad)*dx,oy+(j-pad)*dy);
 blurGrid(n,px,py,S.smooth);   // padded, so neighbouring tiles blur identically at shared edges
 const g=new Float32Array(nx*ny);
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)g[j*nx+i]=E.C+(n[(j+pad)*px+i+pad]-F.mean)*F.k+F.tilt(ox+i*dx,oy+j*dy);
 const rng=makeRng(hash(S.seed,'fx',idx)),pat={idx,nx,ny,dx,dy,W,H,grid:g};
 {const cr=genCracks(pat,rng);pat.cracks=withGaps(cr,genGaps(pat,rng))}return pat;
}
function genCracks(p,rng){
 const W=p.W,H=p.H,m=0.3,D=S.crackDensity;if(D<=0)return[];
 const area=W*H/75.6,out=[],inside=(x,y)=>x>m&&x<W-m&&y>m&&y<H-m;
 function trace(x,y,hx,hy,len,step,o){const pts=[[x,y]];let s=0;
  while(s<len){if(o.follow){const g=gradH(p,x,y);let t=o.grad?nrm(g):nrm([-g[1],g[0]]);if(t[0]*hx+t[1]*hy<0)t=[-t[0],-t[1]];hx=hx*(1-o.follow)+t[0]*o.follow;hy=hy*(1-o.follow)+t[1]*o.follow}
   let a=Math.atan2(hy,hx)+(rng()-0.5)*o.jit;if(rng()<o.kink)a+=(rng()<0.5?-1:1)*(0.2+rng()*0.35);
   hx=Math.cos(a);hy=Math.sin(a);const sp=step*(0.6+rng()*0.8);x+=hx*sp;y+=hy*sp;s+=sp;if(!inside(x,y))break;pts.push([x,y])}
  return pts}
 const both=(x,y,hx,hy,len,step,o)=>trace(x,y,hx,hy,len/2,step,o).reverse().concat(trace(x,y,-hx,-hy,len/2,step,o).slice(1));
 if(S.crevasses){const nf=Math.round(D*0.3*area*(0.5+rng()));
  for(let f=0;f<nf;f++){let best=null,bs=-1;
   for(let t=0;t<30;t++){const x=m+0.5+rng()*(W-2*m-1),y=m+0.5+rng()*(H-2*m-1),g=gradH(p,x,y),s=Math.hypot(g[0],g[1]);if(s>bs){bs=s;best=[x,y,g]}}
   const g=nrm(best[2]),t=[-g[1],g[0]],cnt=3+Math.floor(rng()*5),sp=0.12+rng()*0.18,bl=0.7+rng()*1.5;
   for(let k=0;k<cnt;k++){const o=k-(cnt-1)/2,off=o*sp*(0.8+rng()*0.4),sx=best[0]+g[0]*off+t[0]*(rng()-0.5)*0.4,sy=best[1]+g[1]*off+t[1]*(rng()-0.5)*0.4;
    if(!inside(sx,sy))continue;const len=bl*(1-0.55*Math.abs(o)/((cnt+1)/2))*(0.7+rng()*0.6);
    const pts=both(sx,sy,t[0],t[1],len,0.05,{follow:0.35,jit:0.1,kink:0.02});if(pts.length>3)out.push({pts,kind:'crev'})}}}
 const nfr=Math.round(D*0.45*area*(0.5+rng()));
 // each crevice runs along the contours or straight across them (up and down the slope), within about 10 degrees
 for(let f=0;f<nfr;f++){const x=1+rng()*(W-2),y=1+rng()*(H-2),g=nrm(gradH(p,x,y)),along=rng()<0.5,b0=along?[-g[1],g[0]]:g,a=Math.atan2(b0[1],b0[0])+(rng()-0.5)*0.35,len=1.2+rng()*3.5;
  const pts=both(x,y,Math.cos(a),Math.sin(a),len,0.09,{jit:0.08,kink:0.02,follow:0.25,grad:!along});if(pts.length<3)continue;out.push({pts,kind:'frac'});
  const nb=rng()<0.6?1+Math.floor(rng()*2):0;
  // branches split off at roughly right angles, so they belong to the other family
  for(let b=0;b<nb;b++){const k=1+Math.floor(rng()*(pts.length-2)),d=nrm([pts[k+1][0]-pts[k][0],pts[k+1][1]-pts[k][1]]),ba=Math.atan2(d[1],d[0])+(rng()<0.5?-1:1)*(Math.PI/2+(rng()-0.5)*0.5);
   const bp=trace(pts[k][0],pts[k][1],Math.cos(ba),Math.sin(ba),0.3+rng()*1.1,0.07,{jit:0.1,kink:0.02,follow:0.2,grad:along});if(bp.length>2)out.push({pts:bp,kind:'frac'})}}
 if(S.hairlines){const nh=Math.round(D*2.5*area*(0.5+rng()));
  for(let h=0;h<nh;h++){let x,y;if(out.length&&rng()<0.5){const c=out[Math.floor(rng()*out.length)],q=c.pts[Math.floor(rng()*c.pts.length)];x=q[0]+(rng()-0.5)*0.3;y=q[1]+(rng()-0.5)*0.3}else{x=m+rng()*(W-2*m);y=m+rng()*(H-2*m)}
   if(!inside(x,y))continue;const g=nrm(gradH(p,x,y)),along=rng()<0.5,b0=along?[-g[1],g[0]]:g,a=Math.atan2(b0[1],b0[0])+(rng()-0.5)*0.35,pts=both(x,y,Math.cos(a),Math.sin(a),0.15+rng()*0.6,0.04,{jit:0.15,kink:0.03,follow:0.2,grad:!along});if(pts.length>2)out.push({pts,kind:'hair'})}}
 // width: the widest point (about 1.65 times the base width) is at most 5% of the crevice's length;
 // widths are spread on a log scale from that cap down to about 1/30 of it, weighted toward the thin end
 // (a typical crevice is about 0.4% of its length wide)
 for(const c of out){let L=0;for(let i=1;i<c.pts.length;i++)L+=Math.hypot(c.pts[i][0]-c.pts[i-1][0],c.pts[i][1]-c.pts[i-1][1]);
  c.cap=0.05*L/1.65;c.w=c.cap*Math.pow(10,-1.5*Math.sqrt(rng()))}
 return out;
}
