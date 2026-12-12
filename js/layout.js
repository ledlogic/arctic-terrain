/* Arctic terrain tiles. Copyright (c) 2026 Jeff (ledlogic). MIT License, see LICENSE.txt */
/* layout */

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
let genT;function scheduleRegen(){setStatus('Generating terrain…');clearTimeout(genT);genT=setTimeout(()=>{regenAll();redraw();setStatus('')},90)}
function newMap(seed){S.seed=seed>>>0;$('#seed').value=S.seed;L={regen:[],shuffle:0,cells:[]};regenAll();shuffleLayout();redraw()}
function onChange(a){
 if(a==='draw'||a==='info')return redraw();
 if(a==='place'){placed.clear();return redraw()}
 if(a==='gen')return scheduleRegen();
 if(a==='preset'){if(S.preset!=='custom'){const[w,h]=S.preset.split('x').map(Number);S.tileW=w;S.tileH=h;syncControls()}a='size'}
 if(a==='size'){const p=`${S.tileW}x${S.tileH}`;S.preset=CTRL[0].items[0].opts.some(o=>o[0]===p)?p:'custom';syncControls();regenAll();shuffleLayout();return redraw()}
 if(a==='layout'||a==='patterns'){fixPatterns();shuffleLayout();syncControls();return redraw()}
}
