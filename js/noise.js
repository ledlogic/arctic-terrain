/* Arctic terrain tiles. Copyright (c) 2026 Jeff (ledlogic). MIT License, see LICENSE.txt */
/* random + noise */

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
