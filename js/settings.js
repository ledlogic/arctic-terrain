/* Arctic terrain tiles. Copyright (c) 2026 Jeff (ledlogic). MIT License, see LICENSE.txt */
/* settings */

const $=s=>document.querySelector(s);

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
