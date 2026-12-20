(() => {
const $=id=>document.getElementById(id);
const screens={welcome:$('welcome'),instructions:$('instructions'),game:$('gameScreen'),result:$('resultScreen')};
const canvas=$('gameCanvas'),ctx=canvas.getContext('2d');
const W=900,H=540;
let level=1,running=false,paused=false,raf=0,last=0,elapsed=0,score=0,blocked=0,energy=100,spawnClock=0,levelDuration=45;
const keys={},pointer={x:W/2,y:H/2,active:false};
const player={x:W/2,y:H/2,r:17,speed:245,angle:0,shield:false,invuln:0};
let hazards=[],particles=[],toast='',toastTime=0;
const config={1:{name:'TRAINING DECK',duration:45,spawn:.95,speed:150,count:1},2:{name:'HAZARD STORM',duration:55,spawn:.62,speed:190,count:2}};
function show(which){Object.values(screens).forEach(s=>s.classList.add('hidden'));screens[which].classList.remove('hidden')}
function startInstructions(){show('instructions')}
function beginGame(){level=1;score=0;blocked=0;startLevel()}
function startLevel(){const c=config[level];levelDuration=c.duration;elapsed=0;spawnClock=0;energy=100;hazards=[];particles=[];player.x=W/2;player.y=H/2;player.invuln=1.5;running=true;paused=false;$('levelName').innerHTML='LEVEL 0'+level+' <span>· '+c.name+'</span>';$('overlay').classList.add('hidden');$('pauseBtn').textContent='Ⅱ PAUSE';show('game');last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)}
function pauseGame(){if(!running)return;paused=!paused;$('overlay').classList.toggle('hidden',!paused);$('overlayTitle').textContent=paused?'PAUSED':'READY';$('overlayText').textContent=paused?'Take a breath. Ready when you are.':'The run continues.';$('overlayBtn').textContent=paused?'RESUME':'CONTINUE';$('pauseBtn').textContent=paused?'▶ RESUME':'Ⅱ PAUSE';if(!paused){last=performance.now();raf=requestAnimationFrame(loop)}}
function endRun(won){running=false;cancelAnimationFrame(raf);$('resultEyebrow').textContent=won?'MISSION COMPLETE':'RUN ENDED';$('resultSymbol').textContent=won?'✦':'◈';$('resultTitle').textContent=won?(level===1?'LEVEL 1 CLEARED':'SHIELD RUNNER COMPLETE'):'TRY AGAIN';$('resultMessage').textContent=won?(level===1?'Excellent start. The advanced hazard deck is unlocked.':'You defended the arena. All objectives complete.'):'The hazards overwhelmed your defence. Reset and try a new route.';$('finalScore').textContent=String(score).padStart(4,'0');$('nextBtn').textContent=won&&level===1?'NEXT LEVEL':'PLAY AGAIN';$('nextBtn').dataset.next=won&&level===1?'next':'retry';show('result')}
function spawnHazard(){const c=config[level],edge=Math.floor(Math.random()*4);let x,y;if(edge===0){x=Math.random()*W;y=-18}else if(edge===1){x=W+18;y=Math.random()*H}else if(edge===2){x=Math.random()*W;y=H+18}else{x=-18;y=Math.random()*H}
const dx=player.x-x,dy=player.y-y,d=Math.hypot(dx,dy)||1;const speed=c.speed+Math.random()*65;hazards.push({x,y,vx:dx/d*speed,vy:dy/d*speed,r:level===2?10+Math.random()*5:12,spin:Math.random()*6,kind:Math.random()>.5?'orb':'shard'})}
function burst(x,y,color,n=12){for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,s=35+Math.random()*180;particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:.35+Math.random()*.5,max:.85,color,size:2+Math.random()*3})}}
function update(dt){const c=config[level];elapsed+=dt;spawnClock+=dt;player.invuln=Math.max(0,player.invuln-dt);
let mx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),my=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);const mag=Math.hypot(mx,my)||1;player.x+=mx/mag*player.speed*dt;player.y+=my/mag*player.speed*dt;player.x=Math.max(25,Math.min(W-25,player.x));player.y=Math.max(25,Math.min(H-25,player.y));
if(pointer.active)player.angle=Math.atan2(pointer.y-player.y,pointer.x-player.x);else if(hazards.length){const h=hazards[0];player.angle=Math.atan2(h.y-player.y,h.x-player.x)}
player.shield=(keys[' ']||keys.shieldTouch)&&energy>0;if(player.shield)energy=Math.max(0,energy-30*dt);else energy=Math.min(100,energy+17*dt);
if(spawnClock>=c.spawn){spawnClock=0;for(let i=0;i<c.count;i++)spawnHazard()}
for(let i=hazards.length-1;i>=0;i--){const h=hazards[i];h.x+=h.vx*dt;h.y+=h.vy*dt;h.spin+=dt*3;const dx=h.x-player.x,dy=h.y-player.y,dist=Math.hypot(dx,dy),ang=Math.atan2(dy,dx),diff=Math.atan2(Math.sin(ang-player.angle),Math.cos(ang-player.angle));
if(player.shield&&dist<67&&Math.abs(diff)<.95){burst(h.x,h.y,'#5be7f2',9);hazards.splice(i,1);blocked++;score+=level===1?100:150;continue}
if(dist<h.r+player.r&&player.invuln<=0){burst(player.x,player.y,'#ffb45c',18);endRun(false);return}
if(h.x<-55||h.x>W+55||h.y<-55||h.y>H+55)hazards.splice(i,1)}
for(let i=particles.length-1;i>=0;i--){const p=particles[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;if(p.life<=0)particles.splice(i,1)}
score+=Math.floor(dt*3);$('score').textContent=String(score).padStart(4,'0');$('timer').textContent=Math.max(0,Math.ceil(levelDuration-elapsed));$('blocked').textContent=String(blocked).padStart(2,'0');$('energyFill').style.width=energy+'%';
if(elapsed>=levelDuration)endRun(true)}
function draw(){ctx.clearRect(0,0,W,H);const bg=ctx.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#0c2036');bg.addColorStop(1,'#06101e');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
ctx.strokeStyle='rgba(103,174,208,.09)';ctx.lineWidth=1;for(let x=0;x<W;x+=45){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke()}for(let y=0;y<H;y+=45){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke()}
ctx.strokeStyle='rgba(91,231,242,.12)';ctx.setLineDash([5,9]);ctx.strokeRect(18,18,W-36,H-36);ctx.setLineDash([]);
const glow=ctx.createRadialGradient(player.x,player.y,20,player.x,player.y,220);glow.addColorStop(0,'rgba(40,190,220,.13)');glow.addColorStop(1,'rgba(40,190,220,0)');ctx.fillStyle=glow;ctx.fillRect(0,0,W,H);
hazards.forEach(h=>{ctx.save();ctx.translate(h.x,h.y);ctx.rotate(h.spin);ctx.shadowBlur=18;ctx.shadowColor='#ff9f56';ctx.fillStyle=h.kind==='orb'?'#ffb45c':'#ff805f';ctx.beginPath();if(h.kind==='orb')ctx.arc(0,0,h.r,0,Math.PI*2);else{ctx.moveTo(0,-h.r*1.5);ctx.lineTo(h.r,0);ctx.lineTo(0,h.r*1.5);ctx.lineTo(-h.r,0);ctx.closePath()}ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#fff0d6';ctx.beginPath();ctx.arc(-3,-3,3,0,Math.PI*2);ctx.fill();ctx.restore()});
if(player.shield){ctx.save();ctx.translate(player.x,player.y);ctx.rotate(player.angle);ctx.strokeStyle='#5be7f2';ctx.lineWidth=8;ctx.shadowBlur=25;ctx.shadowColor='#5be7f2';ctx.beginPath();ctx.arc(0,0,55,-.92,.92);ctx.stroke();ctx.strokeStyle='#d9ffff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,55,-.92,.92);ctx.stroke();ctx.restore()}
particles.forEach(p=>{ctx.globalAlpha=Math.max(0,p.life/p.max);ctx.fillStyle=p.color;ctx.shadowBlur=12;ctx.shadowColor=p.color;ctx.beginPath();ctx.arc(p.x,p.y,p.size,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;ctx.shadowBlur=0});
ctx.save();ctx.translate(player.x,player.y);ctx.rotate(player.angle);ctx.shadowBlur=player.shield?28:15;ctx.shadowColor='#5be7f2';const g=ctx.createLinearGradient(-18,-18,18,18);g.addColorStop(0,'#e4ffff');g.addColorStop(.4,'#56e5f0');g.addColorStop(1,'#316ca7');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(20,0);ctx.lineTo(-12,-15);ctx.lineTo(-8,0);ctx.lineTo(-12,15);ctx.closePath();ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#09213a';ctx.beginPath();ctx.arc(0,0,5,0,Math.PI*2);ctx.fill();ctx.restore();
ctx.fillStyle='rgba(218,244,255,.55)';ctx.font='11px monospace';ctx.fillText('DEFENCE VECTOR',28,H-28);ctx.fillStyle=player.shield?'#5be7f2':'#8ba4ba';ctx.fillText(player.shield?'BARRIER ACTIVE':'BARRIER STANDBY',160,H-28)}
function loop(now){if(!running||paused)return;const dt=Math.min((now-last)/1000,.04);last=now;update(dt);draw();if(running)raf=requestAnimationFrame(loop)}
function setPointer(e){const r=canvas.getBoundingClientRect();pointer.x=(e.clientX-r.left)/r.width*W;pointer.y=(e.clientY-r.top)/r.height*H;pointer.active=true}
canvas.addEventListener('pointermove',setPointer);canvas.addEventListener('pointerdown',setPointer);
window.addEventListener('keydown',e=>{const k=e.key.toLowerCase();if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault();keys[k]=true;if(k==='p'&&running)pauseGame()});
window.addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
document.querySelectorAll('[data-move]').forEach(b=>{const k={up:'arrowup',down:'arrowdown',left:'arrowleft',right:'arrowright'}[b.dataset.move];b.addEventListener('pointerdown',e=>{e.preventDefault();keys[k]=true});['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,()=>keys[k]=false))});
const shieldBtn=$('touchShield');shieldBtn.addEventListener('pointerdown',e=>{e.preventDefault();keys.shieldTouch=true});['pointerup','pointerleave','pointercancel'].forEach(ev=>shieldBtn.addEventListener(ev,()=>keys.shieldTouch=false));
$('startBtn').onclick=startInstructions;$('howBtn').onclick=startInstructions;$('backBtn').onclick=()=>show('welcome');$('readyBtn').onclick=beginGame;$('pauseBtn').onclick=pauseGame;$('overlayBtn').onclick=pauseGame;$('homeBtn').onclick=()=>{running=false;cancelAnimationFrame(raf);show('welcome')};$('nextBtn').onclick=()=>{if($('nextBtn').dataset.next==='next'){level=2;startLevel()}else beginGame()};
draw();
})();