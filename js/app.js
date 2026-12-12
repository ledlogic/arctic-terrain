/* Arctic terrain tiles. Copyright (c) 2026 Jeff (ledlogic). MIT License, see LICENSE.txt */
{
const $=s=>document.querySelector(s);

/* ---------- settings ---------- */
const DEF={preset:'9.75x7.75',tileW:9.75,tileH:7.75,cols:4,rows:3,patterns:6,physical:false,backs:true,showSeams:false,showIds:true,
 feature:7,relief:45,interval:4,indexEvery:5,warp:0.45,stretch:1.8,octaves:4,smooth:5,band:0.7,res:28,
 crackDensity:4,crevasses:true,hairlines:true,crackWidth:1,
 contourColor:'#a9bed1',indexColor:'#7d98b1',crackColor:'#57728d',haloColor:'#d3e3f0',shadowColor:'#9cb1c6',lineWeight:1,shade:0.3,tint:0.25,grain:0.12,labels:false,
 channel:true,chanStyle:'glacial',chanRoute:'lr',chanWidth:1.6,chanWall:1.8,chanDepth:25,chanMeander:0.5,chanWave:14,chanTint:0.5,chanBands:4,chanCrev:1,
 dpi:300,page:'letter',margin:0.2,cropMarks:true,printLabels:true,seed:20261212};
const PAGES={letter:[8.5,11,'Letter 8.5 x 11'],legal:[8.5,14,'Legal 8.5 x 14'],tabloid:[11,17,'Tabloid 11 x 17'],superb:[13,19,'Super B 13 x 19'],a4:[8.27,11.69,'A4'],a3:[11.69,16.54,'A3'],a3p:[12.95,19.02,'A3+']};
const CTRL=[
 {sec:'Tiles and grid',open:true,items:[
  {k:'preset',l:'Tile size',t:'select',opts:[['9.75x7.75','9.75 x 7.75 in'],['18.75x11.75','18.75 x 11.75 in'],['custom','Custom']],a:'preset'},
  {k:'tileW',l:'Width (in)',t:'num',min:2,max:40,step:0.05,a:'size'},
  {k:'tileH',l:'Height (in)',t:'num',min:2,max:40,step:0.05,a:'size'},
  {k:'cols',l:'Columns',t:'num',min:1,max:12,step:1,a:'layout'},
  {k:'rows',l:'Rows',t:'num',min:1,max:12,step:1,a:'layout'},
  {k:'patterns',l:'Unique patterns',t:'num',min:1,max:60,step:1,a:'patterns'},
  {k:'physical',l:'Physical set (each tile used once)',t:'check',a:'layout'},
  {k:'backs',l:'Mirrored backs allow flips',t:'check',a:'layout'},
  {k:'showSeams',l:'Gap between tiles',t:'check',a:'draw'},
  {k:'showIds',l:'Show tile IDs',t:'check',a:'draw'}]},
 {sec:'Channel',open:true,items:[
  {k:'channel',l:'Channel across the map',t:'check',a:'draw'},
  {k:'chanStyle',l:'Style',t:'select',opts:[['glacial','Ice flow (U-shaped)'],['dry','Dry river (V-shaped)']],a:'draw'},
  {k:'chanRoute',l:'Route',t:'select',opts:[['lr','Left to right'],['tb','Top to bottom'],['any','Any two edges']],a:'draw'},
  {k:'chanWidth',l:'Floor width',t:'range',min:0.3,max:4,step:0.05,u:' in',a:'draw'},
  {k:'chanWall',l:'Wall width',t:'range',min:0.5,max:5,step:0.05,u:' in',a:'draw'},
  {k:'chanDepth',l:'Depth',t:'range',min:5,max:150,step:1,u:' m',a:'draw'},
  {k:'chanMeander',l:'Meander',t:'range',min:0,max:1,step:0.01,a:'draw'},
  {k:'chanWave',l:'Meander length',t:'range',min:4,max:30,step:0.5,u:' in',a:'draw'},
  {k:'chanTint',l:'Floor tint',t:'range',min:0,max:1,step:0.01,a:'draw'},
  {k:'chanBands',l:'Flow bands (or braids)',t:'range',min:0,max:12,step:1,a:'draw'},
  {k:'chanCrev',l:'Crevasse density',t:'range',min:0,max:3,step:0.05,u:'x',a:'draw'},
  {k:'chanNew',l:'New channel route',t:'btn'}]},
 {sec:'Topography',open:true,items:[
  {k:'feature',l:'Feature size',t:'range',min:1.5,max:12,step:0.1,u:' in',a:'gen'},
  {k:'relief',l:'Relief',t:'range',min:10,max:300,step:1,u:' m',a:'gen'},
  {k:'interval',l:'Contour interval',t:'range',min:1,max:25,step:0.5,u:' m',a:'place'},
  {k:'indexEvery',l:'Index contour every',t:'range',min:0,max:10,step:1,a:'place'},
  {k:'warp',l:'Flow warp',t:'range',min:0,max:1.5,step:0.05,a:'gen'},
  {k:'stretch',l:'Wind drift stretch',t:'range',min:1,max:3.5,step:0.05,a:'gen'},
  {k:'octaves',l:'Detail',t:'range',min:2,max:7,step:1,a:'gen'},
  {k:'smooth',l:'Smoothing',t:'range',min:0,max:8,step:1,a:'gen'},
  {k:'band',l:'Edge match band',t:'range',min:0.4,max:3,step:0.05,u:' in',a:'gen'},
  {k:'res',l:'Sample density',t:'range',min:12,max:48,step:2,u:' /in',a:'gen'}]},
 {sec:'Cracks',items:[
  {k:'crackDensity',l:'Density',t:'range',min:0,max:10,step:0.5,a:'gen'},
  {k:'crevasses',l:'Crevasse fields on slopes',t:'check',a:'gen'},
  {k:'hairlines',l:'Hairline cracks',t:'check',a:'gen'},
  {k:'crackWidth',l:'Width',t:'range',min:0.3,max:3,step:0.05,u:'x',a:'draw'}]},
 {sec:'Style',items:[
  {k:'contourColor',l:'Contour',t:'color',a:'draw'},
  {k:'indexColor',l:'Index contour',t:'color',a:'draw'},
  {k:'crackColor',l:'Crack',t:'color',a:'draw'},
  {k:'haloColor',l:'Crack halo',t:'color',a:'draw'},
  {k:'shadowColor',l:'Slope shadow',t:'color',a:'place'},
  {k:'lineWeight',l:'Line weight',t:'range',min:0.3,max:3,step:0.05,u:'x',a:'draw'},
  {k:'shade',l:'Slope shading',t:'range',min:0,max:1,step:0.01,a:'place'},
  {k:'tint',l:'Low ground tint',t:'range',min:0,max:1,step:0.01,a:'place'},
  {k:'grain',l:'Snow grain',t:'range',min:0,max:0.6,step:0.01,a:'draw'},
  {k:'labels',l:'Elevation labels',t:'check',a:'draw'}]},
 {sec:'Print',items:[
  {k:'dpi',l:'Resolution',t:'select',num:true,opts:[[150,'150 dpi draft'],[200,'200 dpi'],[300,'300 dpi'],[400,'400 dpi'],[600,'600 dpi']],a:'info'},
  {k:'page',l:'Paper',t:'select',opts:Object.entries(PAGES).map(([k,v])=>[k,v[2]]),a:'info'},
  {k:'margin',l:'Printer margin (in)',t:'num',min:0,max:1,step:0.05,a:'info'},
  {k:'cropMarks',l:'Trim marks',t:'check',a:'info'},
  {k:'printLabels',l:'Small ID label in margin',t:'check',a:'info'}]}
];

let S=Object.assign({},DEF), L={regen:[],shuffle:0,cells:[]}, E=null, patterns=[], sel=-1;
const placed=new Map();

/* ---------- random + noise ---------- */
function hash(...a){let h=2166136261>>>0;for(const v of a){const s=String(v);for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}h^=0x9e37;h=Math.imul(h,16777619)}return h>>>0}
function makeRng(seed){let s=seed>>>0;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function shuffled(a,r){for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function makeNoise(rng){
 const p=new Uint8Array(256),perm=new Uint8Array(512);for(let i=0;i<256;i++)p[i]=i;shuffled(p,rng);for(let i=0;i<512;i++)perm[i]=p[i&255];
 const G=[[1,1],[-1,1],[1,-1],[-1,-1],[1,0],[-1,0],[0,1],[0,-1]],F2=0.5*(Math.sqrt(3)-1),G2=(3-Math.sqrt(3))/6;
 return(x,y)=>{const s=(x+y)*F2,i=Math.floor(x+s),j=Math.floor(y+s),t=(i+j)*G2,x0=x-(i-t),y0=y-(j-t),i1=x0>y0?1:0,j1=1-i1,
  x1=x0-i1+G2,y1=y0-j1+G2,x2=x0-1+2*G2,y2=y0-1+2*G2,ii=i&255,jj=j&255;let n=0,q;
  q=0.5-x0*x0-y0*y0;if(q>0){const g=G[perm[ii+perm[jj]]&7];q*=q;n+=q*q*(g[0]*x0+g[1]*y0)}
  q=0.5-x1*x1-y1*y1;if(q>0){const g=G[perm[ii+i1+perm[jj+j1]]&7];q*=q;n+=q*q*(g[0]*x1+g[1]*y1)}
  q=0.5-x2*x2-y2*y2;if(q>0){const g=G[perm[ii+1+perm[jj+1]]&7];q*=q;n+=q*q*(g[0]*x2+g[1]*y2)}
  return 70*n}}
function fbm(nz,x,y,o){let s=0,a=1,f=1,t=0;for(let i=0;i<o;i++){s+=a*nz(x*f,y*f);t+=a;a*=0.42;f*=2.03}return s/t}
const sstep=t=>{t=t<0?0:t>1?1:t;return t*t*(3-2*t)};
const isSquare=()=>Math.abs(S.tileW-S.tileH)<0.01;

/* ---------- shared edge profiles ---------- */
function makeEdges(){
 const r=makeRng(hash(S.seed,'edges')),R=S.relief;
 const mk=()=>[1,2,3,4,5,6,7].map(k=>(r()*2-1)*0.2*R/Math.pow(k,1.25));
 const ph=mk(),pv=isSquare()?ph:mk();
 const ev=(a,u)=>{let s=0;for(let k=0;k<a.length;k++)s+=a[k]*(Math.cos(2*Math.PI*(k+1)*(u-0.5))-Math.cos(Math.PI*(k+1)));return s};
 E={C:300+Math.floor(r()*500)+r()*S.interval,Ph:u=>ev(ph,u),Pv:v=>ev(pv,v)};
}

/* ---------- pattern generation ---------- */
function blur(a,nx,ny,passes){const t=new Float32Array(a.length);for(let p=0;p<passes;p++){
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
 blur(n,nx,ny,S.smooth);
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

/* ---------- contours (marching squares) ---------- */
function marching(g,nx,ny,lv){
 const hc=(nx-1)*ny,pt=new Map(),adj=new Map();
 const P=(id,a,b,ax,ay,bx,by)=>{if(!pt.has(id)){const t=(lv-a)/(b-a);pt.set(id,[ax+(bx-ax)*t,ay+(by-ay)*t])}return id};
 const link=(e1,e2)=>{let l=adj.get(e1);if(!l)adj.set(e1,l=[]);l.push(e2);l=adj.get(e2);if(!l)adj.set(e2,l=[]);l.push(e1)};
 for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
  const a=g[j*nx+i],b=g[j*nx+i+1],c=g[(j+1)*nx+i+1],d=g[(j+1)*nx+i];
  const code=(a>lv?8:0)|(b>lv?4:0)|(c>lv?2:0)|(d>lv?1:0);if(code===0||code===15)continue;
  const T=()=>P(j*(nx-1)+i,a,b,i,j,i+1,j),R=()=>P(hc+j*nx+i+1,b,c,i+1,j,i+1,j+1),B=()=>P((j+1)*(nx-1)+i,d,c,i,j+1,i+1,j+1),Lf=()=>P(hc+j*nx+i,a,d,i,j,i,j+1);
  const ctr=(a+b+c+d)/4>lv;
  switch(code){case 1:case 14:link(Lf(),B());break;case 2:case 13:link(B(),R());break;case 3:case 12:link(Lf(),R());break;
   case 4:case 11:link(T(),R());break;case 6:case 9:link(T(),B());break;case 7:case 8:link(Lf(),T());break;
   case 5:if(ctr){link(Lf(),T());link(B(),R())}else{link(T(),R());link(Lf(),B())}break;
   case 10:if(ctr){link(T(),R());link(Lf(),B())}else{link(Lf(),T());link(B(),R())}break}}
 const used=new Set(),lines=[];
 const walk=s=>{const pts=[];let prev=-1,cur=s;while(cur!==undefined&&!used.has(cur)){used.add(cur);pts.push(pt.get(cur));let nx_;for(const e of adj.get(cur))if(e!==prev&&!used.has(e)){nx_=e;break}prev=cur;cur=nx_}return pts};
 for(const[e,nb]of adj)if(nb.length===1&&!used.has(e))lines.push({pts:walk(e),closed:false});
 for(const[e]of adj)if(!used.has(e)){const pts=walk(e);lines.push({pts,closed:pts.length>2})}
 return lines;
}

/* ---------- transforms ---------- */
const M={I:[1,0,0,1],FH:[-1,0,0,1],FV:[1,0,0,-1],R180:[-1,0,0,-1],R90:[0,-1,1,0],R270:[0,1,-1,0],T1:[0,1,1,0],T2:[0,-1,-1,0]};
const MNAME={'1,0,0,1':'Upright','-1,0,0,1':'Flip H','1,0,0,-1':'Flip V','-1,0,0,-1':'Rot 180','0,-1,1,0':'Rot 90','0,1,-1,0':'Rot 270','0,1,1,0':'Flip H, Rot 270','0,-1,-1,0':'Flip H, Rot 90'};
const MSHORT={'1,0,0,1':'','-1,0,0,1':'FH','1,0,0,-1':'FV','-1,0,0,-1':'R180','0,-1,1,0':'R90','0,1,-1,0':'R270','0,1,1,0':'FH R270','0,-1,-1,0':'FH R90'};
const mul=(A,B)=>[A[0]*B[0]+A[1]*B[2],A[0]*B[1]+A[1]*B[3],A[2]*B[0]+A[3]*B[2],A[2]*B[1]+A[3]*B[3]];
const det=m=>m[0]*m[3]-m[1]*m[2];
const pname=i=>i<26?String.fromCharCode(65+i):'P'+(i+1);
function allowedXf(){const sq=isSquare();let a=sq?[M.I,M.R90,M.R180,M.R270]:[M.I,M.R180];if(!S.physical||S.backs)a=a.concat(sq?[M.FH,M.FV,M.T1,M.T2]:[M.FH,M.FV]);return a}

function hexRgb(h){const v=parseInt(h.slice(1),16);return[v>>16&255,v>>8&255,v&255]}
function getBase(p,m){
 const key='b'+p+'|'+m.join(',');let v=placed.get(key);if(v)return v;
 const pat=patterns[p],{nx,ny,grid}=pat,g=new Float32Array(nx*ny),cx=(nx-1)/2,cy=(ny-1)/2;
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const X=i-cx,Y=j-cy;g[j*nx+i]=grid[Math.round(m[1]*X+m[3]*Y+cy)*nx+Math.round(m[0]*X+m[2]*Y+cx)]}
 v={g,nx,ny,dx:pat.dx,dy:pat.dy};placed.set(key,v);return v;
}
function getPlaced(p,m,cell=-1){
 const cv=cell>=0&&CH&&CH.hits[cell],key=(cv?'c'+cell+'|':'')+p+'|'+m.join(',');let v=placed.get(key);if(v)return v;
 const pat=patterns[p],{nx,ny,dx,dy,W,H}=pat;let g=getBase(p,m).g,dist=null;
 if(cv)({g,dist}=carveTile(g,nx,ny,dx,dy,(cell%S.cols)*W,Math.floor(cell/S.cols)*H));
 let mn=Infinity,mx=-Infinity;for(const h of g){if(h<mn)mn=h;if(h>mx)mx=h}
 const I=S.interval,e=Math.round(S.indexEvery),levels=[];
 for(let n=Math.ceil(mn/I);n*I<=mx;n++){const lv=n*I;
  const lines=marching(g,nx,ny,lv).map(l=>({closed:l.closed,pts:l.pts.map(q=>[q[0]*dx,q[1]*dy])})).filter(l=>l.pts.length>=(l.closed?4:2));
  levels.push({level:lv,idx:e>0&&((n%e)+e)%e===0,lines})}
 // slope shading, low-ground tint and channel floor tint
 const c=document.createElement('canvas');c.width=nx;c.height=ny;const cx2=c.getContext('2d'),im=cx2.createImageData(nx,ny),d=im.data,sh=hexRgb(S.shadowColor),R=S.relief,z=1.6/R;
 let lx=-1,ly=-1,lz=1.1;const ll=Math.hypot(lx,ly,lz);lx/=ll;ly/=ll;lz/=ll;const lo=E.C-0.55*R,sp=1.1*R,hw=S.chanWidth/2;
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const k=j*nx+i,i0=Math.max(0,i-1),i1=Math.min(nx-1,i+1),j0=Math.max(0,j-1),j1=Math.min(ny-1,j+1);
  const gx=(g[j*nx+i1]-g[j*nx+i0])/((i1-i0)*dx),gy=(g[j1*nx+i]-g[j0*nx+i])/((j1-j0)*dy),ax=-gx*z,ay=-gy*z,nl=Math.hypot(ax,ay,1),dot=(ax*lx+ay*ly+lz)/nl;
  let a=Math.max(0,lz-dot)*S.shade*2.2;const hn=Math.min(1,Math.max(0,(g[k]-lo)/sp));a+=(1-hn)*S.tint*0.3;
  if(dist)a+=S.chanTint*0.3*(1-sstep((dist[k]-hw*0.4)/(hw*0.6+S.chanWall*0.4)));a=Math.min(0.7,a);
  d[k*4]=255+(sh[0]-255)*a;d[k*4+1]=255+(sh[1]-255)*a;d[k*4+2]=255+(sh[2]-255)*a;d[k*4+3]=255}
 cx2.putImageData(im,0,0);
 let cracks=pat.cracks.map(cr=>({...cr,pts:cr.pts.map(([x,y])=>{const X=x-W/2,Y=y-H/2;return[m[0]*X+m[1]*Y+W/2,m[2]*X+m[3]*Y+H/2]})}));
 if(dist)cracks=cracks.filter(cr=>{const q=cr.pts[cr.pts.length>>1],ii=Math.round(q[0]/dx),jj=Math.round(q[1]/dy);return dist[jj*nx+ii]>hw*1.15});
 v={levels,shade:c,cracks,nx,ny};placed.set(key,v);return v;
}

/* ---------- channel across the whole map ---------- */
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

/* ---------- drawing ---------- */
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
let drawT;function redraw(){cancelAnimationFrame(drawT);drawT=requestAnimationFrame(()=>{ensureChannel();drawView();drawLib();updateSel();updateInfo();save()})}

/* ---------- layout ---------- */
function fixPatterns(){
 const n=S.cols*S.rows;if(S.physical&&S.patterns<n)S.patterns=n;
 for(let i=0;i<S.patterns;i++)if(L.regen[i]==null)L.regen[i]=0;
 patterns.length=Math.min(patterns.length,S.patterns);for(let i=0;i<S.patterns;i++)if(!patterns[i])patterns[i]=genPattern(i);
}
function shuffleLayout(){
 const n=S.cols*S.rows;L.shuffle=(L.shuffle||0)+1;const r=makeRng(hash(S.seed,'lay',L.shuffle,n,S.patterns)),xf=allowedXf(),P=S.patterns;let seq=[];
 if(S.physical)seq=shuffled([...Array(P).keys()],r).slice(0,n);
 else{while(seq.length<n)seq=seq.concat(shuffled([...Array(P).keys()],r));seq=seq.slice(0,n);const C=S.cols;
  const bad=j=>{const c=j%C;return(c>0&&seq[j]===seq[j-1])||(j>=C&&seq[j]===seq[j-C])||(c<C-1&&j+1<n&&seq[j]===seq[j+1])||(j+C<n&&seq[j]===seq[j+C])};
  for(let pass=0;pass<3;pass++)for(let i=0;i<n;i++)if(bad(i))for(let t=0;t<25;t++){const j=Math.floor(r()*n);[seq[i],seq[j]]=[seq[j],seq[i]];if(!bad(i)&&!bad(j))break;[seq[i],seq[j]]=[seq[j],seq[i]]}}
 L.cells=seq.map(p=>({p,m:xf[Math.floor(r()*xf.length)].slice()}));sel=-1;
}
function regenAll(){genV++;CH=null;makeEdges();patterns=[];placed.clear();fixPatterns();
 if(!isSquare())for(const c of L.cells)if(c.m[0]===0)c.m=M.I.slice();}
let genT;function scheduleRegen(){status('Generating terrain…');clearTimeout(genT);genT=setTimeout(()=>{regenAll();redraw();status('')},90)}
function newMap(seed){S.seed=seed>>>0;$('#seed').value=S.seed;L={regen:[],shuffle:0,cells:[]};regenAll();shuffleLayout();redraw()}
function onChange(a){
 if(a==='draw'||a==='info')return redraw();
 if(a==='place'){placed.clear();return redraw()}
 if(a==='gen')return scheduleRegen();
 if(a==='preset'){if(S.preset!=='custom'){const[w,h]=S.preset.split('x').map(Number);S.tileW=w;S.tileH=h;syncControls()}a='size'}
 if(a==='size'){const p=`${S.tileW}x${S.tileH}`;S.preset=CTRL[0].items[0].opts.some(o=>o[0]===p)?p:'custom';syncControls();regenAll();shuffleLayout();return redraw()}
 if(a==='layout'||a==='patterns'){fixPatterns();shuffleLayout();syncControls();return redraw()}
}

/* ---------- controls ---------- */
function fmt(v){return Math.abs(v-Math.round(v))<1e-9?String(Math.round(v)):(+v).toFixed(2).replace(/0$/,'')}
function buildControls(){
 const root=$('#controls');
 root.innerHTML=CTRL.map(sec=>`<details${sec.open?' open':''}><summary>${sec.sec}</summary>${sec.items.map(c=>{const id='c_'+c.k;
  if(c.t==='btn')return`<div class="btns"><button id="${id}">${c.l}</button></div>`;
  if(c.t==='check')return`<label class="chk"><input type="checkbox" id="${id}"> ${c.l}</label>`;
  if(c.t==='range')return`<div class="row"><label for="${id}">${c.l}</label><span class="val" id="${id}_v"></span><input type="range" id="${id}" min="${c.min}" max="${c.max}" step="${c.step}"></div>`;
  if(c.t==='num')return`<div class="row"><label for="${id}">${c.l}</label><input type="number" id="${id}" min="${c.min}" max="${c.max}" step="${c.step}"></div>`;
  if(c.t==='color')return`<div class="row"><label for="${id}">${c.l}</label><input type="color" id="${id}"></div>`;
  return`<div class="row"><label for="${id}">${c.l}</label><select id="${id}">${c.opts.map(o=>`<option value="${o[0]}">${o[1]}</option>`).join('')}</select></div>`}).join('')}</details>`).join('');
 for(const sec of CTRL)for(const c of sec.items){if(c.t==='btn')continue;const inp=$('#c_'+c.k);
  inp.addEventListener(c.t==='range'||c.t==='color'?'input':'change',()=>{
   let v=c.t==='check'?inp.checked:c.t==='color'||c.t==='select'?inp.value:parseFloat(inp.value);
   if(c.t==='num'){if(isNaN(v))return syncControls();v=Math.max(c.min,Math.min(c.max,v));if(c.step===1)v=Math.round(v)}
   if(c.num)v=+v;S[c.k]=v;showVal(c);onChange(c.a)})}
 syncControls();
}
function showVal(c){if(c.t==='range')$('#c_'+c.k+'_v').textContent=fmt(S[c.k])+(c.u||'')}
function syncControls(){for(const sec of CTRL)for(const c of sec.items){if(c.t==='btn')continue;const inp=$('#c_'+c.k);if(c.t==='check')inp.checked=!!S[c.k];else inp.value=S[c.k];showVal(c)}$('#seed').value=S.seed}

/* ---------- status, storage, files ---------- */
function status(t){$('#status').textContent=t}
function save(){try{localStorage.setItem('arcticTiles.v1',JSON.stringify({S,L}))}catch(e){}}
let DL=null;try{if(window.claude&&claude.use)claude.use('downloads').then(d=>{DL=d}).catch(()=>{})}catch(e){}
async function saveFile(name,blob){
 if(DL){try{await DL.save({filename:name,data:blob});status('Saved '+name);return}
  catch(e){if(e&&e.code==='declined'){status('Save cancelled');return}if(e&&e.code==='rate_limited'){status('Another save is open, try again in a moment');return}}}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},5000);status('Downloaded '+name);
}
const tick=()=>new Promise(r=>setTimeout(r,0));
const toBlob=(c,t,q)=>new Promise(r=>c.toBlob(r,t,q));
let crcT;function crc32(b){if(!crcT){crcT=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;crcT[n]=c>>>0}}let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=crcT[(c^b[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0}
async function pngDpi(blob,dpi){const b=new Uint8Array(await blob.arrayBuffer()),ch=new Uint8Array(21),dv=new DataView(ch.buffer),ppm=Math.round(dpi/0.0254);
 dv.setUint32(0,9);ch.set([112,72,89,115],4);dv.setUint32(8,ppm);dv.setUint32(12,ppm);ch[16]=1;dv.setUint32(17,crc32(ch.subarray(4,17)));
 const o=new Uint8Array(b.length+21);o.set(b.subarray(0,33));o.set(ch,33);o.set(b.subarray(33),54);return new Blob([o],{type:'image/png'})}
function renderHi(p,m,cell=-1){const dpi=+S.dpi,c=document.createElement('canvas');c.width=Math.round(S.tileW*dpi);c.height=Math.round(S.tileH*dpi);renderTile(c.getContext('2d'),0,0,dpi,p,m,1.2,cell);return c}

/* ---------- PDF with panel splitting ---------- */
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
async function exportPDF(items,name){
 ensureChannel();const o=planPanels(),dpi=+S.dpi,pages=[],W=S.tileW,H=S.tileH,pt=72,f=v=>(+v).toFixed(2);
 for(let t=0;t<items.length;t++){status(`Rendering tile ${t+1} of ${items.length}…`);await tick();
  const full=renderHi(items[t].p,items[t].m,items[t].cell??-1);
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
   if(S.printLabels){const lab=`${items[t].label} | ${fmt(W)} x ${fmt(H)} in | seed ${S.seed}`+(o.nc*o.nr>1?` | sheet ${r*o.nc+c+1} of ${o.nc*o.nr} (row ${r+1}, col ${c+1}), trim at join marks`:'');
    cs+=`BT /F1 6 Tf 0.45 g ${f(X0+0.3*pt)} ${f(Y1+3)} Td (${esc(lab)}) Tj ET\n`}
   pages.push({jpg,w:Math.round(o.panW*dpi),h:Math.round(o.panH*dpi),content:cs})}
  full.width=full.height=0}
 status('Building PDF…');await tick();await saveFile(name,buildPDF(pages,o.pw,o.ph));
}
const label=(p,m)=>`Pattern ${pname(p)}`+(S.physical&&det(m)<0?' back (mirrored)':'')+(MNAME[m.join(',')]!=='Upright'?', '+MNAME[m.join(',')]:'');
$('#pdfPatterns').onclick=()=>{const it=[];for(let i=0;i<S.patterns;i++){it.push({p:i,m:M.I,label:`Pattern ${pname(i)} front`});if(S.physical&&S.backs)it.push({p:i,m:M.FH,label:`Pattern ${pname(i)} back, glue to reverse after flipping the board left to right`})}exportPDF(it,`arctic-patterns-${S.seed}.pdf`)};
$('#pdfGrid').onclick=()=>exportPDF(L.cells.map((c,i)=>({p:c.p,m:c.m,cell:i,label:`Grid r${Math.floor(i/S.cols)+1} c${i%S.cols+1}, ${label(c.p,c.m)}`})),`arctic-grid-${S.seed}.pdf`);
$('#pdfSel').onclick=()=>{if(sel<0)return;const c=L.cells[sel];exportPDF([{p:c.p,m:c.m,cell:sel,label:label(c.p,c.m)}],`arctic-tile-${pname(c.p)}-${S.seed}.pdf`)};
$('#pngSel').onclick=async()=>{if(sel<0)return;const c=L.cells[sel];status('Rendering PNG…');await tick();ensureChannel();const cv=renderHi(c.p,c.m,sel);const b=await pngDpi(await toBlob(cv,'image/png'),+S.dpi);cv.width=cv.height=0;
 saveFile(`arctic-tile-${pname(c.p)}${MSHORT[c.m.join(',')]?'-'+MSHORT[c.m.join(',')].replace(' ','-'):''}-${S.dpi}dpi.png`,b)};
$('#saveJson').onclick=()=>saveFile(`arctic-layout-${S.seed}.json`,new Blob([JSON.stringify({version:1,S,L},null,1)],{type:'application/json'}));
$('#loadJson').onclick=()=>$('#file').click();
$('#file').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{load(JSON.parse(await f.text()));status('Loaded '+f.name)}catch(err){status('That file is not a saved layout')}e.target.value=''};
function load(d){S=Object.assign({},DEF,d.S||{});L=Object.assign({regen:[],shuffle:0,cells:[]},d.L||{});syncControls();regenAll();
 const n=S.cols*S.rows;if(!Array.isArray(L.cells)||L.cells.length!==n||L.cells.some(c=>!c||!(c.p<S.patterns)||!Array.isArray(c.m)))shuffleLayout();sel=-1;redraw()}

/* ---------- events ---------- */
$('#newMap').onclick=()=>newMap(Math.floor(Math.random()*1e9));
$('#shuffle').onclick=()=>{shuffleLayout();redraw()};
$('#seed').onchange=e=>{const v=parseInt(e.target.value,10);if(!isNaN(v))newMap(v)};
$('#view').onclick=e=>{const r=e.currentTarget.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,c=Math.floor(x/((S.tileW+view.gap)*view.ppi)),rw=Math.floor(y/((S.tileH+view.gap)*view.ppi));
 const i=rw*S.cols+c;sel=(c>=0&&c<S.cols&&rw>=0&&rw<S.rows&&i!==sel)?i:-1;redraw()};
$('#selPat').onchange=e=>{if(sel>=0){L.cells[sel].p=+e.target.value;redraw()}};
function act(x){if(sel<0)return;const c=L.cells[sel];
 if(x==='fh'&&!(S.physical&&!S.backs))c.m=mul(M.FH,c.m);else if(x==='fv'&&!(S.physical&&!S.backs))c.m=mul(M.FV,c.m);else if(x==='rot')c.m=mul(isSquare()?M.R90:M.R180,c.m);else if(x==='reset')c.m=M.I.slice();redraw()}
for(const b of document.querySelectorAll('[data-x]'))b.onclick=()=>act(b.dataset.x);
$('#regen').onclick=()=>{if(sel<0)return;const p=L.cells[sel].p;L.regen[p]=(L.regen[p]||0)+1;patterns[p]=genPattern(p);for(const k of[...placed.keys()])if(k.startsWith(p+'|'))placed.delete(k);redraw()};
document.addEventListener('keydown',e=>{if(e.target.matches('input,select,textarea')||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase();
 if(k==='h')act('fh');else if(k==='v')act('fv');else if(k==='r')act('rot');else if(k==='escape'){sel=-1;redraw()}});
new ResizeObserver(()=>drawView()).observe($('#stage'));

/* ---------- start ---------- */
buildControls();
$('#c_chanNew').onclick=()=>{L.chanSeed=(L.chanSeed||0)+1;redraw()};
let saved=null;try{saved=JSON.parse(localStorage.getItem('arcticTiles.v1'))}catch(e){}
if(saved&&saved.S)load(saved);else newMap(DEF.seed);
}
