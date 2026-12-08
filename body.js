
(function () {
'use strict';

const style = document.createElement('style');

style.textContent = `
#liveBody {
  background: #030806;
  border: 1px solid #263d30;
  border-radius: 24px;
  padding: 14px;
  margin: 15px 0;
  overflow: hidden;
}
.rb-header {
  display:flex;
  align-items:center;
  justify-content:space-between;
  margin-bottom:16px;
}
.rb-title {
  color:#b7f34b;
  font-size:23px;
  font-weight:900;
  letter-spacing:1px;
}
.rb-sub {
  color:#849b8c;
  font-size:10px;
  letter-spacing:2px;
  margin-top:5px;
}
.rb-live {
  color:#b7f34b;
  font-size:10px;
  border:1px solid #37582b;
  padding:7px 10px;
  border-radius:20px;
}
.rb-stage {
  position:relative;
  width:100%;
  aspect-ratio:2/3;
  overflow:hidden;
  background:#000;
  border-radius:18px;
}
.rb-world {
  position:absolute;
  inset:0;
  transition:transform .65s ease;
}
.rb-human {
  display:block;
  width:100%;
  height:100%;
  object-fit:fill;
}
.rb-layer {
  position:absolute;
  inset:0;
  background:url('./anatomy.png') center/100% 100% no-repeat;
  pointer-events:none;
}
.rb-heart {
  clip-path:ellipse(5.2% 3.6% at 52% 25%);
  transform-origin:52% 25%;
  animation:rbBeat .85s infinite;
}
.rb-lung-left {
  clip-path:ellipse(5% 6% at 43% 23%);
  transform-origin:43% 23%;
  animation:rbBreath 4s ease-in-out infinite;
}
.rb-lung-right {
  clip-path:ellipse(4.5% 6% at 58% 23%);
  transform-origin:58% 23%;
  animation:rbBreath 4s ease-in-out infinite;
}
.rb-glow {
  position:absolute;
  width:18%;
  aspect-ratio:1;
  left:52%;
  top:25%;
  transform:translate(-50%,-50%);
  background:radial-gradient(
    circle,#ff653b55,transparent 70%
  );
  animation:rbGlow .85s infinite;
  pointer-events:none;
  mix-blend-mode:screen;
}
.rb-scan {
  position:absolute;
  left:10%;
  right:10%;
  top:0;
  height:2px;
  background:#8dff8d;
  box-shadow:0 0 15px #8dff8d;
  opacity:.3;
  animation:rbScan 8s linear infinite;
  pointer-events:none;
}
.rb-vessels {
  position:absolute;
  inset:0;
  width:100%;
  height:100%;
  pointer-events:none;
}
.rb-flow {
  stroke-dasharray:2 20;
  animation:rbFlow 2s linear infinite;
}
.rb-point {
  position:absolute;
  width:30px;
  height:30px;
  padding:0;
  border-radius:50%;
  border:1px solid #b7f34b99;
  background:#14271666;
  transform:translate(-50%,-50%);
  box-shadow:0 0 12px #b7f34b33;
  cursor:pointer;
}
.rb-point:after {
  content:'';
  position:absolute;
  width:7px;
  height:7px;
  background:#b7f34b;
  border-radius:50%;
  top:50%;
  left:50%;
  transform:translate(-50%,-50%);
}
.rb-point.selected {
  background:#b7f34b55;
  box-shadow:0 0 25px #b7f34b88;
}
.rb-tabs {
  display:flex;
  overflow-x:auto;
  gap:8px;
  padding:12px 0;
  scrollbar-width:none;
}
.rb-tabs button {
  white-space:nowrap;
  flex-shrink:0;
  border:1px solid #294132;
  background:#101a14;
  font-size:13px;
  border-radius:30px;
  padding:10px 15px;
}
.rb-tabs button.selected {
  color:#b7f34b;
  border-color:#b7f34b;
  background:#263c19;
}
.rb-card {
  background:linear-gradient(145deg,#101d15,#0b130e);
  border:1px solid #263e2e;
  border-radius:18px;
  padding:15px;
  margin-top:12px;
}
.rb-label {
  color:#b7f34b;
  font-size:11px;
  letter-spacing:1.5px;
}
.rb-muted {
  color:#8ca296;
  font-size:12px;
  line-height:1.6;
}
.rb-card h3 {
  font-size:23px;
  margin:12px 0;
}
.rb-card p {
  line-height:1.6;
  font-size:14px;
}
#rbECG {
  display:block;
  width:100%;
  height:110px;
  margin-top:10px;
}
.rb-breath-track {
  height:8px;
  background:#20352a;
  border-radius:20px;
  overflow:hidden;
  margin:15px 0;
}
.rb-breath-fill {
  height:100%;
  width:100%;
  background:linear-gradient(90deg,#2c8559,#b7f34b);
  transform-origin:left;
  animation:rbBreathBar 4s ease-in-out infinite;
}
.rb-controls {
  display:flex;
  gap:8px;
  margin-top:12px;
}
.rb-controls button {
  flex:1;
  font-size:12px;
}
#liveBody.rb-paused * {
  animation-play-state:paused !important;
}
@keyframes rbBeat {
  0%,45%,100% {transform:scale(1)}
  15% {transform:scale(1.055)}
  30% {transform:scale(1.025)}
}
@keyframes rbBreath {
  0%,100% {transform:scale(1)}
  50% {transform:scale(1.035,1.055)}
}
@keyframes rbGlow {
  0%,100% {opacity:.15}
  15% {opacity:.85}
  45% {opacity:.2}
}
@keyframes rbScan {
  from {top:0}
  to {top:100%}
}
@keyframes rbFlow {
  to {stroke-dashoffset:-88}
}
@keyframes rbBreathBar {
  0%,100% {transform:scaleX(.2)}
  50% {transform:scaleX(1)}
}
@media(prefers-reduced-motion:reduce) {
  #liveBody * {
    animation:none !important;
    transition:none !important;
  }
}
`;

document.head.appendChild(style);

const organs = {
  all:{
    name:'Всё тело',
    text:'Органы и системы организма работают взаимосвязанно. Восстановление зависит от привычки, состояния здоровья и индивидуальных особенностей.'
  },
  brain:{
    name:'Головной мозг',
    x:50,y:4.5,
    text:'Участвует в регуляции эмоций, памяти, мотивации и поведения.'
  },
  heart:{
    name:'Сердце',
    x:52,y:25,
    text:'Обеспечивает циркуляцию крови и доставку кислорода к тканям.'
  },
  lungs:{
    name:'Лёгкие',
    x:43,y:23,
    text:'Обеспечивают поступление кислорода и выведение углекислого газа.'
  },
  liver:{
    name:'Печень',
    x:46,y:31,
    text:'Участвует в обмене веществ, переработке алкоголя и других соединений.'
  },
  stomach:{
    name:'Желудок',
    x:55,y:33,
    text:'Участвует в переваривании пищи.'
  },
  intestine:{
    name:'Кишечник',
    x:50,y:40,
    text:'Обеспечивает пищеварение и усвоение питательных веществ.'
  },
  vessels:{
    name:'Сосуды',
    x:40,y:57,
    text:'Артерии и вены обеспечивают движение крови по организму.'
  }
};

const information = {
  smoke:{
    all:'Отказ от курения постепенно снижает риски многих заболеваний.',
    brain:'В первые дни после отказа от никотина возможны тяга, раздражительность и трудности с концентрацией.',
    heart:'После отказа от сигарет постепенно снижается риск сердечно-сосудистых заболеваний.',
    lungs:'В течение последующих месяцев кашель и одышка могут уменьшаться.',
    vessels:'Кровообращение со временем может улучшаться.'
  },
  alcohol:{
    all:'Отказ от алкоголя может улучшать здоровье. При физической зависимости резкая отмена опасна и требует медицинского сопровождения.',
    brain:'Восстановление когнитивных функций индивидуально. Судороги, галлюцинации и спутанность сознания требуют экстренной помощи.',
    heart:'Уменьшение употребления алкоголя может способствовать снижению повышенного давления.',
    liver:'Некоторые повреждения печени могут уменьшаться после отказа от алкоголя. Восстановление зависит от тяжести заболевания.',
    stomach:'Отказ от алкоголя устраняет дальнейшее раздражающее воздействие алкогольных напитков.',
    intestine:'Изменения пищеварения индивидуальны и зависят от состояния здоровья.'
  },
  vape:{
    all:'Прекращение использования вейпа исключает дальнейшее воздействие его аэрозоля.',
    lungs:'После прекращения вейпинга дыхательные пути больше не подвергаются воздействию его аэрозоля.',
    brain:'Если вейп содержал никотин, возможны временные симптомы отмены.'
  },
  nicotine:{
    brain:'При отказе от никотина возможны временная тяга и изменения настроения.',
    heart:'Прекращается дальнейшее стимулирующее воздействие употребляемого никотина.'
  },
  energy:{
    brain:'При уменьшении потребления кофеина возможны временные головные боли и усталость.',
    heart:'Самочувствие зависит от количества кофеина и индивидуальной чувствительности.'
  }
};

let selected='all';
let paused=false;
let zoomed=false;
let lastTime=0;
let ecgTime=0;

function mount(){

const page=document.getElementById('body');
const target=document.getElementById('recovery');

if(!page||document.getElementById('liveBody'))return;

const root=document.createElement('div');
root.id='liveBody';

root.innerHTML=`
<div class="rb-header">
  <div>
    <div class="rb-title">REAL ANATOMY</div>
    <div class="rb-sub">RESET / BODY SYSTEM</div>
  </div>
  <div class="rb-live">● LIVE DEMO</div>
</div>

<div class="rb-tabs" id="rbTabs"></div>

<div class="rb-stage">
  <div class="rb-world" id="rbWorld">

    <img class="rb-human"
      src="./anatomy.png"
      alt="Иллюстрация анатомии человека">

    <div class="rb-layer rb-lung-left"></div>
    <div class="rb-layer rb-lung-right"></div>
    <div class="rb-layer rb-heart"></div>
    <div class="rb-glow"></div>

    <svg class="rb-vessels"
      viewBox="0 0 1000 1500">

      <g class="rb-flow"
        fill="none"
        stroke="#ff785c"
        stroke-width="2.5"
        opacity=".65">

        <path d="M520 375 L500 190"/>
        <path d="M520 375 L500 690
          L405 840 L420 1320"/>
        <path d="M500 690 L600 840
          L595 1320"/>
        <path d="M500 270 L340 330
          L275 520 L215 710"/>
        <path d="M520 270 L670 330
          L735 520 L785 710"/>
      </g>
    </svg>

    <div id="rbPoints"></div>
  </div>
  <div class="rb-scan"></div>
</div>

<div class="rb-controls">
  <button id="rbZoom">Приблизить орган</button>
  <button id="rbPause">Пауза</button>
</div>

<div class="rb-card">
  <div class="rb-label">СЕРДЕЧНЫЙ РИТМ / ДЕМО</div>
  <canvas id="rbECG"></canvas>
  <div class="rb-muted">
    Имитация формы ЭКГ P–QRS–T.
    Не измерение сердечного ритма.
  </div>
</div>

<div class="rb-card">
  <div class="rb-label">ДЫХАТЕЛЬНЫЙ ЦИКЛ</div>
  <div class="rb-breath-track">
    <div class="rb-breath-fill"></div>
  </div>
  <div class="rb-muted">
    Демонстрация вдоха и выдоха.
  </div>
</div>

<div class="rb-card">
  <div class="rb-label">АНАТОМИЯ</div>
  <h3 id="rbName"></h3>
  <p id="rbDescription"></p>
  <div class="rb-label">ВОССТАНОВЛЕНИЕ</div>
  <p id="rbInfo"></p>
</div>

<p class="rb-muted">
  Художественная анатомическая иллюстрация.
  Анимации не показывают фактическое состояние
  органов и не заменяют медицинскую диагностику.
</p>
`;

if(target)page.insertBefore(root,target);
else page.appendChild(root);

const tabs=document.getElementById('rbTabs');
const points=document.getElementById('rbPoints');

Object.entries(organs).forEach(([key,organ])=>{

  const b=document.createElement('button');
  b.textContent=organ.name;
  b.dataset.organ=key;
  b.onclick=()=>choose(key);
  tabs.appendChild(b);

  if(key!=='all'){
    const p=document.createElement('button');
    p.className='rb-point';
    p.style.left=organ.x+'%';
    p.style.top=organ.y+'%';
    p.dataset.organ=key;
    p.setAttribute('aria-label',organ.name);
    p.onclick=()=>choose(key);
    points.appendChild(p);
  }
});

document.getElementById('rbPause').onclick=function(){
  paused=!paused;
  root.classList.toggle('rb-paused',paused);
  this.textContent=paused?'Продолжить':'Пауза';
};

document.getElementById('rbZoom').onclick=function(){
  if(selected==='all'){
    choose('heart');
  }
  zoomed=!zoomed;
  applyZoom();
};

if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){
  paused=true;
  root.classList.add('rb-paused');
  document.getElementById('rbPause').textContent='Продолжить';
}

choose('all');

if(target){
  new MutationObserver(updateInfo)
    .observe(target,{childList:true});
}

requestAnimationFrame(drawECG);
}

function choose(key){

if(!organs[key])return;

selected=key;

document.querySelectorAll('#liveBody [data-organ]')
  .forEach(el=>{
    el.classList.toggle(
      'selected',el.dataset.organ===key
    );
  });

if(key==='all')zoomed=false;

updateInfo();
applyZoom();
}

function applyZoom(){

const world=document.getElementById('rbWorld');
const organ=organs[selected];

if(zoomed&&selected!=='all'){
  world.style.transformOrigin=
    organ.x+'% '+organ.y+'%';
  world.style.transform='scale(2.4)';
}else{
  world.style.transform='scale(1)';
}

document.getElementById('rbZoom').textContent=
  zoomed?'Всё тело':'Приблизить орган';
}

function updateInfo(){

const organ=organs[selected];

document.getElementById('rbName').textContent=
  organ.name;

document.getElementById('rbDescription').textContent=
  organ.text;

const habit=
  typeof current==='function'?current():null;

document.getElementById('rbInfo').textContent=
  information[habit?.type]?.[selected]||
  'Для выбранной привычки нет универсального срока восстановления этого органа.';
}

function gaussian(x,center,width){
  return Math.exp(-Math.pow((x-center)/width,2));
}

function ecg(t){

const phase=((t%0.85)+0.85)%0.85;

return (
  0.12*gaussian(phase,0.12,0.035)
  -0.13*gaussian(phase,0.235,0.012)
  +1.00*gaussian(phase,0.26,0.013)
  -0.28*gaussian(phase,0.29,0.016)
  +0.26*gaussian(phase,0.48,0.075)
);
}

function drawECG(time){

const canvas=document.getElementById('rbECG');

if(!canvas)return;

const dt=lastTime?
  Math.min((time-lastTime)/1000,0.05):0;

lastTime=time;

if(!paused&&!document.hidden)ecgTime+=dt;

const w=canvas.clientWidth;
const h=canvas.clientHeight;

if(w>0&&h>0){

const dpr=Math.min(window.devicePixelRatio||1,2);

if(canvas.width!==Math.round(w*dpr)||
canvas.height!==Math.round(h*dpr)){
  canvas.width=Math.round(w*dpr);
  canvas.height=Math.round(h*dpr);
}

const ctx=canvas.getContext('2d');

ctx.setTransform(dpr,0,0,dpr,0,0);
ctx.clearRect(0,0,w,h);

ctx.fillStyle='#061009';
ctx.fillRect(0,0,w,h);

ctx.lineWidth=.5;
ctx.strokeStyle='#183523';

for(let x=0;x<w;x+=10){
  ctx.beginPath();
  ctx.moveTo(x,0);
  ctx.lineTo(x,h);
  ctx.stroke();
}

for(let y=0;y<h;y+=10){
  ctx.beginPath();
  ctx.moveTo(0,y);
  ctx.lineTo(w,y);
  ctx.stroke();
}

ctx.beginPath();

for(let x=0;x<w;x++){
  const t=ecgTime-(w-x)/90;
  const y=h*.64-ecg(t)*h*.48;

  if(x===0)ctx.moveTo(x,y);
  else ctx.lineTo(x,y);
}

ctx.strokeStyle='#b7f34b';
ctx.lineWidth=1.8;
ctx.shadowColor='#9aff42';
ctx.shadowBlur=6;
ctx.stroke();
ctx.shadowBlur=0;
}

requestAnimationFrame(drawECG);
}

if(document.readyState==='loading'){
  document.addEventListener('DOMContentLoaded',mount);
}else{
  mount();
}

})();
