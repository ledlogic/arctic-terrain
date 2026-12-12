/* Arctic terrain tiles. Copyright (c) 2026 Jeff (ledlogic). MIT License, see LICENSE.txt */
/* contours (marching squares) */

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
