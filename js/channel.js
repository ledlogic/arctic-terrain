/* Arctic terrain tiles. Copyright (c) 2026 Jeff (ledlogic). MIT License, see LICENSE.txt */
/* channel across the whole map */

let CH=null,genV=0;
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
function smin(a,b,k){const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*0.25}
function catmull(c,step){const out=[],n=c.length;
 for(let i=0;i<n-1;i++){const p0=c[Math.max(0,i-1)],p1=c[i],p2=c[i+1],p3=c[Math.min(n-1,i+2)],m=Math.max(2,Math.ceil(Math.hypot(p2[0]-p1[0],p2[1]-p1[1])/step));
  for(let k=0;k<m;k++){const t=k/m,t2=t*t,t3=t2*t;out.push([0,1].map(d=>0.5*(2*p1[d]+(-p0[d]+p2[d])*t+(2*p0[d]-5*p1[d]+4*p2[d]-p3[d])*t2+(-p0[d]+3*p1[d]-3*p2[d]+p3[d])*t3)))}}
 out.push(c[n-1].slice());return out}
function mapHeight(x,y){const W=S.tileW,H=S.tileH,ci=clamp(Math.floor(x/W),0,S.cols-1),ri=clamp(Math.floor(y/H),0,S.rows-1),cell=L.cells[ri*S.cols+ci],b=getBase(cell.p,cell.m);
 const fx=clamp((x-ci*W)/b.dx,0,b.nx-1.001),fy=clamp((y-ri*H)/b.dy,0,b.ny-1.001),i=fx|0,j=fy|0,tx=fx-i,ty=fy-j,g=b.g,n=b.nx;
 return(g[j*n+i]*(1-tx)+g[j*n+i+1]*tx)*(1-ty)+(g[(j+1)*n+i]*(1-tx)+g[(j+1)*n+i+1]*tx)*ty}
function buildChannel(){
 const W=S.tileW,H=S.tileH,MW=S.cols*W,MH=S.rows*H,r=makeRng(hash(S.seed,'chan',L.chanSeed||0,S.chanRoute));
 const edgePt=(e,t)=>e===0?[t*MW,0]:e===1?[MW,t*MH]:e===2?[t*MW,MH]:[0,t*MH],inN=[[0,1],[-1,0],[0,-1],[1,0]];
 let e0,e1;if(S.chanRoute==='lr'){e0=3;e1=1}else if(S.chanRoute==='tb'){e0=0;e1=2}else{e0=Math.floor(r()*4);e1=(e0+1+Math.floor(r()*3))%4}
 const A=edgePt(e0,0.15+r()*0.7),B=edgePt(e1,0.15+r()*0.7),lead=Math.min(MW,MH)*0.1+S.chanWidth;
 const A2=[A[0]+inN[e0][0]*lead,A[1]+inN[e0][1]*lead],B2=[B[0]+inN[e1][0]*lead,B[1]+inN[e1][1]*lead],ctrl=[A,A2];
 const lx=B2[0]-A2[0],ly=B2[1]-A2[1],Ld=Math.hypot(lx,ly)||1,px=-ly/Ld,py=lx/Ld,K=Math.max(1,Math.round(Ld/(S.chanWave/2))-1);
 const amp=S.chanMeander*S.chanWave*0.3,bow=(r()*2-1)*0.12*Math.min(MW,MH)*S.chanMeander,sg=r()<0.5?1:-1,mg=1+S.chanWidth;
 for(let k=1;k<=K;k++){const t=k/(K+1),off=(k%2?sg:-sg)*amp*(0.6+0.6*r())+(r()-0.5)*0.3*amp+bow*Math.sin(Math.PI*t);
  ctrl.push([clamp(A2[0]+lx*t+px*off,mg,MW-mg),clamp(A2[1]+ly*t+py*off,mg,MH-mg)])}
 ctrl.push(B2,B);
 let P=catmull(ctrl,0.05),hs=P.map(q=>mapHeight(q[0],q[1]));
 const q=Math.max(1,Math.floor(P.length*0.1)),avg=a=>a.reduce((x,y)=>x+y,0)/a.length;
 if(avg(hs.slice(0,q))<avg(hs.slice(-q))){P.reverse();hs.reverse()}   // run downhill
 const n=P.length,s=new Float32Array(n);for(let i=1;i<n;i++)s[i]=s[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);
 const cm=new Float32Array(n);cm[0]=hs[0];for(let i=1;i<n;i++)cm[i]=Math.min(cm[i-1],hs[i]);
 const sg2=30,rad=75,fl=new Float32Array(n);
 for(let i=0;i<n;i++){let a=0,w=0;for(let t=-rad;t<=rad;t++){const j=clamp(i+t,0,n-1),ww=Math.exp(-t*t/(2*sg2*sg2));a+=cm[j]*ww;w+=ww}fl[i]=a/w-S.chanDepth-s[i]*S.relief*0.004}
 for(let i=1;i<n;i++)fl[i]=Math.min(fl[i],fl[i-1]);
 const N=P.map((_,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(n-1,i+1)],t=nrm([b[0]-a[0],b[1]-a[1]]);return[-t[1],t[0]]});
 const glac=S.chanStyle==='glacial',ex=glac?2:1.25,hw=S.chanWidth/2;
 const Rr=Math.min(hw+S.chanWall*Math.pow((S.relief*1.3+S.chanDepth)/S.chanDepth,1/ex),hw+S.chanWall*3);
 const Pc=[],Fc=[];for(let i=0;i<n;i+=4){Pc.push(P[i]);Fc.push(fl[i])}if((n-1)%4){Pc.push(P[n-1]);Fc.push(fl[n-1])}
 const hits=L.cells.map((_,ci)=>{const x0=(ci%S.cols)*W-Rr,y0=Math.floor(ci/S.cols)*H-Rr,x1=x0+W+2*Rr,y1=y0+H+2*Rr;return P.some(p=>p[0]>x0&&p[0]<x1&&p[1]>y0&&p[1]<y1)});
 // surface features on the channel floor
 const dec=[],at=(i,o)=>[P[i][0]+N[i][0]*o,P[i][1]+N[i][1]*o],idxAt=v=>{let lo=0,hi=n-1;while(lo<hi){const m=(lo+hi)>>1;if(s[m]<v)lo=m+1;else hi=m}return lo};
 if(glac){
  const nb=Math.round(S.chanBands);for(let k=0;k<nb;k++){const f=(-1+(2*k+1)/nb)*0.8+(r()-0.5)*0.3/nb,ph=r()*6.28;dec.push({kind:'flow',pts:P.map((_,i)=>at(i,f*hw*(1+0.06*Math.sin(s[i]*0.9+ph))))})}
  if(S.chanCrev>0)for(let ss=0.5+r()*0.5;ss<s[n-1]-0.5;ss+=(0.35+r()*0.8)/S.chanCrev){const i=idxAt(ss),T=[N[i][1],-N[i][0]],bw=hw*(0.2+r()*0.25);
   if(r()<0.85){const pts=[];for(let u=-0.85;u<=0.851;u+=0.1){const o=u*hw,b=bw*(1-u*u)+(r()-0.5)*0.03;pts.push([P[i][0]+N[i][0]*o+T[0]*b,P[i][1]+N[i][1]*o+T[1]*b])}dec.push({kind:'crev',pts,w:0.008+r()*0.01})}
   if(r()<0.5){const sd=r()<0.5?1:-1,st=at(i,sd*hw*1.02),dr=nrm([-N[i][0]*sd-T[0]*0.9,-N[i][1]*sd-T[1]*0.9]),len=0.2+r()*0.3;
    dec.push({kind:'crev',pts:[st,[st[0]+dr[0]*len*0.5,st[1]+dr[1]*len*0.5],[st[0]+dr[0]*len,st[1]+dr[1]*len]],w:0.006+r()*0.006})}}
 }else{
  const bn=makeNoise(r);
  for(let k=0;k<Math.round(S.chanBands*0.75);k++){const o=r()*100,f=1/(2.5+r()*2.5);dec.push({kind:'braid',w:0.008+r()*0.008,pts:P.map((_,i)=>at(i,hw*0.8*clamp(fbm(bn,s[i]*f+o,k*7.3,3)*1.6,-1,1)))})}
 }
 for(const d of dec){let a=1e9,b=1e9,c=-1e9,e=-1e9;for(const p of d.pts){a=Math.min(a,p[0]);b=Math.min(b,p[1]);c=Math.max(c,p[0]);e=Math.max(e,p[1])}d.bb=[a,b,c,e]}
 return{Pc,Fc,R:Rr,hw,ex,hits,dec};
}
function carveTile(g0,nx,ny,dx,dy,ox,oy){
 const g=new Float32Array(g0),dist=new Float32Array(nx*ny).fill(1e9),F=new Float32Array(nx*ny),{Pc,Fc,R,hw,ex}=CH;
 for(let k=0;k<Pc.length-1;k++){const a=Pc[k],b=Pc[k+1];
  const i0=Math.max(0,Math.ceil((Math.min(a[0],b[0])-R-ox)/dx)),i1=Math.min(nx-1,Math.floor((Math.max(a[0],b[0])+R-ox)/dx)),j0=Math.max(0,Math.ceil((Math.min(a[1],b[1])-R-oy)/dy)),j1=Math.min(ny-1,Math.floor((Math.max(a[1],b[1])+R-oy)/dy));
  if(i0>i1||j0>j1)continue;const ex_=b[0]-a[0],ey=b[1]-a[1],l2=ex_*ex_+ey*ey||1e-9;
  for(let j=j0;j<=j1;j++){const y=oy+j*dy;for(let i=i0;i<=i1;i++){const x=ox+i*dx,t=clamp(((x-a[0])*ex_+(y-a[1])*ey)/l2,0,1),qx=a[0]+ex_*t-x,qy=a[1]+ey*t-y,d=Math.sqrt(qx*qx+qy*qy),k2=j*nx+i;
   if(d<dist[k2]){dist[k2]=d;F[k2]=Fc[k]+(Fc[k+1]-Fc[k])*t}}}}
 const kk=S.chanDepth*0.35;
 for(let k=0;k<g.length;k++){const d=dist[k];if(d>=R)continue;
  const v=F[k]+(d>hw?S.chanDepth*Math.pow((d-hw)/S.chanWall,ex):-S.chanDepth*(ex>1.5?0.06:0.15)*(1-(d/hw)**2)),c=smin(g[k],v,kk),fade=1-sstep((d-0.75*R)/(0.25*R));g[k]+=(c-g[k])*fade}
 return{g,dist};
}
function ensureChannel(){
 if(!S.channel){if(CH){CH=null;dropCarved()}return}
 const sig=JSON.stringify([S.seed,L.chanSeed||0,S.chanRoute,S.chanMeander,S.chanWave,S.cols,S.rows,S.tileW,S.tileH,S.chanWidth,S.chanWall,S.chanDepth,S.chanStyle,S.chanTint,S.chanBands,S.chanCrev,S.relief,L.cells,L.regen,genV]);
 if(CH&&CH.sig===sig)return;dropCarved();CH=null;CH=buildChannel();CH.sig=sig;
}
function dropCarved(){for(const k of[...placed.keys()])if(k[0]==='c')placed.delete(k)}
