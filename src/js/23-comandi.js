/* ===== Tavolozza dei comandi e scorciatoie da tastiera (revisione 18/12/2026) =====
   Ctrl+K / ⌘K o "/": cerca movimenti (testo o importo) e fatture, apre pagine e avvia azioni.
   N nuovo movimento · F nuova fattura · G poi lettera = vai alla voce · ← → periodo · ? elenco delle scorciatoie */
const CMD={q:'',i:0,voci:[]};
function cmdAzioni(){
  return [
    ['Nuovo movimento','N',()=>apriMovimento(null,'uscita')],
    ['Nuova fattura','F',()=>apriFattura(null)],
    ['Posso permettermelo?','',()=>apriPosso()],
    ['Da fare','',()=>apriDaFare()],
    ['Scarica backup','',()=>esporta()],
    ['Annulla l\'ultima modifica','Ctrl Z',()=>annulla()],
    ['Scorciatoie da tastiera','?',()=>apriScorciatoie()],
    ...SEZIONI.flatMap(z=>(z.schede?z.schede():[[z.pag[0],z.nome]]).map(([id,n])=>[(z.schede?z.nome+' · ':'Vai a ')+n,z.schede?'':'G '+TASTI_SEZ[z.id],()=>{UI.pagina=id;salvaUI();render();window.scrollTo(0,0)}])),
    ['Vai a Impostazioni','',()=>{UI.pagina='impostazioni';salvaUI();render()}]];
}
const cmdNorm=t=>String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function cmdCerca(q){
  const n=cmdNorm(q).trim(), V=[];
  const az=cmdAzioni().filter(([t])=>!n||cmdNorm(t).includes(n)).slice(0,n?6:8);
  az.forEach(([t,k,f])=>V.push({tipo:'Azioni',t,k,f}));
  if(n.length>=2){
    const imp=parseNum(q), conImp=!isNaN(imp)&&/\d/.test(q);
    const mov=S.movimenti.filter(m=>conImp?Math.abs(Math.abs(m.eur)-Math.abs(imp))<0.005||cmdNorm(m.det).includes(n):cmdNorm(m.det).includes(n)||cmdNorm(nomeCat(m.cat)).includes(n))
      .sort((a,b)=>b.data.localeCompare(a.data)).slice(0,8);
    mov.forEach(m=>V.push({tipo:'Movimenti',t:m.det||'(senza dettaglio)',s:`${dataIt(m.data)} · ${nomeCat(m.cat)||''} · ${nomeConto(m.conto)||''}`,v:(m.eur<0?'+\u00a0':'')+numIt(Math.abs(m.eur)),pos:m.eur<0,f:()=>apriMovimento(m)}));
    const fat=S.fatture.filter(f=>cmdNorm(f.rif).includes(n)||cmdNorm(f.tipo).includes(n)||(conImp&&Math.abs((+f.prest||0)-imp)<0.005)).sort((a,b)=>b.data.localeCompare(a.data)).slice(0,5);
    fat.forEach(f=>V.push({tipo:'Fatture',t:`${f.tipo||'Fattura'} ${f.rif?'· '+f.rif:''}`,s:`n. ${f.n||'–'} · ${dataIt(f.data)}`,v:numIt(+f.prest||0),f:()=>apriFattura(f)}));
  }
  return V;
}
function apriComandi(){
  let el=$('#comandi');if(!el){el=document.createElement('div');el.id='comandi';document.body.appendChild(el)}
  CMD.q='';CMD.i=0;
  el.innerHTML=`<div class="cm-velo" data-cm-chiudi></div><div class="cm" role="dialog" aria-label="Comandi"><div class="cm-campo"><svg viewBox="0 0 16 16"><circle cx="7" cy="7" r="4.5"/><path d="M10.5 10.5l4 4"/></svg><input id="cm-q" placeholder="Cerca un movimento, un importo, una fattura o un comando" autocomplete="off"><kbd>Esc</kbd></div><div class="cm-lista" id="cm-lista"></div><div class="cm-piede"><span>↑ ↓ scegli</span><span>↵ apri</span><span>Esc chiudi</span></div></div>`;
  const inp=$('#cm-q');inp.focus();cmdDisegna();
  inp.addEventListener('input',()=>{CMD.q=inp.value;CMD.i=0;cmdDisegna()});
}
function cmdDisegna(){
  CMD.voci=cmdCerca(CMD.q);const L=$('#cm-lista');if(!L)return;
  if(!CMD.voci.length){L.innerHTML='<div class="cm-vuoto">Nessun risultato. Prova con una parte della descrizione o con l\'importo (es. 97,00).</div>';return}
  let g='';L.innerHTML=CMD.voci.map((v,i)=>{const h=v.tipo!==g?`<div class="cm-gr">${(g=v.tipo)}</div>`:'';
    return h+`<button class="cm-v ${i===CMD.i?'on':''}" data-cm="${i}"><span class="cm-t">${esc(v.t)}${v.s?`<small>${esc(v.s)}</small>`:''}</span>${v.v?`<span class="cm-n ${v.pos?'pos':''}">${v.v}</span>`:''}${v.k?`<kbd>${v.k}</kbd>`:''}</button>`}).join('');
  const on=L.querySelector('.on');if(on)on.scrollIntoView({block:'nearest'});
}
function chiudiComandi(){const el=$('#comandi');if(el)el.innerHTML=''}
function cmdEsegui(i){const v=CMD.voci[i];if(!v)return;chiudiComandi();v.f()}
document.addEventListener('click',e=>{
  if(e.target.closest('[data-cm-chiudi]')){chiudiComandi();return}
  const b=e.target.closest('[data-cm]');if(b){cmdEsegui(+b.dataset.cm)}
});
function apriScorciatoie(){
  const r=(k,t)=>`<div class="sc-r"><span>${t}</span><span>${k.split(' ').map(x=>`<kbd>${x}</kbd>`).join(' ')}</span></div>`;
  $('#modale').innerHTML=`<div class="velo" data-act="chiudi-velo"><div class="finestra sc-fin" role="dialog" aria-modal="true"><button type="button" class="fin-x" data-act="chiudi" aria-label="Chiudi">✕</button><h2>Scorciatoie da tastiera</h2>
   ${r('Ctrl K','Cerca e comandi (anche /)')}${r('N','Nuovo movimento')}${r('F','Nuova fattura')}${r('← →','Periodo precedente / successivo')}
   ${SEZIONI.map(z=>r('G '+TASTI_SEZ[z.id],'Vai a '+z.nome)).join('')}${r('Ctrl Z','Annulla l\'ultima modifica')}${r('Esc','Chiudi finestre e selezione')}</div></div>`;
}
let cmdG=0;
document.addEventListener('keydown',e=>{
  const cm=$('#cm-q');
  if(cm&&document.activeElement===cm){
    if(e.key==='ArrowDown'){e.preventDefault();CMD.i=Math.min(CMD.voci.length-1,CMD.i+1);cmdDisegna();return}
    if(e.key==='ArrowUp'){e.preventDefault();CMD.i=Math.max(0,CMD.i-1);cmdDisegna();return}
    if(e.key==='Enter'){e.preventDefault();cmdEsegui(CMD.i);return}
    if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();chiudiComandi();return}
    return;
  }
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();apriComandi();return}
  if(document.body.classList.contains('mob'))return;
  const a=document.activeElement, inCampo=a&&(/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)||a.isContentEditable);
  if(inCampo||e.ctrlKey||e.metaKey||e.altKey||$('#modale').innerHTML)return;
  const k=e.key;
  if(cmdG&&Date.now()-cmdG<1500){cmdG=0;const z=Object.keys(TASTI_SEZ).find(id=>TASTI_SEZ[id]===k.toUpperCase());if(z){e.preventDefault();vaiSezione(z)}return}
  if(k==='g'||k==='G'){cmdG=Date.now();return}
  if(k==='/'){e.preventDefault();apriComandi();return}
  if(k==='n'||k==='N'){e.preventDefault();apriMovimento(null,UI.pagina==='cointestato'?'coi':'uscita');return}
  if(k==='f'||k==='F'){e.preventDefault();apriFattura(null);return}
  if(k==='?'){e.preventDefault();apriScorciatoie();return}
  if(k==='ArrowLeft'||k==='ArrowRight'){if(SEL.size)return;e.preventDefault();periodoPasso(k==='ArrowLeft'?-1:1);return}
});
