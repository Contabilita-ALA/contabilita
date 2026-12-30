/* ---- Movimenti: righe in lettura, una sola riga in modifica, inserimento rapido ----
   Le righe si leggono come un estratto conto (testo, importi allineati, colore della categoria
   in un quadratino). Un clic su una cella apre in modifica solo quella riga, con gli stessi campi
   di prima (rigaMovEdit): stesse regole di salvataggio, stesso Annulla. Esc, Invio o un clic fuori la richiudono. */
var MOV_ED=null; // id del movimento aperto in modifica (non salvato)
var MA_DATA=null; // ultima data usata nell'inserimento rapido (resta finché la pagina è aperta)

function rigaMov(m,OC,OK,ON){
  if(m.spec) return rigaSpec(m);
  if(m.id===MOV_ED) return rigaMovEdit(m,OC||opzioniCat(),OK||opzioniConto(),ON||opzioniNota()).replace('class="','class="mv-ed ');
  const f=m.fat?S.fatture.find(x=>x.id===m.fat):null, nt=notaDi(m.nota);
  const cls='mv-r '+(m.ok?'':'prev ')+(nt&&nt.evidenzia?'div ':'')+(SEL.has(m.id)?'sel ':'');
  const sigla=id=>esc((S.conti.find(k=>k.id===id)||{}).sigla||id||'');
  const eur=f?`<td class="mv-e num calc${m.eur<0?' entrata':''}" title="Calcolato dalla fattura n. ${f.n}: si modifica dalla fattura (✎)">${numIt(m.eur)}</td>`
             :`<td class="mv-e num${m.eur<0?' entrata':''}" data-ed="eur">${numIt(m.eur)}</td>`;
  const cat=m.giro
    ?`<td class="mv-c giro" data-ed="${versoSalv(m)||puoMese(m)?'per':'conto'}"><span class="mv-giro">Giroconto</span>${dalMese(m)?`<span class="mv-per" title="${versoSalv(m)?'Accantonamento libero: messo da parte senza trimestre, esce dal budget del mese':'Soldi del mese: escono dal budget come una spesa'}">${versoSalv(m)?'libero':'dal mese'}</span>`:isAcc(m)?`<span class="mv-per">${esc(nomePer(periodoGiro(m)))}</span>`:''}</td>`
    :`<td class="mv-c" data-ed="cat">${m.cat?`<i class="sw" style="--c:${coloreCat(m.cat)||'var(--grigio-chiaro)'}"></i>${esc(nomeCat(m.cat))}`:'<span class="mv-vuoto">scegli la categoria</span>'}</td>`;
  const conto=m.giro?`<td class="mv-k" data-ed="conto">${sigla(m.conto)} <span class="mv-fr">→</span> ${sigla(m.verso)}</td>`
                    :`<td class="mv-k" data-ed="conto">${sigla(m.conto)}</td>`;
  const ch=chipAltri(m);
  return `<tr data-id="${m.id}" class="${cls}" ${nt&&nt.evidenzia?`style="--riga:${nt.colore};--riga-forte:${scurisci(nt.colore,.3)}"`:''}>
    <td class="c-mese" data-sel-riga title="Clicca per selezionare e vedere la somma (Maiusc+clic per un intervallo, oppure Ctrl+clic su qualsiasi punto della riga)"><i class="sel-q"></i>${MESI3[meseDi(m.data)-1]}</td>
    <td class="mv-d num" data-ed="data">${dataIt(m.data).slice(0,5)}</td>
    <td class="mv-t" data-ed="det"><span class="mv-det">${esc(m.det)||'<span class="mv-vuoto">senza dettaglio</span>'}</span>${ch}</td>
    <td class="c-chk">${btnStato(m)}</td>
    ${eur}${cat}${conto}
    <td class="mv-n" data-ed="nota">${m.nota?`<span class="mv-nota"${nt?` style="--c:${nt.colore}"`:''}>${esc(m.nota.toLowerCase())}</span>`:''}</td>
    <td class="c-chk">${btnRip(m)}</td>
    <td class="c-act"><button data-act="modifica" title="Apri nella finestra">✎</button><button data-act="elimina" title="Elimina (si può annullare)">✕</button></td></tr>`;
}
/* Paolo 30/12: il giroconto compare in ciascun conto coinvolto. Nel conto che lo riceve è una riga "specchio":
   stessa voce, vista come entrata (importo negativo in verde, "REVOLUT ← CONTO"). Non è un secondo movimento:
   saldi, totali e budget restano quelli di prima; un clic apre la finestra del giroconto. */
function giriNeiConti(righe){
  const perConto=!UI.conto&&(UI.ord||{c:'data'}).c==='conto', out=[];
  for(const m of righe){
    if(!m.giro||m.coi||!m.verso||m.verso===m.conto){out.push(m);continue}
    const sp={...m,spec:m,conto:m.verso,verso:m.conto};
    if(UI.conto&&m.verso===UI.conto)out.push(sp);
    else{out.push(m);if(perConto)out.push(sp)}
  }
  return out;
}
function rigaSpec(s){
  const m=s.spec, nt=notaDi(m.nota), sig=id=>esc((S.conti.find(k=>k.id===id)||{}).sigla||id||'');
  const nome=id=>esc((S.conti.find(k=>k.id===id)||{}).nome||id||'');
  const tit=`Giroconto da ${nome(m.conto)} a ${nome(m.verso)}: qui è visto dal conto che lo riceve. Clicca per modificarlo`;
  const cls='mv-r mv-spec '+(m.ok?'':'prev ')+(nt&&nt.evidenzia?'div ':'')+(SEL.has(m.id)?'sel ':'');
  return `<tr data-id="${m.id}" data-spec="1" class="${cls}" title="${tit}" ${nt&&nt.evidenzia?`style="--riga:${nt.colore};--riga-forte:${scurisci(nt.colore,.3)}"`:''}>
    <td class="c-mese" data-sel-riga title="Clicca per selezionare e vedere la somma (Maiusc+clic per un intervallo, oppure Ctrl+clic su qualsiasi punto della riga)"><i class="sel-q"></i>${MESI3[meseDi(m.data)-1]}</td>
    <td class="mv-d num" data-ed="data">${dataIt(m.data).slice(0,5)}</td>
    <td class="mv-t" data-ed="det"><span class="mv-det">${esc(m.det)||'<span class="mv-vuoto">senza dettaglio</span>'}</span></td>
    <td class="c-chk">${btnStato(m)}</td>
    <td class="mv-e num entrata" data-ed="eur">${numIt(-m.eur)}</td>
    <td class="mv-c giro" data-ed="conto"><span class="mv-giro">Giroconto</span><span class="mv-per">in entrata</span></td>
    <td class="mv-k" data-ed="conto">${sig(m.verso)} <span class="mv-fr">←</span> ${sig(m.conto)}</td>
    <td class="mv-n" data-ed="nota">${m.nota?`<span class="mv-nota"${nt?` style="--c:${nt.colore}"`:''}>${esc(m.nota.toLowerCase())}</span>`:''}</td>
    <td class="c-chk">${btnRip(m)}</td>
    <td class="c-act"><button data-act="modifica" title="Apri nella finestra">✎</button><button data-act="elimina" title="Elimina il giroconto (si può annullare)">✕</button></td></tr>`;
}
const opzCoi=()=>catCoi().map(k=>`<option value="${esc(k)}">${esc(k.toLowerCase())}</option>`).join('');
function rigaCoi(r,ON,OCC){
  if(r.id===MOV_ED) return rigaCoiEdit(r,ON||opzioniNota(),OCC||opzCoi()).replace('class="','class="mv-ed ');
  const c=r.coi, nt=notaDi(r.nota), sig=esc((S.conti.find(k=>k.id===idCoi())||{}).sigla||'COINTESTATO');
  return `<tr data-coi-id="${c.id}" class="mv-r coi-r ${r.ok?'':'prev'} ${nt&&nt.evidenzia?'div':''} ${SEL.has(r.id)?'sel':''}" ${nt&&nt.evidenzia?`style="--riga:${nt.colore};--riga-forte:${scurisci(nt.colore,.3)}"`:''}>
    <td class="c-mese" data-sel-riga title="Clicca per selezionare e vedere la somma (Maiusc+clic per un intervallo, oppure Ctrl+clic su qualsiasi punto della riga)"><i class="sel-q"></i>${MESI3[meseDi(r.data)-1]}</td>
    <td class="mv-d num" data-ed="data">${dataIt(r.data).slice(0,5)}</td>
    <td class="mv-t" data-ed="det"><span class="mv-det">${esc(r.det)}</span></td>
    <td class="c-chk"><button class="tg tg-ok ${r.ok?'on':''}" data-coi-ok="${c.id}" title="${r.ok?'Fatta · clicca per segnarla come prevista':'Prevista · clicca quando è fatta'}">${r.ok?SVG_OK:SVG_PREV}</button></td>
    <td class="mv-e num${r.eur<0?' entrata':''}" data-ed="eur" title="Positivo = esce dal cointestato, negativo = entra">${numIt(r.eur)}</td>
    <td class="mv-c" data-ed="cat"><i class="sw" style="--c:var(--coi)"></i>${esc(r.cat.toLowerCase())}</td>
    <td class="mv-k" data-ed="conto" title="Il cointestato resta fuori dai totali di questa pagina">${sig}</td>
    <td class="mv-n" data-ed="nota">${r.nota?`<span class="mv-nota"${nt?` style="--c:${nt.colore}"`:''}>${esc(r.nota.toLowerCase())}</span>`:''}</td>
    <td class="c-chk"><button class="tg tg-rip ${r.rip?'on':''}" data-coi-rip="${c.id}" title="${r.rip?'Si ripete: è ricopiata come prevista nell\'anno dopo':'Non si ripete · clicca se torna ogni anno'}" aria-pressed="${!!r.rip}">${SVG_RIP}</button></td>
    <td class="c-act"><button data-coi-mod="${c.id}" title="Apri nella finestra">✎</button><button data-coi-del="${c.id}" title="Elimina (si può annullare)">✕</button></td></tr>`;
}
// chiave di riga: numero per i movimenti, 'c'+id per le voci del cointestato
function trMov(k){return typeof k==='string'?document.querySelector(`#tb tr[data-coi-id="${k.slice(1)}"]`):document.querySelector(`#tb tr[data-id="${k}"]:not([data-spec])`)}
function sostituisciRiga(k){
  const tr=trMov(k);if(!tr)return null;
  const coi=typeof k==='string', o=coi?S.cointestato.find(x=>'c'+x.id===k):S.movimenti.find(x=>x.id===k);
  if(!o){tr.remove();return null}
  const t=document.createElement('tbody');t.innerHTML=coi?rigaCoi(vistaCoi(o)):rigaMov(o);const nuovo=t.firstElementChild;tr.replaceWith(nuovo);return nuovo;
}
function apriRigaMov(id,campo){
  if(MOV_ED!==null&&MOV_ED!==id)chiudiRigaMov();
  MOV_ED=id;const tr=sostituisciRiga(id);if(!tr)return;
  if(campo==='rip'){const b=tr.querySelector('[data-tog=rip]');if(b)b.focus();return}
  const el=tr.querySelector(`[data-f="${campo}"],[data-cf="${campo}"]`)||tr.querySelector('[data-f],[data-cf]');if(!el)return;
  el.focus();
  if(el.tagName==='INPUT')el.select();
  else if(el.showPicker){try{el.showPicker()}catch(_){}}
}
function chiudiRigaMov(){
  if(MOV_ED===null)return;const id=MOV_ED;MOV_ED=null;sostituisciRiga(id);
}
// la riga in modifica si chiude quando il fuoco esce (dopo il salvataggio del campo, che avviene su "change")
document.addEventListener('focusout',e=>{
  if(MOV_ED===null||!e.target.closest||!e.target.closest('tr.mv-ed'))return;
  setTimeout(()=>{const tr=trMov(MOV_ED);if(!tr){MOV_ED=null;return}
    if(tr.contains(document.activeElement)||$('#modale').innerHTML)return;chiudiRigaMov()},0);
});
document.addEventListener('keydown',e=>{
  if(MOV_ED===null||!e.target.closest||!e.target.closest('tr.mv-ed'))return;
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();e.target.blur&&e.target.blur();chiudiRigaMov()}
  else if(e.key==='Enter'&&e.target.tagName==='SELECT'){e.preventDefault();e.target.blur()}
},true);

/* Inserimento rapido: una riga in testa alla tabella.
   Il dettaglio propone quelli usati negli ultimi 12 mesi; sceglierne uno compila categoria, conto e importo dell'ultima volta.
   Importo positivo = uscita, negativo = entrata (come nella tabella); si possono scrivere somme (12+8,50). */
function suggerimentiDet(){
  const lim=giornoPiu(oggiISO(),-365), v=new Map();
  for(const m of S.movimenti){if(m.giro||!m.det||m.data<lim)continue;const k=m.det.trim().toUpperCase();
    const x=v.get(k);if(!x)v.set(k,{n:1,m});else{x.n++;if(m.data>x.m.data)x.m=m}}
  return [...v.entries()].sort((a,b)=>b[1].n-a[1].n).slice(0,400);
}
function rigaNuova(){
  const d=MA_DATA&&annoDi(MA_DATA)===S.anno?MA_DATA:annoDi(oggiISO())===S.anno?oggiISO():S.anno+'-'+String(UI.mese&&!String(UI.mese).startsWith('q')?UI.mese:1).padStart(2,'0')+'-01';
  return `<div class="mv-add" id="mv-add" data-no-adatta>
    <span class="mv-add-t">Nuovo</span>
    <input id="ma-data" class="ma-data" value="${dataIt(d)}" placeholder="gg/mm/aaaa" aria-label="Data" title="Data">
    <input id="ma-det" class="ma-det" list="ma-sugg" placeholder="Dettaglio: scrivi e scegli tra gli ultimi usati" aria-label="Dettaglio" autocomplete="off">
    <datalist id="ma-sugg"></datalist>
    <input id="ma-imp" class="ma-imp num" placeholder="0,00" inputmode="decimal" aria-label="Importo" title="Positivo = uscita · negativo = entrata · puoi scrivere una somma (12+8,50)">
    <select id="ma-cat" aria-label="Categoria">${opzioniCat().replace('<option value=""></option>','<option value="" disabled selected>Categoria…</option>')}</select>
    <select id="ma-conto" aria-label="Conto">${opzioniConto()}</select>
    <button class="btn" data-act="ma-aggiungi" title="Aggiungi (Invio)">Aggiungi</button>
    <span class="mv-add-h"><kbd>Invio</kbd> aggiunge · <kbd>−</kbd> davanti = entrata</span>
  </div>`;
}
let _maSugg=null;
function preparaNuova(){
  const dl=$('#ma-sugg');if(!dl)return;
  const conto=UI.maConto&&S.conti.some(c=>c.id===UI.maConto)?UI.maConto:'CONTO';$('#ma-conto').value=conto;
  if(UI.cat&&!UI.cat.includes(':'))$('#ma-cat').value=UI.cat;
  dl.innerHTML='';_maSugg=null;
  $('#ma-det').addEventListener('focus',()=>{if(_maSugg)return;_maSugg=new Map(suggerimentiDet());dl.innerHTML=[..._maSugg.keys()].map(k=>`<option value="${esc(k)}">`).join('')},{once:true});
}
function maRiempi(){
  const det=$('#ma-det');if(!det||!_maSugg)return;const x=_maSugg.get(det.value.trim().toUpperCase());if(!x)return;
  const m=x.m;if(m.cat)$('#ma-cat').value=m.cat;if(m.conto&&m.conto!==idCoi())$('#ma-conto').value=m.conto;
  const imp=$('#ma-imp');if(!imp.value.trim())imp.value=numIt(m.eur).replace('−','-');
  $('#mv-add').classList.add('riempito');setTimeout(()=>{const a=$('#mv-add');if(a)a.classList.remove('riempito')},700);
}
function maAggiungi(){
  const data=parseData($('#ma-data').value), det=$('#ma-det').value.trim().toUpperCase(), raw=$('#ma-imp').value.trim();
  const imp=haSomma(raw.replace(/^-/,''))?(raw.startsWith('-')?-1:1)*parseSomma(raw.replace(/^-/,'')):parseNum(raw);
  const cat=$('#ma-cat').value, conto=$('#ma-conto').value;
  if(!data){toast('Data non valida: usa gg/mm/aaaa');$('#ma-data').focus();return}
  if(!det){toast('Scrivi il dettaglio');$('#ma-det').focus();return}
  if(isNaN(imp)||Math.abs(imp)<0.005){toast('Scrivi un importo');$('#ma-imp').focus();return}
  if(!cat){toast('Scegli la categoria');$('#ma-cat').focus();return}
  const rec={id:nuovoId(),data,det,ok:data<=oggiISO(),eur:r2(imp),cat,conto,nota:'',rip:false};
  UI.maConto=conto;salvaUI();MA_DATA=data;
  modifica(()=>{S.movimenti.push(rec);if(annoDi(data)!==S.anno)S.anno=annoDi(data)});
  toast(`${imp<0?'Entrata':'Spesa'} aggiunta: ${det} ${euro(Math.abs(imp))}`,true);
  const r=trMov(rec.id);if(r){r.classList.add('nuovo');r.scrollIntoView({block:'nearest'})}
  const dt=$('#ma-det');if(dt){dt.focus()}
}
document.addEventListener('input',e=>{if(e.target.id==='ma-det'&&e.inputType!=='insertText')maRiempi()});
document.addEventListener('change',e=>{if(e.target.id==='ma-det')maRiempi()});
document.addEventListener('keydown',e=>{
  if(e.key!=='Enter'||!e.target.closest||!e.target.closest('#mv-add'))return;
  e.preventDefault();e.stopPropagation();
  if(e.target.id==='ma-imp'&&haSomma(e.target.value.replace(/^-/,''))){const s=e.target.value.startsWith('-'),t=parseSomma(e.target.value.replace(/^-/,''));if(!isNaN(t)){e.target.value=(s?'-':'')+numIt(t);return}}
  maAggiungi();
},true);
