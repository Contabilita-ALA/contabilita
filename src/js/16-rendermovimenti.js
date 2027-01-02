function renderMovimenti(){
  const anni=[...new Set(S.movimenti.map(m=>annoDi(m.data)).concat([S.anno]))].sort();
  const catOpts=`<optgroup label="Riepiloghi della Home">${BOLLE.map(b=>`<option value="b:${b.id}">● ${esc(b.nome)}</option>`).join('')}</optgroup>`+S.gruppi.map(g=>`<option value="g:${g.id}">▸ ${esc(g.nome)} (gruppo)</option>`+S.categorie.filter(c=>c.gruppo===g.id).map(c=>`<option value="${esc(c.id)}">&nbsp;&nbsp;${esc(c.nome)}</option>`).join('')).join('')
    +`<option value="coi:">▸ Cointestato (conto)</option>`+catCoi().map(c=>`<option value="coi:${esc(c)}">&nbsp;&nbsp;${esc(c.toLowerCase())}</option>`).join('');
  $('#main').innerHTML=`
  <h1 class="tit-mov" id="mov-tit">Movimenti <span class="tit-per"><button data-act="per-prec" title="Periodo precedente">‹</button><span class="tit-periodo">${nomePeriodo(UI.mese)}</span><button data-act="per-succ" title="Periodo successivo">›</button></span></h1>
  <div class="mov-col"><aside class="mov-lato" id="conti"></aside><div class="mov-dx">
  <div class="mov-testa" id="mov-testa">
  <div class="filtri">
    <select id="f-mese"><option value="">Tutti i mesi</option>${MESI.map((n,i)=>`<option value="${i+1}">${n}</option>`).join('')}<optgroup label="Trimestri">${ROMANI.map((r,i)=>`<option value="q${i+1}">${r} trimestre</option>`).join('')}</optgroup></select>
    <select id="f-cat"><option value="">Tutte le categorie</option>${catOpts}</select>
    <select id="f-conto"><option value="">Tutti i conti</option>${contiMov().map(c=>`<option value="${c.id}">${esc(c.nome)}</option>`).join('')}<option value="${idCoi()}">Cointestato</option></select>
    <select id="f-stato"><option value="">Pagati e previsti</option><option value="ok">Solo pagati / incassati</option><option value="no">Solo previsti</option></select>
    <select id="f-nota"><option value="">Tutte le note</option>${noteNomi().map(n=>`<option>${esc(n)}</option>`).join('')}</select>
    <input type="search" id="f-q" placeholder="Cerca…" title="Cerca nel dettaglio, nella categoria o nell'importo" value="${esc(UI.q)}">
    <button class="btn chiaro piccolo" data-act="pulisci" title="Togli tutti i filtri">✕ Pulisci</button>
  </div>${rigaNuova()}</div>
  <div class="tabwrap mov-tab"><table class="mov"><thead><tr>
    ${thOrd('data','Mese')}${thOrd('data','Data')}${thOrd('det','Dettaglio')}${thOrd('ok',SVG_OK,'th-ico','Pagato / incassato oppure previsto')}${thOrd('eur','€','num')}${thOrd('cat','Categoria')}${thOrd('conto','Conto')}${thOrd('nota','Note')}${thOrd('rip',SVG_RIP,'th-ico','Si ripete ogni anno')}<th></th>
  </tr></thead><tbody id="tb"></tbody></table></div>
  <!-- Paolo 2/1/2027: tolti legenda e totali sotto la tabella (i numeri sono nella colonna a sinistra) -->
  </div></div>
  `;
  $('#f-mese').value=UI.mese;$('#f-cat').value=UI.cat;$('#f-conto').value=UI.conto;$('#f-stato').value=UI.stato;$('#f-nota').value=UI.nota;
  renderTabella();renderConti();renderMesi();preparaNuova();misuraTesta();
}
/* Schermo stretto: invece di scorrere di lato, la parte troppo larga si rimpicciolisce (carattere compreso) */
function adattaLarghezza(){
  const main=document.querySelector('#main');if(!main)return;_adFatto=main.firstElementChild;
  main.querySelectorAll('[data-zoom]').forEach(e=>{e.style.zoom='';e.style.removeProperty('--mz');delete e.dataset.zoom});
  const lim=()=>document.documentElement.clientWidth;
  for(let giro=0;giro<12;giro++){
    if(document.documentElement.scrollWidth<=lim()+1)break;
    const L=lim()*gzVis();let fatto=false; // 25/12: le misure sullo schermo sono già rimpicciolite dalla griglia
    for(const c of main.children){
      if(c.hasAttribute('data-no-adatta'))continue;
      const fuori=[...c.querySelectorAll('*'),c].filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.right>L+1});
      if(!fuori.length)continue;
      const left=c.getBoundingClientRect().left,dx=Math.max(...fuori.map(e=>e.getBoundingClientRect().right))-left;
      const z0=+c.dataset.zoom||1,z=Math.max(0.6,Math.floor(Math.min(z0*(L-left-2)/dx,giro?z0-0.03:1)*1000)/1000);if(z>=z0)continue;
      c.style.zoom=z;c.style.setProperty('--mz',z);c.dataset.zoom=z;fatto=true}
    if(!fatto)break;
  }
  if(innerWidth<=900)return;
  const taglia=e=>e.scrollWidth>e.clientWidth;
  // testi ancora tagliati fuori dalle tabelle di dati (nella tabella dei movimenti il dettaglio lungo si accorcia con i puntini: voluto)
  const tagliati=c=>{adattaTesti(c);let n=0;const w=document.createTreeWalker(c,NodeFilter.SHOW_ELEMENT,{acceptNode:e=>e.id==='tb'||/^(INPUT|SELECT|OPTION|TEXTAREA|svg)$/i.test(e.tagName)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
    for(let e=w.nextNode();e;e=w.nextNode()){if(!taglia(e)||!e.offsetParent||!e.textContent.trim())continue;const s=getComputedStyle(e);if((s.textOverflow==='ellipsis'||s.overflowX==='hidden')&&s.whiteSpace!=='normal')n++}return n};
  for(const c of main.children){
    if(c.hasAttribute('data-no-adatta'))continue;
    let n=tagliati(c);if(!n)continue;
    let z=+c.dataset.zoom||1,best=[n,z];
    while(n&&z>0.7){z=Math.round((z-0.03)*1000)/1000;c.style.zoom=z;c.style.setProperty('--mz',z);n=tagliati(c);if(n<best[0])best=[n,z]}
    z=best[1];if(z<1){c.style.zoom=z;c.style.setProperty('--mz',z);c.dataset.zoom=z}else{c.style.zoom='';c.style.removeProperty('--mz')}
    adattaTesti(c);
  }
}
let _adLarg,_adFatto=null;new MutationObserver(()=>{const m=document.querySelector('#main');if(m&&m.firstElementChild===_adFatto)return;cancelAnimationFrame(_adLarg);_adLarg=requestAnimationFrame(()=>{adattaLarghezza();misuraTesta()})}).observe(document.querySelector('#main')||document.body,{childList:true});
addEventListener('resize',()=>{cancelAnimationFrame(_adLarg);_adLarg=requestAnimationFrame(()=>{adattaLarghezza();misuraTesta()})});
function misuraTesta(){
  const r=document.documentElement.style, top=$('#top'), te=$('#mov-testa');
  if(top) r.setProperty('--top-h',top.offsetHeight+'px');
  const av=$('#avviso');if(av) r.setProperty('--avviso-h',av.offsetHeight+'px');
  if(te) r.setProperty('--testa-h',te.getBoundingClientRect().height+'px');
  const ti=$('#mov-tit');if(ti) r.setProperty('--tit-h',ti.getBoundingClientRect().height+'px');
  // Paolo 30/12: Movimenti a misura di schermo; la colonna dei conti si rimpicciolisce per starci tutta, scorre solo la lista
  const col=$('.mov-col');if(col){const g=typeof gzVis==='function'?gzVis()||1:1,y=(col.getBoundingClientRect().top+scrollY)/g;let H=Math.max(380,innerHeight/g-y-16);
    col.style.setProperty('--col-h',H+'px');const ex=(document.documentElement.scrollHeight-innerHeight)/g;if(ex>0.5){H=Math.max(380,H-ex-1);col.style.setProperty('--col-h',H+'px')}const im=$('.mov-lato>.info-mese');
    if(im){im.style.zoom=1;im.style.minHeight='0';im.querySelectorAll('.mc-r,.mc-sr,.mc-so,.mc-se,.mc-pt,.mc-cr').forEach(e=>{e.style.paddingTop=e.style.paddingBottom=''});const h=im.getBoundingClientRect().height/g;im.style.zoom=h>H-2?Math.max(0.6,(H-2)/h).toFixed(3):1;const hz=im.getBoundingClientRect().height/g;if(hz>H)im.style.zoom=(im.style.zoom*H/hz*0.995).toFixed(3);
      // Paolo 2/1/2027: lo spazio libero si divide tra le righe di tutti i riquadri, poi la colonna arriva fino in fondo come la tabella
      const zz=+im.style.zoom||1,rr=[...im.querySelectorAll('.mc-r,.mc-sr,.mc-so,.mc-se,.mc-pt,.mc-cr')],lib=(H-im.getBoundingClientRect().height/g)/zz-1;
      if(lib>2&&rr.length){const ex=Math.min(lib/rr.length,30)/2;rr.forEach(e=>{const cs=getComputedStyle(e);e.style.paddingTop=(parseFloat(cs.paddingTop)+ex)+'px';e.style.paddingBottom=(parseFloat(cs.paddingBottom)+ex)+'px'})}
      im.style.minHeight=(H/zz)+'px'}}
}
let tRes;window.addEventListener('resize',()=>{misuraTesta();clearTimeout(tRes);tRes=setTimeout(()=>{if(UI.pagina==='trimestre')renderTrimestri();if(UI.pagina==='home')renderHome();adattaTesti();piediConti()},150)});
if(document.fonts)document.fonts.ready.then(()=>{misuraTesta();if(UI.pagina==='trimestre')renderTrimestri();if(UI.pagina==='home')renderHome();adattaTesti();piediConti()});
/* Selezione di più righe: somma come nei fogli di calcolo */
const SEL=new Set(); let ultimoSel=null;
const chiaveRiga=tr=>tr.dataset.id?+tr.dataset.id:'c'+tr.dataset.coiId;
function idsVisibili(){return [...document.querySelectorAll('#tb tr[data-id],#tb tr[data-coi-id]')].map(chiaveRiga)}
function aggiornaSel(){
  const vis=new Set(idsVisibili()), mov=S.movimenti.filter(m=>SEL.has(m.id)&&vis.has(m.id)).concat(S.cointestato.filter(c=>SEL.has('c'+c.id)&&vis.has('c'+c.id)).map(c=>({eur:r2((+c.add||0)-(+c.acc||0))})));
  document.querySelectorAll('#tb tr[data-id],#tb tr[data-coi-id]').forEach(tr=>tr.classList.toggle('sel',SEL.has(chiaveRiga(tr))));
  let box=$('#selbox'); if(!mov.length){if(box)box.parentNode.removeChild(box);return}
  if(!box){box=document.createElement('div');box.id='selbox';document.body.appendChild(box)}
  const somma=mov.reduce((s,m)=>s+m.eur,0), usc=mov.filter(m=>m.eur>0&&!m.giro).reduce((s,m)=>s+m.eur,0), ent=-mov.filter(m=>m.eur<0&&!m.giro).reduce((s,m)=>s+m.eur,0), gir=mov.filter(m=>m.giro).reduce((s,m)=>s+m.eur,0);
  const parti=[usc>0.005?`uscite <b>${euro(usc)}</b>`:'',ent>0.005?`entrate <b class="pos">${euro(ent)}</b>`:'',gir>0.005?`giroconti <b>${euro(gir)}</b>`:''].filter(Boolean);
  box.innerHTML=`<span class="sb-n">${mov.length} ${mov.length===1?'movimento':'movimenti'}</span><span class="sb-s">Somma <b>${numIt(somma)}</b></span>${parti.length>1||ent>0.005?`<span class="sb-d">${parti.join(' · ')}</span>`:''}${mov.length>1?`<span class="sb-d">media <b>${numIt(somma/mov.length)}</b></span>`:''}<button class="sb-x" data-act="sel-via" title="Togli la selezione (Esc)">✕</button>`;
}
function selezionaRiga(id,ev){
  if(ev.shiftKey&&ultimoSel!=null){const v=idsVisibili(),i=v.indexOf(ultimoSel),j=v.indexOf(id);if(i>=0&&j>=0){const [x,y]=i<j?[i,j]:[j,i];v.slice(x,y+1).forEach(k=>SEL.add(k))}}
  else if(SEL.has(id))SEL.delete(id); else SEL.add(id);
  ultimoSel=id; aggiornaSel();
}
const idCoi=()=>(S.conti.find(c=>c.tipo==='cointestato')||{id:'COINTESTATO'}).id;
const catCoi=()=>{const v={};S.cointestato.forEach(c=>{const k=String(c.cat||'').trim().toUpperCase();if(k&&!v[k])v[k]=1});return Object.keys(v).sort()};
function righeCoi(){ // movimenti del conto cointestato mostrati nella lista, fuori dai totali
  const sCoi=UI.conto===idCoi(), cC=UI.cat.startsWith('coi:');
  if((UI.cat&&!cC)||(UI.conto&&!sCoi))return [];
  const q=UI.q.trim().toLowerCase(), kc=cC?UI.cat.slice(4):'';
  return S.cointestato.filter(c=>annoDi(c.data)===S.anno&&(!UI.mese||mesiSel(UI.mese).includes(meseDi(c.data)))&&(!kc||String(c.cat||'').trim().toUpperCase()===kc))
    .map(vistaCoi)
    .filter(r=>(!UI.stato||(UI.stato==='ok'?r.ok:!r.ok))&&(!UI.nota||r.nota===UI.nota)&&(!q||(r.det+' '+r.cat+' cointestato '+r.nota+' '+numIt(Math.abs(r.eur))).toLowerCase().includes(q)));
}
function vistaCoi(c){return {coi:c,id:'c'+c.id,data:c.data,det:String(c.ogg||c.cat||''),eur:r2((+c.add||0)-(+c.acc||0)),cat:String(c.cat||'').trim().toUpperCase(),conto:idCoi(),ok:okCoi(c),nota:c.nota||'',rip:!!c.rip}}
function rigaCoiEdit(r,ON,OCC){
  const c=r.coi, nt=notaDi(r.nota), sig=esc((S.conti.find(k=>k.id===idCoi())||{}).sigla||'COINTESTATO');
  return `<tr data-coi-id="${c.id}" class="coi-r ${r.ok?'':'prev'} ${nt&&nt.evidenzia?'div':''} ${SEL.has('c'+c.id)?'sel':''}" ${nt&&nt.evidenzia?`style="--riga:${nt.colore};--riga-forte:${scurisci(nt.colore,.3)}"`:''}>
    <td class="c-mese" data-sel-riga title="Clicca per selezionare e vedere la somma (Maiusc+clic per un intervallo, oppure Ctrl+clic su qualsiasi punto della riga)"><i class="sel-q"></i>${MESI3[meseDi(r.data)-1]}</td>
    <td style="width:104px"><input class="ed" data-cf="data" value="${dataIt(r.data)}" placeholder="gg/mm/aaaa"></td>
    <td style="min-width:200px"><input class="ed" data-cf="det" value="${esc(r.det)}"></td>
    <td class="c-chk"><button class="tg tg-ok ${r.ok?'on':''}" data-coi-ok="${c.id}" title="${r.ok?'Fatta · clicca per segnarla come prevista':'Prevista · clicca quando è fatta'}">${r.ok?SVG_OK:SVG_PREV}</button></td>
    <td style="width:112px"><input class="ed num ${r.eur<0?'entrata':''}" data-cf="eur" value="${numIt(r.eur).replace('−','-')}" inputmode="decimal" title="Positivo = esce dal cointestato, negativo = entra"></td>
    <td class="c-cat" style="--g:var(--coi)"><select data-cf="cat">${sel(OCC,r.cat)}</select></td>
    <td><select class="sel-coi" data-cf="conto" title="Il cointestato resta fuori dai totali di questa pagina">${opzioniConto()}<option value="${idCoi()}" selected>${sig}</option></select></td>
    <td class="c-nota" style="width:140px${nt?';--g:'+nt.colore:''}"><select data-cf="nota">${sel(ON,r.nota)}</select></td>
    <td class="c-chk"><button class="tg tg-rip ${r.rip?'on':''}" data-coi-rip="${c.id}" title="${r.rip?'Si ripete: è ricopiata come prevista nell\'anno dopo':'Non si ripete · clicca se torna ogni anno'}" aria-pressed="${!!r.rip}">${SVG_RIP}</button></td>
    <td class="c-act"><button data-coi-mod="${c.id}" title="Apri nella finestra">✎</button><button data-coi-del="${c.id}" title="Elimina (si può annullare)">✕</button></td></tr>`;
}
/* Paolo 1/12: uno "stacco" tra un gruppo e l'altro secondo l'ordine scelto (giorno, categoria, conto/carta, nota…), come sul telefono */
const GIORNI_SETT=['domenica','lunedì','martedì','mercoledì','giovedì','venerdì','sabato'];
function gruppoStacco(m){
  const c=(UI.ord||{c:'data'}).c;
  if(c==='data'){const d=new Date(+m.data.slice(0,4),+m.data.slice(5,7)-1,+m.data.slice(8,10));
    return {k:m.data,t:(m.data===oggiISO()?'oggi · ':'')+GIORNI_SETT[d.getDay()]+' '+d.getDate()+' '+MESI[d.getMonth()].toLowerCase()}}
  if(c==='cat'){if(m.giro)return {k:'~giro',t:'Giroconti',col:'var(--grigino)'};
    if(m.coi)return {k:'coi:'+m.cat,t:(m.cat||'senza categoria').toLowerCase()+' · cointestato',col:'var(--coi)'};
    return {k:m.cat||'',t:m.cat?nomeCat(m.cat):'Senza categoria',col:coloreCat(m.cat)||'var(--grigino)'}}
  if(c==='conto'){const k=S.conti.find(x=>x.id===m.conto)||{};return {k:m.conto,t:k.nome||m.conto||'Senza conto',col:k.colore||'var(--grigino)'}}
  if(c==='ok')return {k:m.ok?1:0,t:m.ok?'Pagati e incassati':'Previsti'};
  if(c==='nota'){const n=notaDi(m.nota);return {k:m.nota||'',t:m.nota||'Senza nota',col:n?n.colore:''}}
  if(c==='rip')return {k:m.rip?1:0,t:m.rip?"Si ripetono l'anno dopo":'Una volta sola'};
  return null; // dettaglio e importo: nessuno stacco
}
function conStacchi(righe,fRiga){
  const G=[];let cur=null;
  for(const m of righe){const g=gruppoStacco(m);if(!g){G.push({r:[m]});continue}
    if(!cur||cur.k!==g.k){cur={...g,r:[]};G.push(cur)}cur.r.push(m)}
  if(G.length<2||!G[0].t)return righe.map(fRiga).join('');
  return G.map((g,i)=>{const sp=g.r.filter(m=>!m.giro&&m.eur>0).reduce((s,m)=>s+m.eur,0), en=-g.r.filter(m=>!m.giro&&m.eur<0).reduce((s,m)=>s+m.eur,0);
    const tot=[sp>0.005?`<b>${euro(sp)}</b> uscite`:'',en>0.005?`<b class="pos">${euro(en)}</b> entrate`:''].filter(Boolean).join(' · ');
    return `<tr class="mov-gr${i?'':' primo'}"><td colspan="10"><span class="mg-t"${g.col?` style="--b:${g.col}"`:''}>${g.col?'<i></i>':''}${esc(g.t)}</span><span class="mg-n">${tot||''}</span></td></tr>`+g.r.map(fRiga).join('')}).join('');
}