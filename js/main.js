/* Arctic terrain tiles. Copyright (c) 2026 Jeff (ledlogic). MIT License, see LICENSE.txt */
/* start */

buildControls();
$('#c_chanNew').onclick=()=>{L.chanSeed=(L.chanSeed||0)+1;redraw()};
let saved=null;try{saved=JSON.parse(localStorage.getItem('arcticTiles.v1'))}catch(e){}
if(saved&&saved.S)loadState(saved);else newMap(DEF.seed);
