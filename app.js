const app=document.getElementById('app'),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const LV={easy:0,medium:1,hard:2},NAME={language:'மொழித்திறன்',iq:'IQ / உளச்சார்பு'},MIN={language:150,iq:60};
let bank=[],S=null,tick=null,view='home';
const wrong=()=>load('mso_wrong',[]),done=()=>load('mso_done',{});
const W=[
['practice','சுருக்கம்','“என் பாடசாலை நூலகம்” பற்றிய 90 சொற்கள் கொண்ட பந்தி ஒன்றை நீங்களே எழுதி, அதை 30 சொற்களில் சுருக்கித் தலைப்பு இடுக.',30],
['practice','கடிதம்','உமது கிராமத்தில் வாசிகசாலை அமைக்க உதவி கோரி, பிரதேச செயலாளர் ஊடாக அரசாங்க அதிபருக்குக் கடிதம் எழுதுக. (2026 model paper)',150],
['practice','கட்டுரை','எமது நாட்டு இளைஞர்களின் வேலைவாய்ப்பும் தொழில்நுட்பக் கல்வி வளர்ச்சியும். (2026 model paper)',250],
['practice','வாக்கிய இணைப்பு','ஒரே வாக்கியமாக்குக: மாலதி பூங்காவிற்குச் சென்றாள். அங்கு பாடல் பாடினாள். நண்பர்கள் ஆரவாரித்தனர். (2026 model paper)',20],
['mock','கட்டுரை','வர்த்தகமயமாதல், சமூகம் நவீனமயமாதல் என்பவற்றால் அருகிச் செல்லும் பாரம்பரிய விழுமியங்கள். (2013 past paper)',250],
['mock','கடிதம்','உமது பகுதியில் சீரான குடிநீர் வழங்கக் கோரி பிரதேச செயலாளருக்குக் கடிதம் எழுதுக.',150]];
const CHECK={'சுருக்கம்':['மையக்கருத்து உள்ளது','தலைப்பு உள்ளது','சொந்தச் சொற்கள், சொல் எண்ணிக்கை'],'கடிதம்':['முகவரிகள், திகதி','“ஊடாக”, விடயத் தலைப்பு','தெளிவான கோரிக்கை, ஒப்பம்'],'கட்டுரை':['தலைப்பு, அறிமுகம்','பகுப்பாய்வு, உதாரணங்கள்','முடிவுரை'],'வாக்கிய இணைப்பு':['எல்லாக் கருத்தும் உள்ளன','ஒரே வாக்கியம்','பிழையில்லை']};
function home(){const t=[...new Set(bank.filter(q=>q.mode==='practice').map(q=>q.topic))];
app.innerHTML=`<section><h2>பயிற்சி</h2><div class="row"><button class="main" data-p="language">மொழித்திறன்</button><button class="main" data-p="iq">IQ / உளச்சார்பு</button><select id="topic"><option value="">பாடம் தெரிக</option>${t.map(x=>`<option>${esc(x)}</option>`).join('')}</select><button data-go="redo">தவறியவை (${wrong().length})</button></div></section>
<section><h2>Mock Exam</h2><p>ஒரு தவறுக்குக் கழிக்கும் புள்ளி (ஒரு வினா = 1): <input id="neg" type="number" min="0" max="2" step="0.25" value="${load('mso_neg',0)}"></p><div class="row">${['language','iq'].map(s=>`<button data-m="${s}">${NAME[s]} (${MIN[s]} நிமி.)</button>`).join('')}<button class="main" data-m="both">முழுத் தேர்வு</button></div><small>பக்கத்தை மூடினால் அல்லது வேறு பக்கம் சென்றால் தேர்வு இழக்கப்படும். இவை அதிகாரபூர்வத் தேர்வுகள் அல்ல.</small></section>`;
document.getElementById('topic').onchange=e=>start(bank.filter(q=>q.mode==='practice'&&q.topic===e.target.value));
document.getElementById('neg').onchange=e=>save('mso_neg',Math.max(0,+e.target.value||0))}
function start(list,mock,queue=[]){if(!list.length)return alert('வினாக்கள் இல்லை');clearInterval(tick);list=[...list].sort((a,b)=>LV[a.level]-LV[b.level]);S={list,mock,queue,i:0,a:Array(list.length).fill(null),sent:Array(list.length).fill(false),end:0};
if(mock){S.end=Date.now()+MIN[list[0].section]*6e4;tick=setInterval(timer,1000)}view='quiz';draw()}
const mock=(s,q=[])=>start(bank.filter(x=>x.mode==='mock'&&x.section===s).sort(()=>Math.random()-.5).slice(0,50),true,q);
function timer(){const n=Math.max(0,Math.ceil((S.end-Date.now())/1000)),e=document.getElementById('time');if(e)e.textContent=`${Math.floor(n/60)}:${String(n%60).padStart(2,'0')}`;if(!n)finish()}
function options(q,pick,show){return q.options.map((o,i)=>`<button class="opt ${show&&i===q.answer?'ok':show&&i===pick?'no':i===pick?'sel':''}" data-a="${i}" ${show?'disabled':''}>(${i+1}) ${esc(o)}${show&&i===q.answer?' ✓':show&&i===pick?' ✗':''}</button>`).join('')}
const why=q=>`<p><b>விளக்கம்:</b> ${esc(q.explanation)}</p><p><b>எளிய முறை:</b> ${esc(q.method)}</p><small>${esc(q.source)}</small>`;
function draw(){const q=S.list[S.i],show=S.sent[S.i],last=S.i===S.list.length-1;
app.innerHTML=`<section><div class="row"><b>${NAME[q.section]}: ${S.i+1}/${S.list.length}</b><span>${esc(q.topic)}</span>${S.mock?'<b id="time"></b>':''}</div><h3>${esc(q.question)}</h3>${options(q,S.a[S.i],show)}${show?why(q):''}
<div class="row"><button data-n="-1" ${S.i?'':'disabled'}>முந்தையது</button>${!S.mock&&!show?'<button class="main" id="send">விடையைச் சமர்ப்பி</button>':''}<button data-n="1" ${last?'disabled':''}>அடுத்தது</button><button id="end">${S.mock?'இறுதிச் சமர்ப்பிப்பு':'முடிக்க'}</button></div></section>
${S.mock?`<section class="row nums">${S.list.map((_,i)=>`<button data-j="${i}" class="${S.a[i]!==null?'done':''}">${i+1}</button>`).join('')}</section>`:''}`;if(S.mock)timer()}
function record(q,pick){if(pick===null)return;const d=done(),ok=pick===q.answer;d[q.id]=ok;save('mso_done',d);const w=wrong().filter(x=>x!==q.id);if(!ok)w.push(q.id);save('mso_wrong',w)}
function finish(){clearInterval(tick);view='result';const {list,a,mock:m,queue}=S;let c=0,x=0;list.forEach((q,i)=>{if(!m&&!S.sent[i])return;if(m)record(q,a[i]);if(a[i]===q.answer)c++;else if(a[i]!==null)x++});
const marks=+(c-x*(m?load('mso_neg',0):0)).toFixed(2),pct=Math.round(marks/list.length*100);
if(m){const h=load('mso_history',[]);h.push({d:new Date().toLocaleDateString(),s:list[0].section,marks,n:list.length,pct});save('mso_history',h)}
app.innerHTML=`<section><h2>முடிவு: ${marks} / ${list.length} (${pct}%)</h2><p>சரி ${c}, தவறு ${x}, விடையில்லை ${list.length-c-x}</p>${queue.length?`<button class="main" id="next">அடுத்த பகுதி: ${NAME[queue[0]]}</button>`:''}</section>${m?list.map((q,i)=>`<section><b>${i+1}. ${esc(q.question)}</b>${options(q,a[i],true)}${why(q)}</section>`).join(''):''}`;
const n=document.getElementById('next');if(n)n.onclick=()=>mock(queue[0],queue.slice(1));scrollTo(0,0)}
function write(){app.innerHTML=W.map((w,i)=>`<section><b>${w[0]==='mock'?'Mock':'பயிற்சி'}: ${w[1]}</b><p>${w[2]}</p><button data-w="${i}">எழுதத் தொடங்கு</button></section>`).join('')}
function task(i){const [,t,p,n]=W[i],k='mso_w'+i,d=load(k,{text:'',c:[]});app.innerHTML=`<section><b>${t}</b><p>${p}</p><textarea id="t">${esc(d.text)}</textarea><p id="c"></p><p>நீங்களே சரிபாருங்கள்:</p>${CHECK[t].map((x,j)=>`<label style="display:block"><input type="checkbox" data-c="${j}" ${d.c[j]?'checked':''}> ${x}</label>`).join('')}</section>`;
const T=document.getElementById('t'),count=()=>document.getElementById('c').textContent=`சொற்கள்: ${T.value.trim().split(/\s+/).filter(Boolean).length} / ${n}`;count();T.oninput=()=>{d.text=T.value;save(k,d);count()};app.querySelectorAll('[data-c]').forEach(b=>b.onchange=()=>{d.c[b.dataset.c]=b.checked;save(k,d)})}
function progress(){const d=done(),all=Object.entries(d).filter(([id])=>bank.some(q=>q.id===id)),ok=all.filter(e=>e[1]).length,t={};bank.forEach(q=>{const r=t[q.topic]??=[0,0,0];r[2]++;if(q.id in d){r[0]++;if(d[q.id])r[1]++}});
app.innerHTML=`<section><h2>முன்னேற்றம்</h2><p>முடித்தவை ${all.length}/${bank.length}, சரி ${ok}, தவறு ${all.length-ok}</p>${Object.entries(t).map(([k,v])=>`<div>${esc(k)}: ${v[0]}/${v[2]} முடிந்தது, ${v[1]} சரி</div>`).join('')}</section><section><h3>Mock வரலாறு</h3>${load('mso_history',[]).reverse().map(h=>`<div>${h.d}: ${NAME[h.s]} ${h.marks}/${h.n} (${h.pct}%)</div>`).join('')||'ஒரு Mock Exam எழுதினால் இங்கே தெரியும்.'}</section>`}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!bank.length)return;const D=b.dataset;
if(D.go){if(view==='quiz'&&S.mock&&!confirm('தேர்வை விட்டு வெளியேறவா?'))return;clearInterval(tick);view=D.go;if(D.go==='home')home();if(D.go==='write')write();if(D.go==='progress')progress();if(D.go==='redo')start(bank.filter(q=>wrong().includes(q.id)))}
else if(D.p)start(bank.filter(q=>q.mode==='practice'&&q.section===D.p));
else if(D.m)D.m==='both'?mock('language',['iq']):mock(D.m);
else if(D.w)task(+D.w);
else if(D.a){S.a[S.i]=+D.a;draw()}
else if(D.n){S.i+=+D.n;draw()}
else if(D.j){S.i=+D.j;draw()}
else if(b.id==='send'){if(S.a[S.i]===null)return alert('ஒரு விடையைத் தெரிக');S.sent[S.i]=true;record(S.list[S.i],S.a[S.i]);draw()}
else if(b.id==='end'&&(!S.mock||confirm('சமர்ப்பிக்கவா?')))finish()});
fetch('questions.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{bank=d;home()}).catch(()=>app.textContent='questions.json ஏற்ற முடியவில்லை. பக்கத்தை மீண்டும் ஏற்றுக.');
