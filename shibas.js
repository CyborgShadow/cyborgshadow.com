const SH=[
 {n:'Momo',bg:'#ff4f8b',coat:'red',eye:'happy',tongue:1},
 {n:'Kuro',bg:'#ff8a00',coat:'black',eye:'dot',acc:'bandana'},
 {n:'Cheech',bg:'#ffd000',coat:'red',eye:'shades'},
 {n:'Hana',bg:'#8ac926',coat:'cream',eye:'dot',acc:'flower'},
 {n:'Pip',bg:'#00b4a6',coat:'sesame',eye:'happy',acc:'hat'},
 {n:'Nori',bg:'#3ab0ff',coat:'red',eye:'sleepy',acc:'bell'},
 {n:'Kiki',bg:'#4f46e5',coat:'cream',eye:'sparkle',acc:'crown'},
 {n:'Bean',bg:'#a855f7',coat:'black',eye:'wink',acc:'bow',tongue:1},
 {n:'Yuzu',bg:'#e5383b',coat:'sesame',eye:'dot',acc:'leaf',tongue:1}
];
const COAT={red:['#ea8a3b','#fff4e3','#ffb4a2'],black:['#3a2e2a','#fbe3c2','#f0c39c'],cream:['#f4dbab','#fffbf3','#ffc2b0'],sesame:['#c9773e','#fff1dc','#ffb4a2']};
const DK='#2a1712';
function eyeSVG(t,x,y){
  if(t==='dot')return `<circle cx="${x}" cy="${y}" r="4.3" fill="${DK}"/><circle cx="${x+1.5}" cy="${y-1.6}" r="1.5" fill="#fff"/>`;
  if(t==='sparkle')return `<circle cx="${x}" cy="${y}" r="5.4" fill="${DK}"/><circle cx="${x+1.7}" cy="${y-1.9}" r="1.9" fill="#fff"/><circle cx="${x-1.6}" cy="${y+1.8}" r="1" fill="#fff"/>`;
  if(t==='sleepy')return `<path d="M${x-5} ${y} Q${x} ${y+4.5} ${x+5} ${y}" stroke="${DK}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  return `<path d="M${x-5} ${y+1.5} Q${x} ${y-5.5} ${x+5} ${y+1.5}" stroke="${DK}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
}
function shiba(s,k){
  const [coat,mask,ear]=COAT[s.coat];let o=`<symbol id="sh${k}" viewBox="0 0 100 100">`;
  o+=`<circle cx="50" cy="52" r="47" fill="${s.bg}"/><ellipse cx="50" cy="90" rx="30" ry="5" fill="#000" opacity=".12"/>`;
  o+=`<g stroke="${coat}" stroke-width="5" stroke-linejoin="round" fill="${coat}"><path d="M22 44 L26 13 L47 31Z"/><path d="M78 44 L74 13 L53 31Z"/></g>`;
  o+=`<path d="M28 36 L29.5 21 L40 31Z M72 36 L70.5 21 L60 31Z" fill="${ear}"/>`;
  o+=`<ellipse cx="50" cy="57" rx="35" ry="29" fill="${coat}"/>`;
  if(s.coat==='sesame')o+=`<path d="M34 34 Q50 24 66 34 Q58 40 50 36 Q42 40 34 34Z" fill="#8c4a22" opacity=".55"/>`;
  o+=`<path d="M22 63 Q28 50 40 54 Q50 59 60 54 Q72 50 78 63 Q74 84 50 86 Q26 84 22 63Z" fill="${mask}"/>`;
  o+=`<circle cx="38" cy="42.5" r="3.2" fill="${mask}"/><circle cx="62" cy="42.5" r="3.2" fill="${mask}"/>`;
  if(s.coat==='black'&&s.eye!=='shades')o+=`<circle cx="39" cy="52" r="7" fill="${mask}"/><circle cx="61" cy="52" r="7" fill="${mask}"/>`;
  o+=`<ellipse cx="29" cy="66" rx="5.5" ry="3.4" fill="#ff7f9c" opacity=".55"/><ellipse cx="71" cy="66" rx="5.5" ry="3.4" fill="#ff7f9c" opacity=".55"/>`;
  if(s.eye==='shades')o+=`<g fill="#1b1730"><rect x="28" y="46" width="19" height="12" rx="5"/><rect x="53" y="46" width="19" height="12" rx="5"/><rect x="45" y="49" width="10" height="3" rx="1.5"/></g><path d="M31 49 L36 49 M56 49 L61 49" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/>`;
  else if(s.eye==='wink')o+=eyeSVG('dot',39,52)+eyeSVG('happy',61,52);
  else o+=eyeSVG(s.eye,39,52)+eyeSVG(s.eye,61,52);
  if(s.tongue)o+=`<path d="M46 68 Q50 79 54 68Z" fill="#ff6f8e"/>`;
  o+=`<ellipse cx="50" cy="62" rx="4.8" ry="3.4" fill="${DK}"/><path d="M43.5 67 Q47 70.5 50 67 Q53 70.5 56.5 67" stroke="${DK}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  const a=s.acc;
  if(a==='bandana')o+=`<path d="M27 79 Q50 91 73 79 L63 93 Q50 99 37 93Z" fill="#3a86ff"/><circle cx="44" cy="90" r="1.6" fill="#fff"/><circle cx="55" cy="91" r="1.6" fill="#fff"/><circle cx="50" cy="95" r="1.4" fill="#fff"/>`;
  if(a==='flower'){o+=`<g transform="translate(25 27)">`;for(let p=0;p<5;p++){const t=p*1.2566;o+=`<circle cx="${(6*Math.cos(t)).toFixed(1)}" cy="${(6*Math.sin(t)).toFixed(1)}" r="5" fill="#ff7eb6"/>`}o+=`<circle r="3.6" fill="#ffd23f"/></g>`}
  if(a==='hat')o+=`<path d="M39 29 L50 3 L61 29Z" fill="#ffd23f"/><path d="M44 17 L56 17 M41.5 23 L58.5 23" stroke="#ff4f8b" stroke-width="3"/><circle cx="50" cy="4.5" r="4.5" fill="#fff"/>`;
  if(a==='bell')o+=`<path d="M28 80 Q50 93 72 80" stroke="#e5383b" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="50" cy="89" r="5.5" fill="#ffd23f" stroke="#c98f00" stroke-width="1.5"/><path d="M47 90 h6" stroke="#c98f00" stroke-width="1.5"/>`;
  if(a==='crown')o+=`<path d="M36 30 L37 13 L44 21 L50 9 L56 21 L63 13 L64 30Z" fill="#ffd23f" stroke="#d99a00" stroke-width="2" stroke-linejoin="round"/><circle cx="50" cy="24" r="2.6" fill="#ff3d7f"/><circle cx="42" cy="26" r="1.8" fill="#3ab0ff"/><circle cx="58" cy="26" r="1.8" fill="#3ab0ff"/>`;
  if(a==='bow')o+=`<g transform="translate(72 22) rotate(18)"><path d="M0 0 L-10 -7 L-10 7Z M0 0 L10 -7 L10 7Z" fill="#ff4f8b" stroke="#d81b60" stroke-width="1.5" stroke-linejoin="round"/><circle r="3" fill="#d81b60"/></g>`;
  if(a==='leaf')o+=`<path d="M50 31 Q38 18 50 5 Q62 18 50 31Z" fill="#57cc99" stroke="#2d9c6a" stroke-width="1.5"/><path d="M50 29 V10" stroke="#2d9c6a" stroke-width="1.5"/>`;
  return o+'</symbol>';
}
const LAWN=['#ff9cc6','#ffb35c','#ffe45c','#b5e86a','#6fded1','#8fd0ff','#a9adff','#d4a3ff','#ff8a80'];
/* CyborgShadow mascot: a red shiba with a glowing visor and an antenna */
function cyberShiba(id){
  const [coat,mask,ear]=COAT.red;
  return `<symbol id="${id}" viewBox="0 0 100 100">
<path d="M50 22 V5" stroke="#ff9cc6" stroke-width="3" stroke-linecap="round"/><circle class="blink" cx="50" cy="4" r="3.6" fill="#ff3d7f"/>
<g stroke="${coat}" stroke-width="5" stroke-linejoin="round" fill="${coat}"><path d="M22 44 L26 13 L47 31Z"/><path d="M78 44 L74 13 L53 31Z"/></g>
<path d="M28 36 L29.5 21 L40 31Z M72 36 L70.5 21 L60 31Z" fill="${ear}"/>
<ellipse cx="50" cy="57" rx="35" ry="29" fill="${coat}"/>
<path d="M22 63 Q28 50 40 54 Q50 59 60 54 Q72 50 78 63 Q74 84 50 86 Q26 84 22 63Z" fill="${mask}"/>
<circle cx="38" cy="42.5" r="3.2" fill="${mask}"/><circle cx="62" cy="42.5" r="3.2" fill="${mask}"/>
<ellipse cx="29" cy="66" rx="5.5" ry="3.4" fill="#ff7f9c" opacity=".55"/><ellipse cx="71" cy="66" rx="5.5" ry="3.4" fill="#ff7f9c" opacity=".55"/>
<rect x="25" y="44" width="50" height="15" rx="7.5" fill="#1b1730"/>
<rect class="visor" x="29" y="47.5" width="42" height="8" rx="4" fill="#22e6ff"/>
<rect class="scan" x="31" y="48.5" width="9" height="6" rx="3" fill="#fff" opacity=".85"/>
<path d="M46 68 Q50 79 54 68Z" fill="#ff6f8e"/>
<ellipse cx="50" cy="62" rx="4.8" ry="3.4" fill="${DK}"/><path d="M43.5 67 Q47 70.5 50 67 Q53 70.5 56.5 67" stroke="${DK}" stroke-width="2" fill="none" stroke-linecap="round"/>
<path d="M72 74 l6 -2 M74 79 l6 0" stroke="#22e6ff" stroke-width="2" stroke-linecap="round" opacity=".9"/>
</symbol>`;
}
/* The only HTML sink on the site. Its input is the fixed artwork above (no user, URL or
   storage data reaches it), and it goes through a named Trusted Types policy so the CSP
   "require-trusted-types-for 'script'" rule blocks every other way of injecting markup. */
const artPolicy=window.trustedTypes?trustedTypes.createPolicy('shiba-art',{createHTML:s=>s}):{createHTML:s=>s};
document.getElementById('defs').insertAdjacentHTML('beforeend',artPolicy.createHTML(SH.map((s,k)=>shiba(s,k+1)).join('')+cyberShiba('cyber')));
/* Builds <svg viewBox="0 0 100 100"><use href="#id"/></svg> without touching HTML strings */
const SVGNS='http://www.w3.org/2000/svg';
function svgUse(id,cls,title){
  const s=document.createElementNS(SVGNS,'svg');s.setAttribute('viewBox','0 0 100 100');if(cls)s.setAttribute('class',cls);
  if(title){const t=document.createElementNS(SVGNS,'title');t.textContent=title;s.appendChild(t)}
  const u=document.createElementNS(SVGNS,'use');u.setAttribute('href','#'+id);s.appendChild(u);return s;
}
