/* ====== Pagina Fatture: riga veloce per inserire e X per eliminare (Paolo 30/12) ======
   In cima all'elenco una riga come quella dei Movimenti: data, tipo, cliente, prestazione, conto, incassata.
   Il cliente propone quelli già usati; sceglierne uno compila tipo, prestazione e conto dell'ultima volta.
   La fattura si scrive con le stesse regole della finestra (scriviFattura). La ✕ in fondo a ogni riga elimina
   fattura e incasso subito, con "Annulla" nel messaggio. */
let FA_DATA=null, _faSugg=null;
function rigaNuovaFat(a){
  const oggi=oggiISO(), d=FA_DATA&&annoDi(FA_DATA)===a?FA_DATA:annoDi(oggi)===a?oggi:a+'-01-01';
  const tipo=UI.faTipo&&tipiFat().some(([k])=>k===UI.faTipo)?UI.faTipo:(tipiFat()[0]||['APE'])[0];
  return `<div class="ft-add" id="ft-add" data-no-adatta>
    <span class="mv-add-t">Nuova</span>
    <input id="fa-data" value="${dataIt(d)}" placeholder="gg/mm/aaaa" aria-label="Data" title="Data della fattura e dell'incasso">
    <select id="fa-tipo" aria-label="Tipo">${tipiFat().map(([k,n])=>`<option value="${esc(k)}" ${k===tipo?'selected':''}>${esc(n)}</option>`).join('')}</select>
    <input id="fa-rif" list="fa-sugg" placeholder="Cliente" title="Scrivi il cliente o sceglilo tra quelli già usati: tipo, prestazione e conto si compilano da soli" aria-label="Cliente" autocomplete="off">
    <datalist id="fa-sugg"></datalist>
    <input id="fa-prest" class="num" placeholder="prestazione" inputmode="decimal" aria-label="Prestazione" title="Importo della prestazione (senza bollo e integrativo): puoi scrivere una somma, es. 150+30">
    <select id="fa-conto" aria-label="Conto" title="Conto su cui arriva l'incasso">${contiMov().filter(c=>c.tipo!=='carta').map(c=>`<option value="${c.id}">${esc(c.sigla||c.nome)}</option>`).join('')}</select>
    <label class="ft-add-inc" title="Spenta = da incassare (in Movimenti resta grigia)"><input type="checkbox" id="fa-inc" ${d<=oggi?'checked':''}>incassata</label>
    <button class="btn" data-act="fa-aggiungi" title="Aggiungi (Invio)">Aggiungi</button>
  </div>`;
}
function preparaNuovaFat(){
  const dl=$('#fa-sugg');if(!dl)return;
  const conto=UI.faConto&&S.conti.some(c=>c.id===UI.faConto)?UI.faConto:'CONTO';if([...$('#fa-conto').options].some(o=>o.value===conto))$('#fa-conto').value=conto;
  _faSugg=new Map();
  for(const f of [...S.fatture].sort((x,y)=>(x.data||'').localeCompare(y.data||''))){const k=(f.rif||'').trim().toUpperCase();if(k)_faSugg.set(k,f)} // resta l'ultima fattura di ogni cliente
  dl.innerHTML=[..._faSugg.keys()].reverse().map(k=>`<option value="${esc(k)}">`).join('');
}
function faRiempi(){
  const el=$('#fa-rif');if(!el||!_faSugg)return;const f=_faSugg.get(el.value.trim().toUpperCase());if(!f)return;
  if(tipiFat().some(([k])=>k===f.tipo))$('#fa-tipo').value=f.tipo;
  const p=$('#fa-prest');if(!p.value.trim()&&+f.prest>0)p.value=numIt(+f.prest);
  const m=S.movimenti.find(x=>x.fat===f.id&&x.fatParte!=='rimborso');if(m&&[...$('#fa-conto').options].some(o=>o.value===m.conto))$('#fa-conto').value=m.conto;
  $('#ft-add').classList.add('riempito');setTimeout(()=>{const a=$('#ft-add');if(a)a.classList.remove('riempito')},700);
}
function faAggiungi(){
  const data=parseData($('#fa-data').value), rif=$('#fa-rif').value.trim().toUpperCase(), raw=$('#fa-prest').value.trim();
  const prest=haSomma(raw)?parseSomma(raw):parseNum(raw), tipo=$('#fa-tipo').value, conto=$('#fa-conto').value, inc=$('#fa-inc').checked;
  if(!data){toast('Data non valida: usa gg/mm/aaaa');$('#fa-data').focus();return}
  if(!rif){toast('Scrivi il cliente');$('#fa-rif').focus();return}
  if(!(prest>0)){toast('Scrivi l\'importo della prestazione');$('#fa-prest').focus();return}
  const a=annoDi(data), n=Math.max(0,...S.fatture.filter(x=>annoDi(x.data)===a).map(x=>+x.n||0))+1;
  const b={id:null,n,data,dataInc:data,tipo,rif,prest,nonImp:0,rip:false,incassata:inc,conto};
  UI.faTipo=tipo;UI.faConto=conto;salvaUI();FA_DATA=data;
  let f=null;modifica(()=>{f=scriviFattura(b);if(a!==S.anno)S.anno=a});
  toast(`Fattura aggiunta: ${nomeTipo(tipo)} ${rif} ${euro(prest)}${inc?'':' (da incassare)'}`,true);
  const r=f&&document.querySelector(`[data-fat-apri="${f.id}"]`);if(r){r.classList.add('nuovo');r.scrollIntoView({block:'nearest'})}
  const el=$('#fa-rif');if(el)el.focus();
}
function faElimina(id){
  const f=S.fatture.find(x=>x.id===id);if(!f)return;
  const st=($('.ft-corpo')||{}).scrollTop||0;
  if(UI.fatAperta===id)UI.fatAperta=null;
  modifica(()=>{S.fatture=S.fatture.filter(x=>x.id!==id);S.movimenti=S.movimenti.filter(x=>x.fat!==id)});
  const c=$('.ft-corpo');if(c)c.scrollTop=st;
  toast(`Eliminata la fattura ${nomeTipo(f.tipo)} ${f.rif||''} ${euro(+f.prest||0)}`.replace(/\s+/g,' '),true);
}
// la ✕ va letta prima del clic sulla riga (che apre il dettaglio)
document.addEventListener('click',e=>{
  const x=e.target.closest&&e.target.closest('[data-fat-x]');
  if(x){e.preventDefault();e.stopPropagation();faElimina(+x.dataset.fatX);return}
  const b=e.target.closest&&e.target.closest('[data-act="fa-aggiungi"]');
  if(b){e.preventDefault();e.stopPropagation();faAggiungi()}
},true);
document.addEventListener('input',e=>{if(e.target.id==='fa-rif'&&e.inputType!=='insertText')faRiempi()});
document.addEventListener('change',e=>{
  if(e.target.id==='fa-rif')faRiempi();
  if(e.target.id==='fa-data'){const d=parseData(e.target.value);if(d)$('#fa-inc').checked=d<=oggiISO()}
});
document.addEventListener('keydown',e=>{
  if(e.key!=='Enter'||!e.target.closest||!e.target.closest('#ft-add'))return;
  e.preventDefault();e.stopPropagation();
  if(e.target.id==='fa-prest'&&haSomma(e.target.value)){const t=parseSomma(e.target.value);if(!isNaN(t)){e.target.value=numIt(t);return}}
  faAggiungi();
},true);
