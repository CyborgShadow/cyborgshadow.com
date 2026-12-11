/*ENGINE*/
const mulberry=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
let R=Math.random;
const ri=k=>Math.floor(R()*k);
const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=ri(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const range=k=>[...Array(k).keys()];
function nb4(n,i){const r=i/n|0,c=i%n,o=[];if(r)o.push(i-n);if(r<n-1)o.push(i+n);if(c)o.push(i-1);if(c<n-1)o.push(i+1);return o}
function nb8(n,i){const r=i/n|0,c=i%n,o=[];for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){if(!dr&&!dc)continue;const y=r+dr,x=c+dc;if(y>=0&&y<n&&x>=0&&x<n)o.push(y*n+x)}return o}
// 1. hidden answer: one shiba per row and column, none touching diagonally
function placePerm(n){const p=[],used=[];const rec=r=>{if(r===n)return true;for(const c of shuf(range(n))){if(used[c]||(r&&Math.abs(p[r-1]-c)<=1))continue;used[c]=1;p[r]=c;if(rec(r+1))return true;used[c]=0}return false};rec(0);return p}
// 2. grow one color region from each shiba by weighted random flood fill
function growRegions(n,p){
  const reg=new Array(n*n).fill(-1),w=range(n).map(()=>0.25+R()*2);
  for(let r=0;r<n;r++)reg[r*n+p[r]]=r;
  let left=n*n-n;
  while(left){const cand=[];let tot=0;
    for(let i=0;i<n*n;i++)if(reg[i]<0)for(const j of nb4(n,i))if(reg[j]>=0){cand.push([i,reg[j]]);tot+=w[reg[j]]}
    let x=R()*tot,k=0;for(;k<cand.length-1;k++){x-=w[cand[k][1]];if(x<=0)break}
    reg[cand[k][0]]=cand[k][1];left--}
  return reg;
}
// exact solver: row by row backtracking, returns up to `limit` solutions
function solveAll(n,reg,limit){const uc=[],ug=[],p=[],out=[];
  const rec=r=>{if(r===n){out.push(p.slice());return out.length>=limit}
    for(let c=0;c<n;c++){const g=reg[r*n+c];if(uc[c]||ug[g]||(r&&Math.abs(p[r-1]-c)<=1))continue;uc[c]=ug[g]=1;p[r]=c;if(rec(r+1))return true;uc[c]=ug[g]=0}return false};
  rec(0);return out}
function connected(n,reg,g){const cells=range(n*n).filter(i=>reg[i]===g);if(!cells.length)return false;const seen=new Set([cells[0]]),q=[cells[0]];while(q.length){const i=q.pop();for(const j of nb4(n,i))if(reg[j]===g&&!seen.has(j)){seen.add(j);q.push(j)}}return seen.size===cells.length}
// 3. repair: while a second answer exists, hand one of its cells to a neighboring color so it breaks
function makeUnique(n,p,reg){
  for(let it=0;it<300;it++){
    const s=solveAll(n,reg,2);if(s.length===1)return true;
    const alt=s.find(q=>q.some((c,r)=>c!==p[r]));
    let moved=false;
    for(const i of shuf(alt.map((c,r)=>r*n+c).filter(i=>p[i/n|0]!==i%n))){
      const g=reg[i];
      for(const h of shuf([...new Set(nb4(n,i).map(j=>reg[j]))].filter(h=>h!==g))){reg[i]=h;if(connected(n,reg,g)){moved=true;break}reg[i]=g}
      if(moved)break}
    if(!moved)return false}
  return false}
// human-style reasoning, one deduction at a time. st: 1 open, 0 ruled out, 2 shiba
function units(n,reg){const U=[];for(let r=0;r<n;r++)U.push({k:'row',c:range(n).map(c=>r*n+c)});for(let c=0;c<n;c++)U.push({k:'col',c:range(n).map(r=>r*n+c)});for(let g=0;g<n;g++)U.push({k:'reg',g,c:range(n*n).filter(i=>reg[i]===g)});return U}
function placeOn(n,reg,st,i){st[i]=2;const r=i/n|0,c=i%n;for(let j=0;j<n*n;j++)if(st[j]===1&&((j/n|0)===r||j%n===c||reg[j]===reg[i]))st[j]=0;for(const j of nb8(n,i))if(st[j]===1)st[j]=0}
function dead(n,U,st){return U.some(u=>!u.c.some(i=>st[i]))}
function combos(arr,k){const out=[];const rec=(s,acc)=>{if(acc.length===k){out.push(acc.slice());return}for(let i=s;i<arr.length;i++){acc.push(arr[i]);rec(i+1,acc);acc.pop()}};rec(0,[]);return out}
function step(n,reg,st,level,U){
  U=U||units(n,reg);
  const open=u=>u.c.filter(i=>st[i]===1),done=u=>u.c.some(i=>st[i]===2);
  // singles
  for(const u of U)if(!done(u)){const o=open(u);if(o.length===1)return{t:'place',i:o[0],why:u.k}}
  // confinement and sets of k lines vs k colors
  const regs=U.filter(u=>u.k==='reg'&&!done(u)),lines=['row','col'];
  const maxK=level>=1?3:1;
  for(let k=1;k<=maxK;k++)for(const L of lines){
    const lineOf=i=>L==='row'?(i/n|0):i%n;
    for(const set of combos(regs,k)){const ls=new Set();set.forEach(u=>open(u).forEach(i=>ls.add(lineOf(i))));
      if(ls.size===k){const gs=new Set(set.map(u=>u.g)),el=range(n*n).filter(i=>st[i]===1&&ls.has(lineOf(i))&&!gs.has(reg[i]));if(el.length)return{t:'elim',cells:el,why:k===1?'regLine':'regLines',k,L}}}
    const lu=U.filter(u=>u.k===L&&!done(u));
    for(const set of combos(lu,k)){const gs=new Set();set.forEach(u=>open(u).forEach(i=>gs.add(reg[i])));
      if(gs.size===k){const ins=new Set(set.flatMap(u=>u.c)),el=range(n*n).filter(i=>st[i]===1&&gs.has(reg[i])&&!ins.has(i));if(el.length)return{t:'elim',cells:el,why:k===1?'lineReg':'linesReg',k,L}}}
  }
  if(level>=2)for(let i=0;i<n*n;i++)if(st[i]===1){const t=st.slice();placeOn(n,reg,t,i);if(dead(n,U,t))return{t:'elim',cells:[i],why:'look'}}
  return null}
function logicSolve(n,reg,level){const st=new Array(n*n).fill(1),U=units(n,reg);
  for(let g=0;g<400;g++){if(st.filter(v=>v===2).length===n)return true;const s=step(n,reg,st,level,U);if(!s)return false;if(s.t==='place')placeOn(n,reg,st,s.i);else s.cells.forEach(i=>st[i]=0)}return false}
function grade(n,reg){for(let l=0;l<3;l++)if(logicSolve(n,reg,l))return l;return 3}
// build a puzzle; diff 0 easy, 1 medium, 2 hard
function generate(n,diff,seed){
  R=seed==null?Math.random:mulberry(seed);
  let best=null;
  for(let a=0;a<60;a++){
    const p=placePerm(n),reg=growRegions(n,p);
    if(!makeUnique(n,p,reg))continue;
    const g=grade(n,reg);if(g>2)continue;
    const pz={n,reg,sol:p,grade:g};
    if(g===diff){best=pz;break}
    if(!best||Math.abs(g-diff)<Math.abs(best.grade-diff))best=pz;
  }
  // shuffle which shiba/color each region gets
  best.col=shuf(range(9)).slice(0,n);
  R=Math.random;return best}
/*END*/
