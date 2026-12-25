{
const UNITS=[
  {n:1,title:'Welcome To School'},{n:2,title:'Family Time'},{n:3,title:'Fun and Games'},
  {n:4,title:'Making Things'},{n:5,title:'On the Farm'},{n:6,title:'My Five Senses'},
  {n:7,title:"Let's Go!"},{n:8,title:'City Places'},{n:9,title:'Wonderful Water'}];
const READY=[1,2,3,4,5,6,7,8,9];
const GRADED=['matchnum','matchletter','mc','mc2','tick','fillbox','unscramble','order','yesno','write'];
const app=document.getElementById('app'), crumb=document.getElementById('crumb');
const cache={};
let U=null, unitNo=0;

// ---------- storage ----------
const KEY='cge1-progress-v1';
let store={};
try{store=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){store={}}
const hot=window.claude?.hot;
function save(){try{localStorage.setItem(KEY,JSON.stringify(store))}catch(e){}}
hot?.snapshot?.(()=>({store}));
function S(sid){const k='u'+unitNo;store[k]=store[k]||{};store[k][sid]=store[k][sid]||{v:{}};return store[k][sid]}

// ---------- helpers ----------
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SC=1.35;
const USEW=!!window.CGE_DATA;
const wsrc=(u,f)=>USEW?`imgw/u${u}/${String(f).replace(/\.png$/i,'.webp')}`:`img/u${u}/${f}`;
const IMGERR=`onerror="if(!this.dataset.f){this.dataset.f=1;this.src=this.src.replace('/imgw/','/img/').replace(/\\.webp$/,'.png')}"`;
function im(o,scale=SC){if(!o||!o.src)return'';const w=o.w?Math.round(o.w*scale):'';return `<img class="im" loading="lazy" decoding="async" src="${wsrc(unitNo,esc(o.src))}" ${IMGERR} alt="" ${w?`width="${w}" style="width:${w}px"`:''}>`}
function preloadUnit(d,u){const set=new Set();(function w(o){if(Array.isArray(o))o.forEach(w);else if(o&&typeof o==='object'){if(typeof o.src==='string')set.add(o.src);Object.values(o).forEach(w)}})(d);const list=[...set];let i=0;const step=()=>{for(let k=0;k<4&&i<list.length;k++,i++){const m=new Image();m.decoding='async';m.src=wsrc(u,list[i])}if(i<list.length)idle(step)};idle(step)}
const idle=f=>window.requestIdleCallback?window.requestIdleCallback(f,{timeout:2500}):setTimeout(f,300);
const ims=(a,s)=>(a||[]).map(x=>im(x,s)).join(' ');
const norm=s=>String(s??'').toLowerCase().replace(/[’‘`]/g,"'").replace(/[.,!?;:"]/g,' ').replace(/\s+/g,' ').trim();
function variants(a){
  a=String(a).trim();const out=[a];let m;
  if(m=a.match(/^\((.*?)\)\s*(.+)$/)){out.push(m[2],m[1]+' '+m[2])}
  if(m=a.match(/^(.+?)\s*\((.*?)\)$/)){out.push(m[1],m[2])}
  return out.map(norm);
}
const ok=(v,a)=>variants(a).includes(norm(v));
let DICT=null,TTS=null;
try{window.claude?.use?.('tts').then(t=>{TTS=t}).catch(()=>{})}catch(e){}
try{window.claude?.use?.('dictation').then(d=>{DICT=d;if(d){d.onPartial(({text})=>spPartial(text));d.onFinal(({text})=>spFinal(text))}}).catch(()=>{})}catch(e){}
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
const canSpeak=('speechSynthesis' in window)||!!window.claude;
const SPK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
const spk=t=>canSpeak?`<button class="speak" data-say="${esc(t)}" aria-label="Nghe đọc">${SPK}</button>`:'';
let VOICE=null;
function pickVoice(){try{const vs=speechSynthesis.getVoices().filter(v=>/^en([-_]|$)/i.test(v.lang));if(!vs.length)return null;const bad=/compact|novelty|whisper|zarvox|trinoids|albert|bells|boing|bubbles|cellos|deranged|hysterical|jester|organ|superstar|wobble|fred|junior|ralph|kathy|bahh|eloquence|grandma|grandpa|rocko|shelley|reed|sandy|flo/i;const sc=v=>{const n=v.name;let x=0;if(/natural|neural/i.test(n))x+=60;if(/online/i.test(n))x+=20;if(/google/i.test(n))x+=45;if(/samantha|aria|jenny|ava|allison|libby|sonia|serena|karen|daniel|susan|zira|hazel|moira|tessa/i.test(n))x+=30;if(/en[-_]US/i.test(v.lang))x+=12;else if(/en[-_]GB/i.test(v.lang))x+=10;if(bad.test(n))x-=200;return x};return vs.sort((a,b)=>sc(b)-sc(a))[0]}catch(e){return null}}
try{if('speechSynthesis' in window){VOICE=pickVoice();speechSynthesis.addEventListener?.('voiceschanged',()=>{VOICE=pickVoice()})}}catch(e){}
let NOVOICE_SHOWN=false;
function sayLocal(t){try{speechSynthesis.cancel();if(!VOICE)VOICE=pickVoice();const u=new SpeechSynthesisUtterance(t);if(VOICE){u.voice=VOICE;u.lang=VOICE.lang}else{u.lang='en-US';if(!NOVOICE_SHOWN&&speechSynthesis.getVoices().length){NOVOICE_SHOWN=true;setTimeout(()=>alert('Máy này chưa có giọng đọc tiếng Anh nên đọc mẫu có thể không chuẩn. Hãy mở web bằng Chrome, hoặc cài giọng English trong Cài đặt > Ngôn ngữ của máy.'),50)}}u.rate=.85;u.pitch=1;speechSynthesis.speak(u)}catch(e){}}
function say(t){if(TTS){TTS.speak(t,{language:'en',rate:.7}).catch(e=>{if(!e||e.code!=='viewer_stopped')sayLocal(t)})}else sayLocal(t)}
const txt=p=>(p||[]).filter(x=>typeof x==='string').join('');
const pimgs=p=>(p||[]).filter(x=>typeof x==='object');
function shuffleSeed(arr,seed){const a=arr.map((x,i)=>i);let s=seed;for(let i=a.length-1;i>0;i--){s=(s*9301+49297)%233280;const j=Math.floor(s/233280*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}

// ---------- generic blocks ----------
function cellHTML(c,idx,ncells){
  const imgs=c.flatMap(pimgs), texts=c.map(txt).map(s=>s.trim()).filter(Boolean);
  return {imgs,texts};
}
function rowHTML(row,big){
  const cells=row.map(c=>cellHTML(c));
  const nonempty=cells.filter(c=>c.imgs.length||c.texts.length);
  if(!nonempty.length)return'';
  // a note box (single cell, text only)
  if(cells.length===1&&!cells[0].imgs.length){
    const t=cells[0].texts;
    return `<div class="note">${t.map(x=>`<p>${esc(x)}</p>`).join('')}</div>`;
  }
  // line layout: image cell + text cells
  if(cells.length<=3&&cells[0].imgs.length&&!cells[0].texts.length&&cells.slice(1).every(c=>!c.imgs.length)){
    const main=cells[1]?.texts||[], ex=cells[2]?.texts||[];
    const sayT=main[0]||'';
    return `<div class="line"><span class="ic">${ims(cells[0].imgs)}</span><span class="tx"><b>${esc(main[0]||'')}</b>${main.slice(1).map(x=>`<br><span class="ex">${esc(x)}</span>`).join('')}${ex.length?`<br><i class="ex">${esc(ex.join(' '))}</i>`:''}</span>${/[a-z]/i.test(sayT)&&!/[ạảãàáâậầấẩẫăắằặẳẵđêềếệểễôồốộổỗơờớợởỡưừứựửữ]/i.test(sayT)?spk(sayT.replace(/^[a-z-]+:\s+/i,'')):''}</div>`;
  }
  // useful-sentence row without a picture (sentence + Vietnamese | example)
  if(cells.length===2&&!cells[0].imgs.length&&!cells[1].imgs.length&&cells[0].texts.length>=2){
    const main=cells[0].texts,ex=cells[1].texts;
    return `<div class="line noimg"><span class="tx"><b>${esc(main[0])}</b>${main.slice(1).map(x=>`<br><span class="ex">${esc(x)}</span>`).join('')}${ex.length?`<br><i class="ex">${esc(ex.join(' '))}</i>`:''}</span>${spk(ex.join(' ')||main[0])}</div>`;
  }
  // card grid (picture dictionary etc.)
  if(cells.every(c=>c.imgs.length)){
    return `<div class="grid cards">${cells.map(c=>`<div class="card2"><span class="imbox">${ims(c.imgs)}</span><b>${esc(c.texts[0]||'')}</b>${c.texts[1]?`<span class="vn">${esc(c.texts.slice(1).join(' '))}</span>`:''}${c.texts[0]?spk(c.texts[0]):''}</div>`).join('')}</div>`;
  }
  return `<div class="grid wide">${cells.map(c=>`<div class="box">${ims(c.imgs)}${c.texts.map(x=>`<span>${esc(x)}</span>`).join('')}</div>`).join('')}</div>`;
}
function blocksHTML(bl){
  let h='',buf=[],cards=[];
  const flushC=()=>{if(cards.length){h+=`<div class="grid cards">${cards.join('')}</div>`;cards=[]}};
  const flush=()=>{flushC();if(buf.length){h+=`<div class="lines">${buf.join('')}</div>`;buf=[]}};
  for(const b of bl||[]){
    if(b.p){const t=txt(b.p).trim(),g=pimgs(b.p);if(!t&&!g.length)continue;flush();
      h+=`<p>${g.length?ims(g,1.5):''}${t?(g.length?'<br>':'')+`<b>${esc(t)}</b>`:''}</p>`}
    else{const r=rowHTML(b.row);const CG='<div class="grid cards">';
      if(r.startsWith(CG)){if(buf.length){h+=`<div class="lines">${buf.join('')}</div>`;buf=[]}cards.push(r.slice(CG.length,-6))}
      else if(r.startsWith('<div class="line"')){flushC();buf.push(r)}else{flush();h+=r}}
  }
  flush();return h;
}

// ---------- section renderers ----------
const R={};
R.show=s=>blocksHTML(s.blocks);
R.writing=s=>{
  const st=S(s.id);
  const checks=[];const other=[];
  for(const b of s.blocks){
    if(b.row&&b.row.every(c=>txt(c[0]||[]).includes('☐'))){b.row.forEach(c=>checks.push(txt(c[0]).replace('☐','').trim()));continue}
    if(b.p&&/_{5,}/.test(txt(b.p)))continue;
    if(b.p&&/^Viết xong/.test(txt(b.p).trim()))continue;
    other.push(b);
  }
  return blocksHTML(other)+`<p class="q">Bài viết của em:</p><textarea id="w-${unitNo}-${s.id}" data-k="text" data-type="text">${esc(st.v.text||'')}</textarea>
  <p class="q">Viết xong, em tự kiểm tra:</p><div class="opts">${checks.map((c,i)=>`<button class="opt ${st.v['c'+i]?'sel':''}" data-k="c${i}" data-toggle="1">${st.v['c'+i]?'✓ ':''}${esc(c)}</button>`).join('')}</div>`;
};
R.poll=s=>{const st=S(s.id);return `<div class="lines">${s.items.map((it,i)=>`<div class="line"><span class="ic">${ims(it.img)}</span><span class="tx"><b>${esc(it.text)}</b></span><span class="yn">${['Yes','No'].map(o=>`<button class="opt ${st.v[i]===o?'sel':''}" data-k="${i}" data-val="${o}">${o}</button>`).join('')}</span></div>`).join('')}</div>`};
R.say=s=>{const st=S(s.id);return `<div class="lines">${s.items.map((it,i)=>`<div class="line"><span class="ic">${ims(it.img)}</span><span class="tx"><b>${esc(it.text)}</b></span>${spk(it.text)}${s.id==='4.5'?`<button class="star ${st.v[i]?'on':''}" data-k="${i}" data-toggle="1" aria-label="Đọc trôi chảy">★</button>`:''}</div>`).join('')}</div>`};
// ---- matching board: tap a picture, then a word (or the other way) ----
const PAIRC=['#e5484d','#2f80ed','#1f9d55','#f59e0b','#8e4ec6','#e93d82','#0d9488','#a16207'];
let msel=null;
function boardModel(s){const st=S(s.id);
  if(s.type==='matchnum'){const left=s.pics.map(p=>({k:p.label,lab:p.label,img:p.img,item:p.label,fix:'Đáp án: '+p.ans+' · '+(s.words.find(w=>w.n===p.ans)?.w||'')}));
    const right=s.words.map(w=>({k:String(w.n),lab:w.n,w:w.w}));
    const pairs=s.pics.filter(p=>st.v[p.label]).map(p=>[p.label,String(st.v[p.label])]);return{left,right,pairs}}
  const left=s.pics.map(p=>({k:p.label,lab:p.label,img:p.img}));
  const right=s.words.map(w=>({k:String(w.n),lab:w.n,w:w.w,item:w.n,fix:'Đáp án: '+w.ans}));
  const pairs=s.words.filter(w=>st.v[w.n]).map(w=>[st.v[w.n],String(w.n)]);return{left,right,pairs}}
function setPair(s,L,Rk){const st=S(s.id);
  if(s.type==='matchnum'){for(const k in st.v)if(String(st.v[k])===Rk)delete st.v[k];st.v[L]=Rk}
  else{for(const k in st.v)if(st.v[k]===L)delete st.v[k];st.v[Rk]=L}}
function unPair(s,side,k){const st=S(s.id);
  if(s.type==='matchnum'){if(side==='L')delete st.v[k];else for(const x in st.v)if(String(st.v[x])===k)delete st.v[x]}
  else{if(side==='R')delete st.v[k];else for(const x in st.v)if(st.v[x]===k)delete st.v[x]}}
function boardHTML(s){const m=boardModel(s);const col={},mate={};
  m.pairs.forEach(([l,r],i)=>{col['L'+l]=col['R'+r]=PAIRC[i%PAIRC.length];mate['L'+l]=m.right.find(o=>o.k===r);mate['R'+r]=m.left.find(o=>o.k===l)});
  const card=(side,o)=>{const c=col[side+o.k];const sel=msel&&msel.sid===s.id&&msel.side===side&&msel.k===o.k;const mt=mate[side+o.k];
    return `<button class="mcard ${side==='L'?'mpic':'mword'} ${c?'paired':''} ${sel?'msel':''} ${o.item!=null?'item':''}" ${o.item!=null?`data-item="${esc(String(o.item))}"`:''} data-m="${side}" data-mk="${esc(o.k)}" style="${c?`--pc:${c}`:''}"><span class="mlab">${esc(String(o.lab))}</span>${o.img?`<span class="mimg">${ims(o.img,1)}</span>`:''}${o.w?`<b>${esc(o.w)}</b>`:''}${mt?`<span class="mmate">${side==='L'?esc(String(mt.lab))+' · '+esc(mt.w||''):'→ '+esc(String(mt.lab))}</span>`:''}${o.fix?`<span class="fix">${esc(o.fix)}</span><span class="okmark">✓</span>`:''}</button>`};
  return `<p class="mhint">Chạm vào một hình, rồi chạm vào từ đúng để nối. Hai bên nối với nhau sẽ cùng màu. Chạm lại để bỏ.</p><div class="mboard2" data-board2="${esc(s.id)}"><div class="mpics" style="--cols:${m.left.length===8||m.left.length===4?4:3}">${m.left.map(o=>card('L',o)).join('')}</div><div class="mwords">${m.right.map(o=>card('R',o)).join('')}</div></div>`}
function drawAll(){document.querySelectorAll('.mboard').forEach(bd=>{const s=allSecs().find(x=>x.id===bd.dataset.board);if(!s)return;const m=boardModel(s);const svg=bd.querySelector('svg');const B=bd.getBoundingClientRect();
  svg.setAttribute('width',B.width);svg.setAttribute('height',B.height);
  svg.innerHTML=m.pairs.map(([l,r],i)=>{const a=bd.querySelector(`[data-m="L"][data-mk="${CSS.escape(l)}"]`),b=bd.querySelector(`[data-m="R"][data-mk="${CSS.escape(r)}"]`);if(!a||!b)return'';const A=a.getBoundingClientRect(),Bb=b.getBoundingClientRect();
    const x1=A.right-B.left,y1=A.top+A.height/2-B.top,x2=Bb.left-B.left,y2=Bb.top+Bb.height/2-B.top;const c=PAIRC[i%PAIRC.length];
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="4" stroke-linecap="round"/><circle cx="${x1}" cy="${y1}" r="6" fill="${c}"/><circle cx="${x2}" cy="${y2}" r="6" fill="${c}"/>`}).join('')})}
addEventListener('resize',()=>drawAll());
R.matchnum=s=>boardHTML(s);
R.matchletter=s=>boardHTML(s);
function optsHTML(st,key,opts,ansIdx,letters){return `<div class="opts">${opts.map((o,j)=>{const t=typeof o==='string'?o:o.t,g=typeof o==='string'?[]:o.img;return `<button class="opt ${String(st.v[key])===String(j)?'sel':''}" data-k="${key}" data-val="${j}">${ims(g,1.6)}<span>${letters?letters[j]+') ':''}${esc(t)}</span></button>`}).join('')}</div>`}
R.mc=s=>{const st=S(s.id);return `<div class="mc3">${s.items.map(it=>`<div class="item mcq" data-item="${it.n}"><span class="mcn">${it.n}</span><span class="imbox">${ims(it.img)}</span><p class="q">${esc(it.q)} <span class="okmark">✓</span></p>${optsHTML(st,it.n,it.opts,it.ans,null)}<span class="fix">Đáp án: ${esc(it.opts[it.ans])}</span></div>`).join('')}</div>`};
R.mc2=s=>{const st=S(s.id);const L='ABCD';
  let h='';
  if(s.text&&s.text.length)h+=`<div class="reading"><div class="rt">${s.text.map(t=>`<p>${esc(t)}</p>`).join('')}</div><div class="rp">${ims(s.pics)}</div></div>`;
  else if(s.pics&&s.pics.length)h+=`<p>${ims(s.pics,1.6)}</p>`;
  h+=`<div class="lines">${s.items.map(it=>`<div class="item" data-item="${it.n}"><p class="q">${s.items.length>1?it.n+'. ':''}${esc(it.q)} <span class="okmark">✓ Đúng rồi!</span></p>${optsHTML(st,it.n,it.opts,it.ans,it.opts.length>2||s.id!=='Q3'?L:null)}<span class="fix">Đáp án: ${it.opts.length>2||s.id!=='Q3'?L[it.ans]+' ':''}${esc(it.opts[it.ans].t)}${it.why?' ('+esc(it.why)+')':''}</span></div>`).join('')}</div>`;
  return h};
R.tick=s=>{const st=S(s.id);return `<div class="lines">${s.items.map(it=>`<div class="item tickq" data-item="${it.n}"><span class="tkimg"><span class="mcn">${it.n}</span>${ims(it.img,3)}</span><div class="tkbody">${optsHTML(st,it.n,it.opts,it.ans,'AB')}<span class="okmark">✓ Đúng rồi!</span><span class="fix">Câu đúng: ${'AB'[it.ans]}) ${esc(it.opts[it.ans])}</span></div></div>`).join('')}</div>`};
function blankify(q,inner){const parts=q.split(/_{3,}/);if(parts.length<2)return esc(q)+' '+inner;return parts.map(esc).join(inner).replace(/\s{2,}/g,' ')}
R.fillbox=s=>{const st=S(s.id);return `<div class="wordbank">${s.box.map(b=>`<span>${esc(b)}</span>`).join('')}</div><div class="lines">${s.items.map(it=>{
  const sel=`<select data-k="${it.n}" aria-label="Chọn từ"><option value="">…</option>${s.box.map(b=>`<option ${st.v[it.n]===b?'selected':''}>${esc(b)}</option>`).join('')}</select>`;
  return `<div class="line item" data-item="${it.n}"><span class="ic">${ims(it.img)}</span><span class="tx inline"><b>${it.n}.</b> ${blankify(it.q,sel)} <span class="okmark">✓</span><span class="fix">Đáp án: ${esc(it.ans)}</span></span></div>`}).join('')}</div>`};
R.write=s=>{const st=S(s.id);let h='';
  if(s.text&&s.text.length)h+=`<div class="reading"><div class="rt">${s.text.map(t=>`<p>${esc(t)}</p>`).join('')}</div><div class="rp">${ims(s.pics)}</div></div>`;
  h+=`<div class="lines">${s.items.map(it=>{const inp=`<input type="text" id="t-${unitNo}-${s.id}-${it.n}" data-k="${it.n}" value="${esc(st.v[it.n]||'')}" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Câu trả lời">`;
    return `<div class="line item" data-item="${it.n}">${it.img&&it.img.length?`<span class="ic">${ims(it.img)}</span>`:''}<span class="tx inline"><b>${it.n}.</b> ${blankify(it.q.replace(/\s+_{3,}\s*$/,' ___'),inp)} <span class="okmark">✓</span><span class="fix">Đáp án: ${esc(it.ans)}</span></span></div>`}).join('')}</div>`;return h};
R.yesno=s=>{const st=S(s.id);let h='';
  if(s.pics&&s.pics.length)h+=`<p style="text-align:center">${ims(s.pics,1.5)}</p>`;
  if(s.example)h+=`<div class="example">Example: ${esc(s.example.q)} → ${esc(s.example.a)}</div>`;
  h+=`<div class="lines">${s.items.map(it=>`<div class="line item" data-item="${it.n}"><span class="tx"><b>${it.n}.</b> ${esc(it.q)} <span class="okmark">✓</span><span class="fix">Đáp án: ${esc(it.ans)}${it.why?' ('+esc(it.why)+')':''}</span></span><span class="yn">${['yes','no'].map(o=>`<button class="opt ${st.v[it.n]===o?'sel':''}" data-k="${it.n}" data-val="${o}">${o}</button>`).join('')}</span></div>`).join('')}</div>`;return h};
R.unscramble=s=>{const st=S(s.id);return `<div class="mc3 uns">${s.items.map((it,i)=>{
  if(it.example)return `<div class="box"><span class="lab">Example</span><span class="imbox">${ims(it.img)}</span><div class="tiles">${it.letters.map(l=>`<span class="tile">${esc(l)}</span>`).join('')}</div><b style="font-size:22px">${esc(it.example)}</b></div>`;
  const pick=st.v[it.label]||[];
  return `<div class="box item" data-item="${esc(it.label)}"><span class="lab">${esc(it.label)}</span><span class="imbox">${ims(it.img)}</span><div class="built" data-k="${esc(it.label)}" data-built="1">${pick.map((j,p)=>`<button class="tile" data-k="${esc(it.label)}" data-unpick="${p}">${esc(it.letters[j])}</button>`).join('')}</div><div class="tiles">${it.letters.map((l,j)=>`<button class="tile ${pick.includes(j)?'used':''}" data-k="${esc(it.label)}" data-pick="${j}" ${pick.includes(j)?'disabled':''}>${esc(l)}</button>`).join('')}</div><span class="okmark">✓ Đúng rồi!</span><span class="fix">Đáp án: ${esc(it.ans)}</span></div>`}).join('')}</div>`};
R.order=s=>{const st=S(s.id);return `<div class="lines">${s.items.map(it=>{const pick=st.v[it.n]||[];
  return `<div class="item" data-item="${it.n}"><div class="line" style="border:0;padding:0;background:none">${it.img&&it.img.length?`<span class="ic">${ims(it.img)}</span>`:''}<span class="tx"><b>${s.items.length>1?it.n+'.':''}</b> <span class="ex">${esc(it.words.join('  /  '))}</span></span></div>
  <div class="built">${pick.map((j,p)=>`<button class="tile" data-k="${it.n}" data-unpick="${p}">${esc(it.words[j])}</button>`).join('')}</div>
  <div class="tiles">${it.words.map((w,j)=>`<button class="tile ${pick.includes(j)?'used':''}" data-k="${it.n}" data-pick="${j}" ${pick.includes(j)?'disabled':''}>${esc(w)}</button>`).join('')}</div><span class="okmark">✓ Đúng rồi!</span><span class="fix">Đáp án: ${esc(it.ans)}</span></div>`}).join('')}</div>`};

// ---------- grading ----------
function itemsOf(s){return s.type==='matchnum'?s.pics.map(p=>({k:p.label,ans:p.ans})):
  s.type==='unscramble'?s.items.filter(i=>!i.example).map(i=>({k:i.label,ans:i.ans,it:i})):
  s.type==='matchletter'?s.words.map(w=>({k:w.n,ans:w.ans})):s.items.map(i=>({k:i.n,ans:i.ans,it:i}))}
function correct(s,x,v){
  if(v===undefined||v===null||v==='')return false;
  switch(s.type){
    case'matchnum':return String(v)===String(x.ans);
    case'matchletter':return String(v).toUpperCase()===String(x.ans).toUpperCase();
    case'mc':case'mc2':case'tick':return String(v)===String(x.ans);
    case'fillbox':case'yesno':case'write':return ok(v,x.ans);
    case'unscramble':return norm(v.map(j=>x.it.letters[j]).join(''))===norm(x.ans);
    case'order':{let a=v.map(j=>x.it.words[j]).join(' ').replace(/\s+([.?!,])/g,'$1');return norm(a)===norm(x.ans)}
  }return false}
function grade(s,show){
  const st=S(s.id),items=itemsOf(s);let n=0;
  const el=document.getElementById('sec-'+s.id);
  items.forEach(x=>{const c=correct(s,x,st.v[x.k]);if(c)n++;
    if(show&&el){const it=el.querySelector(`[data-item="${CSS.escape(String(x.k))}"]`);if(it){it.classList.toggle('ok',c);it.classList.toggle('bad',!c)}}});
  return [n,items.length]}
function praise(n,t){const r=n/t;return r===1?'Tuyệt vời! Con đúng hết rồi!':r>=.7?'Giỏi lắm! Xem lại câu đỏ nhé.':r>=.4?'Cố lên! Sửa câu đỏ rồi làm lại nhé.':'Không sao, mình làm lại nhé!'}

// ---------- unit page ----------
function secHTML(s){
  const st=S(s.id);const graded=GRADED.includes(s.type);
  let body=(R[s.type]||R.show)(s);
  let audio='';
  if(s.track){const tape=(U.tapes||{})['t'+s.track]||[];
    audio=`<audio controls preload="auto" src="audio/u${unitNo}_t${s.track}.mp3"></audio>`;
    if(tape.length)body+=`<details><summary>Xem lời bài nghe (Track ${s.track})</summary>${tape.map(t=>`<p>${esc(t)}</p>`).join('')}</details>`;}
  if(s.id==='5.1'&&U.hints&&U.hints.length)body+=`<details><summary>Gợi ý trả lời</summary>${U.hints.map(t=>`<p>${esc(t)}</p>`).join('')}</details>`;
  const act=graded?`<div class="actions"><button class="btn go" data-check="${s.id}">Kiểm tra</button><button class="btn ghost" data-reset="${s.id}">Làm lại</button><span class="result" id="res-${s.id}"></span></div>`:'';
  return `<section class="sec" id="sec-${s.id}"><header><span class="sid">${esc(s.id==='4.5'?'Đọc to':s.id)}</span><h3>${esc(s.title)}</h3></header>${s.instr?`<p class="instr">${esc(s.instr)}</p>`:''}${audio}${body}${act}</section>`}
function icanHTML(pre){
  const st=S('ican');let h='',i=0;
  const rows=[],rest=[];
  for(const b of pre){if(b.row&&b.row.length===3&&txt(b.row[2][0]||[]).includes('☆'))rows.push(b);else rest.push(b)}
  h+=`<section class="sec"><div class="lines">${rows.map((b,k)=>{const c=b.row;const v=st.v[k]||0;
    return `<div class="line"><span class="ic">${ims(c[0].flatMap(pimgs))}</span><span class="tx"><b>${esc(txt(c[1][0]))}</b></span><span class="stars">${[1,2,3].map(n=>`<button class="star ${v>=n?'on':''}" data-ican="${k}" data-val="${n}" aria-label="${n} sao">★</button>`).join('')}</span></div>`}).join('')}</div>${blocksHTML(rest)}</section>`;
  return h}
let STEPS=[],pos=0;
function buildSteps(){STEPS=[];for(const p of U.parts){
    if(p.n===6)STEPS.push({k:'ican',p});
    else if((p.pre||[]).some(b=>(b.p&&txt(b.p).trim())||b.row))STEPS.push({k:'pre',p});
    p.secs.forEach(s=>{STEPS.push({k:'sec',p,s});if(s.id==='2.1'&&FLASH[unitNo]&&flashWords().length>=4)STEPS.push({k:'sec',p,s:{id:'2.1F',title:FLASH[unitNo]==='pic'?'Flashcards – Nhìn hình, nhớ từ':'Flashcards – Đọc từ, đoán hình',instr:FLASH[unitNo]==='pic'?'Nhìn hình, nói từ tiếng Anh, rồi chạm vào thẻ để lật xem đáp án.':'Đọc từ tiếng Anh, đoán nghĩa, rồi chạm vào thẻ để lật xem hình.',type:'flash',front:FLASH[unitNo]}})});
    if(p.n===5)speakGroups().forEach((g,i)=>STEPS.push({k:'speak',g,first:i===0}));}
  STEPS.push({k:'score'})}
const stepPart=st=>st.k==='speak'?'speak':st.k==='score'?'score':'p'+st.p.n;
function stepTitle(st){return st.k==='sec'?st.s.id+' '+st.s.title:st.k==='speak'?'Luyện nói: '+st.g[0]:st.k==='score'?'Kết quả':'Part '+st.p.n}
function renderUnit(){
  crumb.innerHTML=`<a href="#home">← Các Unit</a>`;buildSteps();
  const sv=S('_nav');pos=Math.min(+sv.v.pos||0,STEPS.length-1);
  const tabs=[...U.parts.map(p=>({id:'p'+p.n,t:`Part ${p.n} · ${p.title}`})).flatMap(x=>x.id==='p5'?[x,{id:'speak',t:'Luyện nói · Ghi âm'}]:[x]),{id:'score',t:'Kết quả'}];
  app.innerHTML=`<div class="uhead"><div class="wrap">${U.cover?.[0]?`<div class="cover">${im(U.cover[0],1.6)}</div>`:''}<div><div class="num" style="font:800 18px 'Baloo 2'">UNIT ${unitNo}</div><h1>${esc(U.title)}</h1>${U.goals?.length?`<b>Trong Unit này, con sẽ học:</b><ul>${U.goals.map(g=>`<li>${esc(g)}</li>`).join('')}</ul>`:''}</div></div></div>
  <nav class="partnav"><div class="wrap">${tabs.map(x=>`<button data-tab="${x.id}">${esc(x.t)}</button>`).join('')}</div></nav>
  <div class="wrap"><div class="dots" id="dots"></div><div id="stage"></div></div>`;
  renderStep();
}
function renderStep(){
  const st=STEPS[pos];S('_nav').v.pos=pos;save();
  const prt=stepPart(st);document.querySelectorAll('.partnav button').forEach(b=>{b.classList.toggle('on',b.dataset.tab===prt);if(b.dataset.tab===prt)b.scrollIntoView?.({block:'nearest',inline:'center'})});
  document.getElementById('dots').innerHTML=`<span class="cnt">Bài ${pos+1} / ${STEPS.length}</span><span class="track"><i style="width:${Math.round((pos+1)/STEPS.length*100)}%"></i></span>`;
  let h='';
  if(st.k==='sec'||st.k==='ican'||st.k==='pre'){const p=st.p;h+=`<div class="ptitle"><span class="tag">PART ${p.n}</span><h2>${esc(p.title)}</h2>${p.icon?.[0]?im(p.icon[0],1):''}<small>${esc(p.time)}</small></div>`}
  if(st.k==='sec')h+=secHTML(st.s);
  else if(st.k==='ican')h+=icanHTML(st.p.pre||[]);
  else if(st.k==='pre')h+=`<section class="sec">${blocksHTML(st.p.pre)}</section>`;
  else if(st.k==='speak')h+=`<div class="ptitle"><span class="tag">SPEAKING</span><h2>Luyện nói và ghi âm</h2></div>`+speakStepHTML(st.g,st.first);
  else h+=`<div id="score"></div>`;
  const nx=STEPS[pos+1];
  h+=`<div class="stepnav">${pos>0?`<button class="btn ghost" data-step="-1">← Bài trước</button>`:'<span></span>'}${nx?`<button class="btn next" data-step="1">Tiếp: ${esc(stepTitle(nx))} →</button>`:`<a class="btn next" href="#home">Về danh sách Unit</a>`}</div>`;
  if(cur)stopRec();
  document.getElementById('stage').innerHTML=h;
  if(st.k==='sec'&&S(st.s.id).done)showRes(st.s);
  if(st.k==='score')renderScore();
  requestAnimationFrame(drawAll);
  document.getElementById('stage').addEventListener('load',drawAll,true);
  const top=document.querySelector('.partnav');if(top&&window.scrollY>top.offsetTop)window.scrollTo(0,top.offsetTop);
}
function goStep(i){pos=Math.max(0,Math.min(STEPS.length-1,i));msel=null;renderStep()}
const allSecs=()=>U.parts.flatMap(p=>p.secs);
function showRes(s){const [n,t]=grade(s,true);const r=document.getElementById('res-'+s.id);if(r){r.textContent=`${n}/${t} · ${praise(n,t)}`;r.classList.toggle('great',n===t)}}
function unitScore(u){const d=store['u'+u]||{};let n=0,t=0;for(const k in d){if(d[k].score){n+=d[k].score[0];t+=d[k].score[1]}}return [n,t]}
function renderScore(){
  const g=allSecs().filter(s=>GRADED.includes(s.type));let n=0,t=0,done=0;
  const rows=g.map(s=>{const st=S(s.id);if(st.score){n+=st.score[0];t+=st.score[1];done++}return `<div class="srow"><span>${esc(s.id)} · ${esc(s.title)}</span><b>${st.score?st.score[0]+'/'+st.score[1]:'chưa làm'}</b></div>`}).join('');
  const sc=document.getElementById('score');if(!sc)return;sc.innerHTML=`<section class="summary"><h2>Kết quả Unit ${unitNo}</h2><p>Con đã kiểm tra ${done}/${g.length} bài.</p><div class="big">${t?n+' / '+t:'—'}</div>${rows}${speakSummary()}<p style="font-size:14px;opacity:.8;margin-top:12px">Kết quả được lưu trên máy này.</p></section>`}

// ---------- speaking (record + pronunciation check) ----------
const NUMW={'0':'zero','1':'one','2':'two','3':'three','4':'four','5':'five','6':'six','7':'seven','8':'eight','9':'nine','10':'ten','11':'eleven','12':'twelve','13':'thirteen','14':'fourteen','15':'fifteen','16':'sixteen','17':'seventeen','18':'eighteen','19':'nineteen','20':'twenty'};
const SAME={mom:'mum',mommy:'mummy',color:'colour',colors:'colours',favorite:'favourite',gray:'grey',mangoes:'mangos',ok:'okay',tv:'tv'};
function wtok(s){return norm(s).replace(/[–—-]/g,' ').replace(/…/g,' ').split(' ').filter(Boolean).map(w=>NUMW[w]||w).map(w=>w.replace(/'/g,'')).map(w=>SAME[w]||w)}
function alignWords(target,heard){
  const a=wtok(target),b=wtok(heard),n=a.length,m=b.length;
  const dp=Array.from({length:n+1},()=>new Array(m+1).fill(0));
  for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)dp[i][j]=a[i]===b[j]?dp[i+1][j+1]+1:Math.max(dp[i+1][j],dp[i][j+1]);
  const ok=new Array(n).fill(false),at=new Array(n).fill(-1);let i=0,j=0;
  while(i<n&&j<m){if(a[i]===b[j]){ok[i]=true;at[i]=j;i++;j++}else if(dp[i+1][j]>=dp[i][j+1])i++;else j++}
  return {ok,at,n,m,score:n?Math.round(100*ok.filter(Boolean).length/n):0};
}
// stricter check: the recogniser "guesses" words, so a match only counts fully when it was heard clearly
function confF(conf){if(!(conf>0))return null;return conf>=.9?1:conf>=.8?.9:conf>=.65?.75:conf>=.45?.55:.35}
function heardInfo(c){const toks=[];const segs=(c.segs&&c.segs.length)?c.segs:null;
  if(segs){for(const alts of segs){const top=wtok(alts[0].t);const f=confF(alts[0].conf);const others=alts.slice(1).map(a=>wtok(a.t));
      top.forEach(w=>{const unstable=others.length>0&&others.filter(o=>o.includes(w)).length<others.length/2;toks.push({w,f,unstable})})}}
  const extra=wtok(c.partial||'');extra.forEach(w=>toks.push({w,f:null,unstable:true}));
  if(!segs){wtok(c.text||'').forEach(w=>toks.unshift({w,f:null,unstable:false}))}
  return toks}
function strictScore(target,c){const toks=heardInfo(c);const heard=toks.map(t=>t.w).join(' ');const r=alignWords(target,heard);
  const n=r.n;if(!n||!toks.length)return {score:0,ok:r.ok,weak:new Array(n).fill(false),heard};
  const UNKNOWN=.85;let credit=0;const weak=new Array(n).fill(false);let used=0,fs=[];
  for(let i=0;i<n;i++){if(!r.ok[i])continue;const t=toks[r.at[i]];used++;let f=t.f==null?UNKNOWN:t.f;if(t.unstable)f=Math.min(f,.5);fs.push(f);if(f<.8)weak[i]=true;credit+=f}
  const extra=Math.max(0,toks.length-used);
  let sc=100*credit/(n+.5*extra);
  const secs=((c.t1||Date.now())-(c.t0||0))/1000;if(n>=3&&secs>0&&secs<.28*n)sc*=.8;
  sc=Math.max(0,Math.min(100,Math.round(sc)));
  return {score:sc,ok:r.ok,weak,heard,noconf:toks.some(t=>t.f==null)}}
function confOverall(c){const segs=c.segs||[];const fs=segs.map(a=>confF(a[0].conf)).filter(x=>x!=null);return fs.length?fs.reduce((a,b)=>a+b,0)/fs.length:.85}
function sampleAnswers(){const h=U.hints||[];const out=[];
  if(h.some(x=>/\bQ\d+:/.test(x))){const m={};h.join('   ').replace(/Q(\d+):\s*(.*?)(?=\s{2,}Q\d+:|$)/g,(_,n,a)=>{m[+n]=a.trim();return''});const mx=Math.max(0,...Object.keys(m).map(Number));for(let i=1;i<=mx;i++)out.push(m[i]||null)}
  else h.forEach(x=>x.replace(/^Topic [A-Z]:\s*/,'').split(' · ').forEach(a=>{if(a.trim())out.push(a.trim())}));
  return out}
function scoreAnswer(o,heard){
  const hw=wtok(heard);if(!hw.length)return null;
  const alts=[];if(o.hint)o.hint.split(/\s\/\s/).forEach(a=>{const t=wtok(a.replace(/…/g,''));if(t.length>=2)alts.push(t)});
  if(!alts.length&&o.sample)alts.push(wtok(o.sample));
  let frame=null;
  for(const a of alts){const r=alignWords(a.join(' '),heard);const f=r.ok.filter(Boolean).length/a.length;if(frame==null||f>frame)frame=f}
  const flu=Math.min(1,hw.length/4);
  const sc=frame==null?Math.round(100*flu):Math.round(100*(0.7*frame+0.3*flu));
  return sc}
function speakData(){
  const g=id=>allSecs().find(s=>s.id===id);const words=[],sents=[],read=[],qs=[];
  const s21=g('2.1');
  for(const b of (s21?.blocks||[]))if(b.row){const cells=b.row.map(c=>cellHTML(c));if(cells.every(c=>c.imgs.length))cells.forEach(c=>{if(c.texts[0])words.push({t:c.texts[0],img:c.imgs})})}
  for(const id of['2.2','2.3']){const s=g(id);for(const b of (s?.blocks||[]))if(b.row&&(b.row.length===3||b.row.length===2)){const c=b.row.map(x=>cellHTML(x));const last=c[c.length-1];const ex=last.texts.join(' ').trim();if(ex&&!last.imgs.length&&c.length>1&&(c.length===3?c[0].imgs.length:c[0].texts.length))sents.push({t:ex,img:c[0].imgs})}}
  for(const it of (g('4.5')?.items||[]))read.push({t:it.text.replace(/^\d+\.\s*/,''),img:it.img});
  const samp=sampleAnswers();const q51=[];
  for(const b of (g('5.1')?.blocks||[]))if(b.row&&b.row.length===3){const c=b.row.map(x=>cellHTML(x));if(c[1].texts[0])q51.push({q:c[1].texts[0],hint:c[2].texts.join(' '),img:c[0].imgs,sample:samp[q51.length]||null})}
  for(const it of (g('1.3')?.items||[])){const same=q51.find(x=>norm(x.q)===norm(it.text));qs.push({q:it.text,img:it.img,hint:same?.hint||null,sample:same?.sample||null})}
  qs.push(...q51);
  return {words,sents,read,qs};
}
const MIC='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
function spItem(key,o,scored){
  const st=S('speak');const best=st.v[key];const text=o.t||o.q;
  return `<div class="spi" data-spk="${key}"><span class="ic">${ims(o.img)}</span><div class="sptx">
    <div class="target" id="tg-${key}">${o.q?esc(o.q):esc(o.t)}</div>${o.hint?`<div class="ex">Gợi ý: ${esc(o.hint)}</div>`:''}
    <audio class="pb" id="pb-${key}" controls hidden></audio>
    <div class="spres" id="sr-${key}">${scored&&best!=null?`<span class="ex">Điểm tốt nhất: ${best}%</span>`:''}</div></div>
    <div class="spbtns"><button class="btn listen" data-say="${esc(text)}">${SPK}<span>Nghe mẫu</span></button><button class="btn rec" data-rec="${key}">${MIC}<span>Ghi âm</span></button></div></div>`}
function speakGroups(){const d=speakData();return [['Từ vựng','Nghe mẫu, rồi bấm Ghi âm và đọc từ.',d.words,'w',true],['Câu mẫu','Đọc to từng câu.',d.sents,'s',true],['Đọc to (Read aloud)','Đọc các câu ở Part 4.',d.read,'r',true],['Trả lời câu hỏi','Nói câu trả lời của con thành câu đầy đủ. Máy chấm theo mẫu câu gợi ý: dùng đúng mẫu câu và nói đủ câu thì được điểm cao. Câu trả lời của con không cần giống hệt câu mẫu.',d.qs,'q',true]].filter(g=>g[2].length)}
function speakStepHTML(g,first){const [t,ins,list,p,scored]=g;
  return `${first?`<div class="note"><p>Cách làm</p><p>Bấm <b>Ghi âm</b>, nói rõ ràng, rồi bấm <b>Dừng</b> (máy cũng tự dừng khi con nói xong). Con nghe lại giọng mình và xem điểm.</p><p>Máy chấm bằng cách nhận giọng nói: từ máy nghe rõ là màu xanh, từ nghe chưa rõ là màu vàng, từ không nghe ra là màu đỏ. Từ nghe chưa rõ chỉ được nửa điểm, nói thừa từ cũng bị trừ. Đây là gợi ý để luyện, không phải điểm phát âm chính xác của thầy cô.</p><p>Nên dùng Chrome trên máy tính hoặc điện thoại Android, ở chỗ yên tĩnh. Bản ghi âm chỉ nằm trên máy này và mất khi tải lại trang.</p></div>`:''}
  <p class="instr" id="sp-warn" hidden></p><section class="sec"><header><span class="sid">${p==='q'?'Nói':'Đọc'}</span><h3>${esc(t)}</h3></header><p class="instr">${esc(ins)}</p><div class="splist ${p==='w'?'spgrid':''}">${list.map((o,i)=>spItem(p+i,o,scored)).join('')}</div></section>`}
function speakSummary(){const st=S('speak');const ks=Object.keys(st.v).filter(k=>/^[wsrq]\d+$/.test(k));if(!ks.length)return'';const avg=Math.round(ks.reduce((a,k)=>a+st.v[k],0)/ks.length);return `<div class="srow"><span>Luyện nói (${ks.length} từ/câu đã ghi âm)</span><b>trung bình ${avg}%</b></div>`}
let cur=null;
function spPartial(t){if(!cur)return;cur.partial=t;spLive()}
function spFinal(t){if(!cur)return;cur.text=(cur.text+' '+t).trim();cur.partial='';spLive();if(cur.engine==='dict'&&!/^q/.test(cur.key)){clearTimeout(cur.quiet);cur.quiet=setTimeout(()=>{if(cur)stopRec()},1200)}}
function spLive(){if(!cur)return;const el=document.getElementById('sr-'+cur.key);if(el)el.innerHTML=`<span class="ex">Đang nghe: ${esc((cur.text+' '+(cur.partial||'')).trim()||'…')}</span>`}
function spWarn(msg){const w=document.getElementById('sp-warn');if(w){w.hidden=false;w.textContent=msg}}
function recClick(key,btn){
  if(cur){const same=cur.key===key;stopRec();if(same)return}
  cur={key,btn,text:'',partial:'',chunks:[],engine:null,done:{rec:true,asr:true},t0:Date.now()};
  const c=cur;
  // recognition: started straight from the click
  if(DICT){try{c.engine='dict';c.done.asr=false;DICT.start().catch(e=>{c.asrErr=(e&&e.code)||'x';c.engine=null;c.done.asr=true})}catch(e){c.engine=null;c.done.asr=true}}
  else if(SR){try{const r=new SR();r.lang='en-GB';r.interimResults=true;r.continuous=/^q/.test(key);r.maxAlternatives=5;
    r.onresult=e=>{let f='',p='';const segs=[];for(const res of e.results){if(res.isFinal){f+=res[0].transcript+' ';const alts=[];for(let k=0;k<res.length;k++)alts.push({t:res[k].transcript,conf:res[k].confidence});segs.push(alts)}else p+=res[0].transcript}c.text=f.trim();c.partial=p;c.segs=segs;if(cur===c)spLive()};
    r.onerror=e=>{c.asrErr=e.error};r.onend=()=>{c.done.asr=true;if(cur===c&&!c.stopping)stopRec();else maybeFinish(c)};
    r.start();c.sr=r;c.engine='sr';c.done.asr=false}catch(e){c.engine=null}}
  // recording for playback
  if(navigator.mediaDevices?.getUserMedia&&window.MediaRecorder){c.done.rec=false;
    navigator.mediaDevices.getUserMedia({audio:true}).then(stream=>{
      c.stream=stream;if(c.stopping){stream.getTracks().forEach(t=>t.stop());c.done.rec=true;maybeFinish(c);return}
      const mr=new MediaRecorder(stream);c.mr=mr;mr.ondataavailable=e=>{if(e.data&&e.data.size)c.chunks.push(e.data)};
      mr.onstop=()=>{stream.getTracks().forEach(t=>t.stop());c.done.rec=true;maybeFinish(c)};mr.start();
    }).catch(e=>{c.micErr=e.name||'x';c.done.rec=true;maybeFinish(c)})}
  if(!c.engine&&c.done.rec){spWarn('Máy hoặc ứng dụng này chưa cho dùng micro. Con mở trang bằng Chrome trên máy tính hoặc điện thoại Android nhé.');cur=null;return}
  btn.classList.add('on');btn.querySelector('span').textContent='Dừng';
  c.timer=setTimeout(()=>{if(cur===c)stopRec()},/^q/.test(key)?20000:9000);
  spLive();
}
function stopRec(){
  const c=cur;if(!c||c.stopping)return;c.stopping=true;c.t1=Date.now();cur=null;clearTimeout(c.timer);clearTimeout(c.quiet);
  c.btn.classList.remove('on');c.btn.querySelector('span').textContent='Ghi âm';
  if(c.engine==='sr'){try{c.sr.stop()}catch(e){c.done.asr=true}}
  if(c.engine==='dict'){Promise.resolve().then(()=>DICT.stop()).catch(()=>{}).finally(()=>{c.done.asr=true;maybeFinish(c)})}
  if(c.mr&&c.mr.state!=='inactive'){try{c.mr.stop()}catch(e){c.done.rec=true}}else if(!c.mr&&c.stream){c.stream.getTracks().forEach(t=>t.stop());c.done.rec=true}
  maybeFinish(c);
}
function maybeFinish(c){
  if(!c.stopping||!c.done.rec||!c.done.asr||c.finished)return;c.finished=true;
  const key=c.key;const pb=document.getElementById('pb-'+key);
  if(pb&&c.chunks.length){try{if(pb.src)URL.revokeObjectURL(pb.src)}catch(e){}pb.src=URL.createObjectURL(new Blob(c.chunks,{type:c.chunks[0].type||'audio/webm'}));pb.hidden=false}
  const res=document.getElementById('sr-'+key);const tg=document.getElementById('tg-'+key);if(!res)return;
  const heard=(c.text+' '+(c.partial||'')).trim();
  if(c.asrErr==='not-allowed'||c.asrErr==='service-not-allowed'||c.asrErr==='not_granted'||(!c.engine&&!c.asrErr)){
    res.innerHTML=`<span class="ex">Máy này chưa chấm được phát âm. Con nghe lại và tự tô sao nhé:</span> <span class="stars">${[1,2,3].map(n=>`<button class="star ${(S('speak').v['self_'+key]||0)>=n?'on':''}" data-self="${key}" data-val="${n}" aria-label="${n} sao">★</button>`).join('')}</span>`;return}
  if(/^q/.test(key)){const o=speakData().qs[+key.slice(1)]||{};let sc=heard?scoreAnswer(o,heard):null;if(sc!=null)sc=Math.round(sc*confOverall(c));
    if(sc==null){res.innerHTML='<span class="ex">Máy chưa nghe rõ. Con nói to hơn và thử lại nhé.</span>';return}
    const st=S('speak');const prev=st.v[key];if(prev==null||sc>prev)st.v[key]=sc;save();renderScore();
    const stars=sc>=85?3:sc>=60?2:sc>=30?1:0;
    res.innerHTML=`<b class="spscore ${stars===3?'great':''}">${sc}%</b> <span class="sp-st">${'★'.repeat(stars)}${'☆'.repeat(3-stars)}</span> <span>${stars===3?'Tuyệt vời!':stars===2?'Giỏi lắm! Thử nói thành câu đầy đủ hơn nhé.':stars===1?'Cố lên! Nhìn gợi ý và nói lại cả câu.':'Thử lại nhé, nói to và chậm hơn.'}</span><br><span class="ex">Máy nghe được: ${esc(heard)}</span>${o.sample?`<br><span class="ex">Câu mẫu: ${esc(o.sample)}</span>`:''}`;return}
  const target=tg?tg.textContent:'';const r=strictScore(target,c);const toks=target.split(/\s+/);
  // colour words of the target sentence by result
  let wi=0;tg.innerHTML=toks.map(tok=>{const n=wtok(tok).length;if(!n)return esc(tok);const good=r.ok.slice(wi,wi+n).every(Boolean);const wk=good&&r.weak.slice(wi,wi+n).some(Boolean);wi+=n;return `<span class="${good?(wk?'wweak':'wok'):'wbad'}">${esc(tok)}</span>`}).join(' ');
  const st=S('speak');const prev=st.v[key];if(prev==null||r.score>prev)st.v[key]=r.score;save();renderScore();
  const stars=r.score>=90?3:r.score>=70?2:r.score>=40?1:0;
  res.innerHTML=heard?`<b class="spscore ${stars===3?'great':''}">${r.score}%</b> <span class="sp-st">${'★'.repeat(stars)}${'☆'.repeat(3-stars)}</span> <span>${stars===3?'Tuyệt vời!':stars===2?'Giỏi lắm! Đọc lại từ màu đỏ, màu vàng nhé.':stars===1?'Cố lên! Nghe mẫu rồi thử lại.':'Thử lại nhé, nói to và chậm hơn.'}</span><br><span class="ex">Máy nghe được: ${esc(heard)}</span>${r.weak.some(Boolean)?'<br><span class="ex">Từ màu vàng: máy nghe chưa rõ, con đọc lại rõ hơn nhé.</span>':''}${r.noconf?'<br><span class="ex">Máy này không cho biết giọng đọc rõ đến đâu, nên điểm cao nhất là 85%.</span>':''}`:'<span class="ex">Máy chưa nghe rõ. Con nói to hơn và thử lại nhé.</span>';
}


// ---------- flashcards (some units only, so units don't all feel the same) ----------
const FLASH={2:'pic',3:'word',4:'pic',6:'pic',7:'word',8:'pic'};
function flashWords(){const s=allSecs().find(x=>x.id==='2.1');const out=[];for(const b of (s?.blocks||[]))if(b.row){const cells=b.row.map(c=>cellHTML(c));if(cells.length&&cells.every(c=>c.imgs.length))cells.forEach(c=>{if(c.texts[0])out.push({w:c.texts[0],vn:c.texts.slice(1).join(' '),img:c.imgs})})}return out}
function flashState(n){const st=S('flash');const v=st.v;if(!Array.isArray(v.order)||v.order.length===0||v.order.some(x=>x>=n)){v.order=[...Array(n).keys()];v.i=0;v.known={};v.review=false}return v}
function flashBody(s){const W=flashWords();const v=flashState(W.length);const front=s.front||'pic';
  const total=v.order.length;const knownN=Object.keys(v.known||{}).length;
  if(v.i>=total){const left=W.map((x,k)=>k).filter(k=>!v.known[k]);
    return `<div class="flash" id="flash"><div class="fdone"><div class="big">${knownN} / ${W.length}</div><p>${knownN===W.length?'Tuyệt vời! Con đã nhớ hết các từ.':`Con đã nhớ ${knownN} từ. Còn ${left.length} từ cần ôn thêm.`}</p>${left.length?`<p class="fleft">${left.map(k=>`<span>${esc(W[k].w)}</span>`).join('')}</p>`:''}<div class="fbtns">${left.length?`<button class="btn go" data-fl="review">Ôn lại từ chưa nhớ</button>`:''}<button class="btn ghost" data-fl="restart">Học lại từ đầu</button></div></div></div>`}
  const k=v.order[v.i];const c=W[k];
  const picFace=`<span class="fimg">${ims(c.img)}</span>`;
  const wordFace=`<b class="fword">${esc(c.w)}</b>`;
  const fr=front==='pic'?`${picFace}<span class="fhint">Đây là gì? Nói to rồi chạm để lật</span>`:`${wordFace}<span class="fhint">Từ này nghĩa là gì? Chạm để lật</span>`;
  const bk=front==='pic'?`${wordFace}<span class="fvn">${esc(c.vn)}</span>`:`${picFace}<span class="fvn">${esc(c.vn)}</span>`;
  return `<div class="flash" id="flash"><div class="fbar"><span>${v.review?'Ôn lại · ':''}Thẻ ${v.i+1} / ${total}</span><span>Nhớ rồi: ${knownN} / ${W.length}</span></div>
  <div class="fcard" data-fl="flip" role="button" tabindex="0" aria-label="Lật thẻ"><div class="finner"><div class="fface ffront">${fr}</div><div class="fface fback">${bk}${spk(c.w)}</div></div></div>
  <div class="fbtns"><button class="btn ghost" data-fl="prev" ${v.i===0?'disabled':''}>← Thẻ trước</button><button class="btn ghost" data-fl="again">Chưa nhớ</button><button class="btn go" data-fl="know">Nhớ rồi ✓</button></div>
  <div class="fbtns small"><button class="btn ghost" data-fl="shuffle">Trộn thẻ</button><button class="btn ghost" data-fl="restart">Học lại từ đầu</button></div></div>`}
R.flash=s=>flashBody(s);
function flashRedraw(){const el=document.getElementById('flash');const s=STEPS[pos]?.s;if(el&&s)el.outerHTML=flashBody(s)}
function flashAct(a){const W=flashWords();const v=flashState(W.length);const k=v.order[v.i];
  if(a==='flip'){const c=document.querySelector('#flash .fcard');if(!c)return;c.classList.toggle('flipped');if(c.classList.contains('flipped')&&W[k])say(W[k].w);return}
  if(a==='know'){if(k!=null)v.known[k]=true;v.i++}
  else if(a==='again'){if(k!=null)delete v.known[k];v.i++}
  else if(a==='prev'){v.i=Math.max(0,v.i-1)}
  else if(a==='shuffle'){const rest=v.order.slice(v.i);for(let j=rest.length-1;j>0;j--){const r=Math.floor(Math.random()*(j+1));[rest[j],rest[r]]=[rest[r],rest[j]]}v.order=v.order.slice(0,v.i).concat(rest)}
  else if(a==='restart'){v.order=[...Array(W.length).keys()];v.i=0;v.known={};v.review=false}
  else if(a==='review'){v.order=W.map((x,j)=>j).filter(j=>!v.known[j]);v.i=0;v.review=true}
  save();flashRedraw()}
app.addEventListener('click',e=>{if(e.target.closest('.speak'))return;const t=e.target.closest('[data-fl]');if(!t||t.disabled)return;e.stopPropagation();flashAct(t.dataset.fl)},true);
app.addEventListener('keydown',e=>{const t=e.target.closest&&e.target.closest('.fcard');if(t&&(e.key==='Enter'||e.key===' ')){e.preventDefault();flashAct('flip')}});
// ---------- events ----------
function secOf(el){const sec=el.closest('.sec');return sec&&sec.id?allSecs().find(s=>'sec-'+s.id===sec.id):null}
function rerender(s){const el=document.getElementById('sec-'+s.id);if(!el)return;const st=S(s.id);el.outerHTML=secHTML(s);if(st.done)showRes(s);renderScore();requestAnimationFrame(drawAll)}
function touched(s){const st=S(s.id);if(st.done){st.done=false;delete st.score}}
app.addEventListener('click',e=>{
  const b=e.target.closest('button,a');if(!b)return;
  if(b.dataset.say){say(b.dataset.say);return}
  if(b.dataset.tab){const i=STEPS.findIndex(x=>stepPart(x)===b.dataset.tab);if(i>=0)goStep(i);return}
  if(b.dataset.step){goStep(pos+(+b.dataset.step));return}
  if(b.dataset.m){const s=secOf(b);if(!s)return;const side=b.dataset.m,k=b.dataset.mk;
    if(b.classList.contains('paired')&&!(msel&&msel.sid===s.id&&msel.side!==side)){unPair(s,side,k);msel=null;touched(s);save();rerender(s);return}
    if(msel&&msel.sid===s.id&&msel.side!==side){const L=side==='L'?k:msel.k,Rk=side==='R'?k:msel.k;setPair(s,L,Rk);msel=null;touched(s);save();rerender(s);return}
    msel=(msel&&msel.sid===s.id&&msel.side===side&&msel.k===k)?null:{sid:s.id,side,k};rerender(s);return}
  if(b.dataset.ican!==undefined){const st=S('ican');const v=+b.dataset.val;st.v[b.dataset.ican]=st.v[b.dataset.ican]===v?v-1:v;save();
    b.parentElement.querySelectorAll('.star').forEach((x,i)=>x.classList.toggle('on',i<st.v[b.dataset.ican]));return}
  if(b.dataset.rec){recClick(b.dataset.rec,b);return}
  if(b.dataset.self){const st=S('speak');const k=b.dataset.self,v=+b.dataset.val;st.v['self_'+k]=st.v['self_'+k]===v?v-1:v;save();b.parentElement.querySelectorAll('.star').forEach((x,i)=>x.classList.toggle('on',i<st.v['self_'+k]));return}
  const s=secOf(b);if(!s)return;const st=S(s.id);
  if(b.dataset.check){st.done=true;st.score=grade(s,false);save();showRes(s);renderScore();return}
  if(b.dataset.reset){store['u'+unitNo][s.id]={v:{}};save();rerender(s);return}
  const k=b.dataset.k;if(k===undefined)return;
  if(b.dataset.pick!==undefined){const a=st.v[k]||[];a.push(+b.dataset.pick);st.v[k]=a;touched(s);save();rerender(s);return}
  if(b.dataset.unpick!==undefined){const a=st.v[k]||[];a.splice(+b.dataset.unpick,1);st.v[k]=a;touched(s);save();rerender(s);return}
  if(b.dataset.toggle){st.v[k]=!st.v[k];save();rerender(s);return}
  if(b.dataset.val!==undefined){st.v[k]=st.v[k]===b.dataset.val?'':b.dataset.val;touched(s);save();rerender(s);return}
});
app.addEventListener('input',e=>{const t=e.target;if(!t.dataset||t.dataset.k===undefined)return;const s=secOf(t);if(!s)return;const st=S(s.id);st.v[t.dataset.k]=t.value;touched(s);
  const it=t.closest('.item');if(it)it.classList.remove('ok','bad');const r=document.getElementById('res-'+s.id);if(r)r.textContent='';save()});

// ---------- home ----------
function renderHome(){
  crumb.innerHTML='';
  const pics=[[2,'image1.png'],[3,'image1.png'],[5,'image1.png'],[6,'image33.png'],[8,'image1.png'],[9,'image36.png']];
  app.innerHTML=`<div class="hero"><div class="wrap"><div><h1>Học tiếng Anh cùng Cambridge Global English 1</h1><p>Chọn một Unit, làm từng phần như trong phiếu, nghe bài nghe và bấm <b>Kiểm tra</b> để xem con làm đúng bao nhiêu câu.</p></div>
  <div class="collage">${pics.map(([u,f])=>`<span><img src="${wsrc(u,f)}" ${IMGERR} decoding="async" alt=""></span>`).join('')}</div></div></div>
  <div class="wrap"><div class="units">${UNITS.map(u=>{const ready=READY.includes(u.n);const [n,t]=unitScore(u.n);const pc=t?Math.round(n/t*100):0;
    const cov=ready?(cache[u.n]?.cover?.[0]?.src||({6:'image33.png',9:'image36.png'}[u.n]||'image1.png')):null;
    return `<a class="ucard ${ready?'':'soon'}" href="#unit-${u.n}"><div class="pic">${ready?`<img src="${wsrc(u.n,cov)}" ${IMGERR} decoding="async" alt="">`:u.n}</div><span class="num">UNIT ${u.n}</span><h3>${esc(u.title)}</h3>${ready?`<div class="bar"><i style="width:${pc}%"></i></div><small>${t?`Đúng ${n}/${t} câu đã kiểm tra`:'Chưa làm bài'}</small>`:'<small>Sắp có</small>'}</a>`}).join('')}</div></div>`;
  window.scrollTo(0,0);
}
async function route(){
  const m=location.hash.match(/^#unit-(\d)$/);
  if(m&&READY.includes(+m[1])){
    unitNo=+m[1];app.innerHTML='<p class="loading">Đang mở Unit '+unitNo+'…</p>';
    try{if(!cache[unitNo]){if(window.CGE_DATA&&window.CGE_DATA[unitNo])cache[unitNo]=window.CGE_DATA[unitNo];else{const r=await fetch('data/u'+unitNo+'.json');cache[unitNo]=await r.json()}}U=cache[unitNo];renderUnit();try{preloadUnit(U,unitNo)}catch(e){}}
    catch(e){app.innerHTML='<p class="loading">Chưa mở được Unit này. Con thử tải lại trang nhé.</p>'}
  }else{U=null;unitNo=0;renderHome()}
}
addEventListener('hashchange',route);
if(hot?.ready)hot.ready(d=>{if(d&&d.store)store=d.store;route()});else route();
}
