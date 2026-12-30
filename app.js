'use strict';
const rowSelect = document.getElementById('row-select');
const columnSelect = document.getElementById('column-select');
const table = document.getElementById('myTable');
const resultDiv = document.getElementById('result');
const distanceValues = [5,6,7,8,9,10,12,14,16,18,20,22,24,26,28,30,32,34,36,38,40,42,44,46,48,50,52,54];
const radiusSlider=document.getElementById('radius-slider'), weightSlider=document.getElementById('weight-slider'), angleSlider=document.getElementById('angle-slider');
const $=id=>document.getElementById(id);
let radius=20, weight=1, angle=43, dragging=false;
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
function searchTable(){
 if(!rowSelect||!columnSelect||!table||!resultDiv)return;
 const row=Number(rowSelect.value), col=Number(columnSelect.value), cell=table.tBodies[0]?.rows[row-1]?.cells[col];
 const crane=cell?.textContent.trim();
 if(!crane||crane==='-'){resultDiv.textContent=`Brak wskazania w tabeli dla ${weight} t przy ${radius} m.`;return;}
 resultDiv.textContent=`Orientacyjnie: żuraw ${crane} · ładunek ${weight} t · promień ${radius} m`;
}
function nearestDistance(value){return distanceValues.reduce((best,d,i)=>Math.abs(d-value)<Math.abs(distanceValues[best]-value)?i:best,0)+1;}
function update(){
 radius=Number(radiusSlider.value);weight=Number(weightSlider.value);angle=Number(angleSlider.value);
 const rad=angle*Math.PI/180, x=110+radius*13.4, y=390-radius*13.4*Math.tan(rad)*.72;
 const px=clamp(x,180,820), py=clamp(y,75,370), end=`${px.toFixed(1)} ${py.toFixed(1)}`;
 ['boom-shadow','boom-shape','boom-detail'].forEach(id=>$(id).setAttribute('d',`M110 390 L${end}`));
 $('tip-hit').setAttribute('cx',px);$('tip-hit').setAttribute('cy',py);$('tip-dot').setAttribute('cx',px);$('tip-dot').setAttribute('cy',py);$('tip-handle').setAttribute('aria-valuenow',radius);
 $('drag-hint').setAttribute('x',px);$('drag-hint').setAttribute('y',py-32);
 const hookY=py+92, loadY=hookY+28;
 $('hoist-line').setAttribute('d',`M${px} ${py} V${hookY}`);$('hook-path').setAttribute('d',`M${px} ${hookY} q-13 0 -13 12 q0 13 13 13 q9 0 9 -9`);
 $('load-box').setAttribute('x',px-30);$('load-box').setAttribute('y',loadY);$('load-cross').setAttribute('d',`M${px-30} ${loadY} L${px+30} ${loadY+54} M${px+30} ${loadY} L${px-30} ${loadY+54} M${px} ${loadY} V${loadY+54}`);
 $('radius-line').setAttribute('d',`M110 468 H${px}`);$('radius-tick').setAttribute('d',`M${px} 455 V480`);$('radius-label').setAttribute('x',(110+px)/2);$('radius-label').textContent=`Promień ${radius} m`;
 $('angle-value').textContent=`Kąt ${angle}°`;$('angle-value').setAttribute('x',Math.max(180,(110+px)/2-40));$('angle-value').setAttribute('y',Math.max(90,(390+py)/2+34));
 $('radius-readout').textContent=`${radius.toFixed(1)} m`;$('weight-readout').textContent=`${weight.toFixed(1)} t`;$('angle-readout').textContent=`${angle}°`;
 rowSelect.value=String(weight);columnSelect.value=String(nearestDistance(radius));searchTable();
}
function setFromPointer(e){const svg=$('crane-visual'),pt=svg.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;const p=pt.matrixTransform(svg.getScreenCTM().inverse());
 const dx=p.x-110,dy=390-p.y;radius=clamp(Math.round(dx/13.4),5,54);angle=clamp(Math.round(Math.atan2(dy,Math.max(1,dx)) * 180/Math.PI / .72),15,75);radiusSlider.value=radius;angleSlider.value=angle;update();}
$('tip-handle').addEventListener('pointerdown',e=>{dragging=true;$('tip-handle').setPointerCapture(e.pointerId);setFromPointer(e);});
$('tip-handle').addEventListener('pointermove',e=>{if(dragging)setFromPointer(e);});
$('tip-handle').addEventListener('pointerup',()=>dragging=false);$('tip-handle').addEventListener('pointercancel',()=>dragging=false);
$('tip-handle').addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();radiusSlider.value=clamp(Number(radiusSlider.value)+(e.key==='ArrowRight'?1:-1),5,54);update();}});
[radiusSlider,weightSlider,angleSlider].forEach(el=>el.addEventListener('input',update));
update();
