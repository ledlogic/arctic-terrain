/* Arctic terrain tiles. Copyright (c) 2026 Jeff (ledlogic). MIT License, see LICENSE.txt */
/* status, storage, files */

function setStatus(t){$('#status').textContent=t}
function saveState(){try{localStorage.setItem('arcticTiles.v1',JSON.stringify({S,L}))}catch(e){}}
let DL=null;try{if(window.claude&&claude.use)claude.use('downloads').then(d=>{DL=d}).catch(()=>{})}catch(e){}
async function saveFile(name,blob){
 if(DL){try{await DL.save({filename:name,data:blob});setStatus('Saved '+name);return}
  catch(e){if(e&&e.code==='declined'){setStatus('Save cancelled');return}if(e&&e.code==='rate_limited'){setStatus('Another save is open, try again in a moment');return}}}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},5000);setStatus('Downloaded '+name);
}
const tick=()=>new Promise(r=>setTimeout(r,0));
const toBlob=(c,t,q)=>new Promise(r=>c.toBlob(r,t,q));
let crcT;function crc32(b){if(!crcT){crcT=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;crcT[n]=c>>>0}}let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=crcT[(c^b[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0}
async function pngDpi(blob,dpi){const b=new Uint8Array(await blob.arrayBuffer()),ch=new Uint8Array(21),dv=new DataView(ch.buffer),ppm=Math.round(dpi/0.0254);
 dv.setUint32(0,9);ch.set([112,72,89,115],4);dv.setUint32(8,ppm);dv.setUint32(12,ppm);ch[16]=1;dv.setUint32(17,crc32(ch.subarray(4,17)));
 const o=new Uint8Array(b.length+21);o.set(b.subarray(0,33));o.set(ch,33);o.set(b.subarray(33),54);return new Blob([o],{type:'image/png'})}
function renderHi(p,m,cell=-1){const dpi=+S.dpi,c=document.createElement('canvas');c.width=Math.round(S.tileW*dpi);c.height=Math.round(S.tileH*dpi);renderTile(c.getContext('2d'),0,0,dpi,p,m,1.2,cell);return c}
