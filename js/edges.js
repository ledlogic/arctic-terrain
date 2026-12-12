/* Arctic terrain tiles. Copyright (c) 2026 Jeff (ledlogic). MIT License, see LICENSE.txt */
/* shared edge profiles */

function makeEdges(){
 const r=makeRng(hash(S.seed,'edges')),R=S.relief;
 const mk=()=>[1,2,3,4,5,6,7].map(k=>(r()*2-1)*0.2*R/Math.pow(k,1.25));
 const ph=mk(),pv=isSquare()?ph:mk();
 const ev=(a,u)=>{let s=0;for(let k=0;k<a.length;k++)s+=a[k]*(Math.cos(2*Math.PI*(k+1)*(u-0.5))-Math.cos(Math.PI*(k+1)));return s};
 E={C:300+Math.floor(r()*500)+r()*S.interval,Ph:u=>ev(ph,u),Pv:v=>ev(pv,v)};
}
