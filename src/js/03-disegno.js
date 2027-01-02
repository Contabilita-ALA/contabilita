/* ====== Disegno ====== */
const NAV={st:[],i:-1};
const NAV_K=['pagina','mese','trim','annoConto'];
function navTraccia(){const k=JSON.stringify(NAV_K.map(x=>UI[x]??''));if(NAV.st[NAV.i]===k)return;NAV.st=NAV.st.slice(0,NAV.i+1);NAV.st.push(k);if(NAV.st.length>80)NAV.st.shift();NAV.i=NAV.st.length-1}
function navVai(d){const j=NAV.i+d;if(j<0||j>=NAV.st.length)return;NAV.i=j;JSON.parse(NAV.st[j]).forEach((v,n)=>UI[NAV_K[n]]=v);salvaUI();render();window.scrollTo(0,0)}
function render(){scalaGriglia();annoVisto=S.anno;navTraccia();try{aggiornaAutoFisc()}catch(e){}try{if(rinumeraFatture())salva()}catch(e){}document.querySelector('.app').classList.remove('chiusa');const cc=S.conti.find(c=>c.tipo==='cointestato');document.documentElement.style.setProperty('--coi',cc&&cc.colore||'#b8d8c4');chiudiGruppiEntrando();renderSide();renderTop();renderAvviso();renderPagina();adattaLarghezza();misuraTesta();adattaTesti();piediConti();if(UI.pagina==='anno'||(UI.pagina==='previsione'&&(UI.prevVista||'tabella')==='tabella'))requestAnimationFrame(()=>adattaGruppi(UI.pagina));}
/* Testi che non ci stanno: prima si rimpicciolisce appena il carattere (fino all’88%, mai sotto 9,5 px), poi resta il "…" con il testo intero al passaggio del mouse */
function adattaTesti(root){
  const box=root||document.querySelector('#main'); if(!box) return;
  box.querySelectorAll('[data-fs0]').forEach(e=>{e.style.fontSize=e.dataset.fs0==='-'?'':e.dataset.fs0;delete e.dataset.fs0});
  const taglia=e=>e.scrollWidth>e.clientWidth;
  if(box.closest('tbody,[data-no-adatta]'))return;
  // visita senza entrare nelle tabelle di dati, nei campi e nelle zone escluse (prima: controllo su ogni elemento, lento con molti movimenti)
  const cand=[],w=document.createTreeWalker(box,NodeFilter.SHOW_ELEMENT,{acceptNode:e=>e.tagName==='TBODY'||e.hasAttribute('data-no-adatta')||/^(INPUT|SELECT|OPTION|TEXTAREA|svg)$/i.test(e.tagName)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
  for(let e=w.nextNode();e;e=w.nextNode()){
    if(!taglia(e)||!e.textContent.trim())continue;const s=getComputedStyle(e);if(s.display==='none'||s.display==='contents')continue;
    if((s.textOverflow==='ellipsis'||s.overflowX==='hidden')&&s.whiteSpace!=='normal')cand.push(e)}
  const foglie=cand.filter(e=>!cand.some(x=>x!==e&&e.contains(x)));
  for(const e of foglie){
    const tutti=[e,...e.querySelectorAll('*')].filter(x=>!/^(svg|path)$/i.test(x.tagName));
    const base=tutti.map(x=>parseFloat(getComputedStyle(x).fontSize));
    tutti.forEach(x=>{x.dataset.fs0=x.style.fontSize||'-'});
    for(let f=0.97;f>=0.88&&taglia(e);f-=0.03) tutti.forEach((x,i)=>x.style.fontSize=Math.max(base[i]*f,Math.min(base[i],9.5)).toFixed(2)+'px'); // 18/12: mai sotto 9,5 px e al massimo −12%, per non avere grandezze diverse a caso
    if(taglia(e)&&!e.title) e.title=e.textContent.trim().replace(/\s+/g,' ');
  }
}
function anniDisponibili(){
  return [...new Set([S.anno,...Object.keys(S.impostazioni.saldiIniziali).map(Number),...S.movimenti.map(m=>annoDi(m.data)),...S.fatture.map(f=>annoDi(f.data))])].sort();
}
const APP_VER='4.0';
const SIDE_ICO={
 trimestre:'<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><path d="M7.75 5v14M12 5v14M16.25 5v14"/>',
 home:'<path d="M4 10.5 12 4l8 6.5V20h-5.5v-5.5h-5V20H4z"/>',
 calendario:'<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 9.5h16M8.5 3v4M15.5 3v4"/>',
 fatture:'<path d="M6.5 3.5h8l4 4V20.5h-12z"/><path d="M14.5 3.5v4h4M9.5 12h6M9.5 15.5h6"/>',
 radames:'<circle cx="12" cy="8" r="3.5"/><path d="M5 20.5c.8-3.8 3.6-5.5 7-5.5s6.2 1.7 7 5.5"/>',
 cointestato:'<circle cx="9" cy="8.5" r="3"/><circle cx="16.5" cy="9.5" r="2.5"/><path d="M3.5 19.5c.6-3.2 2.8-4.8 5.5-4.8s4.9 1.6 5.5 4.8M15 14.8c2.6-.2 4.6 1.2 5.3 4"/>',
 anno:'<path d="M4 20.5h16"/><path d="M7 17v-5M12 17V7M17 17v-8"/>',
 previsione:'<path d="M3.5 17.5l5.5-5.5 4 4 7.5-7.5"/><path d="M15.5 8.5h5v5"/>',
 fatturare:'<rect x="5" y="3.5" width="14" height="17" rx="2.5"/><path d="M8.5 7.5h7M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01"/>',
 fiscale:'<path d="M3.5 9.5 12 4.5l8.5 5"/><path d="M5.5 10v8M10 10v8M14 10v8M18.5 10v8M3.5 20.5h17"/>',
 annuario:'<path d="M5 5.5A2 2 0 0 1 7 3.5h12v14H7a2 2 0 0 0-2 2z"/><path d="M5 19.5a2 2 0 0 0 2 2h12v-4"/>',
 conti:'<path d="M4 7.5a2 2 0 0 1 2-2h11.5v3"/><rect x="4" y="8.5" width="16" height="11" rx="2.5"/><path d="M15.5 13.5h2"/>',
 obiettivi:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>',
 impostazioni:'<circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/>'};
/* ===== Struttura (revisione 18/12/2026): una voce per pagina nella barra laterale, periodo unico in alto ===== */
// Paolo 18/12: ogni pagina ha la sua voce nella barra laterale (niente schede in alto), i mesi sotto Movimenti
const SEZIONI=[
 {id:'home',nome:'Panoramica',ico:'home',pag:['home']},
 {id:'movimenti',nome:'Movimenti',ico:'movimenti',pag:['movimenti']},
 {id:'calendario',nome:'Calendario',ico:'calendario',pag:['calendario']},
 {id:'fatture',gruppo:'Registri',nome:'Fatture',ico:'fatture',pag:['fatture']},
 {id:'radames',nome:'Radames',ico:'radames',pag:['radames']},
 {id:'cointestato',nome:'Cointestato',ico:'cointestato',pag:['cointestato']},
 {id:'anno',gruppo:'Analisi',nome:'Anno',ico:'anno',pag:['anno']},
 {id:'trimestre',nome:'Trimestri',ico:'trimestre',pag:['trimestre']},
 {id:'previsione',nome:'Previsione',ico:'previsione',pag:['previsione'],nomeF:()=>'Previsione '+(S.anno+1)},
 {id:'fiscale',gruppo:'Fisco',nome:'Riepilogo fiscale',ico:'fiscale',pag:['fiscale','annuario']}, // Paolo 25/12: Annuario dentro il Riepilogo fiscale
 {id:'conti',gruppo:'Patrimonio',nome:'Conti e risparmi',ico:'conti',pag:['conti']}];
SIDE_ICO.movimenti='<path d="M4 6.5h16M4 12h16M4 17.5h10"/>';
const TASTI_SEZ={home:'P',movimenti:'M',calendario:'C',fatture:'F',radames:'D',cointestato:'O',anno:'A',trimestre:'T',previsione:'V',fiscale:'I',conti:'R'};
const sezioneDi=p=>SEZIONI.find(z=>z.pag.includes(p))||(p==='impostazioni'?{id:'impostazioni',nome:'Impostazioni',pag:['impostazioni']}:SEZIONI[0]);
function vaiSezione(id){const z=SEZIONI.find(x=>x.id===id);if(!z)return;const ult=(UI.ultimaScheda||{})[id];UI.pagina=z.pag.includes(ult)?ult:z.pag[0];salvaUI();$('#side').classList.remove('aperto');render();window.scrollTo(0,0)}
const svgSide=id=>`<svg viewBox="0 0 24 24">${SIDE_ICO[id]||''}</svg>`;
function mesiBarra(){ // i 12 mesi sotto Movimenti: un clic apre i movimenti del mese
  const o=new Date(), mo=o.getFullYear()===S.anno?o.getMonth()+1:0, inMov=UI.pagina==='movimenti', fut=k=>S.anno>o.getFullYear()||(S.anno===o.getFullYear()&&k>mo);
  return `<div class="bl-mesi">${MESI3.map((n,i)=>{const k=i+1;return `<button data-mese-side="${k}" class="${inMov&&+UI.mese===k?'on':''}${k===mo?' oggi':''}${fut(k)?' fut':''}" title="Movimenti di ${MESI[i].toLowerCase()} ${S.anno}">${n}</button>`}).join('')}<button data-mese-side="0" class="bl-anno ${inMov&&!UI.mese?'on':''}" title="Tutti i movimenti del ${S.anno}">tutto il ${S.anno}</button></div>`;
}
function renderSide(){
  const att=sezioneDi(UI.pagina).id;
  const voce=z=>`<a data-sez="${z.id}" class="bl-v ${att===z.id?'on':''}">${svgSide(z.ico)}<span>${esc(z.nomeF?z.nomeF():z.nome)}</span><kbd title="G poi ${TASTI_SEZ[z.id]}">${TASTI_SEZ[z.id]}</kbd></a>`+(z.id==='movimenti'?mesiBarra():'');
  $('#side').className='bl';
  // Paolo 2/1/2027: niente fascia in alto; l'anno (e incassato/previsto nelle analisi) stanno nella barra laterale
  const A=new Date().getFullYear(), analisi=['anno','trimestre','previsione','fiscale','annuario','conti'].includes(UI.pagina);
  const anno=`<div class="bl-anno"><button data-act="anno-prec" title="Anno precedente">‹</button><b>${S.anno}</b><button data-act="anno-succ" title="Anno successivo">›</button></div>`
    +(analisi?`<div class="bl-base" title="Su quale fatturato ${A} fare i conti"><button data-cr-base="eff" class="${pvBase()==='eff'?'on':''}">incassato</button><button data-cr-base="prev" class="${pvBase()==='prev'?'on':''}">previsto</button></div>`:'');
  $('#side').innerHTML=`<div class="bl-marchio">Contabilità</div>${anno}
   <div class="bl-corpo">${SEZIONI.map(z=>(z.gruppo?`<div class="bl-gr">${z.gruppo}</div>`:'')+voce(z)).join('')}</div>
   <div class="bl-fondo"><a data-pag="impostazioni" class="bl-v ${UI.pagina==='impostazioni'?'on':''}">${svgSide('impostazioni')}<span>Impostazioni</span></a>
   <div class="bl-stato"><span id="salvato"></span><span class="bl-ver">v${APP_VER} ${location.protocol==='file:'?'locale':'web'}</span></div></div>`;
}
/* periodo: in Movimenti e Calendario il mese, altrove l'anno */
function periodoTesto(){
  const p=UI.pagina, cap=t=>t[0].toUpperCase()+t.slice(1);
  if(p==='calendario'&&UI.calM){const [a,m]=UI.calM.split('-').map(Number);return cap(MESI[m-1])+' '+a}
  if(p==='movimenti'){const v=String(UI.mese||'');if(/^q\d/.test(v))return ROMANI[+v[1]-1]+' trimestre '+S.anno;if(+v)return cap(MESI[+v-1])+' '+S.anno;return 'Tutto il '+S.anno}
  return String(S.anno);
}
function periodoPasso(d){
  const p=UI.pagina, anni=anniDisponibili();
  const cambiaAnno=a=>{if(!anni.includes(a)){if(a>anni[anni.length-1])apriNuovoAnno(a);return false}S.anno=a;HM=null;salva();return true};
  if(p==='calendario'&&UI.calM){let [a,m]=UI.calM.split('-').map(Number);m+=d;if(m<1){m=12;a--}if(m>12){m=1;a++}UI.calM=a+'-'+String(m).padStart(2,'0');salvaUI();render();return}
  if(p==='movimenti'&&+UI.mese&&!/^q/.test(String(UI.mese))){let m=+UI.mese+d,a=S.anno;if(m<1){m=12;a--}if(m>12){m=1;a++}if(a!==S.anno&&!cambiaAnno(a))return;UI.mese=String(m);salvaUI();render();return}
  if(p==='movimenti'&&/^q/.test(String(UI.mese))){let q=+String(UI.mese)[1]+d;if(q<1||q>4)return;UI.mese='q'+q;salvaUI();render();return}
  if(cambiaAnno(S.anno+d)){render();toast('Stai lavorando sul '+S.anno)}
}
function renderTop(){
  const p=UI.pagina, z=sezioneDi(p), sch=z.schede?z.schede():null, A=new Date().getFullYear();
  const schede=sch?`<span class="ba-seg">${sch.map(([id,n])=>`<button data-pag="${id}" class="${p===id?'on':''}">${esc(n)}</button>`).join('')}</span>`:'';
  const mov=p==='movimenti', meseMov=mov&&String(UI.mese||'');
  const per=`<span class="ba-per ${p==='movimenti'||p==='calendario'?'ba-mese':''}"><button data-act="per-prec" title="Periodo precedente (←)">‹</button><b>${periodoTesto()}</b><button data-act="per-succ" title="Periodo successivo (→)">›</button></span>`
    +(mov?`<span class="ba-seg"><button data-act="per-mese" class="${meseMov&&!/^q/.test(meseMov)?'on':''}">Mese</button><button data-act="per-anno" class="${!meseMov?'on':''}">Anno</button></span>`:'');
  const analisi=['anno','trimestre','previsione','fiscale','annuario','conti'].includes(p);
  const base=analisi?`<span class="ba-seg ba-base" title="Su quale fatturato ${A} fare i conti (accantonamento, Previsione, Conti e risparmi, Annuario)"><button data-cr-base="eff" class="${pvBase()==='eff'?'on':''}">incassato<em> ${euro(pvVaEff(A)).replace(/,\d\d$/,'')}</em></button><button data-cr-base="prev" class="${pvBase()==='prev'?'on':''}">previsto<em> ${euro(pvVaPrev(A)).replace(/,\d\d$/,'')}</em></button></span>`:'';
  // Paolo 2/1/2027: tolta la fascia in alto (menu, periodo, Da fare, Fattura, + Movimento); il cerca sta nella riga del titolo
  $('#top').className='ba-via';$('#top').innerHTML='';
  cercaNelTitolo();
  renderSalvato();
}
function cercaNelTitolo(){
  const main=$('#main');if(!main||document.body.classList.contains('mob'))return;
  if(!cercaNelTitolo.oss){cercaNelTitolo.oss=new MutationObserver(()=>cercaNelTitolo());cercaNelTitolo.oss.observe(main,{childList:true})}
  const h=main.querySelector('h1');if(!h)return;const riga=h.classList.contains('tit-mov')?h:h.parentElement;
  if(riga.querySelector(':scope>#cerca-t'))return;const vecchio=$('#cerca-t');if(vecchio)vecchio.remove();
  const c=document.createElement('button');c.id='cerca-t';c.type='button';c.className='ba-cerca cerca-t';c.dataset.act='comandi';c.title='Cerca movimenti e fatture, apri pagine, avvia azioni';
  c.innerHTML=`<svg viewBox="0 0 16 16"><circle cx="7" cy="7" r="4.5"/><path d="M10.5 10.5l4 4"/></svg><span>Cerca</span><kbd>${/Mac/.test(navigator.platform)?'⌘':'Ctrl'} K</kbd>`;
  riga.classList.add('con-cerca');riga.appendChild(c);
  // riga del titolo già piena (es. Radames): resta solo la lente
  const a=()=>{c.classList.remove('stretto');if(Math.abs(c.getBoundingClientRect().top+c.offsetHeight/2-(h.getBoundingClientRect().top+h.offsetHeight/2))>12)c.classList.add('stretto')};a();requestAnimationFrame(a);
}
function renderSalvato(){
  const el=$('#salvato');if(!el)return;
  if(!salvataggioOk){el.innerHTML='<span class="neg">⚠ non salvato: fai un backup</span>';return}
  el.textContent=ultimoSalvataggio?'✓ salvato alle '+ultimoSalvataggio.toTimeString().slice(0,5):'✓ salvato';
}
function renderAvviso(){
  const ub=S.impostazioni.ultimoBackup;
  const giorni=ub?Math.floor((Date.now()-new Date(ub))/864e5):null;
  if(window.SYNC&&window.SYNC.user){$('#avviso').innerHTML=(!S.impostazioni.backupDrive&&(giorni===null||giorni>=30))?`<div class="avviso-backup">💾 <span>I dati sono salvati online. Ogni mese conviene comunque scaricare una copia di sicurezza${giorni===null?'':` (l'ultima è di ${giorni} giorni fa)`}.</span><button class="btn piccolo" data-act="esporta">Scarica backup</button></div>`:'';return}
  $('#avviso').innerHTML=(giorni===null||giorni>=7)?`<div class="avviso-backup">💾 <span>${giorni===null?'Non hai ancora fatto un backup.':`Ultimo backup ${giorni} giorni fa.`} I dati stanno solo in questo browser.</span><button class="btn piccolo" data-act="esporta">Scarica backup</button></div>`:'';
}
/* ===== Trimestre (Paolo 13/11): a sinistra il bilancio, a destra le cose da fare ===== */
function trimB(a,q){ // numeri di un trimestre, solo movimenti di Unicredit (si vive con Unicredit)
  if(q<1){a--;q=4}
  const d=datiTrim(a,q); if(!d||d.a!==a||d.q!==q) return null;
  const su=(f,m)=>d.mov.filter(x=>!x.giro&&daUni(x)&&(m==null||meseDi(x.data)===m)&&f(bollaMov(x),x)).reduce((s,x)=>s+x.eur,0);
  const r={a,q,d,su,nome:ROMANI[q-1]+' trim'+(a!==S.anno?' '+a:''),inc:-su(b=>b==='entrate'),att:su(b=>b==='fiscali'),
    netto:nettoTrim(a,q),stip:nettoTrim(a,q-1),fis:su(b=>b==='fisse'),vari:su(b=>b==='variabili')};
  r.agg=aggiuntiUni(a,d.mesi); r.avanzo=r.stip==null?null:r.stip+r.agg-r.fis-r.vari; // Paolo 16/12: + giroconti arrivati su Unicredit dagli altri conti
  return r;
}
/* ===== Quanto devo fatturare (Paolo 13/11/2026) =====
   Il netto di un trimestre (incassato su Unicredit − accantonamento − spese per l'attività) è lo stipendio del trimestre dopo.
   Qui si parte dal contrario: quanto ti serve al mese → quanto devi incassare (e fatturare) a trimestre. */
