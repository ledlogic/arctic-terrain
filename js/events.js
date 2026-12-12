/* Arctic terrain tiles. Copyright (c) 2026 Jeff (ledlogic). MIT License, see LICENSE.txt */
/* events */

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
