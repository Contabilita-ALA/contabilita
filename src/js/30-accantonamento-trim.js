/* ===== Accantonamento del trimestre (Paolo 20/12/2026) =====
   In Trimestri, riga Accantonamento: un tasto mostra le fatture (e le altre entrate) che fanno il numero,
   un altro permette di scegliere quanto accantonare davvero (calcolato, una % del saldo Unicredit, o un importo).
   La scelta sta in S.accScelti {"anno-trim": {eur, modo:'uni'|'eur', perc, base, data}} e vale al posto del calcolato
   ovunque si usa datiTrim (da spostare, Da fare, netto del trimestre in corso, Previsione). */
function accScelto(a,q){const v=(S.accScelti||{})[a+'-'+q];return v&&isFinite(+v.eur)?{...v,eur:+v.eur}:null}
function accSceltiDiff(a){let s=0;for(const q of [1,2,3,4]){const sc=accScelto(a,q);if(sc)s+=sc.eur-sommeBolle(a,[q*3-2,q*3-1,q*3]).accant}return s}
const ICO_LISTA='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 4h8M5 8h8M5 12h8" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><circle cx="2.3" cy="4" r="1.1" fill="currentColor"/><circle cx="2.3" cy="8" r="1.1" fill="currentColor"/><circle cx="2.3" cy="12" r="1.1" fill="currentColor"/></svg>';
function accBottoni(a,q,d){const sc=d&&d.scelto;return `<button type="button" class="t4-ib${sc?' on':''}" data-acc="${a}-${q}" title="${sc?`Scelto da te (calcolato ${euro(d.accCalc)}): clicca per vedere le fatture o cambiarlo`:'Le fatture che fanno questo numero e quanto accantoni davvero'}">${ICO_LISTA}</button>`}
// saldo di Unicredit oggi, lo stesso della barra dei Movimenti (saldi dei movimenti fatti, carte addebitate a fine mese)
function saldoUniOggi(c){const o=oggiISO();return c&&c.id?r2(+(saldiMensili(annoDi(o),true)[meseDi(o)]||{})[c.id]||0):0}
function accRighe(a,q){ // movimenti del trimestre che generano accantonamento, con il tasto incassato/previsto
  const mesi=[q*3-2,q*3-1,q*3];
  return S.movimenti.filter(x=>annoDi(x.data)===a&&mesi.includes(meseDi(x.data))&&!x.giro).map(x=>({x,acc:accDiMov(x)})).filter(r=>Math.abs(r.acc)>0.005)
    .sort((u,v)=>u.x.data.localeCompare(v.x.data)).map(({x,acc})=>{const f=x.fat?S.fatture.find(f=>f.id===x.fat):null;
      return {data:x.data,ok:!!x.ok,f,nome:f?`${esc(nomeTipo(f.tipo))}${f.rif?' · '+esc(f.rif):''}`:esc(x.det||nomeCat(x.cat)),n:f?f.n:'',lordo:-x.eur,acc,perc:f?calcFattura(f).perc:(S.impostazioni.accantonamento[a]??0.25)}})}
const accTitolo=(a,q)=>`Accantonamento ${ROMANI[q-1]} trimestre ${a}`;
const accPc=v=>(Math.round(v*1000)/10).toLocaleString('it-IT')+'%';
function apriAcc(a,q){conScen(()=>{
  const L=accRighe(a,q), d=datiTrim(a,q)||{accant:0,accCalc:0,spostato:0,concluso:false,accNetto:0}, calc=d.accCalc??d.accant, sc=d.scelto, totL=L.reduce((s,r)=>s+r.lordo,0), prev=L.some(r=>!r.ok);
  const uni=S.conti.find(c=>c.tipo==='conto')||{nome:'Unicredit'}, saldo=saldoUniOggi(uni), modo=sc?sc.modo:'calc', pc=sc&&sc.modo==='uni'?sc.perc*100:30, ev=sc&&sc.modo==='eur'?sc.eur:Math.round(calc);
  // netto del trimestre senza accantonamento: nei trimestri conclusi conta lo spostato, quindi la scelta non lo cambia
  const r=trimB(a,q), nettoSenza=r&&!d.concluso?r.netto+d.accNetto:null;
  const righe=L.map(r=>`<div class="af-r${r.ok?'':' prev'}"><span class="af-n">${r.n}</span><span>${dataIt(r.data).slice(0,5)}</span><span>${r.f?`<i class="ft-tipo" style="--c:${coloreTipo(r.f.tipo)}">${esc(nomeTipo(r.f.tipo))}</i>`:'<i class="ft-tipo af-alt">entrata</i>'}</span><span class="af-d">${r.f?esc(r.f.rif||'—'):r.nome}</span><span class="n">${numIt(r.lordo)}</span><span class="n af-p">${accPc(r.perc)}</span><span class="n af-a">${numIt(r.acc)}</span></div>`).join('');
  const opz=(v,tit,sub,campo)=>`<label class="as-o"><input type="radio" name="as-modo" value="${v}"${modo===v?' checked':''}><span class="as-t">${tit}${sub?`<small>${sub}</small>`:''}</span><span class="as-c">${campo||''}</span><b class="as-v" data-as-v="${v}"></b></label>`;
  $('#modale').innerHTML=`<div class="velo" data-act="chiudi-velo"><div class="finestra af-fin as-fin" role="dialog" aria-modal="true" data-as="${a}-${q}" data-as-calc="${calc}" data-as-lordo="${totL}" data-as-saldo="${saldo}" data-as-ns="${nettoSenza==null?'':nettoSenza}"><button type="button" class="fin-x" data-act="chiudi" title="Chiudi" aria-label="Chiudi">✕</button>
    <h3>${accTitolo(a,q)}</h3>
    <h4 class="af-h">Da dove viene il numero<span>${pvBase()==='prev'?'fatture previste comprese':'solo fatture incassate'}</span></h4>
    <div class="af-tab"><div class="af-r h"><span>n.</span><span>incasso</span><span>tipo</span><span>cliente</span><span class="n">lordo</span><span class="n">%</span><span class="n">accant.</span></div>
    <div class="af-corpo">${righe||'<p class="vuoto">Nessuna entrata in questo trimestre.</p>'}</div>
    <div class="af-r tot"><span></span><span></span><span class="af-tl">Calcolato${prev&&pvBase()==='prev'?' <em class="af-em">(in corsivo le previste)</em>':''}</span><span class="n">${numIt(totL)}</span><span></span><span class="n af-a">${numIt(calc)}</span></div></div>
    <h4 class="af-h">Quanto accantoni davvero<span>${d.spostato>0.5?'già spostati '+euro(d.spostato):'non ancora spostato'}</span></h4>
    <div class="as-g">${opz('calc','Come calcolato','dalle fatture qui sopra')}
      ${opz('uni','Una parte di Unicredit','saldo di oggi '+euro(saldo),`<span class="as-in"><input id="as-pc" inputmode="decimal" value="${numIt(pc).replace(/,0+$/,'')}"><em>%</em></span>`)}
      ${opz('eur','Un importo a scelta','<span id="as-eur-pc"></span>',`<span class="as-in"><input id="as-eur" inputmode="decimal" value="${numIt(ev).replace(/,00$/,'')}"><em>€</em></span>`)}</div>
    <div class="as-ris"><span>Accantoni</span><b id="as-tot"></b><small id="as-eff"></small></div>
    <div class="azioni"><button class="btn chiaro" data-act="chiudi">Annulla</button><button class="btn" data-acc-salva>Salva</button></div></div></div>`;
  accAggiorna()})}
function accValore(){const w=$('.as-fin');if(!w)return null;const m=(w.querySelector('input[name="as-modo"]:checked')||{}).value||'calc';
  const calc=+w.dataset.asCalc, saldo=+w.dataset.asSaldo, pc=parseNum($('#as-pc').value)||0, e=parseNum($('#as-eur').value)||0;
  return {m,calc,saldo,pc,v:m==='uni'?Math.max(0,saldo*pc/100):m==='eur'?Math.max(0,e):calc}}
function accAggiorna(){const w=$('.as-fin'),V=accValore();if(!V)return;
  w.querySelector('[data-as-v="calc"]').textContent=euro(V.calc);w.querySelector('[data-as-v="uni"]').textContent=euro(Math.max(0,V.saldo*V.pc/100));w.querySelector('[data-as-v="eur"]').textContent=euro(V.m==='eur'?V.v:parseNum($('#as-eur').value)||0);
  $('#as-tot').textContent=euro(V.v);const lo=+w.dataset.asLordo, ve=parseNum($('#as-eur').value)||0;$('#as-eur-pc').textContent=lo>0.5?`${accPc(ve/lo)} del lordo ${euro(lo)}`:'';const ns=w.dataset.asNs;const [a,q]=w.dataset.as.split('-').map(Number);
  $('#as-eff').textContent=ns!==''?`ti rimangono ${euro(+ns-V.v)}, ovvero ${euro((+ns-V.v)/3)} al mese da ${MESI[q*3%12]}`:'trimestre chiuso: per il netto conta quanto hai spostato'}
document.addEventListener('input',e=>{if(e.target.closest('.as-fin')){if(e.target.id==='as-pc')$('.as-fin input[value="uni"]').checked=true;if(e.target.id==='as-eur')$('.as-fin input[value="eur"]').checked=true;accAggiorna()}});
document.addEventListener('change',e=>{if(e.target.name==='as-modo')accAggiorna()});
document.addEventListener('click',e=>{
  const f=e.target.closest('[data-acc]');if(f){e.preventDefault();e.stopPropagation();const [a,q]=f.dataset.acc.split('-').map(Number);apriAcc(a,q);return}
  if(e.target.closest('[data-acc-salva]')){e.preventDefault();e.stopPropagation();const w=$('.as-fin'),V=accValore(),k=w.dataset.as;
    modifica(()=>{S.accScelti=S.accScelti||{};if(V.m==='calc')delete S.accScelti[k];else S.accScelti[k]={eur:r2(V.v),modo:V.m,perc:V.m==='uni'?V.pc/100:null,base:V.m==='uni'?V.saldo:null,data:oggiISO()}});
    chiudi();toast(V.m==='calc'?'Accantonamento: torna quello calcolato':'Accantonamento scelto: '+euro(V.v));return}
},true);
