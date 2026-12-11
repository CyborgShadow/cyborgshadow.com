/* Homepage: shiba faces, chatty mascot, and a live mini puzzle built by the Shidoku engine */
(function(){
const $=id=>document.getElementById(id);

// shiba parade on the game card
$('faces').innerHTML=SH.map((s,k)=>`<svg viewBox="0 0 100 100" title="${s.n}"><title>${s.n}</title><use href="#sh${k+1}"/></svg>`).join('');

// mascot says things when poked
const lines=['beep boop, arf!','no ads detected ✔','need a puzzle?','scanning for treats…','*happy robot wiggle*','one shiba per row!','01100001 01110010 01100110'];
let li=0;$('mascotSvg').addEventListener('click',()=>{li=(li+1)%lines.length;$('bubble').textContent=lines[li]});

// ---- mini puzzle ----
const board=$('board'),msg=$('msg');
let P,st,won;
const near=(n,a,b)=>Math.abs((a/n|0)-(b/n|0))<=1&&Math.abs(a%n-b%n)<=1;
function newPuzzle(){
  P=generate(5,Math.random()<.5?0:1);st=new Array(25).fill(0);won=false;
  board.classList.remove('won');msg.textContent='';draw(true);
}
function draw(build){
  const n=P.n;
  if(build){
    board.innerHTML='';board.style.setProperty('--n',n);
    for(let i=0;i<n*n;i++){
      const r=i/n|0,c=i%n,g=P.reg[i],b=document.createElement('button');
      const edge=(j,ok)=>ok&&P.reg[j]!==g?'3px':'0';
      b.type='button';b.style.setProperty('--i',i);
      b.style.setProperty('--lawn',LAWN[P.col[g]]);
      b.style.setProperty('--bt',edge(i-n,r>0));b.style.setProperty('--bb',edge(i+n,r<n-1));
      b.style.setProperty('--bl',edge(i-1,c>0));b.style.setProperty('--br',edge(i+1,c<n-1));
      b.addEventListener('click',()=>tap(i));
      board.appendChild(b);
    }
  }
  const sh=[];st.forEach((v,i)=>{if(v===2)sh.push(i)});
  const bad=new Set();
  for(const a of sh)for(const b of sh)if(a<b&&((a/n|0)===(b/n|0)||a%n===b%n||P.reg[a]===P.reg[b]||near(n,a,b))){bad.add(a);bad.add(b)}
  [...board.children].forEach((b,i)=>{
    const v=st[i],r=(i/n|0)+1,c=i%n+1;
    const want=v===2?`sh${P.col[P.reg[i]]+1}`:v===1?'paw':'';
    if(b.dataset.k!==want){b.dataset.k=want;b.innerHTML=want?`<svg class="${v===2?'sh':'pw'}" viewBox="0 0 100 100"><use href="#${want}"/></svg>`:''}
    b.classList.toggle('bad',bad.has(i));
    b.setAttribute('aria-label',`Row ${r}, column ${c}: ${v===2?SH[P.col[P.reg[i]]].n+' the shiba':v===1?'paw mark':'empty'}`);
  });
  if(!won&&sh.length===n&&!bad.size){won=true;board.classList.add('won');
    const pals=sh.map(i=>SH[P.col[P.reg[i]]].n);
    msg.textContent=`You did it! ${pals.slice(0,-1).join(', ')} and ${pals.at(-1)} are very proud of you.`;confetti()}
  else if(!won)msg.textContent=bad.size?'Uh oh, some shibas are too close for comfort.':sh.length?`${sh.length} of ${n} shibas placed.`:'';
}
function tap(i){if(won)return;st[i]=(st[i]+1)%3;draw()}
$('newBtn').addEventListener('click',newPuzzle);

function confetti(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const cv=document.createElement('canvas');cv.className='confetti';document.body.appendChild(cv);
  const x=cv.getContext('2d'),W=cv.width=innerWidth,H=cv.height=innerHeight;
  const cols=['#ff3d7f','#22e6ff','#ffc93c','#8ac926','#a855f7','#3ab0ff'];
  const ps=Array.from({length:140},()=>({x:W/2,y:H*.45,vx:(Math.random()-.5)*16,vy:-Math.random()*16-4,s:6+Math.random()*8,c:cols[Math.random()*cols.length|0],r:Math.random()*6,vr:(Math.random()-.5)*.4}));
  let t=0;(function f(){x.clearRect(0,0,W,H);for(const p of ps){p.vy+=.45;p.x+=p.vx;p.y+=p.vy;p.vx*=.99;p.r+=p.vr;x.save();x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;x.fillRect(-p.s/2,-p.s/4,p.s,p.s/2);x.restore()}
    if(++t<150)requestAnimationFrame(f);else cv.remove()})();
}
newPuzzle();
})();
