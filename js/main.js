/* Arctic terrain tiles. Copyright (c) 2026 Jeff Conrad. MIT License, see LICENSE */
/* start */

buildControls();
$('#appVersion').textContent=APP_VERSION;
// side panel order: colours first, adjustment lines before cracks, print and export at the bottom
{const aside=$('aside'),foot=$('#footer');
 for(const id of['sec-map','sec-theme','sec-tiles','sec-grid','sec-elevations','pinsSec','sec-topography-engine','sec-channel','linesSec','sec-crevices','statsSec','sec-print-and-export'])
  {const el=document.getElementById(id);if(el)aside.insertBefore(el,foot)}
 // New map and Seed sit at the top of the Map section
 {const row=document.createElement('div');row.id='mapCtl';
  // Seed field with a Material-style helper text that appears while the box has focus
  const fld=document.createElement('div'),hint=document.createElement('p');fld.className='fld';hint.className='hint';hint.id='seedHint';
  hint.textContent='Type a number, then press Enter for that map.';$('#seed').setAttribute('aria-describedby','seedHint');
  fld.append($('#seed').closest('label'),hint);row.append($('#newMap'),$('#resetAll'),fld);$('#sec-map summary').after(row);
  // Save and Load terrain sit under the map controls
  row.after($('#fileBtns'))}
 // Hover info sits at the top of the Map section, under the map controls
 {const t=$('#infotoggle');t.removeAttribute('id');t.className='chk';t.id='infotoggle';$('#fileBtns').after(t)}
 // the tile-label guide is an info panel in Tiles
 $('#sec-tiles').appendChild($('#helpLabels'));
 // one Print and export section: print settings, sheets per tile, export buttons, then the layered print estimate
 {const pr=$('#sec-print-and-export'),ex=$('#exportSec'),lp=$('#sec-layered-print'),h=document.createElement('h3');
  pr.append($('#printInfo'));for(const el of[...ex.children])if(el.tagName!=='SUMMARY')pr.append(el);ex.remove();
  h.className='subh';h.textContent='Layered print';pr.append(h);for(const el of[...lp.children])if(el.tagName!=='SUMMARY')pr.append(el);lp.remove()}
 // one-sentence description under each section heading
 const DESC={'sec-map':'Name the map, pick a map preset, roll a new map, reset everything, type a seed to bring back a map you liked, save or load the whole terrain, and turn hover info on or off.',
  'sec-theme':'Sets the paper, contour, crevice and shading colours and line weights for screen and print.',
  'sec-tiles':'Sets the tile size, the number of rows and columns, the game scale and how tiles are marked on screen.',
  'sec-grid':'Adds a thin printable square grid for movement and range, running unbroken across the whole map.',
  'sec-elevations':'Fixes the elevation above mean level at any map corner, raising, lowering or tilting the whole map to match, and labels the contours with their elevations.',
  pinsSec:'Pins exact elevations anywhere on the map, and the terrain bends smoothly to pass through them.',
  'sec-channel':'Carves a downhill ice-flow or dry-river channel across the map between two border points you can drag.',
  'sec-topography-engine':'Shapes the natural terrain: feature size, relief, contour spacing, wind drift and smoothness.',
  linesSec:'Draws lines on the map that raise, lower, level or roughen the ground along them.',
  'sec-crevices':'Adds hairline crevices, crevasse fields on slopes and gameplay crevasses wide enough to fall into.',
  statsSec:'Shows how much of the map falls in each slope class, for the whole map or the selected tile.',
  'sec-print-and-export':'Sets up printing, exports tiles as PDF or PNG at true size, and estimates the boards for a layered build.'};
 for(const[id,t]of Object.entries(DESC)){const sm=document.querySelector(`#${id} > summary`);if(!sm)continue;const p=document.createElement('p');p.className='desc';p.textContent=t;sm.after(p)}
 // longer how-to notes go in show/hide info panels
 const ICO='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>';
 for(const[id,t]of[['c_selInfo','Selecting a tile'],['c_gapAngleInfo','About crevasse angles'],['c_cornerInfo','How corner elevations work'],['c_chanInfo','How the channel works']]){
  const n=$('#'+id),d=document.createElement('details');d.className='info';d.innerHTML=`<summary>${ICO}${t}</summary><div class="help"></div>`;n.replaceWith(d);n.className='';d.querySelector('.help').appendChild(n)}
 // each section's info panels sit right after its italic description
 for(const sec of document.querySelectorAll('aside > details')){const d=sec.querySelector(':scope > .desc');if(!d)continue;let at=d;for(const inf of sec.querySelectorAll(':scope > details.info')){at.after(inf);at=inf}}
}
renderLineList();renderPinList();
$('#c_selInfo').textContent='Click a tile on the map to select it; its border turns bright green and the status line above the map names it. A selected tile gets its own column in Statistics and can be exported alone with PDF: selected tile or PNG: selected tile. Click it again or press Esc to clear the selection.';
$('#c_chanInfo').textContent='The channel is routed across the whole map and carved into the terrain, running downhill, so contours bend into V shapes pointing upstream where they cross it. It cuts through adjustment lines and pins, and the tiles it crosses are marked ~. Drag either square end along the map border to move it (+ is the high end, − the low end); each end is labelled with the channel floor elevation there. Choosing a route or New channel route sets random ends again.';
$('#c_layerPlan').onclick=()=>saveFile(`${(S.mapName||'arctic-terrain').replace(/[^A-Za-z0-9 _.-]+/g,'').trim().replace(/ +/g,'-')||'arctic-terrain'}-layer-plan.txt`,new Blob([layerPlanText()],{type:'text/plain'}));
$('#c_chanNew').onclick=()=>{L.chanSeed=(L.chanSeed||0)+1;if(S.chanRoute==='custom'){S.chanRoute=L.chanBaseRoute||'lr';syncControls()}L.chanEnds=null;redraw()};
$('#c_chanRoute').addEventListener('change',()=>{if(S.chanRoute==='custom'){if(!L.chanEnds&&CH){L.chanBaseRoute=L.chanBaseRoute||'lr';L.chanEnds=CH.ends.map(p=>p.slice())}}else{L.chanEnds=null;L.chanBaseRoute=S.chanRoute}});
let saved=null;try{saved=JSON.parse(localStorage.getItem('arcticTiles.v1'))}catch(e){}
if(saved&&saved.S)loadState(saved);else newMap(DEF.seed);
