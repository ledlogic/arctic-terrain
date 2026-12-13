/* Arctic terrain tiles. Copyright (c) 2026 Jeff Conrad. MIT License, see LICENSE */
/* settings */

// app version: bump with every change and add a matching entry under Versions in README.md
const APP_VERSION='1.0.5';
// lengths are stored in metres; shown in metres (Traveller) or feet (Pathfinder)
const FT=0.3048;
function uf(){return S.units==='ft'?1/FT:1}
function un(){return S.units==='ft'?'ft':'m'}
function lenNum(m,dp=2){const p=10**dp;return fmt(Math.round(m*uf()*p)/p)}
function lenTxt(m,dp=2){return lenNum(m,dp)+' '+un()}
// elevations always show at least one decimal (300.0, 301.5), two when the value needs them (300.25)
function elevNum(m){const v=m*uf(),a=v.toFixed(1);return Math.abs(parseFloat(a)-v)<1e-6?a:v.toFixed(2)}
function elevTxt(m){return elevNum(m)+' '+un()+' AML'}
const $=s=>document.querySelector(s);
const RESET_ICON='<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4v6h6"/><path d="M3.5 15a9 9 0 1 0 2.1-9.4L3 10"/></svg>';

const DEF={units:'m',mapPreset:'chasm2026',preset:'9.75x7.75',tileW:9.75,tileH:7.75,cols:4,rows:3,patterns:12,fixed:true,physical:false,backs:true,showSeams:false,showIds:true,tileEdges:true,mapName:'Arctic chasm 2026',showInfo:true,gridOn:false,gridSize:1,gridAlign:'map',showLines:true,linesOn:true,elevTL:308,elevTR:300,elevBL:304.9,elevBR:298,showPins:true,
 scale:1.5,feature:7,relief:1,interval:0.1,indexEvery:5,warp:0.45,stretch:1.8,octaves:4,smooth:5,band:0.7,res:28,
 crackDensity:0,crevasses:true,hairlines:true,crackWidth:1,gapCount:0,gapWidth:0.6,gapAngleOn:false,gapAngleMin:30,gapAngleMax:60,
 palette:'day',paperColor:'#ffffff',contourColor:'#a9bed1',indexColor:'#7d98b1',crackColor:'#000000',haloColor:'#d3e3f0',shadowColor:'#9cb1c6',lineWeight:1,shade:0.3,tint:0.25,grain:0.12,labels:true,
 channel:true,chanStyle:'glacial',chanRoute:'lr',chanWidth:2,chanWall:1,chanDepth:1.4,chanMeander:0.5,chanWave:14,chanTint:0,chanBands:0,chanCrev:0,showChanEnds:true,
 layerBoard:'card',layerVEOn:true,layerVEN:10,dpi:300,page:'letter',margin:0.2,cropMarks:true,printLabels:true,seed:20261212};
const PAGES={letter:[8.5,11,'Letter 8.5 x 11'],legal:[8.5,14,'Legal 8.5 x 14'],tabloid:[11,17,'Tabloid 11 x 17'],superb:[13,19,'Super B 13 x 19'],a4:[8.27,11.69,'A4'],a3:[11.69,16.54,'A3'],a3p:[12.95,19.02,'A3+']};
// colour presets: paper, contour, index contour, crack, crack halo, slope shadow
const PALETTES={
 day:{l:'Arctic day',paperColor:'#ffffff',contourColor:'#a9bed1',indexColor:'#7d98b1',crackColor:'#000000',haloColor:'#d3e3f0',shadowColor:'#9cb1c6'},
 nightred:{l:'Night, red on black',paperColor:'#0b0b0e',contourColor:'#6e2626',indexColor:'#b23a3a',crackColor:'#ff7a7a',haloColor:'#3a1212',shadowColor:'#2a0e0e'},
 nightpink:{l:'Night, pink on black',paperColor:'#100f18',contourColor:'#7c3564',indexColor:'#cf5f9b',crackColor:'#ffa3d6',haloColor:'#3a1531',shadowColor:'#2b1830'},
 blueprint:{l:'Blueprint',paperColor:'#133a6a',contourColor:'#5f8fc8',indexColor:'#b9d5f6',crackColor:'#ffffff',haloColor:'#2b5791',shadowColor:'#0c2a50'},
 packers:{l:'Packers, gold on green',paperColor:'#203731',contourColor:'#8c7a35',indexColor:'#ffb612',crackColor:'#ffd76a',haloColor:'#2e4b43',shadowColor:'#0f1d19'},
 vikings:{l:'Vikings, gold and white on purple',paperColor:'#4f2683',contourColor:'#b9a6d6',indexColor:'#ffc62f',crackColor:'#ffffff',haloColor:'#3a1c62',shadowColor:'#24103f'},
 mono:{l:'Mono print',paperColor:'#ffffff',contourColor:'#a3a3a3',indexColor:'#5a5a5a',crackColor:'#000000',haloColor:'#e3e3e3',shadowColor:'#b3b3b3'}};
// whole-map presets at Traveller scale (1.5 m per inch); each sets terrain, crevices and channel together
const MAP_PRESETS={
 chasm2026:{l:'Arctic chasm 2026',d:'Gentle snow falling toward the bottom right, cut by a deep, steep-walled ice channel with labelled contours. The default.',v:{relief:1,interval:0.1,indexEvery:5,feature:7,stretch:1.8,warp:0.45,octaves:4,smooth:5,crackDensity:0,crevasses:true,hairlines:true,gapCount:0,channel:true,chanStyle:'glacial',chanWidth:2,chanWall:1,chanDepth:1.4,chanTint:0,chanBands:0,chanCrev:0}},
 snowfield:{l:'Gentle snowfield',d:'Broad, easy snow with a plain ice-flow channel and no crevices.',v:{relief:1,interval:0.1,indexEvery:5,feature:7,stretch:1.8,warp:0.45,octaves:4,smooth:5,crackDensity:0,crevasses:true,hairlines:true,gapCount:0,channel:true,chanStyle:'glacial',chanWidth:1.6,chanWall:1.8,chanDepth:0.6}},
 drifts:{l:'Wind-drift country',d:'Long parallel drifts and hollows shaped by steady wind.',v:{relief:1.2,interval:0.1,indexEvery:5,feature:5,stretch:3,warp:0.3,octaves:5,smooth:4,crackDensity:3,crevasses:true,hairlines:true,gapCount:0,channel:false}},
 glacier:{l:'Glacier valley',d:'A wide U-shaped ice valley with crevasses and one gameplay crevasse per tile.',v:{relief:2,interval:0.2,indexEvery:5,feature:7,stretch:1.8,warp:0.5,octaves:4,smooth:5,crackDensity:5,crevasses:true,hairlines:true,gapCount:1,gapWidth:0.6,channel:true,chanStyle:'glacial',chanWidth:2.5,chanWall:2.5,chanDepth:1.5}},
 crevasses:{l:'Crevasse field',d:'Moderate slopes cut by many crevasses, three of them wide enough to fall into on each tile.',v:{relief:1.5,interval:0.1,indexEvery:5,feature:6,stretch:1.8,warp:0.5,octaves:4,smooth:5,crackDensity:8,crevasses:true,hairlines:true,gapCount:3,gapWidth:0.7,channel:false}},
 gully:{l:'Dry meltwater gully',d:'Gentle ground with a V-shaped dry streambed winding across the map.',v:{relief:1.2,interval:0.1,indexEvery:5,feature:7,stretch:1.6,warp:0.45,octaves:4,smooth:5,crackDensity:3,crevasses:true,hairlines:true,gapCount:0,channel:true,chanStyle:'dry',chanWidth:1.2,chanWall:1.5,chanDepth:1}},
 plateau:{l:'Highland plateau',d:'Very broad, smooth rises with little detail and few crevices.',v:{relief:1,interval:0.1,indexEvery:5,feature:10,stretch:1.4,warp:0.25,octaves:3,smooth:7,crackDensity:2,crevasses:false,hairlines:true,gapCount:0,channel:false}},
 flatland:{l:'Flatland',d:'Nearly level snow plain with broad, barely-there rises, a few fine crevices and no channel.',v:{relief:0.25,interval:0.05,indexEvery:5,feature:10,stretch:1.4,warp:0.3,octaves:3,smooth:7,crackDensity:2,crevasses:false,hairlines:true,gapCount:0,channel:false}},
 ridges:{l:'Pressure ridges',d:'Rugged, broken ice with steep ridges, many crevices and a gameplay crevasse per tile.',v:{relief:3,interval:0.25,indexEvery:4,feature:4,stretch:2.5,warp:0.8,octaves:6,smooth:2,crackDensity:6,crevasses:true,hairlines:true,gapCount:1,gapWidth:0.5,channel:false}}};
const PKEYS=['paperColor','contourColor','indexColor','crackColor','haloColor','shadowColor'];
const CTRL=[
 {sec:'Map',open:true,items:[
  {k:'mapName',l:'Map name',t:'text',max:60,ph:'Untitled map',a:'draw'},
  {k:'mapPreset',l:'Preset',t:'select',opts:[...Object.entries(MAP_PRESETS).map(([k,v])=>[k,v.l]),['custom','Custom']],a:'mappreset'},
  {k:'mapPresetInfo',t:'note'}]},
 {sec:'Tiles',open:true,items:[
  {k:'preset',l:'Tile size',t:'select',opts:[['9.75x7.75','9.75 x 7.75 in'],['18.75x11.75','18.75 x 11.75 in'],['custom','Custom']],a:'preset'},
  {k:'tileW',l:'Width (in)',t:'num',min:2,max:40,step:0.05,a:'size'},
  {k:'tileH',l:'Height (in)',t:'num',min:2,max:40,step:0.05,a:'size'},
  {k:'units',l:'Game scale',t:'select',opts:[['m','Traveller (1 in = 1.5 m)'],['ft','Pathfinder (1 in = 5 ft)']],a:'units'},
  {k:'scale',l:'Map scale',lu:' per in',t:'num',min:0.1,max:100,step:0.1,len:1,stepFt:0.5,a:'gen'},
  {k:'scaleInfo',t:'note'},
  {k:'cols',l:'Columns',t:'num',min:1,max:12,step:1,a:'layout'},
  {k:'rows',l:'Rows',t:'num',min:1,max:12,step:1,a:'layout'},
  {k:'showIds',l:'Show tile IDs',t:'check',a:'draw'},
  {k:'tileEdges',l:'Show tile edges and names in green',t:'check',a:'draw'},
  {k:'selInfo',t:'note'}]},
 {sec:'Grid',open:true,items:[
  {k:'gridOn',l:'Square grid (shows and prints)',t:'check',a:'draw'},
  {k:'gridSize',l:'Grid square',t:'range',min:0.5,max:3,step:0.25,u:' in',mm:1,a:'draw'},
  {k:'gridInfo',t:'note'}]},
 {sec:'Elevations',open:true,items:[
  {k:'cornerInfo',t:'note'},
  {k:'elevTL',l:'Top left',lu:' AML',t:'numopt',min:-1000,max:9000,step:0.1,len:1,stepFt:0.1,a:'gen'},
  {k:'elevTR',l:'Top right',lu:' AML',t:'numopt',min:-1000,max:9000,step:0.1,len:1,stepFt:0.1,a:'gen'},
  {k:'elevBL',l:'Bottom left',lu:' AML',t:'numopt',min:-1000,max:9000,step:0.1,len:1,stepFt:0.1,a:'gen'},
  {k:'elevBR',l:'Bottom right',lu:' AML',t:'numopt',min:-1000,max:9000,step:0.1,len:1,stepFt:0.1,a:'gen'},
  {k:'labels',l:'Elevation labels on contours',t:'check',a:'draw'}]},
 {sec:'Channel',open:true,items:[
  {k:'channel',l:'Channel across the map',t:'check',a:'draw'},
  {k:'chanStyle',l:'Style',t:'select',opts:[['glacial','Ice flow (U-shaped)'],['dry','Dry river (V-shaped)']],a:'draw'},
  {k:'chanRoute',l:'Route',t:'select',opts:[['lr','Left to right'],['tb','Top to bottom'],['any','Any two edges'],['custom','Custom (ends dragged on the map)']],a:'draw'},
  {k:'chanRouteHint',t:'note'},
  {k:'chanWidth',l:'Floor width',t:'range',min:0.3,max:4,step:0.05,mOnly:1,a:'draw'},
  {k:'chanWall',l:'Wall width',t:'range',min:0.5,max:5,step:0.05,mOnly:1,a:'draw'},
  {k:'chanDepth',l:'Depth',t:'range',min:0.2,max:10,step:0.1,len:1,stepFt:0.5,a:'draw'},
  {k:'chanMeander',l:'Meander',t:'range',min:0,max:1,step:0.01,a:'draw'},
  {k:'chanWave',l:'Meander length',t:'range',min:4,max:30,step:0.5,mOnly:1,a:'draw'},
  {k:'chanTint',l:'Floor tint',t:'range',min:0,max:1,step:0.01,a:'draw'},
  {k:'chanBands',l:'Flow bands (or braids)',t:'range',min:0,max:12,step:1,a:'draw'},
  {k:'chanCrev',l:'Channel crevasses',t:'range',min:0,max:3,step:0.05,u:'x',a:'draw'},
  {k:'showChanEnds',l:'Show channel ends (drag to move)',t:'check',a:'info'},
  {k:'chanNew',l:'New channel route',t:'btn'},
  {k:'chanInfo',t:'note'}]},
 {sec:'Topography Engine',open:true,items:[
  {k:'feature',l:'Feature size',t:'range',min:1.5,max:12,step:0.1,mOnly:1,a:'gen'},
  {k:'relief',l:'Relief',t:'range',min:0.5,max:20,step:0.1,len:1,stepFt:0.5,a:'gen'},
  {k:'interval',l:'Contour interval',t:'range',min:0.05,max:2,step:0.05,len:1,stepFt:0.1,a:'place'},
  {k:'indexEvery',l:'Index contour every',t:'range',min:0,max:10,step:1,a:'place'},
  {k:'warp',l:'Flow warp',t:'range',min:0,max:1.5,step:0.05,a:'gen'},
  {k:'stretch',l:'Wind drift stretch',t:'range',min:1,max:3.5,step:0.05,a:'gen'},
  {k:'octaves',l:'Detail',t:'range',min:2,max:7,step:1,a:'gen'},
  {k:'smooth',l:'Smoothing',t:'range',min:0,max:8,step:1,a:'gen'},
  {k:'res',l:'Sample density',t:'range',min:12,max:48,step:2,perM:1,a:'gen'}]},
 {sec:'Crevices',items:[
  {k:'crackDensity',l:'Density',t:'range',min:0,max:10,step:0.5,a:'gen'},
  {k:'crevasses',l:'Crevasse fields on slopes',t:'check',a:'gen'},
  {k:'hairlines',l:'Hairline crevices',t:'check',a:'gen'},
  {k:'crackWidth',l:'Width',t:'range',min:0.3,max:3,step:0.05,u:'x',a:'draw'},
  {k:'gapCount',l:'Gameplay crevasses per tile',t:'range',min:0,max:4,step:1,a:'gen'},
  {k:'gapWidth',l:'Gameplay crevasse width',t:'range',min:0.3,max:3,step:0.05,len:1,stepFt:0.1,a:'gen'},
  {k:'gapAngleOn',l:'Set crevasse orientation',t:'check',a:'gen'},
  {k:'gapAngleMin',l:'Min angle',t:'range',min:0,max:180,step:1,u:'°',a:'gen'},
  {k:'gapAngleMax',l:'Max angle',t:'range',min:0,max:180,step:1,u:'°',a:'gen'},
  {k:'gapAngleInfo',t:'note'}]},
 {sec:'Theme',items:[
  {k:'palette',l:'Color preset',t:'select',opts:[...Object.entries(PALETTES).map(([k,v])=>[k,v.l]),['custom','Custom']],a:'palette'},
  {k:'paperColor',l:'Paper (background)',t:'color',a:'pcolor'},
  {k:'contourColor',l:'Contour',t:'color',a:'color'},
  {k:'indexColor',l:'Index contour',t:'color',a:'color'},
  {k:'crackColor',l:'Crevice',t:'color',a:'color'},
  {k:'haloColor',l:'Crevice halo',t:'color',a:'color'},
  {k:'shadowColor',l:'Slope shadow',t:'color',a:'pcolor'},
  {k:'lineWeight',l:'Line weight',t:'range',min:0.3,max:3,step:0.05,u:'x',a:'draw'},
  {k:'shade',l:'Slope shading',t:'range',min:0,max:1,step:0.01,a:'place'},
  {k:'tint',l:'Low ground tint',t:'range',min:0,max:1,step:0.01,a:'place'},
  {k:'grain',l:'Snow grain',t:'range',min:0,max:0.6,step:0.01,a:'draw'}]},
 {sec:'Layered print',items:[
  {k:'layerBoard',l:'Board',t:'select',opts:[['card','1/8 in cardboard'],['foam','3/16 in foamboard']],a:'info'},
  {k:'layerVEOn',l:'Set vertical scale',t:'check',a:'info'},
  {k:'layerVEN',l:'Vertical scale',t:'range',min:1,max:20,step:1,pre:'1:',a:'info'},
  {k:'layerInfo',t:'note'},
  {k:'layerPlan',l:'Download layer plan (.txt)',t:'btn'}]},
 {sec:'Print and export',items:[
  {k:'dpi',l:'Resolution',t:'select',num:true,opts:[[150,'150 dpi draft'],[200,'200 dpi'],[300,'300 dpi'],[400,'400 dpi'],[600,'600 dpi']],a:'info'},
  {k:'page',l:'Paper',t:'select',opts:Object.entries(PAGES).map(([k,v])=>[k,v[2]]),a:'info'},
  {k:'margin',l:'Printer margin (in)',t:'num',min:0,max:1,step:0.05,a:'info'},
  {k:'cropMarks',l:'Trim marks',t:'check',a:'info'},
  {k:'printLabels',l:'Small ID label in margin',t:'check',a:'info'}]}
];

let S=Object.assign({},DEF), L={regen:[],shuffle:0,cells:[]}, E=null, patterns=[], sel=-1;
const placed=new Map();
