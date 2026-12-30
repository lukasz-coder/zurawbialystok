'use strict';
const rowSelect=document.getElementById('row-select'), columnSelect=document.getElementById('column-select'), table=document.getElementById('myTable'), resultDiv=document.getElementById('result');
const distanceValues=[5,6,7,8,9,10,12,14,16,18,20,22,24,26,28,30,32,34,36,38,40,42,44,46,48,50,52,54];
const $=id=>document.getElementById(id), clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const lengthSlider=$('length-slider'),weightSlider=$('weight-slider'),supportSlider=$('support-slider'),blockLengthSlider=$('block-length-slider'),blockHeightSlider=$('block-height-slider'),blockPositionSlider=$('block-position-slider');
let boomLength=27.3,boomAngle=43,weight=1,supportWidth=8,blockLength=8,blockHeight=5,blockPosition=20,draggingTip=false,draggingBlock=false;
// Jedna, rzeczywista proporcja osi X i Y: 1 m = 5.5 jednostki SVG.
// Dzięki temu długość wysięgnika i wymiary obiektu są odwzorowane w tej samej skali.
const SCALE=5.5/0.6,SCENE_SCALE=0.6,SCENE_Y=150,BASE_X=110,BASE_Y=430,GROUND_Y=468,BLOCK_SCALE_X=SCALE,BLOCK_SCALE_Y=SCALE,OBJECT_LEFT=BASE_X,OBJECT_RIGHT=BASE_X+55*SCALE,MAX_RADIUS=55;
function nearestDistance(value){return distanceValues.reduce((best,d,i)=>Math.abs(d-value)<Math.abs(distanceValues[best]-value)?i:best,0)+1;}
function getRadius(){return Math.min(55,boomLength*Math.cos(boomAngle*Math.PI/180));}
function searchTable(){if(!rowSelect||!columnSelect||!table||!resultDiv)return;const row=Number(rowSelect.value),col=Number(columnSelect.value),cell=table.tBodies[0]?.rows[row-1]?.cells[col];const crane=cell?.textContent.trim();resultDiv.textContent=(!crane||crane==='-')?`Brak wskazania w tabeli dla ${weight} t przy ${getRadius().toFixed(1)} m.`:`Orientacyjnie: żuraw ${crane} · ładunek ${weight} t · promień ${getRadius().toFixed(1)} m`;}
function update(){
 boomLength=Number(lengthSlider.value);weight=Number(weightSlider.value);supportWidth=Number(supportSlider.value);blockLength=Number(blockLengthSlider.value);blockHeight=Number(blockHeightSlider.value);blockPosition=Number(blockPositionSlider.value);
 const minAngle=boomLength>MAX_RADIUS?Math.acos(MAX_RADIUS/boomLength)*180/Math.PI:5;boomAngle=clamp(boomAngle,minAngle,70);
 const rad=boomAngle*Math.PI/180,px=BASE_X+Math.min(MAX_RADIUS,boomLength*Math.cos(rad))*SCALE,py=BASE_Y-boomLength*Math.sin(rad)*SCALE,end=`${px.toFixed(1)} ${py.toFixed(1)}`,radius=getRadius();
 ['boom-shadow','boom-shape','boom-detail'].forEach(id=>$(id).setAttribute('d',`M${BASE_X} ${BASE_Y} L${end}`));
 $('tip-hit').setAttribute('cx',px);$('tip-hit').setAttribute('cy',py);$('tip-dot').setAttribute('cx',px);$('tip-dot').setAttribute('cy',py);$('drag-hint').setAttribute('x',px);$('drag-hint').setAttribute('y',Math.max(28,py-30));
 $('tip-handle').setAttribute('aria-valuenow',boomLength.toFixed(1));
 const hookY=py+Math.min(92,Math.max(42,py*.22)),loadY=hookY+28;$('hoist-line').setAttribute('d',`M${px} ${py} V${hookY}`);$('hook-path').setAttribute('d',`M${px} ${hookY} q-13 0 -13 12 q0 13 13 13 q9 0 9 -9`);$('load-box').setAttribute('x',px-30);$('load-box').setAttribute('y',loadY);$('load-cross').setAttribute('d',`M${px-30} ${loadY} L${px+30} ${loadY+54} M${px+30} ${loadY} L${px-30} ${loadY+54} M${px} ${loadY} V${loadY+54}`);
 $('radius-line').setAttribute('d',`M${BASE_X} ${GROUND_Y} H${px}`);$('radius-tick').setAttribute('d',`M${px} ${GROUND_Y-13} V${GROUND_Y+12}`);$('radius-label').setAttribute('x',(BASE_X+px)/2);$('radius-label').textContent=`Promień ${radius.toFixed(1)} m`;
 // Obiekt do 40 m długości i 50 m wysokości; pozycja regulowana suwakiem lub przeciąganiem.
 const bw=blockLength*BLOCK_SCALE_X,bh=blockHeight*BLOCK_SCALE_Y,maxBlockX=OBJECT_RIGHT-bw,maxPosition=Math.max(0,(maxBlockX-OBJECT_LEFT)/SCALE),bx=clamp(OBJECT_LEFT+blockPosition*SCALE,OBJECT_LEFT,maxBlockX),by=GROUND_Y-bh;blockPosition=(bx-OBJECT_LEFT)/SCALE;blockPositionSlider.max=String(Math.floor(maxPosition));blockPosition=clamp(blockPosition,0,Number(blockPositionSlider.max));blockPositionSlider.value=String(Math.round(blockPosition));
 $('site-block').setAttribute('x',bx);$('site-block').setAttribute('y',by);$('site-block').setAttribute('width',bw);$('site-block').setAttribute('height',bh);$('block-top').setAttribute('d',`M${bx} ${by} H${bx+bw}`);$('block-label').setAttribute('x',bx+bw/2);$('block-label').setAttribute('y',Math.max(18,by-10));$('block-label').textContent=`OBIEKT ${blockLength} × ${blockHeight} m`;$('obstacle').setAttribute('data-x',bx);
 // Podpory teleskopowe, rozsuwane symetrycznie jak w mobilnym żurawiu samochodowym.
 const half=supportWidth*SCALE/2;$('outrigger-left').setAttribute('d',`M110 430 L${110-half} 455 L${110-half-10} 455`);$('outrigger-right').setAttribute('d',`M110 430 L${110+half} 455 L${110+half+10} 455`);$('outrigger-spread').setAttribute('d',`M${110-half} 482 H${110+half}`);$('support-left-pad').setAttribute('x',110-half-16);$('support-right-pad').setAttribute('x',110+half-4);
 $('weight-readout').textContent=`${weight.toFixed(1)} t`;$('length-readout').textContent=`${boomLength.toFixed(1)} m`;$('support-readout').textContent=`${supportWidth.toFixed(1)} m`;$('block-length-readout').textContent=`${blockLength.toFixed(1)} m`;$('block-height-readout').textContent=`${blockHeight.toFixed(1)} m`;$('block-position-readout').textContent=`${blockPosition.toFixed(0)} m`;
 rowSelect.value=String(clamp(Math.round(weight),1,40));columnSelect.value=String(nearestDistance(clamp(radius,5,54)));searchTable();
}
function svgPoint(e){const svg=$('crane-visual'),pt=svg.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;const q=pt.matrixTransform(svg.getScreenCTM().inverse());return {x:q.x/SCENE_SCALE,y:(q.y-SCENE_Y)/SCENE_SCALE};}
function setFromPointer(e){const p=svgPoint(e),dx=(p.x-BASE_X)/SCALE,dy=(BASE_Y-p.y)/SCALE;dx=clamp(dx,0,MAX_RADIUS);boomLength=clamp(Math.sqrt(dx*dx+dy*dy),10,70);const minAngle=boomLength>MAX_RADIUS?Math.acos(MAX_RADIUS/boomLength)*180/Math.PI:5;boomAngle=clamp(Math.atan2(dy,Math.max(1,dx))*180/Math.PI,minAngle,70);lengthSlider.value=boomLength.toFixed(1);update();}
$('tip-handle').addEventListener('pointerdown',e=>{draggingTip=true;$('tip-handle').setPointerCapture(e.pointerId);setFromPointer(e);});$('tip-handle').addEventListener('pointermove',e=>{if(draggingTip)setFromPointer(e);});$('tip-handle').addEventListener('pointerup',()=>draggingTip=false);$('tip-handle').addEventListener('pointercancel',()=>draggingTip=false);
$('tip-handle').addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();lengthSlider.value=clamp(Number(lengthSlider.value)+(e.key==='ArrowRight'?.5:-.5),10,70);update();}});
// Przeciąganie obiektu bezpośrednio na planszy – ruch tylko w osi lewo/prawo.
$('obstacle').addEventListener('pointerdown',e=>{if(e.target.closest('#site-block')||e.target.closest('#block-top')||e.target.closest('#block-label')){draggingBlock=true;$('obstacle').setPointerCapture(e.pointerId);}});
$('obstacle').addEventListener('pointermove',e=>{if(!draggingBlock)return;const p=svgPoint(e),bw=blockLength*BLOCK_SCALE_X,bx=clamp(p.x-bw/2,OBJECT_LEFT,OBJECT_RIGHT-bw);blockPositionSlider.value=clamp(Math.round((bx-OBJECT_LEFT)/SCALE),0,Number(blockPositionSlider.max));update();});
$('obstacle').addEventListener('pointerup',()=>draggingBlock=false);$('obstacle').addEventListener('pointercancel',()=>draggingBlock=false);
[lengthSlider,weightSlider,supportSlider,blockLengthSlider,blockHeightSlider,blockPositionSlider].forEach(el=>el.addEventListener('input',update));update();
