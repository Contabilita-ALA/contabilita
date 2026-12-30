// ===== Selettore a calendario per i campi data (Paolo 18/12: "in tutta l'applicazione, quando modifico o inserisco una data")
// Un solo componente per tutti i campi: si apre quando il campo prende il fuoco, scrivere a mano continua a funzionare.
// Il giorno scelto viene scritto nel campo nello stesso formato che il campo già usa (gg/mm/aaaa, gg/mm/aa, gg/mm o, per i
// campi di tipo date, aaaa-mm-gg) e il campo riceve un evento change: i salvataggi esistenti non cambiano.
var SD_CAMPI='input[type="date"],#m-data,#f-dinc,.dp-d,input[data-f="data"],input[data-cf="data"],#ma-data,#fa-data,input[data-lo][data-k="data"],input[data-rad-al],input[data-rad-dal]';
var SD={el:null,mese:null,box:null};

function sdFormato(el){
  if(el.type==='date')return 'iso';
  if(el.dataset.sdFmt)return el.dataset.sdFmt;
  const v=el.value.trim();
  if(/^\d{1,2}\/\d{1,2}$/.test(v))return 'gm';
  if(/^\d{1,2}\/\d{1,2}\/\d{2}$/.test(v))return 'gma2';
  return 'gma';
}
function sdLeggi(el){ // la data che il campo contiene ora (ISO), o null
  const v=el.value.trim();if(!v)return null;
  if(el.type==='date')return /^\d{4}-\d{2}-\d{2}$/.test(v)?v:null;
  let m=v.match(/^(\d{1,2})\/(\d{1,2})$/);
  if(m){const t=parseData(el.title||''), y=t?t.slice(0,4):String(S.anno);return `${y}-${m[2].padStart(2,'0')}-${m[1].padStart(2,'0')}`}
  return parseData(v);
}
function sdScrivi(el,iso){
  const [y,m,d]=iso.split('-'), f=sdFormato(el);
  el.value=f==='iso'?iso:f==='gm'?`${d}/${m}`:f==='gma2'?`${d}/${m}/${y.slice(2)}`:`${d}/${m}/${y}`;
}

function sdApri(el){
  if(document.body.classList.contains('mob'))return; // sul telefono il selettore del sistema è più comodo
  const d=sdLeggi(el)||oggiISO();
  SD.el=el;SD.mese=d.slice(0,7);sdDisegna();
}
function sdChiudi(){if(SD.box)SD.box.remove();SD.box=null;SD.el=null}

function sdDisegna(){
  const el=SD.el;if(!el||!el.isConnected){sdChiudi();return}
  const sel=sdLeggi(el), oggi=oggiISO(), y=+SD.mese.slice(0,4), m=+SD.mese.slice(5,7);
  const primo=(new Date(y,m-1,1).getDay()+6)%7, nG=new Date(y,m,0).getDate(), fest=festivi(y), p2=n=>String(n).padStart(2,'0');
  let celle='';for(let i=0;i<primo;i++)celle+='<span></span>';
  for(let g=1;g<=nG;g++){const iso=`${y}-${p2(m)}-${p2(g)}`, dw=(primo+g-1)%7;
    celle+=`<button type="button" data-sd-g="${iso}" class="${iso===sel?'sel':''} ${iso===oggi?'oggi':''} ${dw>4||fest.has(iso)?'fe':''}" tabindex="-1">${g}</button>`}
  if(!SD.box){SD.box=document.createElement('div');SD.box.className='sd';SD.box.setAttribute('role','dialog');SD.box.setAttribute('aria-label','Scegli il giorno');document.body.appendChild(SD.box)}
  SD.box.innerHTML=`<header><button type="button" data-sd-m="-1" aria-label="Mese precedente" tabindex="-1">‹</button><b>${MESI[m-1][0].toUpperCase()+MESI[m-1].slice(1)} ${y}</b><button type="button" data-sd-m="1" aria-label="Mese successivo" tabindex="-1">›</button></header>
    <div class="sd-g">${['L','M','M','G','V','S','D'].map(x=>`<small>${x}</small>`).join('')}${celle}</div>
    <footer><button type="button" data-sd-g="${oggi}" tabindex="-1">Oggi</button><small>scrivi pure la data a mano</small></footer>`;
  // sotto il campo, oppure sopra se sotto non c'è posto; mai fuori dallo schermo
  const k=gzVis(), q=el.getBoundingClientRect(), bq=SD.box.getBoundingClientRect(), r={top:q.top/k,bottom:q.bottom/k,left:q.left/k}, b={width:bq.width/k,height:bq.height/k}, W=innerWidth/k, H=innerHeight/k; // 25/12: misure di disegno (griglia)
  let top=r.bottom+6;if(top+b.height>H-8)top=Math.max(8,r.top-6-b.height);
  SD.box.style.top=top+'px';SD.box.style.left=Math.max(8,Math.min(r.left,W-b.width-8))+'px';
}
function sdScegli(iso){
  const el=SD.el;if(!el)return;sdScrivi(el,iso);sdChiudi();
  el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));
}

document.addEventListener('focusin',e=>{const el=e.target;if(el.matches&&el.matches(SD_CAMPI)){if(SD.el!==el)sdApri(el)}else if(SD.box&&!SD.box.contains(el))sdChiudi()});
document.addEventListener('focusout',e=>{if(e.target===SD.el&&!(e.relatedTarget&&SD.box&&SD.box.contains(e.relatedTarget)))setTimeout(()=>{if(SD.el&&document.activeElement!==SD.el)sdChiudi()},0)});
// il clic sul calendario non deve togliere il fuoco al campo (la riga dei Movimenti si chiuderebbe)
document.addEventListener('pointerdown',e=>{if(SD.box&&SD.box.contains(e.target)){e.preventDefault();return}if(SD.box&&e.target!==SD.el)sdChiudi()},true);
document.addEventListener('click',e=>{
  if(SD.box&&SD.box.contains(e.target)){e.stopPropagation();
    const g=e.target.closest('[data-sd-g]');if(g){sdScegli(g.dataset.sdG);return}
    const mm=e.target.closest('[data-sd-m]');if(mm){const d=new Date(+SD.mese.slice(0,4),+SD.mese.slice(5,7)-1+(+mm.dataset.sdM),1);SD.mese=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');sdDisegna()}
    return}
  const el=e.target;if(!el.matches||!el.matches(SD_CAMPI)||document.body.classList.contains('mob'))return;
  if(el.type==='date')e.preventDefault(); // niente selettore del browser: lo stesso calendario ovunque
  if(!SD.box||SD.el!==el)sdApri(el)
},true);
// scrivendo a mano il calendario segue la data; Esc lo chiude; Alt+↓ lo riapre
document.addEventListener('input',e=>{if(e.target===SD.el&&SD.box){const d=sdLeggi(SD.el);if(d)SD.mese=d.slice(0,7);sdDisegna()}});
document.addEventListener('keydown',e=>{
  const el=e.target;if(!el.matches||!el.matches(SD_CAMPI))return;
  if(e.key==='Escape'&&SD.box){sdChiudi();e.stopPropagation()}
  else if(e.key==='ArrowDown'&&e.altKey){e.preventDefault();sdApri(el)}
  else if(e.key==='Enter'||e.key==='Tab')sdChiudi();
},true);
addEventListener('resize',()=>sdChiudi());
document.addEventListener('scroll',e=>{if(SD.box&&!SD.box.contains(e.target))sdChiudi()},true);
