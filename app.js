const $ = id => document.getElementById(id);
const fa = n => Number(n).toLocaleString('fa-IR');
const tables = [1,2,3,4,5,6,7,8,9,10];
const planetNames = ['ماهک','آبی‌تاب','مرجان','یخی','زحلک','زمرد','نارنجی','بنفش','طلایی','کهکشان'];
const planetEmojis = ['🌙','🌎','🪸','🧊','🪐','💚','🧡','💜','🌟','🌌'];
const KEY='setareh-dooz-save-v1';
const fresh=()=>({coins:0,stars:0,games:0,totalCorrect:0,mastery:{},streak:0,lastDay:'',dailyDone:'',history:[]});
let data;
try{data=JSON.parse(localStorage.getItem(KEY))||fresh()}catch{data=fresh()}
function save(){localStorage.setItem(KEY,JSON.stringify(data));updateTop()}
function updateTop(){$('coinCount').textContent=fa(data.coins);$('starCount').textContent=fa(data.stars)}
function show(id){document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));$(id).classList.add('active');window.scrollTo(0,0)}
function dayKey(){let d=new Date();return `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`}
function shuffle(a){return a.sort(()=>Math.random()-.5)}
function makeQuestion(table){let a=table||tables[Math.floor(Math.random()*tables.length)],b=2+Math.floor(Math.random()*9);return {a,b,answer:a*b,table:a}}
function choices(q){let s=new Set([q.answer]);while(s.size<4){let v=q.answer+(Math.floor(Math.random()*15)-7);if(v>0&&v!==q.answer)s.add(v)}return shuffle([...s])}
let game={mode:'daily',label:'مأموریت روزانه',questions:[],index:0,correct:0,coins:0,errors:0,locked:false,table:null,missed:[]};
let pendingMode='daily';
let selectedTables=[1,2,3,4,5];
function renderTablePicker(){
 $('tablePicker').innerHTML='';
 tables.forEach(t=>{
  const label=document.createElement('label');label.className='table-choice';
  const input=document.createElement('input');input.type='checkbox';input.value=t;input.checked=selectedTables.includes(t);
  input.onchange=()=>{selectedTables=Array.from(document.querySelectorAll('#tablePicker input:checked')).map(x=>Number(x.value)).sort((a,b)=>a-b);updateSetupSummary()};
  const span=document.createElement('span');span.textContent=`جدول ${fa(t)}`;
  label.append(input,span);$('tablePicker').appendChild(label);
 });
 updateSetupSummary();
}
function updateSetupSummary(){
 $('setupSummary').textContent=selectedTables.length?`${fa(selectedTables.length)} جدول انتخاب شده: ${selectedTables.map(fa).join('، ')}`:'هنوز جدولی انتخاب نکرده‌ای';
 $('startSelectedBtn').disabled=selectedTables.length===0;
 $('preset1to5').classList.toggle('active',selectedTables.length===5&&selectedTables.every((v,i)=>v===i+1));
 $('preset1to10').classList.toggle('active',selectedTables.length===10);
}
function openSetup(mode){pendingMode=mode;selectedTables=[1,2,3,4,5];renderTablePicker();show('setupScreen')}
function applyPreset(max){selectedTables=max?Array.from({length:max},(_,i)=>i+1):[];renderTablePicker()}

function startGame(mode,table=null,allowedTables=null){game={mode,label:mode==='daily'?'مأموریت روزانه':mode==='battle'?'نبرد با ضربولو':`سیاره ${table}`,questions:[],index:0,correct:0,coins:0,errors:0,locked:false,table,missed:[]};
 if(mode==='planet'){game.questions=Array.from({length:10},()=>{let b=1+Math.floor(Math.random()*10);return {a:table,b,answer:table*b,table}})}
 else {const pool=(allowedTables&&allowedTables.length?allowedTables:tables);game.questions=Array.from({length:10},()=>{let a=pool[Math.floor(Math.random()*pool.length)],b=1+Math.floor(Math.random()*10);return {a,b,answer:a*b,table:a}})}
 $('modeLabel').textContent=game.label;$('gameLives').textContent='❤️❤️❤️';show('gameScreen');renderQuestion()}
function renderQuestion(){let q=game.questions[game.index];game.locked=false;$('progressText').textContent=`${fa(game.index+1)} از ۱۰`;$('progressBar').style.width=`${game.index*10}%`;$('question').textContent=`${fa(q.a)} × ${fa(q.b)} = ؟`;$('questionHint').textContent='جواب درست را انتخاب کن!';$('questionKicker').textContent=game.mode==='battle'?'ضربولو را شکست بده!':'معمای فضایی';$('feedback').textContent='';$('feedback').className='feedback';$('answers').innerHTML='';
 choices(q).forEach(v=>{let btn=document.createElement('button');btn.className='answer';btn.textContent=fa(v);btn.onclick=()=>answer(v,btn);$('answers').appendChild(btn)})}
function answer(value,btn){if(game.locked)return;let q=game.questions[game.index];game.locked=true;let correct=value===q.answer;document.querySelectorAll('.answer').forEach(b=>{b.disabled=true;if(Number(b.textContent.replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))===q.answer)b.classList.add('correct')});
 if(correct){game.correct++;game.coins+=10;game.missed.push(false);$('feedback').textContent=['آفرین! دقیق زدی! ⭐','درستِ درست! چه قهرمانی! 🚀','ضربولو جا خورد! 👾'][Math.floor(Math.random()*3)];$('feedback').className='feedback good';}
 else{game.errors++;game.missed.push(true);btn.classList.add('wrong');$('feedback').textContent=`اشکالی نداره! جواب ${fa(q.answer)} بود. دوباره تمرین می‌کنیم.`;$('feedback').className='feedback bad'}
 setTimeout(()=>{game.index++;if(game.index>=10)finish();else renderQuestion()},correct?850:1450)}
$('hintBtn').onclick=()=>{let q=game.questions[game.index];$('questionHint').textContent=`راهنمایی: ${fa(q.a)} را ${fa(q.b)} بار با هم جمع کن. مثلاً ${fa(q.a)} + ${fa(q.a)} + ...`};
function finish(){let bonus=game.correct===10?20:0;let earned=game.coins+bonus;data.coins+=earned;data.stars+=game.correct;data.games++;data.totalCorrect+=game.correct;
 game.questions.forEach((q,i)=>{let m=data.mastery[q.table]||{right:0,seen:0};m.seen++;if(!game.missed[i])m.right++;data.mastery[q.table]=m});
 let today=dayKey();if(data.lastDay!==today){let yesterday=new Date();yesterday.setDate(yesterday.getDate()-1);let y=`${yesterday.getFullYear()}-${yesterday.getMonth()+1}-${yesterday.getDate()}`;data.streak=data.lastDay===y?data.streak+1:1;data.lastDay=today}
 data.history.push({date:today,correct:game.correct,mode:game.mode});if(data.history.length>100)data.history.shift();save();
 $('resultEmoji').textContent=game.correct>=8?'🏆':game.correct>=5?'🌟':'🛸';$('resultTitle').textContent=game.correct>=8?'قهرمان کهکشان!':game.correct>=5?'آفرین، عالی بود!':'شروع خوبی بود!';$('resultMessage').textContent=game.correct>=8?'ضربولو از ترس فرار کرد! همین‌طور ادامه بده.':'هر بار تمرین کنی قوی‌تر می‌شی. دفعه بعد ستاره‌های بیشتری نجات بده!';$('resultCorrect').textContent=fa(game.correct)+' از ۱۰';$('resultCoins').textContent=fa(earned);$('resultStars').textContent=fa(game.correct);show('resultScreen')}
function renderPlanets(){$('planetGrid').innerHTML='';tables.forEach((t,i)=>{let unlocked=i===0||((data.mastery[tables[i-1]]?.right||0)>=5);let m=data.mastery[t]||{right:0,seen:0};let el=document.createElement('button');el.className='planet-tile'+(unlocked?'':' locked');el.innerHTML=`<span class="pemoji">${planetEmojis[i]}</span><b>جدول ${fa(t)}</b><small>${unlocked?`${fa(m.right)} پاسخ درست`:'🔒 هنوز قفل است'}</small>`;el.disabled=!unlocked;el.onclick=()=>startGame('planet',t);$('planetGrid').appendChild(el)})}
function renderReport(){$('totalGames').textContent=fa(data.games);$('totalCorrect').textContent=fa(data.totalCorrect);$('reportCoins').textContent=fa(data.coins);$('streakDays').textContent=fa(data.streak);$('masteryList').innerHTML='';tables.forEach(t=>{let m=data.mastery[t]||{right:0,seen:0};let pct=m.seen?Math.round(m.right/m.seen*100):0;let row=document.createElement('div');row.className='mastery-row';row.innerHTML=`<b>جدول ${fa(t)}</b><div class="mastery-track"><i style="width:${pct}%"></i></div><small>${fa(pct)}٪</small>`;$('masteryList').appendChild(row)})}
$('dailyBtn').onclick=$('dailyCard').onclick=()=>openSetup('daily');
$('planetCard').onclick=()=>{renderPlanets();show('planetScreen')};
$('battleCard').onclick=()=>openSetup('battle');
$('parentBtn').onclick=()=>{renderReport();show('parentScreen')};
document.querySelectorAll('[data-home]').forEach(b=>b.onclick=()=>show('homeScreen'));
$('quitBtn').onclick=()=>{if(confirm('از این مأموریت خارج می‌شی؟ پیشرفت این دور ذخیره نمی‌شه.'))show('homeScreen')};
$('againBtn').onclick=()=>startGame('daily');
$('resetBtn').onclick=()=>{if(confirm('همه سکه‌ها و گزارش تمرین پاک شوند؟')){data=fresh();save();renderReport()}};
$('preset1to5').onclick=()=>applyPreset(5);
$('preset1to10').onclick=()=>applyPreset(10);
$('presetClear').onclick=()=>applyPreset(0);
$('startSelectedBtn').onclick=()=>{if(selectedTables.length)startGame(pendingMode,null,selectedTables)};
updateTop();
if('serviceWorker'  in navigator && location.protocol!=='file:'){window.addEventListener('load',()=>navigator.serviceWorker.register('./service-worker.js').catch(()=>{}))}
