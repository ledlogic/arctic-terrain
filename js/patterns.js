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
 const pat={idx,nx,ny,dx,dy,W,H,grid:g};pat.cracks=genCracks(pat,rng);return pat;
}
function sampleH(p,x,y){const fx=Math.max(0,Math.min(p.nx-1.001,x/p.dx)),fy=Math.max(0,Math.min(p.ny-1.001,y/p.dy)),i=fx|0,j=fy|0,tx=fx-i,ty=fy-j,g=p.grid,n=p.nx;
 return(g[j*n+i]*(1-tx)+g[j*n+i+1]*tx)*(1-ty)+(g[(j+1)*n+i]*(1-tx)+g[(j+1)*n+i+1]*tx)*ty}
function gradH(p,x,y){const e=0.04;return[(sampleH(p,x+e,y)-sampleH(p,x-e,y))/(2*e),(sampleH(p,x,y+e)-sampleH(p,x,y-e))/(2*e)]}
const nrm=v=>{const l=Math.hypot(v[0],v[1])||1;return[v[0]/l,v[1]/l]};
function genCracks(p,rng){
 const W=p.W,H=p.H,m=0.3,D=S.crackDensity;if(D<=0)return[];
 const area=W*H/75.6,out=[],inside=(x,y)=>x>m&&x<W-m&&y>m&&y<H-m;
 function trace(x,y,hx,hy,len,step,o){const pts=[[x,y]];let s=0;
  while(s<len){if(o.follow){const g=gradH(p,x,y);let t=nrm([-g[1],g[0]]);if(t[0]*hx+t[1]*hy<0)t=[-t[0],-t[1]];hx=hx*(1-o.follow)+t[0]*o.follow;hy=hy*(1-o.follow)+t[1]*o.follow}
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
    const pts=both(sx,sy,t[0],t[1],len,0.05,{follow:0.35,jit:0.1,kink:0.02});if(pts.length>3)out.push({pts,w:0.01+rng()*0.012,kind:'crev'})}}}
 const nfr=Math.round(D*0.45*area*(0.5+rng()));
 for(let f=0;f<nfr;f++){const x=1+rng()*(W-2),y=1+rng()*(H-2),g=nrm(gradH(p,x,y)),a=rng()<0.5?Math.atan2(g[0],-g[1]):rng()*Math.PI*2,len=1.2+rng()*3.5,w=0.009+rng()*0.014;
  const pts=both(x,y,Math.cos(a),Math.sin(a),len,0.09,{jit:0.12,kink:0.05});if(pts.length<3)continue;out.push({pts,w,kind:'frac'});
  const nb=rng()<0.6?1+Math.floor(rng()*2):0;
  for(let b=0;b<nb;b++){const k=1+Math.floor(rng()*(pts.length-2)),d=nrm([pts[k+1][0]-pts[k][0],pts[k+1][1]-pts[k][1]]),ba=Math.atan2(d[1],d[0])+(rng()<0.5?-1:1)*(0.4+rng()*0.6);
   const bp=trace(pts[k][0],pts[k][1],Math.cos(ba),Math.sin(ba),0.3+rng()*1.1,0.07,{jit:0.15,kink:0.04});if(bp.length>2)out.push({pts:bp,w:w*0.6,kind:'frac'})}}
 if(S.hairlines){const nh=Math.round(D*2.5*area*(0.5+rng()));
  for(let h=0;h<nh;h++){let x,y;if(out.length&&rng()<0.5){const c=out[Math.floor(rng()*out.length)],q=c.pts[Math.floor(rng()*c.pts.length)];x=q[0]+(rng()-0.5)*0.3;y=q[1]+(rng()-0.5)*0.3}else{x=m+rng()*(W-2*m);y=m+rng()*(H-2*m)}
   if(!inside(x,y))continue;const a=rng()*Math.PI*2,pts=both(x,y,Math.cos(a),Math.sin(a),0.15+rng()*0.6,0.04,{jit:0.3,kink:0.08});if(pts.length>2)out.push({pts,w:0.003+rng()*0.004,kind:'hair'})}}
 return out;
}
