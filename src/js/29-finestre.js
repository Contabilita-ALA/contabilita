/* ====== Finestre Movimento e Fattura, versione per computer (Paolo 18/12, variante C "Modulo e riepilogo") ======
   A sinistra i campi, a destra il riepilogo che si aggiorna mentre scrivi: per il movimento quanto resta del budget del mese,
   per la fattura il calcolo fino al netto. Gli id dei campi sono gli stessi di prima: lettura e salvataggio non cambiano.
   Sul telefono (body.mob) restano le finestre di prima. */
function finMob(){return document.body.classList.contains('mob')}
const FIN_TAB=(L,on,attr)=>`<div class="fin2-tab">${L.map(([k,n,t])=>`<button type="button" ${attr}="${esc(k)}" class="${on===k?'on':''}"${t?` title="${esc(t)}"`:''}>${esc(n)}</button>`).join('')}</div>`;
const FIN_SW=(id,on,txt,tit)=>`<label class="fin2-sw"${tit?` title="${esc(tit)}"`:''}><input type="checkbox" id="${id}" ${on?'checked':''}><i></i>${txt}</label>`;

function disegnaFinestraD(){
  const b=bozza, giro=b.tipo==='giro';
  const conti=(id,L)=>L.map(c=>`<option value="${c.id}" ${c.id===id?'selected':''}>${esc(c.nome)}</option>`).join('');
  const altri=b.tipo==='uscita'?`<details class="fin2-alt" ${b.altri?'open':''}><summary>Anticipata per altri</summary>
      <label title="Se l'hai pagata per qualcun altro scrivi il nome: esce lo stesso dal conto, ma non conta nel budget né nelle spese. Quando ti restituisce i soldi segna un'entrata come rimborso.">Per chi<input id="m-altri" list="m-altri-l" value="${esc(b.altri||'')}" placeholder="nome, vuoto se è tua"><datalist id="m-altri-l">${nomiAltri().map(n=>`<option value="${esc(n)}">`).join('')}</datalist></label>${finStatoAltri(b)}</details>`
    :b.tipo==='entrata'?finCampoRimb(b):'';
  $('#modale').innerHTML=`<div class="velo" data-act="chiudi-velo"><div class="finestra fin2" role="dialog" aria-modal="true">
   <div class="fin2-sx">
    <h3>${b.id?'Modifica movimento':'Nuovo movimento'}</h3>
    ${FIN_TAB([['uscita','Uscita'],['entrata','Entrata','Entrate che non sono fatture: le fatture si segnano con + Fattura'],['giro','Giroconto'],...(b.id?[]:[['coi','Cointestato']])],b.tipo,'data-tipo')}
    <div class="fin2-imp"><span>€</span><input id="m-imp" inputmode="decimal" placeholder="0,00" autocomplete="off" title="Puoi scrivere anche una somma, es. 3,50+4,99: Invio per il totale" value="${b.imp===''||isNaN(b.imp)?'':numIt(b.imp)}"><small id="m-imp-som"></small></div>
    <div class="fin2-g">
      <label class="l2">Dettaglio<input id="m-det" value="${esc(b.det)}" placeholder="es. LIDL, BOLLETTA GAS" autocomplete="off"></label>
      ${giro?`<label>Dal conto<select id="m-conto">${conti(b.conto,contiMov())}</select></label><label>Al conto<select id="m-verso">${conti(b.verso,contiMov().filter(c=>c.tipo!=='carta'))}</select></label>`
        :`<label>Categoria${pickCat(b.cat)}</label><label>Conto<select id="m-conto">${conti(b.conto,contiMov())}</select></label>`}
      ${giro&&(versoSalv(b)||puoMese(b))?`<label class="l2" title="${versoSalv(b)?'In automatico un giroconto fatto a gennaio, aprile, luglio o ottobre vale per il trimestre appena finito; negli altri mesi per il trimestre in corso. ':''}${versoSalv(b)?'Accantonamento libero = soldi messi da parte sul Revolut senza legarli a un trimestre (es. un regalo arrivato su Unicredit): escono dal budget del mese e non cambiano gli stipendi dei trimestri.':'Soldi del mese = soldi presi dallo stipendio di questo mese: escono dal budget come una spesa.'}">${nomeGiroSel(b)}<select id="m-per">${opzioniGiro(b)}</select></label>`:''}
      <label>Data<input id="m-data" value="${b.data?dataIt(b.data):''}" placeholder="gg/mm/aaaa" autocomplete="off"></label>
      <label>Nota<select id="m-nota">${sel(opzioniNota(),b.nota)}</select></label>
    </div>
    <div class="fin2-op">${FIN_SW('m-ok',b.ok,b.tipo==='entrata'?'Incassata':'Pagata','Spenta = prevista')}${FIN_SW('m-rip',b.rip,'Ogni anno','Si ricopia come prevista nell\'anno dopo')}</div>
    ${altri}
   </div>
   <div class="fin2-dx">
    <button type="button" class="fin-x" data-act="chiudi" title="Chiudi" aria-label="Chiudi">✕</button>
    <div id="fin2-riep"></div>
    <div class="fin2-az">
      <button class="btn" data-act="m-salva">Salva</button>
      ${b.id?'':'<button class="btn chiaro" data-act="m-salva-nuova">Salva e nuova</button>'}
      ${b.id?'<button class="fin2-el" data-act="m-elimina">Elimina</button>':'<button class="fin2-el an" data-act="chiudi">Annulla</button>'}
    </div>
   </div></div></div>`;
  finRiepMov();
  setTimeout(()=>$('#m-imp')&&$('#m-imp').focus(),20);
}
function finStatoAltri(b){
  if(!b.id||!b.altri)return '';const r=rimborsatoDi(b.id), imp=+b.imp||0;
  return `<small class="fin2-nota">${r>0.005?`Rimborsati ${euro(r)} su ${euro(imp)}${r<imp-0.005?' · mancano '+euro(imp-r):''}`:'Nessun rimborso ancora segnato'}</small>`;
}
function finCampoRimb(b){ // entrata: rimborso di una spesa anticipata (stesso elenco di prima, senza la spiegazione lunga)
  const orig=b.id?S.movimenti.find(y=>y.id===b.id):null, L=S.movimenti.filter(x=>x.altri&&x.eur>0&&x.id!==b.id).map(x=>({x,rest:x.eur-rimborsatoDi(x.id)+(orig&&orig.rimb===x.id?-orig.eur:0)}))
    .filter(o=>o.rest>0.005||o.x.id===b.rimb).sort((p,q)=>p.x.data<q.x.data?1:-1);
  const op=[['','No'],...L.map(o=>[o.x.id,`${dataIt(o.x.data)} · ${o.x.altri} · ${o.x.det||nomeCat(o.x.cat)} · ${euro(o.x.eur)}${o.rest<o.x.eur-0.005?' (mancano '+euro(Math.max(0,o.rest))+')':''}`]),['-','Sì, ma la spesa non è segnata']];
  return `<details class="fin2-alt" ${b.rimb?'open':''}><summary>Rimborso di una spesa anticipata</summary>
    <label title="Soldi restituiti da chi ti doveva: entrano nel saldo del conto ma non contano come entrata">Quale spesa<select id="m-rimb">${op.map(([v,n])=>`<option value="${esc(v)}" ${String(v)===String(b.rimb||'')?'selected':''}>${esc(n)}</option>`).join('')}</select></label></details>`;
}
/* riepilogo a destra: si calcola con le stesse funzioni delle pagine, mettendo per un attimo il movimento nell'archivio */
function finRiepMov(){
  const box=$('#fin2-riep');if(!box||!bozza)return;
  const b=bozza, imp=parseSomma(($('#m-imp')||{}).value||''), data=parseData(($('#m-data')||{}).value||'')||b.data||oggiISO();
  const det=(($('#m-det')||{}).value||'').trim(), cat=($('#m-cat')||{}).value||b.cat, conto=($('#m-conto')||{}).value||b.conto;
  const a=annoDi(data), m=meseDi(data), v=isNaN(imp)?0:imp, giro=b.tipo==='giro';
  const x={id:-1,data,det,cat:giro?'':cat,conto,eur:r2(b.tipo==='entrata'?-v:v),ok:true,nota:($('#m-nota')||{}).value||'',altri:(($('#m-altri')||{}).value||'').trim()};
  if(giro){x.giro=true;x.verso=($('#m-verso')||{}).value||b.verso;const pv=$('#m-per');if(pv?pv.value==='mese':b.dalMese)x.dalMese=true}
  let prima=null,dopo=null;
  try{
    const resta=()=>{const P=budStip(a,m);return P.T!=null&&P.completo?P.rim:P.restaStip};
    const i=b.id?S.movimenti.findIndex(y=>y.id===b.id):-1, orig=i>=0?S.movimenti[i]:null;
    if(orig)S.movimenti.splice(i,1);
    try{prima=resta();S.movimenti.push(x);dopo=resta()}finally{S.movimenti.pop();if(orig)S.movimenti.splice(i,0,orig)}
  }catch(e){prima=dopo=null}
  const nm=MESI[m-1][0].toUpperCase()+MESI[m-1].slice(1), d=prima!=null&&dopo!=null?dopo-prima:0;
  const conto0=S.conti.find(c=>c.id===conto), verso0=giro?S.conti.find(c=>c.id===x.verso):null;
  const riga=`<div class="fin2-pr"><b>${esc(det||(giro?'GIROCONTO':'—'))}</b><b class="${b.tipo==='entrata'?'pos':''}">${b.tipo==='entrata'?'+\u00a0':''}${numIt(v)}</b>
    <small>${+data.slice(8,10)} ${MESI3[m-1]} · ${giro?esc((conto0||{}).nome||'')+' → '+esc((verso0||{}).nome||''):esc(nomeCat(cat)||'')+' · '+esc((conto0||{}).nome||'')}</small></div>`;
  box.innerHTML=`<span class="fin2-cap">${nm} ${a}</span>
    ${prima==null?'':Math.abs(d)<0.005&&!(v>0)?`<dl class="fin2-rc"><dt>Puoi ancora spendere</dt><dd>${euro(prima)}</dd></dl>`:Math.abs(d)<0.005?`<dl class="fin2-rc"><dt>Puoi ancora spendere</dt><dd>${euro(prima)}</dd></dl><p class="fin2-nota">${giro?'Un giroconto':'Questo movimento'} non tocca il budget del mese${giro&&puoMese(x)?': se li metti da parte scegli «'+(versoSalv(x)?'accantonamento libero':'soldi del mese')+'»':''}.</p>`
      :`<dl class="fin2-rc"><dt>Puoi ancora spendere</dt><dd>${euro(prima)}</dd><dt>${giro?(d<0?'questo giroconto':'questi soldi arrivati'):d<0?'questa spesa':'questa entrata'}</dt><dd class="${d<0?'neg':'pos'}">${d<0?'−\u00a0':'+\u00a0'}${euro(Math.abs(d))}</dd>
        <dt class="t">Dopo</dt><dd class="t ${dopo<-0.005?'neg':''}">${euro(dopo)}</dd></dl>`}
    ${riga}`;
}
function disegnaFatturaD(){
  const b=bozzaF, T=tipiFat();
  $('#modale').innerHTML=`<div class="velo" data-act="chiudi-velo"><div class="finestra fin2" role="dialog" aria-modal="true">
   <div class="fin2-sx">
    <h3>${b.id?'Fattura':'Nuova fattura'} <span class="fin2-n">n. <input id="f-n" class="fin2-ninp" inputmode="numeric" value="${b.n}" title="Numero della fattura: si cambia scrivendo qui" size="3"></span></h3>
    ${FIN_TAB(T.map(([k,n])=>[k,n]),b.tipo,'data-ftab')}<select id="f-tipo" hidden>${T.map(([k,n])=>`<option value="${esc(k)}" ${b.tipo===k?'selected':''}>${esc(n)}</option>`).join('')}</select>
    <div class="fin2-imp"><span>€</span><input id="f-prest" inputmode="decimal" placeholder="0,00" autocomplete="off" value="${b.prest===''?'':numIt(b.prest)}"><small>prestazione</small></div>
    <div class="fin2-g">
      <label title="Una sola data per fattura e incasso: quando arrivano i soldi basta accendere Incassata">Data<input id="f-dinc" value="${b.dataInc?dataIt(b.dataInc):''}" placeholder="gg/mm/aaaa" autocomplete="off"></label>
      <label>Cliente<input id="f-rif" value="${esc(b.rif)}" autocomplete="off"></label>
      <label>Incasso sul conto<select id="f-conto">${contiMov().filter(c=>c.tipo!=='carta').map(c=>`<option value="${c.id}" ${c.id===b.conto?'selected':''}>${esc(c.nome)}</option>`).join('')}</select></label>
      <label title="Spese anticipate per il cliente: diritti, visure, Sister…">Spese non imponibili<input id="f-nonimp" inputmode="decimal" placeholder="0,00" value="${b.nonImp?numIt(b.nonImp):''}"></label>
    </div>
    <div class="fin2-op">${FIN_SW('f-inc',b.incassata,'Incassata','Spenta = prevista: in Movimenti resta grigia')}${FIN_SW('f-rip',b.rip,'Ogni anno','Si ricopia come prevista nell\'anno dopo')}</div>
   </div>
   <div class="fin2-dx">
    <button type="button" class="fin-x" data-act="chiudi" title="Chiudi" aria-label="Chiudi">✕</button>
    <span class="fin2-cap">La fattura</span>
    <div id="f-calc" class="fin2-calc"></div>
    <div class="fin2-az">
      <button class="btn" data-act="f-salva">Salva</button>
      ${b.id?'<button class="fin2-el" data-act="f-elimina">Elimina fattura</button>':'<button class="fin2-el an" data-act="chiudi">Annulla</button>'}
    </div>
   </div></div></div>`;
  calcoliFattura();
  setTimeout(()=>$('#f-prest')&&$('#f-prest').focus(),20);
}
function calcoliFatturaD(){
  const box=$('#f-calc');const p=parseNum($('#f-prest').value), data=parseData($('#f-dinc').value)||oggiISO(), ni=parseNum($('#f-nonimp').value)||0;
  const r=(t,v,c='')=>`<dt class="${c}">${t}</dt><dd class="${c}">${v}</dd>`;
  if(!(p>0)){box.innerHTML=`<dl class="fin2-rc vuoto">${r('Prestazione','—')}${r('+ bollo','—')}${r('+ integrativo 4%','—')}${r('Lorda','—','t')}${r('− accantonamento','—')}${r('Netto per te','—','t net')}</dl>`;return}
  const c=calcFattura({prest:p,data});
  box.innerHTML=`<dl class="fin2-rc">${r('Prestazione',numIt(p))}${r('+ bollo',numIt(c.bollo))}${r('+ integrativo 4%',numIt(c.integr))}
    ${r('Lorda',euro(c.lordo),'t')}${r(`− accant. ${Math.round(c.perc*100)}%`,numIt(c.accant))}${r('Netto per te',euro(c.netto),'t net')}
    ${ni>0?r('+ spese non imponibili',numIt(ni))+r('Da incassare',euro(c.lordo+ni),'t'):''}</dl>`;
}
document.addEventListener('click',e=>{
  const t=e.target.closest('[data-ftab]');if(!t||!bozzaF)return;
  $('#f-tipo').value=t.dataset.ftab;bozzaF.tipo=t.dataset.ftab;t.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===t));
});
['input','change'].forEach(ev=>document.addEventListener(ev,e=>{if(e.target.closest&&e.target.closest('.fin2')&&$('#fin2-riep'))finRiepMov()}));
