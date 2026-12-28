const canvas=document.getElementById('artCanvas'),ctx=canvas.getContext('2d');
const statusText=document.getElementById('status'),brush=document.querySelector('.brush-indicator');
const swatches=[...document.querySelectorAll('.swatch')],tools=[...document.querySelectorAll('.tool')];
let color='#e53935',tool='brush',drawing=false,last=null,undo=[],redo=[];
function saveState(){undo.push(canvas.toDataURL());if(undo.length>40)undo.shift();redo=[]}
function restore(src){const img=new Image();img.onload=()=>{ctx.clearRect(0,0,canvas.width,canvas.height);ctx.fillStyle='#eee9e5';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height)};img.src=src}
function point(e){const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)*canvas.width/r.width,y:(e.clientY-r.top)*canvas.height/r.height}}
function stroke(a,b){ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=tool==='eraser'?34:7;ctx.strokeStyle=tool==='eraser'?'rgba(0,0,0,1)':color;ctx.globalCompositeOperation=tool==='eraser'?'destination-out':'source-over';ctx.stroke();ctx.globalCompositeOperation='source-over'}
canvas.addEventListener('pointerenter',()=>{if(tool==='brush')brush.classList.add('visible')});
canvas.addEventListener('pointerleave',()=>{brush.classList.remove('visible');stop()});
canvas.addEventListener('pointermove',e=>{if(tool==='brush'){brush.style.left=e.clientX+'px';brush.style.top=e.clientY+'px';brush.classList.add('visible')}else brush.classList.remove('visible');if(!drawing)return;const p=point(e);stroke(last,p);last=p});
canvas.addEventListener('pointerdown',e=>{if(tool==='selection'){statusText.textContent='Selection tool selected';return}saveState();drawing=true;last=point(e);canvas.setPointerCapture(e.pointerId);stroke(last,last)});
function stop(){drawing=false;last=null}
canvas.addEventListener('pointerup',stop);canvas.addEventListener('pointercancel',stop);
swatches.forEach(b=>b.addEventListener('click',()=>{color=b.dataset.color;swatches.forEach(x=>x.classList.toggle('selected',x===b));statusText.textContent=tool+' selected · '+b.getAttribute('aria-label')+' selected'}));
tools.forEach(b=>b.addEventListener('click',()=>{tool=b.dataset.tool;tools.forEach(x=>x.classList.toggle('active',x===b));canvas.style.cursor=tool==='brush'?'none':tool==='eraser'?'cell':'default';brush.classList.remove('visible');statusText.textContent=b.textContent+' selected'}));
document.getElementById('undoBtn').addEventListener('click',()=>{if(!undo.length)return;redo.push(canvas.toDataURL());restore(undo.pop());statusText.textContent='Undo'});
document.getElementById('redoBtn').addEventListener('click',()=>{if(!redo.length)return;undo.push(canvas.toDataURL());restore(redo.pop());statusText.textContent='Redo'});
document.getElementById('saveBtn').addEventListener('click',()=>{const a=document.createElement('a');a.download='my-artwork.png';a.href=canvas.toDataURL('image/png');a.click();statusText.textContent='Artwork saved as PNG'});
ctx.fillStyle='#eee9e5';ctx.fillRect(0,0,canvas.width,canvas.height);