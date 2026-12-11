{
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ST={
  blocked:{l:'Needs you',c:'#f5188a',g:'!'},
  working:{l:'Working',c:'#02b1f7',g:'⌁'},
  review:{l:'Ready for review',c:'#c9a2ff',g:'?'},
  failed:{l:'Failed',c:'#ff5a3c',g:'×'},
  idle:{l:'Idle',c:'#8f87ab',g:'z'},
  done:{l:'Done',c:'#7cdcac',g:'✓'}};
const ORDER=['blocked','working','review','failed','idle','done'];
const ALIAS={review_ready:'review',stopped:'idle',active:'working',running:'working',completed:'done',complete:'done',error:'failed',waiting:'blocked'};
const toMs=v=>{const n=typeof v==='number'?v:Date.parse(v);return Number.isFinite(n)?n:Date.now()};

/* ---------- data layer: every source becomes this one shape ---------- */
function normalize(raw){
  if(!raw||!Array.isArray(raw.agents))throw new Error('Snapshot needs an "agents" array');
  const agents=raw.agents.map((a,i)=>{
    let s=String(a.state||'idle').toLowerCase();s=ALIAS[s]||s;if(!ST[s])s='idle';
    const steps=Array.isArray(a.steps)?a.steps.map(x=>typeof x==='string'?{t:x,done:false}:{t:String(x.t??x.text??''),done:!!x.done}):[];
    return{id:String(a.id??'a'+i),title:String(a.title??'Untitled agent'),project:String(a.project??'No project'),state:s,summary:String(a.summary??''),steps,startedAt:toMs(a.startedAt??a.lastAt),lastAt:toMs(a.lastAt??a.startedAt),real:!!a.real};
  });
  const ids=new Set(agents.map(a=>a.id));
  const events=(Array.isArray(raw.events)?raw.events:[]).map(e=>({at:toMs(e.at),agent:String(e.agent??''),kind:String(e.kind??'step'),text:String(e.text??'')})).filter(e=>ids.has(e.agent)).sort((a,b)=>b.at-a.at);
  return{source:String(raw.source||'snapshot'),generatedAt:toMs(raw.generatedAt),agents,events};
}

function sampleSnapshot(){
  const now=Date.now(),m=x=>now-x*60000;
  const agents=[
    {id:'brain',real:true,project:'cool brain',title:'Build retro CyborgShadow brain dashboard',state:'working',summary:'Building the brain dashboard and its live data feed.',startedAt:m(14),lastAt:m(1),steps:[{t:'Read style brief and contact sheets',done:true},{t:'Design the data layer',done:true},{t:'Build the dashboard page',done:false},{t:'Publish and hand over',done:false}]},
    {id:'research',real:true,project:'cool brain',title:'Research existing Claude agent dashboards',state:'working',summary:'Comparing agent monitors, hook-based event feeds and session viewers.',startedAt:m(14),lastAt:m(3),steps:[{t:'Search for agent dashboards',done:true},{t:'Compare data sources',done:false},{t:'Write up findings',done:false}]},
    {id:'style',real:true,project:'cool brain',title:'Study Stream Stuff retro 90s style',state:'done',summary:'Palette, type and reusable CyborgShadow assets captured in the style brief.',startedAt:m(17),lastAt:m(15),steps:[{t:'Scan Stream Stuff folder',done:true},{t:'Sample palette',done:true},{t:'Write style brief',done:true}]}
  ];
  const ev=[[5,'brain','step','Designed snapshot schema: agents + events'],[14,'brain','start','Started: build the brain dashboard'],[14,'research','start','Started: research agent dashboards'],[15,'style','done','Finished: style brief saved'],[17,'style','start','Started: study Stream Stuff']];
  return{source:'sample',generatedAt:now,agents,events:ev.map(([x,agent,kind,text])=>({at:m(x),agent,kind,text}))};
}

/* ---------- state ---------- */
let base=sampleSnapshot(),dbDocs=[],D=normalize(base),live=false,filter='all',open=new Set(),seen=new Set(D.events.map(e=>e.at+e.text)),firstPaint=true;

const ago=t=>{const s=Math.max(0,(Date.now()-t)/1000);if(s<45)return'now';const m=s/60;if(m<60)return Math.round(m)+'m';const h=m/60;if(h<24)return Math.round(h)+'h';return Math.round(h/24)+'d'};
const hhmm=t=>new Date(t).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'});
const badge=s=>`<svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true"><polygon points="16,1 30,9 30,23 16,31 2,23 2,9" fill="${ST[s].c}" fill-opacity=".18" stroke="${ST[s].c}" stroke-width="2"/><text x="16" y="21.5" text-anchor="middle" font-family="Silkscreen,monospace" font-size="15" fill="${ST[s].c}">${ST[s].g}</text></svg>`;
const count=s=>D.agents.filter(a=>a.state===s).length;
const words=['No','One','Two','Three','Four','Five','Six','Seven','Eight','Nine'];
const num=n=>n<10?words[n]:String(n);

function overall(){for(const s of['blocked','working','review','failed','done'])if(count(s))return s;return'idle'}

function pilot(mood){
  const c=$('#crt');c.dataset.mood=mood;c.style.setProperty('--c',ST[mood].c);
  if(!c.querySelector('img'))c.innerHTML='<img src="img/pilot.jpg" alt="CyborgShadow firing his cyborg eye laser, art by TheSwitt"><div class="fx"></div><div class="tag"></div>';
  c.querySelector('.tag').innerHTML=badge(mood)+esc(ST[mood].l);
}
const MOOD={blocked:'Something needs you',working:'Lasers on',review:'Ready for your eyes',failed:'Took a hit',done:'All clear',idle:'Standing by'};

function render(){
  const mood=overall(),now=Date.now();
  pilot(mood);
  $('#moodtag').textContent=ST[mood].l;
  $('#moodh').textContent=MOOD[mood];
  const parts=[];
  if(count('blocked'))parts.push(`${num(count('blocked'))} ${count('blocked')>1?'threads need':'thread needs'} you: ${D.agents.filter(a=>a.state==='blocked').map(a=>a.title).join(', ')}.`);
  if(count('working'))parts.push(`${num(count('working'))} working.`);
  if(count('review'))parts.push(`${num(count('review'))} waiting on review.`);
  if(count('failed'))parts.push(`${num(count('failed'))} failed.`);
  $('#moodp').textContent=parts.join(' ')||'No agents running.';
  const recent=D.events.filter(e=>now-e.at<6*3600e3);
  const doneToday=D.agents.filter(a=>a.state==='done'&&new Date(a.lastAt).toDateString()===new Date().toDateString()).length;
  $('#stats').innerHTML=[['working','Working'],['blocked','Need you'],['review','In review'],['done','Done today',doneToday]].map(([s,l,v])=>`<div class="stat"><b style="color:${s?ST[s].c:'#eafefe'}">${v??count(s)}</b><span>${l}</span></div>`).join('');
  const projects=[...new Set(D.agents.map(a=>a.project))];
  $('#projs').innerHTML=projects.map(p=>{const as=D.agents.filter(a=>a.project===p);return`<div class="prow"><span title="${esc(p)}">${esc(p)}</span><div class="seg" role="img" aria-label="${esc(p)}: ${ORDER.filter(s=>as.some(a=>a.state===s)).map(s=>as.filter(a=>a.state===s).length+' '+ST[s].l).join(', ')}">${ORDER.map(s=>{const n=as.filter(a=>a.state===s).length;return n?`<i style="width:${n/as.length*100}%;background:${ST[s].c}"></i>`:''}).join('')}</div><span>${as.length}</span></div>`}).join('');
  const bins=Array(24).fill(0);recent.forEach(e=>{const b=23-Math.floor((now-e.at)/9e5);if(b>=0&&b<24)bins[b]++});
  const mx=Math.max(1,...bins);$('#hh').textContent=`${recent.length} events, per 15 minutes`;
  $('#hist').innerHTML=bins.map((n,i)=>`<i style="height:${n/mx*100}%" title="${n} events"></i>`).join('');
  $('#filters').innerHTML=['all',...projects].map(p=>`<button type="button" data-p="${esc(p)}" aria-pressed="${filter===p}">${p==='all'?'All projects':esc(p)}</button>`).join('');
  const list=D.agents.filter(a=>filter==='all'||a.project===filter).sort((a,b)=>ORDER.indexOf(a.state)-ORDER.indexOf(b.state)||b.lastAt-a.lastAt);
  $('#rcount').textContent=`${list.length} shown`;
  $('#cards').innerHTML=list.map(a=>{const s=ST[a.state],dn=a.steps.filter(x=>x.done).length,tot=a.steps.length,nx=a.steps.findIndex(x=>!x.done),isOpen=open.has(a.id);
    return`<article class="card${a.state==='blocked'?' hot':''}" style="--c:${s.c}"><div class="ctop">${badge(a.state)}<div><h4>${esc(a.title)}</h4><div class="meta"><span class="st">${s.l}</span><span>${esc(a.project)}</span></div></div><span class="when" title="${esc(new Date(a.lastAt).toLocaleString())}">${ago(a.lastAt)}</span></div>
    ${a.summary?`<p class="sum">${esc(a.summary)}</p>`:''}
    ${tot?`<div class="prog"><div class="track"><i style="width:${dn/tot*100}%"></i></div><span>${dn}/${tot}</span></div><button class="more" type="button" data-id="${esc(a.id)}" aria-expanded="${isOpen}">${isOpen?'Hide steps':'Show steps'}</button>${isOpen?`<ul class="steps">${a.steps.map((x,i)=>`<li class="${x.done?'d':i===nx&&a.state!=='done'?'n':''}">${esc(x.t)}</li>`).join('')}</ul>`:''}`:''}</article>`}).join('')||'<p class="sum" style="margin:0">No agents in this project.</p>';
  const byId=Object.fromEntries(D.agents.map(a=>[a.id,a]));
  const evs=D.events.filter(e=>filter==='all'||byId[e.agent].project===filter).slice(0,80);
  $('#fcount').textContent=`${evs.length} events`;
  $('#log').innerHTML=evs.map(e=>{const a=byId[e.agent],k=e.at+e.text,fresh=!firstPaint&&!seen.has(k);seen.add(k);return`<li${fresh?' class="new"':''} style="--c:${ST[a.state].c}"><time>${hhmm(e.at)}</time><span class="who">${esc(a.title.length>38?a.title.slice(0,36)+'…':a.title)}</span><span class="txt">${esc(e.text)}</span></li>`}).join('');
  firstPaint=false;
  $('#src').textContent=live?'Live':D.source==='sample'?'Sample data':'Snapshot: '+D.source;
  $('#src').classList.toggle('live',live);
  $('#upd').textContent=ago(D.generatedAt);
  $('#samplenote').hidden=D.source!=='sample';
}

let liveVia='',sampleMode=false;
/* /admin/api/state answers {base, projects:[...]}: base is state.json, projects are one doc per project */
async function poll(){
  if(sampleMode)return;
  try{
    const r=await fetch('api/state',{cache:'no-store',credentials:'same-origin'});
    if(r.status===401){location.href='login';return}
    if(!r.ok)throw new Error('HTTP '+r.status);
    const j=await r.json();
    base=j.base&&Array.isArray(j.base.agents)?j.base:{source:'live',generatedAt:Date.now(),agents:[],events:[]};
    dbDocs=Array.isArray(j.projects)?j.projects:[];
    live=true;liveVia='brain-data';combine();
  }catch(e){console.warn('poll',e)}
}
/* merge the base snapshot with one db document per project; a db doc replaces base rows for the same project */
function combine(){
  try{
    const docs=dbDocs.filter(d=>d&&Array.isArray(d.agents));
    const key=v=>String(v||'').trim().toLowerCase();const names=new Set(docs.map(d=>key(d.project)));
    const keep=(base.agents||[]).filter(a=>!names.has(key(a.project)));
    const ids=new Set(keep.map(a=>String(a.id)));
    const agents=[...keep],events=(base.events||[]).filter(e=>ids.has(String(e.agent)));
    let gen=toMs(base.generatedAt);
    for(const d of docs){const pr=String(d.project||'Unnamed project');for(const a of d.agents)agents.push({...a,project:a.project||pr});for(const e of(d.events||[]))events.push(e);gen=Math.max(gen,toMs(d.generatedAt))}
    D=normalize({source:live||docs.length?'live':base.source,generatedAt:gen,agents,events});render();
  }catch(e){console.warn('combine',e)}
}
function msg(t,err){const m=$('#msg');m.textContent=t;m.classList.toggle('err',!!err)}
function loadText(t){try{D=normalize(JSON.parse(t));live=false;sampleMode=true;open.clear();filter='all';render();msg(`Loaded ${D.agents.length} agents and ${D.events.length} events.`)}catch(e){msg('Could not load: '+e.message,true)}}

document.addEventListener('click',e=>{
  const f=e.target.closest('[data-p]');if(f){filter=f.dataset.p;render();return}
  const m=e.target.closest('.more');if(m){const id=m.dataset.id;open.has(id)?open.delete(id):open.add(id);render()}
});
$('#load').addEventListener('click',()=>loadText($('#paste').value));
$('#file').addEventListener('change',async e=>{const f=e.target.files[0];if(f)loadText(await f.text())});
$('#dd').addEventListener('dragover',e=>e.preventDefault());
$('#dd').addEventListener('drop',async e=>{e.preventDefault();const f=e.dataTransfer.files[0];if(f)loadText(await f.text())});
$('#copy').addEventListener('click',async()=>{const out=JSON.stringify({source:D.source,generatedAt:new Date(D.generatedAt).toISOString(),agents:D.agents.map(a=>({...a,startedAt:new Date(a.startedAt).toISOString(),lastAt:new Date(a.lastAt).toISOString()})),events:D.events.map(e=>({...e,at:new Date(e.at).toISOString()}))},null,2);$('#paste').value=out;try{await navigator.clipboard.writeText(out);msg('Copied. It is also in the box above.')}catch(err){msg('Copy was blocked; the snapshot is in the box above.')}});
$('#reset').addEventListener('click',()=>{base=sampleSnapshot();dbDocs=[];D=normalize(base);live=false;sampleMode=true;render();msg('Showing sample data. Reload to go back to live.')});
const clock=()=>{$('#clock').textContent=new Date().toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})};
render();clock();poll();
setInterval(()=>{clock();render()},30000);setInterval(poll,30000);
}
