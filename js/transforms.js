/* Arctic terrain tiles. Copyright (c) 2026 Jeff (ledlogic). MIT License, see LICENSE.txt */
/* transforms */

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
let CONTOUR_THIN=1;
function getPlaced(p,m,cell=-1){
 const chv=cell>=0&&CH&&CH.hits[cell],lnv=cell>=0&&LN&&LN.hits[cell],cv=chv||lnv,key=(cv?'c'+cell+'|':'')+p+'|'+m.join(',');let v=placed.get(key);if(v)return v;
 const pat=patterns[p],{nx,ny,dx,dy,W,H}=pat,tox=(cell%S.cols)*W,toy=Math.floor(cell/S.cols)*H;let g=getBase(p,m).g,dist=null;
 if(lnv)g=applyLines(g,nx,ny,dx,dy,tox,toy);   // adjustment lines first, so the channel cuts through them
 if(chv)({g,dist}=carveTile(g,nx,ny,dx,dy,tox,toy));
 let mn=Infinity,mx=-Infinity;for(const h of g){if(h<mn)mn=h;if(h>mx)mx=h}
 const I=S.interval,e=Math.round(S.indexEvery),levels=[];
 // more than about 150 lines on one tile (for example a map tilted steeply by edge heights) would freeze the page,
 // so such tiles draw every k-th line instead; index lines stay on whole multiples
 const need=Math.ceil((mx-mn)/I/150),step=need<=1?1:(e>0?Math.ceil(need/e)*e:need);if(step>1)CONTOUR_THIN=Math.max(CONTOUR_THIN,step);
 for(let n=Math.ceil(mn/I/step)*step;n*I<=mx;n+=step){const lv=n*I;
  const lines=marching(g,nx,ny,lv).map(l=>({closed:l.closed,pts:l.pts.map(q=>[q[0]*dx,q[1]*dy])})).filter(l=>l.pts.length>=(l.closed?4:2));
  levels.push({level:lv,idx:e>0&&((n%e)+e)%e===0,lines})}
 // slope shading, low-ground tint and channel floor tint
 const c=document.createElement('canvas');c.width=nx;c.height=ny;const cx2=c.getContext('2d'),im=cx2.createImageData(nx,ny),d=im.data,sh=hexRgb(S.shadowColor),pp=hexRgb(S.paperColor),R=S.relief,z=0.8/S.scale;
 let lx=-1,ly=-1,lz=1.1;const ll=Math.hypot(lx,ly,lz);lx/=ll;ly/=ll;lz/=ll;const lo=E.C-0.55*R,sp=1.1*R,hw=S.chanWidth/2;
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const k=j*nx+i,i0=Math.max(0,i-1),i1=Math.min(nx-1,i+1),j0=Math.max(0,j-1),j1=Math.min(ny-1,j+1);
  const gx=(g[j*nx+i1]-g[j*nx+i0])/((i1-i0)*dx),gy=(g[j1*nx+i]-g[j0*nx+i])/((j1-j0)*dy),ax=-gx*z,ay=-gy*z,nl=Math.hypot(ax,ay,1),dot=(ax*lx+ay*ly+lz)/nl;
  let a=Math.max(0,lz-dot)*S.shade*2.2;const hn=Math.min(1,Math.max(0,(g[k]-lo)/sp));a+=(1-hn)*S.tint*0.3;
  if(dist)a+=S.chanTint*0.3*(1-sstep((dist[k]-hw*0.4)/(hw*0.6+S.chanWall*0.4)));a=Math.min(0.7,a);
  d[k*4]=pp[0]+(sh[0]-pp[0])*a;d[k*4+1]=pp[1]+(sh[1]-pp[1])*a;d[k*4+2]=pp[2]+(sh[2]-pp[2])*a;d[k*4+3]=255}
 cx2.putImageData(im,0,0);
 let cracks=pat.cracks.map(cr=>({...cr,pts:cr.pts.map(([x,y])=>{const X=x-W/2,Y=y-H/2;return[m[0]*X+m[1]*Y+W/2,m[2]*X+m[3]*Y+H/2]})}));
 if(dist)cracks=cracks.filter(cr=>{const q=cr.pts[cr.pts.length>>1],ii=Math.round(q[0]/dx),jj=Math.round(q[1]/dy);return dist[jj*nx+ii]>hw*1.15});
 v={levels,shade:c,cracks,nx,ny,g};placed.set(key,v);return v;
}
