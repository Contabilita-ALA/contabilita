/* ====== Disegno ====== */
const NAV={st:[],i:-1};
const NAV_K=['pagina','mese','trim','annoConto'];
function navTraccia(){const k=JSON.stringify(NAV_K.map(x=>UI[x]??''));if(NAV.st[NAV.i]===k)return;NAV.st=NAV.st.slice(0,NAV.i+1);NAV.st.push(k);if(NAV.st.length>80)NAV.st.shift();NAV.i=NAV.st.length-1}
function navVai(d){const j=NAV.i+d;if(j<0||j>=NAV.st.length)return;NAV.i=j;JSON.parse(NAV.st[j]).forEach((v,n)=>UI[NAV_K[n]]=v);salvaUI();render();window.scrollTo(0,0)}
function render(){annoVisto=S.anno;navTraccia();try{aggiornaAutoFisc()}catch(e){}try{if(rinumeraFatture())salva()}catch(e){}document.querySelector('.app').classList.toggle('chiusa',!!UI.sideChiusa&&innerWidth>900);const cc=S.conti.find(c=>c.tipo==='cointestato');document.documentElement.style.setProperty('--coi',cc&&cc.colore||'#b8d8c4');renderSide();renderTop();renderAvviso();renderPagina();adattaLarghezza();misuraTesta();adattaTesti();piediConti();}
/* Testi che non ci stanno: prima si rimpicciolisce il carattere (fino al 78%), poi resta il "…" con il testo intero al passaggio del mouse */
function adattaTesti(root){
  const box=root||document.querySelector('#main'); if(!box) return;
  box.querySelectorAll('[data-fs0]').forEach(e=>{e.style.fontSize=e.dataset.fs0==='-'?'':e.dataset.fs0;delete e.dataset.fs0});
  const taglia=e=>e.scrollWidth>e.clientWidth;
  const cand=[...box.querySelectorAll('*')].filter(e=>{if(e.closest('tbody')||/^(INPUT|SELECT|OPTION|TEXTAREA|svg|path)$/i.test(e.tagName))return false;
    if(!e.textContent.trim())return false;const s=getComputedStyle(e);if(s.display==='none'||s.display==='contents')return false;
    return (s.textOverflow==='ellipsis'||s.overflowX==='hidden')&&s.whiteSpace!=='normal'&&taglia(e)});
  const foglie=cand.filter(e=>!cand.some(x=>x!==e&&e.contains(x)));
  for(const e of foglie){
    const tutti=[e,...e.querySelectorAll('*')].filter(x=>!/^(svg|path)$/i.test(x.tagName));
    const base=tutti.map(x=>parseFloat(getComputedStyle(x).fontSize));
    tutti.forEach(x=>{x.dataset.fs0=x.style.fontSize||'-'});
    for(let f=0.96;f>=0.78&&taglia(e);f-=0.03) tutti.forEach((x,i)=>x.style.fontSize=(base[i]*f).toFixed(2)+'px');
    if(taglia(e)&&!e.title) e.title=e.textContent.trim().replace(/\s+/g,' ');
  }
}
function anniDisponibili(){
  return [...new Set([S.anno,...Object.keys(S.impostazioni.saldiIniziali).map(Number),...S.movimenti.map(m=>annoDi(m.data)),...S.fatture.map(f=>annoDi(f.data))])].sort();
}
function mesiSide(){
  const o=new Date(), mo=o.getFullYear()===S.anno?o.getMonth()+1:0, inMov=UI.pagina==='movimenti';
  const fut=k=>S.anno>o.getFullYear()||(S.anno===o.getFullYear()&&k>mo);
  const ROM=['I','II','III','IV'], inTrim=UI.pagina==='trimestre';
  const btnMese=k=>`<button data-mese-side="${k}" class="${inMov&&+UI.mese===k?'on':''} ${k===mo?'oggi':''} ${fut(k)?'fut':''}" title="Movimenti di ${MESI[k-1]} ${S.anno}${k===mo?' (mese in corso)':''}">${MESI3[k-1][0].toUpperCase()+MESI3[k-1].slice(1)}</button>`;
  return `<div class="mesi-side"><div class="ms-tit">Mesi ${S.anno}</div><div class="ms-griglia">${[1,2,3,4].map(q=>[1,2,3].map(x=>btnMese((q-1)*3+x)).join('')+
'').join('')}</div>
    <button data-mese-side="0" class="ms-anno ${inMov&&!UI.mese?'on':''}" title="Tutti i movimenti del ${S.anno}"><b>${S.anno}</b><small>tutto l'anno</small></button></div>`;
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
const SIDE_GRUPPI=[['Generale',['home','calendario']],['Registri',['fatture','radames','cointestato']],['Analisi',['anno','trimestre','previsione']],['Fisco',['fiscale','annuario']],['Risparmi',['conti']]];
const SIDE_NOMI={trimestre:()=>'Trimestri '+S.anno,previsione:()=>'Previsione '+(S.anno+1),anno:()=>'Anno (totali)',impostazioni:()=>'Impostazioni'};
function voceSide(id){
  const p=PAGINE.find(x=>x[0]===id); if(!p)return '';
  const n=SIDE_NOMI[id]?SIDE_NOMI[id]():p[1];
  return `<a data-pag="${id}" class="${UI.pagina===id?'on':''}" title="${esc(p[1])}"><svg viewBox="0 0 24 24">${SIDE_ICO[id]||''}</svg><span>${esc(n)}</span>${PRONTE.has(id)?'':'<span class="presto">· in arrivo</span>'}</a>`+(id==='home'?mesiSide():'');
}
function renderSide(){
  const anni=anniDisponibili(), ultimo=anni[anni.length-1];
  const ver=`<span class="sd-ver">v${APP_VER} ${location.protocol==='file:'?'locale':'web'}</span>`;
  $('#side').innerHTML='<div class="logo">Contabilità</div><div class="sd-sotto">entrate, spese e tasse</div>'+
    `<label class="anno-sel"><span>Anno</span><select id="sel-anno">${anni.map(a=>`<option value="${a}" ${a===S.anno?'selected':''}>${a}</option>`).join('')}<option value="nuovo">+ Crea il ${ultimo+1}…</option></select></label>`+
    '<div class="sd-corpo">'+SIDE_GRUPPI.map(([g,ids])=>`<div class="sd-tit">${g}</div>`+ids.map(voceSide).join('')).join('')+'</div>'+
    `<div class="sd-fondo">${voceSide('impostazioni').replace('</span>','</span>'+ver)}</div>`;
}
function renderTop(){
  const d=new Date();
  $('#top').innerHTML=`<button class="btn chiaro piccolo menu-btn" data-act="menu" aria-label="Menu" title="${UI.sideChiusa?'Apri':'Chiudi'} la barra laterale">☰</button>
    <button class="btn chiaro piccolo ico-b" data-pag="home" title="Torna alla Home"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/></svg>Home</button>
    <span class="nav-b"><button class="btn chiaro piccolo" data-act="nav-indietro" title="Pagina precedente" ${NAV.i>0?'':'disabled'}>←</button><button class="btn chiaro piccolo" data-act="nav-avanti" title="Pagina successiva" ${NAV.i<NAV.st.length-1?'':'disabled'}>→</button></span>
    <button class="btn" data-act="nuova-spesa" title="Spesa, entrata (non da fattura), giroconto tra conti o voce del conto cointestato">+ Movimento</button>
    <button class="btn" data-act="nuova-fattura" title="Fattura: crea da sola l'incasso in Movimenti">+ Fattura</button>
    <button class="btn chiaro piccolo btn-posso" data-act="posso" title="Dimmi quanto costa e ti dico se ci sta nello stipendio di questo mese">Posso permettermelo?</button>
    ${(()=>{let n=0;try{n=datiDaFare().n}catch(e){}return `<button class="btn chiaro piccolo btn-dafare" data-act="dafare" title="Accantonamento sul Revolut, conto cointestato e deposito: tutto quello da aggiornare a mano">Da fare${n?`<i class="df-n">${n}</i>`:''}</button>`})()}
    <span class="spazio"></span>${(()=>{const A=d.getFullYear();return `<span class="an-filt top-base" title="Vale per tutte le pagine: su quale fatturato ${A} fare i conti (Inarcassa e tasse, accantonamento, Previsione, Conti e risparmi, Annuario)"><span class="tb-l">fatturato ${A}</span><button data-cr-base="eff" class="${pvBase()==='eff'?'on':''}" title="Solo le fatture ${A} già incassate">incassato <b>${euro(pvVaEff(A)).replace(/,\d\d$/,'')}</b></button><button data-cr-base="prev" class="${pvBase()==='prev'?'on':''}" title="Tutte le fatture ${A}, anche da incassare (o il volume previsto nel Riepilogo fiscale)">previsto <b>${euro(pvVaPrev(A)).replace(/,\d\d$/,'')}</b></button></span>`})()}
    <span class="oggi">${d.getDate()} ${MESI[d.getMonth()]} ${d.getFullYear()}</span>
    <span class="salvato" id="salvato"></span>`;
  renderSalvato();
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
function qdfDati(){
  const a=S.anno, o=new Date(), mOggi=o.getFullYear()===a?o.getMonth()+1:(o.getFullYear()>a?13:1);
  const conclusi=[];for(let k=1;k<mOggi&&k<=12;k++)conclusi.push(k);
  const rif=conclusi.length?conclusi:[1,2,3,4,5,6,7,8,9,10,11,12];
  const media=id=>{const x=speseUni(a,rif,id);return (x.pag+x.prv)/rif.length};
  const I=(S.impostazioni.qdf||{})[a]||{};
  const tetto=tettoMese(a,Math.min(12,Math.max(1,mOggi)));
  const cop=coppiaMedia(a), auto={fis:media('fisse'),var:tetto!=null?tetto+cop:media('variabili'),att:media('fiscali'),ris:(()=>{try{const s=obDati().servono;return s>0.5?Math.round(s):200}catch(e){return 200}})()};
  const v=k=>I[k]!=null&&I[k]!==''?+I[k]:auto[k];
  const perc=S.impostazioni.accantonamento[a]??0.25;
  const c=calcFattura({prest:1000,data:`${a}-06-30`}), kL=c.lordo/1000; // da prestazione a incasso lordo (bollo e 4%)
  const F=v('fis'),V=v('var'),A=v('att'),R=v('ris');
  const stip=F+V+R, nettoQ=stip*3, lordoQ=(nettoQ+A*3)/(1-perc), prestQ=lordoQ/kL;
  // trimestri dell'anno: incassato su Unicredit e netto
  const Q=[1,2,3,4].map(q=>{const T=trimB(a,q),oq=Math.ceil(Math.min(mOggi,12)/3);
    const fat=S.fatture.filter(f=>annoDi(f.data)===a&&Math.ceil(meseDi(f.data)/3)===q).map(f=>({f,c:calcFattura(f)}));
    const incF=T?T.d.mov.filter(x=>!x.giro&&daUni(x)&&bollaMov(x)==='entrate'&&x.ok).reduce((s,x)=>s-x.eur,0):0;
    const attese=T?T.d.mov.filter(x=>!x.giro&&daUni(x)&&bollaMov(x)==='entrate'&&!x.ok).reduce((s,x)=>s-x.eur,0):0;
    return {q,stato:a<o.getFullYear()||q<oq?'concluso':q===oq&&a===o.getFullYear()?'in corso':'da venire',inc:incF,attese,prest:fat.reduce((s,x)=>s+x.c.conBollo,0),nFat:fat.length,netto:T?T.netto:null}});
  const chiusi=Q.filter(x=>x.stato==='concluso'&&x.inc>0.5), incMedio=chiusi.length?chiusi.reduce((s,x)=>s+x.inc,0)/chiusi.length:null;
  const stipMedio=incMedio==null?null:(incMedio*(1-perc)-A*3)/3;
  return {a,F,V,A,R,auto,I,tetto,cop,perc,kL,stip,nettoQ,lordoQ,prestQ,Q,incMedio,stipMedio,rif};
}