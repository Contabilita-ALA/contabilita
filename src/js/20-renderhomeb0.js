// ---- Home semplice (Paolo 1/12/2026) ----
const eE=v=>'€\u00a0'+numIt(Math.round(v)).replace(/,00$/,'');
function contiCard(X){return `<section class="tq-p h4-conti"><h3>${ico('conto')} I tuoi conti oggi</h3>${X.conti.map(r=>`<div class="h4-c" style="--b:${r.c.colore}"><i></i><span>${esc(r.tit.replace(/<[^>]+>/g,''))}</span><b class="${r.cifra<-0.5?'neg':''}">${euro(r.cifra)}</b></div>`).join('')}<div class="h4-c tot"><span>In tutto</span><b>${euro(X.tuoi)}</b></div></section>`}
function h3Fit(){requestAnimationFrame(()=>{fitCal();h3FitAg()});setTimeout(()=>{fitCal();h3FitAg()},250)}
function h3FitAg(){document.querySelectorAll('.h3 .tq-p').forEach(p=>{const L=[...p.querySelectorAll('.cl-r,.h3-t,.hm-cr')];L.forEach(e=>e.hidden=false);
  const lim=p.getBoundingClientRect().bottom-parseFloat(getComputedStyle(p).paddingBottom)+1.5; // 18/11: senza tolleranza le righe che si allargano sparivano tutte
  for(let i=L.length-1;i>=0&&L[i].getBoundingClientRect().bottom>lim;i--)L[i].hidden=true})}
window.addEventListener('resize',()=>{if(UI.pagina==='home'&&window.HOME_V3!=='vecchia')h3Fit()});

document.addEventListener('click',e=>{const b=e.target.closest('[data-rev-sposta]');if(!b)return;
  const rev=(S.conti.find(c=>c.tipo==='salvadanaio')||{}).id||'REVOLUT';apriMovimento(null,'giro');
  Object.assign(bozza,{imp:+b.dataset.revSposta,conto:'CONTO',verso:rev,ok:true,det:'ACCANTONAMENTO PER TASSE'});disegnaFinestra()});
 // segue il tasto incassato/previsto (Paolo 12/11)
/* ---- Perché ho sforato? Spiegazione con dati e consigli ---- */
function analisiSforo(a,mesi){
  const eu0p=v=>euro(Math.round(v)).replace(/,00$/,'');
  const D=dispPeriodo(a,mesi); if(!D.completo) return null;
  const n=mesi.length, sel=x=>annoDi(x.data)===a&&mesi.includes(meseDi(x.data))&&!x.giro&&daUni(x);
  const F=speseUni(a,mesi,'fisse'), V=speseUni(a,mesi,'variabili'), tF=F.pag+F.prv, tV=V.pag+V.prv, sp=tF+tV, bud=D.bud, d=bud-sp;
  // confronto: media mensile dei mesi conclusi dell'anno con stipendio, esclusi quelli analizzati
  const o=new Date(), mOggi=o.getFullYear()===a?o.getMonth()+1:(o.getFullYear()>a?13:0);
  const rif=[1,2,3,4,5,6,7,8,9,10,11,12].filter(k=>k<mOggi&&!mesi.includes(k));
  const nr=Math.max(1,rif.length);
  const perCat=(ms)=>{const r={};S.movimenti.filter(x=>annoDi(x.data)===a&&ms.includes(meseDi(x.data))&&!x.giro&&daUni(x)&&['fisse','variabili'].includes(bollaMov(x))).forEach(x=>r[x.cat]=(r[x.cat]||0)+x.eur);return r};
  const ora=perCat(mesi), prima=perCat(rif);
  const scost=Object.keys({...ora,...prima}).map(c=>({c,ora:ora[c]||0,media:(prima[c]||0)/nr*n})).map(x=>({...x,d:x.ora-x.media})).filter(x=>x.d>5).sort((x,y)=>y.d-x.d);
  const grosse=S.movimenti.filter(x=>sel(x)&&['fisse','variabili'].includes(bollaMov(x))&&x.eur>0).sort((x,y)=>y.eur-x.eur).slice(0,4);
  // stipendio rispetto agli altri mesi
  const stipAltri=rif.map(k=>dispPeriodo(a,k)).filter(s=>s.completo).map(s=>s.stip), stipMedio=stipAltri.length?stipAltri.reduce((s,v)=>s+v,0)/stipAltri.length:null;
  const stipMese=D.stip/n, fisseMese=tF/n;
  const nomeP=n===1?MESI[mesi[0]-1]:(n===3?`il ${ROMANI[Math.ceil(mesi[0]/3)-1]} trimestre`:'il periodo');
  // ---- dov'è il problema / come rimediare: frasi brevi ----
  const ultimo=mesi[n-1], qUlt=Math.ceil(ultimo/3), restoQ=[];for(let k=ultimo+1;k<=qUlt*3;k++)restoQ.push(k);
  const dopo=restoQ.length?restoQ:[1,2,3].map(i=>qUlt*3+i).filter(k=>k<=12);
  const mediaVar=Object.entries(prima).filter(([c])=>bollaDi(c)==='variabili').reduce((s,[,v])=>s+v,0)/nr;
  const straord=grosse.filter(x=>bollaMov(x)==='variabili'&&x.eur>=stipMese*0.15), totStr=straord.reduce((s,x)=>s+x.eur,0);
  const lst=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' e '+a[a.length-1];
  const P=[], S2=[];
  const riga=(cls,ic,txt,dati)=>`<div class="ps-l ${cls}"${dati||''}><span class="ps-l-i">${ic}</span><span>${txt}</span></div>`;
  if(d<0){
    const def=-d, perc=S.impostazioni.accantonamento[a]??0.25;
    if(straord.length) P.push(riga('','!',`${straord.length===1?'Una spesa grossa':straord.length+' spese grosse'}: ${lst(straord.map(x=>`<i class="ps-n">${esc(x.det.toLowerCase())}</i>`))}. Da ${straord.length===1?'sola fa':'sole fanno'} <b>${eu0p(totStr)}</b>${totStr>=def?', più di tutto lo sforo':''}.`));
    scost.filter(x=>x.d>=Math.max(50,def*0.1)).slice(0,2).forEach(x=>P.push(riga('','↑',`<i class="ps-n">${esc(nomeCat(x.c)).replace(/^./,c=>c.toUpperCase())}</i>: ${eu0p(x.ora)} invece dei soliti ${eu0p(x.media)} (<b class="neg">+ ${eu0p(x.d)}</b>).`,` data-cat-perche="${esc(x.c)}" data-mesi="${mesi.join(',')}"`)));
    if(fisseMese>stipMese) P.push(riga('','!',`Le spese fisse da sole (<b>${eu0p(tF)}</b>) superano lo stipendio.`));
    else if(tF/bud>0.4) P.push(riga('','%',`Le spese fisse si prendono <b>${Math.round(tF/bud*100)}%</b> dello stipendio${D.agg>0.5?' (con i soldi aggiunti)':''}: per il resto rimangono ${eu0p(bud-tF)}.`));
    if(stipMedio!=null&&stipMese<stipMedio*0.85) P.push(riga('','↓',`Lo stipendio era basso: <b>${eu0p(stipMese)}</b> invece dei soliti ${eu0p(stipMedio)}, perché nel trimestre prima hai incassato meno.`));
    if(!P.length) P.push(riga('','!',`Le spese sono andate un po' oltre lo stipendio in tutte le voci, senza una causa sola.`));
    // soluzioni
    if(straord.length&&totStr>=def*0.5) S2.push(riga('ok','✓',`Se ${straord.length===1?'era una spesa':'erano spese'} una tantum, <b>non serve tagliare</b>: ${n===1?'il mese dopo':'il periodo dopo'} torni in pari da solo.`));
    if(dopo.length){const per=def/dopo.length, duro=mediaVar>0&&per>mediaVar*0.6;
      S2.push(riga(duro?'att':'','✂',`${straord.length&&totStr>=def*0.5?'Se invece vuoi recuperare subito':'Per recuperare'}: spendi <b>${eu0p(per)} in meno al mese</b> ${restoQ.length?'a':'in'} ${lst(dopo.map(k=>MESI[k-1]))}${duro?`. È tanto (${Math.round(Math.min(100,per/mediaVar*100))}% delle variabili): meglio spalmarlo su più mesi`:''}.`))}
    const tv=scost.find(x=>bollaDi(x.c)==='variabili'&&!straord.some(s=>s.cat===x.c));
    if(tv) S2.push(riga('','↓',`Riporta <i class="ps-n">${esc(nomeCat(tv.c))}</i> alla media: risparmi ${eu0p(tv.d)}${n===1?' al mese':''}.`));
    S2.push(riga('','€',`Oppure fattura <b>${eu0p(def/(1-perc))} in più</b>: coprono lo sforo una volta tolto l'accantonamento.`));
    if(straord.length) S2.push(riga('','→',`Per il futuro: metti da parte <b>${eu0p(totStr/12)} al mese</b> per le spese grosse, così non ti colgono di sorpresa.`));
  } else {
    P.push(riga('ok','✓',`Nessun problema: le spese sono rimaste sotto lo stipendio.`));
    S2.push(riga('ok','→',`Avanzano <b>${eu0p(d)}</b>: puoi spostarli sul deposito o tenerli per i mesi più pesanti.`));
  }
  return {d,html:`<div class="ps">
    <div class="ps-kpi"><div><small>Stipendio</small><b>${euro(D.stip)}</b></div>${(G=>(G.ent>0.5?`<div><small>${daChiAgg(a,D.mesiB).replace(/^./,c=>c.toUpperCase())}</small><b>+ ${euro(G.ent)}</b></div>`:'')+(G.usc>0.5?`<div><small>${versoChi(a,D.mesiB).replace(/^./,c=>c.toUpperCase())}</small><b>− ${euro(G.usc)}</b></div>`:''))(giriUni(a,D.mesiB))}<div><small>Fisse</small><b>${euro(tF)}</b></div><div><small>Variabili</small><b>${euro(tV)}</b></div><div class="${d<0?'no':'ok'}"><small>${d<0?'Sfori di':'Restano'}</small><b>${euro(Math.abs(d))}</b></div></div>
    <h4>Dov'è il problema</h4><div class="ps-ls">${P.join('')}</div>
    <h4>Come rimediare</h4><div class="ps-ls">${S2.join('')}</div>
    <p class="ps-nota">Solo Unicredit, previste comprese · stipendio = netto del trimestre prima ÷ 3${D.agg>0.5?' · da altri conti = giroconti arrivati su Unicredit da Revolut o altri tuoi conti':''}${giriUni(a,D.mesiB).usc>0.5?' · messi da parte = accantonamento libero o soldi del mese girati da Unicredit, senza trimestre':''} · "soliti" = media degli altri mesi dell'anno</p></div>`,nomeP};
}
function apriPerche(a,mesi){
  const A=analisiSforo(a,mesi); if(!A) return;
  const tit=A.nomeP[0].toUpperCase()+A.nomeP.slice(1);
  $('#modale').innerHTML=`<div class="velo" data-act="chiudi-velo"><div class="finestra larga ps-fin" role="dialog" aria-modal="true"><button type="button" class="fin-x" data-act="chiudi" title="Chiudi" aria-label="Chiudi">✕</button>
    <h3>${A.d<0?'Perché '+(mesi.length===1?'a '+MESI[mesi[0]-1]+' hai sforato':A.nomeP+' è andato sotto'):tit+': com\'è andata'}</h3>${A.html}
    <div class="azioni"><button class="btn chiaro" data-act="chiudi">Chiudi</button><button class="btn" data-act="perche-mov" data-mesi="${mesi.join(',')}">Vedi i movimenti</button></div></div></div>`;
}
function apriGiorno(iso){
  const lista=S.movimenti.filter(x=>x.data===iso).sort((a,b)=>a.id-b.id);
  $('#modale').innerHTML=`<div class="velo" data-act="chiudi-velo"><div class="finestra" role="dialog" aria-modal="true"><button type="button" class="fin-x" data-act="chiudi" title="Chiudi" aria-label="Chiudi">✕</button>
    <h3>${+iso.slice(8,10)} ${MESI[meseDi(iso)-1]} ${annoDi(iso)}</h3>
    ${lista.length?'<div class="giorno-lista">'+lista.map(x=>{const g={colore:coloreCat(x.cat)};return `<button class="giorno-voce ${x.ok?'':'prev'}" data-vedi-mov="${x.id}" title="Clicca per modificare">
      <i class="${x.eur<0&&!x.giro?(x.ok?'p-ent':'p-ent-prev'):x.ok?'p-fatto':'p-prev'}" style="--pc:${g?g.colore:'#ccc'}"></i>
      <span class="gv-det">${esc(x.det)}<small>${x.giro?'Giroconto → '+esc(nomeConto(x.verso)):esc(nomeCat(x.cat))} · ${esc(x.conto)}${x.ok?'':' · previsto'}</small></span>
      <b class="${x.eur<0&&!x.giro?'pos':''}">${x.eur<0&&!x.giro?'+\u00a0':''}${euro(Math.abs(x.eur))}</b></button>`}).join('')+'</div>':'<p>Nessun movimento in questo giorno.</p>'}
    <div class="azioni"><button class="btn chiaro" data-act="chiudi">Chiudi</button><button class="btn" data-act="giorno-nuova" data-data="${iso}">+ Spesa in questo giorno</button></div>
  </div></div>`;
}

/* ---- Finestra di inserimento movimento ---- */
let bozza=null;
function apriMovimento(m,tipo){
  tipo=tipo||'uscita'; // 18/12: senza tipo la scheda "Uscita" non risultava scelta
  if(m&&m.fat) return apriFattura(S.fatture.find(f=>f.id===m.fat));
  bozza=m?{...m,tipo:m.giro?'giro':m.eur<0?'entrata':'uscita',imp:Math.abs(m.eur)}
         :{id:null,data:oggiISO(),det:'',ok:false,imp:'',cat:tipo==='entrata'?'bonifici a mio favore':tipo==='coi'?'':'spese variabili',conto:'CONTO',verso:'REVOLUT',nota:'',rip:false,tipo};
  disegnaFinestra();
}
function apriMovimentoCoi(c){
  bozza={id:c.id,tipo:'coi',data:c.data,ok:okCoi(c),imp:+c.acc||+c.add,coiV:+c.acc?'acc':'add',cat:nomeCoi(c.cat),det:nomeCoi(c.ogg)};
  disegnaFinestra();
}
function pickCat(v){ // scelta categoria a colori: il campo prende il colore della categoria, il pannello mostra tutte le categorie colorate per gruppo
  const pan=S.gruppi.map(g=>{const cs=S.categorie.filter(c=>c.gruppo===g.id);return cs.length?`<div class="cp-g"><small><i style="background:${g.colore||'#ddd'}"></i>${esc(g.nome)}</small><div class="cp-ch">${cs.map(c=>`<button type="button" data-cp-v="${esc(c.id)}" class="${c.id===v?'on':''}" style="--g:${c.colore||'var(--cella)'}">${esc(c.nome)}</button>`).join('')}</div></div>`:''}).join('');
  return `<span class="cp" style="--g:${coloreCat(v)||'var(--cella)'}"><button type="button" class="cp-btn" data-cp>${esc(v?nomeCat(v):'scegli…')}</button><select id="m-cat" hidden>${sel(opzioniCat(),v)}</select><span class="cp-pan">${pan}</span></span>`;
}
function disegnaFinestra(){
  const b=bozza, giro=b.tipo==='giro';
  if(b.tipo==='coi') return disegnaFinestraCoi();
  if(!finMob()) return disegnaFinestraD(); // 18/12: sul computer la finestra nuova (29-finestre.js)
  $('#modale').innerHTML=`<div class="velo" data-act="chiudi-velo"><div class="finestra" role="dialog" aria-modal="true"><button type="button" class="fin-x" data-act="chiudi" title="Chiudi" aria-label="Chiudi">✕</button>
    <h3>${b.id?'Modifica movimento':'Nuovo movimento'}</h3>
    <div class="tipi">${[['uscita','Uscita'],['entrata','Entrata'],['giro','Giroconto'],...(b.id?[]:[['coi','Cointestato']])].map(([k,n])=>`<button data-tipo="${k}" class="${b.tipo===k?'on':''}"${k==='entrata'?' title="Entrate che non sono fatture: le fatture si segnano con + Fattura"':''}>${n}</button>`).join('')}</div>
    <div class="importo"><span>€</span><input id="m-imp" inputmode="decimal" placeholder="0,00" title="Puoi scrivere anche una somma, es. 3,50+4,99+6,79: premi Invio per il totale" value="${b.imp===''||isNaN(b.imp)?'':numIt(b.imp)}"><small id="m-imp-som"></small></div>
    <div class="campi">
      <label>Data<input id="m-data" value="${b.data?dataIt(b.data):''}" placeholder="gg/mm/aaaa" autocomplete="off"></label>
      <label class="spunta" style="align-self:end"><input type="checkbox" id="m-ok" ${b.ok?'checked':''}> ${b.tipo==='entrata'?'Incassata':'Pagata'}</label>
      <label class="largo">Dettaglio<input id="m-det" value="${esc(b.det)}" placeholder="es. LIDL, BOLLETTA GAS…"></label>
      ${giro?'':`<label>Categoria${pickCat(b.cat)}</label>`}
      <label>${giro?'Dal conto':'Conto'}<select id="m-conto">${contiMov().map(c=>`<option value="${c.id}" ${c.id===b.conto?'selected':''}>${esc(c.nome)}</option>`).join('')}</select></label>
      ${giro?`<label>Al conto<select id="m-verso">${contiMov().filter(c=>c.tipo!=='carta').map(c=>`<option value="${c.id}" ${c.id===b.verso?'selected':''}>${esc(c.nome)}</option>`).join('')}</select></label>`:''}
      ${giro&&(versoSalv(b)||puoMese(b))?`<label class="largo">${nomeGiroSel(b)}<select id="m-per">${opzioniGiro(b)}</select><small class="aiuto">${versoSalv(b)?'In automatico un giroconto fatto a gennaio, aprile, luglio o ottobre vale per il trimestre appena finito; negli altri mesi per il trimestre in corso. ':''}${versoSalv(b)?'Accantonamento libero: senza trimestre, esce dal budget del mese.':'Soldi del mese: escono dal budget come una spesa.'}</small></label>`:''}
      <label>Nota<select id="m-nota">${sel(opzioniNota(),b.nota)}</select></label>
      ${b.tipo==='uscita'?campoAltri(b):b.tipo==='entrata'?campoRimb(b):''}
      <label class="spunta largo"><input type="checkbox" id="m-rip" ${b.rip?'checked':''}> Si ripete ogni anno (si ricopia quando crei l'anno nuovo)</label>
    </div>
    <div class="azioni">
      ${b.id?'<button class="btn chiaro" data-act="m-elimina" style="margin-right:auto">Elimina</button>':''}
      <button class="btn chiaro" data-act="chiudi">Annulla</button>
      ${b.id?'':'<button class="btn chiaro" data-act="m-salva-nuova">Salva e nuova</button>'}
      <button class="btn" data-act="m-salva">Salva</button>
    </div></div></div>`;
  setTimeout(()=>$('#m-imp')&&$('#m-imp').focus(),20);
}
function campoAltri(b){ // uscita: anticipata per qualcun altro
  const r=b.id?rimborsatoDi(b.id):0, imp=+b.imp||0;
  const stato=b.id&&b.altri?(r>0.005?`<b class="alt-st">Rimborsati ${euro(r)} su ${euro(imp)}${r<imp-0.005?' · mancano '+euro(imp-r):''}</b>`:'<b class="alt-st">Nessun rimborso ancora segnato</b>'):'';
  return `<label class="largo alt-campo">Anticipata per<input id="m-altri" list="m-altri-l" value="${esc(b.altri||'')}" placeholder="lascia vuoto se è una spesa tua"><datalist id="m-altri-l">${nomiAltri().map(n=>`<option value="${esc(n)}">`).join('')}</datalist>
    <small class="aiuto">Se l'hai pagata per qualcun altro scrivi il nome: esce lo stesso dal conto o dalla carta, ma non conta nel budget né nelle spese. Quando ti restituisce i soldi segna un'entrata come rimborso di questa spesa.</small>${stato}</label>`;
}
function campoRimb(b){ // entrata: rimborso di una spesa anticipata
  const orig=b.id?S.movimenti.find(y=>y.id===b.id):null, L=S.movimenti.filter(x=>x.altri&&x.eur>0&&x.id!==b.id).map(x=>({x,rest:x.eur-rimborsatoDi(x.id)+(orig&&orig.rimb===x.id?-orig.eur:0)}))
    .filter(o=>o.rest>0.005||o.x.id===b.rimb).sort((p,q)=>p.x.data<q.x.data?1:-1);
  const op=[['','No, è un\'entrata normale'],...L.map(o=>[o.x.id,`${dataIt(o.x.data)} · ${o.x.altri} · ${o.x.det||nomeCat(o.x.cat)} · ${euro(o.x.eur)}${o.rest<o.x.eur-0.005?' (mancano '+euro(Math.max(0,o.rest))+')':''}`]),['-','Sì, ma la spesa non è segnata']];
  return `<label class="largo alt-campo">È il rimborso di una spesa anticipata?<select id="m-rimb">${op.map(([v,n])=>`<option value="${esc(v)}" ${String(v)===String(b.rimb||'')?'selected':''}>${esc(n)}</option>`).join('')}</select>
    <small class="aiuto">Bonifico o contanti versati da chi ti deve dei soldi: entra nel saldo del conto ma non conta come entrata (anche se è solo una parte).</small></label>`;
}
function disegnaFinestraCoi(){
  const b=bozza, cats=[...new Set(S.cointestato.map(c=>nomeCoi(c.cat)).filter(Boolean))].sort();
  if(!b.coiV)b.coiV='add';
  $('#modale').innerHTML=`<div class="velo" data-act="chiudi-velo"><div class="finestra" role="dialog" aria-modal="true"><button type="button" class="fin-x" data-act="chiudi" title="Chiudi" aria-label="Chiudi">✕</button>
    <h3>${b.id?'Modifica voce del cointestato':'Nuovo movimento'}</h3>
    ${b.id?'':`<div class="tipi">${[['uscita','Uscita'],['entrata','Entrata'],['giro','Giroconto'],['coi','Cointestato']].map(([k,n])=>`<button data-tipo="${k}" class="${b.tipo===k?'on':''}"${k==='entrata'?' title="Entrate che non sono fatture: le fatture si segnano con + Fattura"':''}>${n}</button>`).join('')}</div>`}
    <div class="co-tipo">${[['add','Esce dal cointestato'],['acc','Entra nel cointestato']].map(([k,n])=>`<button data-coi-v="${k}" class="${b.coiV===k?'on '+k:''}">${n}</button>`).join('')}</div>
    <div class="importo"><span>€</span><input id="m-imp" inputmode="decimal" placeholder="0,00" title="Puoi scrivere anche una somma, es. 3,50+4,99+6,79: premi Invio per il totale" value="${b.imp===''||isNaN(b.imp)?'':numIt(b.imp)}"><small id="m-imp-som"></small></div>
    <div class="campi">
      <label>Data<input id="m-data" value="${b.data?dataIt(b.data):''}" placeholder="gg/mm/aaaa" autocomplete="off"></label>
      <label class="spunta" style="align-self:end"><input type="checkbox" id="m-ok" ${b.ok?'checked':''}> Fatta (non solo prevista)</label>
      <label>Categoria<input id="c-cat" list="c-cats" value="${esc(b.cat||'')}" placeholder="es. Rata mutuo, Bonifico Paolo"><datalist id="c-cats">${cats.map(c=>`<option value="${esc(c)}">`).join('')}</datalist></label>
      <label>Dettaglio<input id="m-det" value="${esc(b.det||'')}" placeholder="se diverso dalla categoria"></label>
      <p class="largo aiuto">Le voci del cointestato restano fuori dai tuoi conti: il tuo bonifico mensile lo segni come uscita da Unicredit (mutuo+risparmi) e qui come entrata.</p>
    </div>
    <div class="azioni">
      ${b.id?'<button class="btn chiaro" data-act="m-elimina" style="margin-right:auto">Elimina</button>':''}
      <button class="btn chiaro" data-act="chiudi">Annulla</button>
      ${b.id?'':'<button class="btn chiaro" data-act="m-salva-nuova">Salva e nuova</button>'}
      <button class="btn" data-act="m-salva">Salva</button>
    </div></div></div>`;
  setTimeout(()=>$('#m-imp')&&$('#m-imp').focus(),20);
}
function leggiFinestra(){
  const b=bozza;
  if(b.tipo==='coi'){b.imp=parseSomma($('#m-imp').value);if(isNaN(b.imp))b.imp='';b.data=parseData($('#m-data').value)||'';b.ok=$('#m-ok').checked;b.det=$('#m-det').value.trim();b.cat=$('#c-cat').value.trim();return}
  b.imp=parseSomma($('#m-imp').value);if(isNaN(b.imp))b.imp='';b.data=parseData($('#m-data').value)||'';b.ok=$('#m-ok').checked;b.det=$('#m-det').value.trim();
  b.conto=$('#m-conto').value;b.nota=$('#m-nota').value;b.rip=$('#m-rip').checked;
  if($('#m-altri'))b.altri=$('#m-altri').value.trim();if($('#m-rimb')){const v=$('#m-rimb').value;b.rimb=v===''||v==='-'?v:+v}
  if($('#m-cat'))b.cat=$('#m-cat').value;if($('#m-verso'))b.verso=$('#m-verso').value;
  if($('#m-per')){const v=$('#m-per').value;if(v==='mese'){b.dalMese=true;b.per=null}else{b.dalMese=false;b.per=leggiPer(v,b)}}
}
function salvaFinestra(nuova){
  leggiFinestra();const b=bozza;
  if(!(b.imp>0)){toast('Scrivi un importo maggiore di zero');$('#m-imp').focus();return}
  if(!b.data){toast('Manca la data');return}
  if(b.tipo==='giro'&&b.conto===b.verso){toast('Scegli due conti diversi');return}
  if(b.tipo==='coi'){
    if(!b.cat&&!b.det){toast('Scrivi almeno la categoria');return}
    const rc={data:b.data,ok:b.ok,cat:(b.cat||b.det).toUpperCase(),ogg:(b.det||b.cat).toUpperCase(),add:b.coiV==='add'?r2(b.imp):0,acc:b.coiV==='acc'?r2(b.imp):0};
    modifica(()=>{if(b.id)Object.assign(S.cointestato.find(x=>x.id===b.id),rc);else S.cointestato.push({id:nuovoId(),...rc});if(annoDi(b.data)!==S.anno)S.anno=annoDi(b.data)});
    toast(b.id?'Voce del cointestato aggiornata':'Voce del cointestato aggiunta',true);
    if(nuova){const v=b.coiV,d=b.data;bozza=null;apriMovimento(null,'coi');bozza.data=d;bozza.coiV=v;disegnaFinestra()}else chiudi();
    return;
  }
  const rec={data:b.data,det:b.det,ok:b.ok,eur:r2(b.tipo==='entrata'?-b.imp:b.imp),cat:b.tipo==='giro'?'':b.cat,conto:b.conto,nota:b.nota,rip:b.rip};
  if(b.tipo==='giro'){rec.giro=true;rec.verso=b.verso;if(b.dalMese&&puoMese(rec))rec.dalMese=true;if(isAcc(rec)&&b.per)rec.per=b.per}
  if(b.tipo==='uscita'&&b.altri)rec.altri=b.altri;
  if(b.tipo==='entrata'&&b.rimb){rec.rimb=b.rimb;if(!rec.det){const sp=S.movimenti.find(x=>x.id===b.rimb);rec.det='RIMBORSO'+(sp?' '+sp.altri.toUpperCase():'')}}
  modifica(()=>{
    if(b.id){const m=S.movimenti.find(x=>x.id===b.id);if(m.auto&&Math.abs(rec.eur-m.eur)>0.004){ricordaTolti([m]);delete m.auto}delete m.giro;delete m.verso;delete m.per;delete m.dalMese;delete m.altri;delete m.rimb;Object.assign(m,rec)}
    else S.movimenti.push({id:nuovoId(),...rec});
    if(annoDi(b.data)!==S.anno)S.anno=annoDi(b.data);
  });
  toast(b.id?'Movimento aggiornato':'Movimento aggiunto',true);
  if(nuova){const t=b.tipo;bozza=null;apriMovimento(null,t);bozza.data=b.data;bozza.conto=b.conto;disegnaFinestra()}else chiudi();
}
function chiudi(){$('#modale').innerHTML='';bozza=null;bozzaF=null}

/* ---- Finestra fattura (stessa finestra, campi della fattura) ---- */
let bozzaF=null;
function apriFattura(f){
  const m=f?S.movimenti.find(x=>x.fat===f.id&&x.fatParte!=='rimborso'):null;
  bozzaF=f?{nonImp:'',...f,incassata:m?m.ok:false,dataInc:m?m.data:f.data,conto:m?m.conto:'CONTO'}
          :{id:null,n:Math.max(0,...S.fatture.filter(x=>annoDi(x.data)===S.anno).map(x=>x.n))+1,data:oggiISO(),tipo:'APE',rif:'',prest:'',nonImp:'',rip:false,incassata:false,dataInc:oggiISO(),conto:'CONTO'};
  disegnaFattura();
}
function disegnaFattura(){
  if(!finMob()) return disegnaFatturaD();
  const b=bozzaF;
  $('#modale').innerHTML=`<div class="velo" data-act="chiudi-velo"><div class="finestra" role="dialog" aria-modal="true"><button type="button" class="fin-x" data-act="chiudi" title="Chiudi" aria-label="Chiudi">✕</button>
    <h3>${b.id?'Fattura n. '+b.n:'Nuova fattura'}</h3>
    <div class="campi"><label title="I tipi sono le categorie del gruppo Entrate: per aggiungerne uno crea la categoria in Impostazioni › Categorie">Tipo di fattura<select id="f-tipo">${tipiFat().map(([k,n])=>`<option value="${esc(k)}" ${b.tipo===k?'selected':''}>${esc(n)}</option>`).join('')}</select></label><label>Incasso sul conto<select id="f-conto">${contiMov().filter(c=>c.tipo!=='carta').map(c=>`<option value="${c.id}" ${c.id===b.conto?'selected':''}>${esc(c.nome)}</option>`).join('')}</select></label></div>
    <div class="importo"><span>€</span><input id="f-prest" inputmode="decimal" placeholder="prestazione" value="${b.prest===''?'':numIt(b.prest)}"></div>
    <div class="campi">
      <label>Data<input id="f-dinc" value="${b.dataInc?dataIt(b.dataInc):''}" placeholder="gg/mm/aaaa" autocomplete="off" title="Una sola data per fattura e incasso (anche prevista): quando arrivano i soldi basta la spunta Incassata"></label>
      <label>Cliente / riferimento<input id="f-rif" value="${esc(b.rif)}"></label>
      <label>N.<input id="f-n" inputmode="numeric" value="${b.n}"></label>
      <label title="Spese anticipate per il cliente: diritti, visure, Sister…">Spese non imponibili<input id="f-nonimp" inputmode="decimal" placeholder="0,00" value="${b.nonImp?numIt(b.nonImp):''}"></label>
    </div>
    <div class="campi f-sp">
      <label class="spunta"><input type="checkbox" id="f-inc" ${b.incassata?'checked':''}> Incassata</label>
      <label class="spunta"><input type="checkbox" id="f-rip" ${b.rip?'checked':''}> Si ripete ogni anno</label>
    </div>
    <div class="calcoli f-calc2" id="f-calc"></div>
    <p style="font-size:var(--f-piccolo);color:var(--grigio);margin:6px 0 0">Una sola data per la fattura e l'incasso: in Movimenti resta grigio finché non spunti "Incassata".</p>
    <div class="azioni">
      ${b.id?'<button class="btn chiaro" data-act="f-elimina" style="margin-right:auto">Elimina fattura</button>':''}
      <button class="btn chiaro" data-act="chiudi">Annulla</button>
      <button class="btn" data-act="f-salva">Salva</button>
    </div></div></div>`;
  calcoliFattura();
  setTimeout(()=>$('#f-prest')&&$('#f-prest').focus(),20);
}
function calcoliFattura(){
  if($('#f-calc')&&$('#f-calc').classList.contains('fin2-calc')) return calcoliFatturaD();
  const p=parseNum($('#f-prest').value), data=parseData($('#f-dinc').value)||oggiISO();
  if(!(p>0)){$('#f-calc').innerHTML='<span>Scrivi l\'importo della prestazione per vedere i calcoli.</span><b></b>';return}
  const c=calcFattura({prest:p,data}), ni=parseNum($('#f-nonimp').value)||0;
  $('#f-calc').innerHTML=`<span>Bollo (oltre € 77,47)</span><b>${euro(c.bollo)}</b>
    <span class="t">Fattura lorda</span><b class="t c-l">${euro(c.lordo)}</b>
    <span>Prestazione + bollo</span><b>${euro(c.conBollo)}</b>
    <span>Accantoni ${Math.round(c.perc*100)}%</span><b class="c-a">${euro(c.accant)}</b>
    <span>Integrativo 4%</span><b>${euro(c.integr)}</b>
    <span class="t">Netto</span><b class="t c-n">${euro(c.netto)}</b>${ni>0?`
    <div class="f-tot"><span>Totale da incassare<small>fattura lorda ${euro(c.lordo)} + spese non imponibili ${euro(ni)}</small></span><b>${euro(c.lordo+ni)}</b></div>`:''}`;
}
function salvaFattura(){
  const b=bozzaF;
  b.tipo=$('#f-tipo')?$('#f-tipo').value:b.tipo;b.prest=parseNum($('#f-prest').value);b.n=parseInt($('#f-n').value)||b.n;const d0=b.data,i0=b.dataInc;b.rif=$('#f-rif').value.trim();
  b.nonImp=parseNum($('#f-nonimp').value)||0;if(b.nonImp<0){toast('Le spese non imponibili devono essere positive');return}
  b.incassata=$('#f-inc').checked;b.dataInc=parseData($('#f-dinc').value)||'';b.data=b.dataInc; // Paolo 18/12: una sola data per fattura e incasso
  const fc=[...document.querySelectorAll('#f-conto')].find(x=>x.closest('label')); // il filtro dei Movimenti ha lo stesso id: prendo quello della finestra
  if(fc)b.conto=fc.value||b.conto;if($('#f-rip'))b.rip=$('#f-rip').checked;
  if(!(b.prest>0)){toast('Scrivi l\'importo della prestazione');return}
  if(!b.dataInc){toast('Manca la data');return}
  modifica(()=>scriviFattura(b));
  toast(b.id?'Fattura aggiornata':'Fattura salvata: incasso aggiunto in Movimenti',true);chiudi();
}
// scrive fattura + incasso (+ rimborso spese non imponibili) nell'archivio: la usano la finestra e la riga veloce della pagina Fatture
function scriviFattura(b){
    const rec={n:b.n,data:b.data,tipo:b.tipo,rif:b.rif,prest:r2(b.prest),nonImp:r2(b.nonImp),rip:b.rip};
    let f;
    if(b.id){f=S.fatture.find(x=>x.id===b.id);Object.assign(f,rec)}else{f={id:nuovoId(),...rec};S.fatture.push(f)}
    const L=calcFattura(f).lordo;
    let m=S.movimenti.find(x=>x.fat===f.id&&x.fatParte!=='rimborso');
    if(!m){m={id:nuovoId(),fat:f.id,det:(nomeTipo(f.tipo).toUpperCase()+' '+f.rif).trim(),nota:'',rip:false};S.movimenti.push(m)}
    Object.assign(m,{data:b.dataInc,ok:b.incassata,eur:-L,cat:catTipo(f.tipo),conto:b.conto,rip:b.rip});
    if(!b.id) m.det=(nomeTipo(f.tipo).toUpperCase()+' '+f.rif).trim();
    // parte non imponibile: rimborso nelle spese per attività (importo negativo = riduce le spese)
    let r=S.movimenti.find(x=>x.fat===f.id&&x.fatParte==='rimborso');
    if(f.nonImp>0){
      if(!r){r={id:nuovoId(),fat:f.id,fatParte:'rimborso',nota:'',rip:false};S.movimenti.push(r)}
      Object.assign(r,{det:('RIMBORSO SPESE '+nomeTipo(f.tipo).toUpperCase()+' '+f.rif).trim(),data:b.dataInc,ok:b.incassata,eur:-f.nonImp,cat:'spese per attività',conto:b.conto,rip:b.rip});
    }else if(r) S.movimenti=S.movimenti.filter(x=>x!==r);
    return f;
}


/* ---- Anno nuovo ---- */
function apriNuovoAnno(anno){
  const prec=anno-1, P=saldiMensili(prec,false)[12];
  const rip=S.movimenti.filter(m=>annoDi(m.data)===prec&&m.rip&&!m.fat).length, ripF=S.fatture.filter(f=>annoDi(f.data)===prec&&f.rip).length;
  const val={};S.conti.forEach(c=>val[c.id]=r2(P[c.id]||0));
  const perc=S.impostazioni.accantonamento[anno]??S.impostazioni.accantonamento[prec]??0.25;
  $('#modale').innerHTML=`<div class="velo" data-act="chiudi-velo"><div class="finestra larga" role="dialog" aria-modal="true"><button type="button" class="fin-x" data-act="chiudi" title="Chiudi" aria-label="Chiudi">✕</button>
    <h3>Crea il ${anno}</h3>
    <p style="margin-top:0">Ti propongo come saldi al 1° gennaio ${anno} quelli calcolati al 31/12/${prec}. Confrontali con gli estratti conto e correggi i centesimi prima di confermare.</p>
    ${campoSaldi(anno,val,'data-ns',P)}
    <div class="campi-anno" style="margin-top:12px">
      <label class="campo"><span class="c-nome">Accantonamento ${anno}</span><span class="c-input"><input id="ns-perc" value="${numIt(perc*100).replace(/,00$/,'')}" inputmode="decimal"><i>%</i></span><small>delle fatture lorde</small></label>
    </div>
    <h4 style="margin:14px 0 4px">Inarcassa e imposta ${anno}</h4>
    <p style="margin:0 0 6px;font-size:var(--f-piccolo);color:var(--grigio)">Sono le cifre del ${prec}: se hai già la comunicazione di Inarcassa correggile, altrimenti lo farai dopo in Impostazioni.</p>
    ${campiFiscali(anno,S.fiscale[anno]||S.fiscale[prec]||{},'data-nf')}
    <label style="display:flex;gap:6px;align-items:center;font-size:var(--f-piccolo);margin-top:6px"><input type="checkbox" id="nf-ok"> sono già le cifre comunicate da Inarcassa per il ${anno}</label>
    <p style="font-size:var(--f-piccolo);color:var(--grigio);margin:6px 0 0">In Movimenti compariranno da soli, come previsti sul Revolut, i pagamenti del ${anno}: Inarcassa rata I (giugno) e II (settembre), conguaglio del ${anno-1} (dicembre, o 3 rate nel ${anno+1} se lo rateizzi), F24 di giugno e di novembre. Gli importi si aggiornano da soli finché non li spunti come pagati o non li cambi a mano.</p>
    <div class="calcoli">
      <span>Movimenti con ↻ "si ripete ogni anno" ricopiati (da spuntare)</span><b>${rip}</b>
      <span>Fatture con ↻ ricopiate (incasso previsto)</span><b>${ripF}</b>
    </div>
    <p style="font-size:var(--f-piccolo);color:var(--grigio)">Il ${prec} resta com'è e lo ritrovi dal selettore dell'anno. Potrai correggere i saldi anche dopo, in Impostazioni.</p>
    <div class="azioni"><button class="btn chiaro" data-act="chiudi">Annulla</button><button class="btn" data-act="crea-anno" data-anno="${anno}">Conferma e crea il ${anno}</button></div>
  </div></div>`;
}
function creaAnno(anno){
  const prec=anno-1;
  const si={};for(const c of S.conti){const el=document.querySelector(`[data-ns="${c.id}"]`);const v=parseNum(el?el.value:0);if(isNaN(v)){toast('Controlla il saldo di '+c.nome);el&&el.focus();return}si[c.id]=r2(v)}
  const pv=parseNum($('#ns-perc').value);if(isNaN(pv)){toast('Percentuale non valida');return}
  const nf={};for(const el of document.querySelectorAll('[data-nf]')){let v=parseNum(el.value);if(isNaN(v)||v<0){toast('Controlla '+el.closest('.campo').querySelector('.c-nome').textContent);el.focus();return}nf[el.dataset.nf]=el.dataset.pc?v/100:v}
  const nfOk=$('#nf-ok')&&$('#nf-ok').checked;
  const sposta=iso=>{let d=(anno)+iso.slice(4);if(d.slice(5)==='02-29')d=anno+'-02-28';return d};
  modifica(()=>{
    S.impostazioni.saldiIniziali[anno]=si;
    S.impostazioni.accantonamento[anno]=pv/100;
    {const b=S.fiscale[anno]||{...(S.fiscale[prec]||{}),va:null,o:{}};delete b.vaPrev;S.fiscale[anno]={...b,...nf};if(nfOk)delete S.fiscale[anno].daAgg;else S.fiscale[anno].daAgg=true}
    S.fiscale[anno].autoPag=true;delete S.fiscale[anno].autoTolti;
    for(const m of S.movimenti.filter(m=>annoDi(m.data)===prec&&m.rip&&!m.fat&&!m.auto&&!['inarcassa','tasse stato'].includes(m.cat)))
      S.movimenti.push({...m,id:nuovoId(),data:sposta(m.data),ok:false});
    for(const f of S.fatture.filter(f=>annoDi(f.data)===prec&&f.rip)){
      const nf={...f,id:nuovoId(),data:sposta(f.data)};S.fatture.push(nf);
      const c=calcFattura(nf);
      S.movimenti.push({id:nuovoId(),data:nf.data,det:(nomeTipo(nf.tipo).toUpperCase()+' '+(nf.rif||'')).trim(),ok:false,eur:-c.lordo,cat:catTipo(nf.tipo),conto:'CONTO',nota:'',rip:true,fat:nf.id});
      if(nf.nonImp>0)S.movimenti.push({id:nuovoId(),data:nf.data,det:('RIMBORSO SPESE '+nomeTipo(nf.tipo).toUpperCase()+' '+(nf.rif||'')).trim(),ok:false,eur:-nf.nonImp,cat:'spese per attività',conto:'CONTO',nota:'',rip:true,fat:nf.id,fatParte:'rimborso'});
    }
    S.anno=anno;HM=null;
  });
  chiudi();toast(`Creato il ${anno}`,true);
}

/* ---- Categorie, conti e note (Impostazioni) ---- */
const BOLLE_NOMI=[['','fuori dai totali'],['entrate','Entrate'],['fisse','Spese fisse'],['variabili','Spese variabili'],['fiscali','Spese per attività']];
const TIPI_CONTO=[['conto','Conto corrente'],['carta','Carta di credito'],['salvadanaio','Accantonamenti'],['deposito','Deposito'],['contanti','Contanti']];
const catProtette=()=>new Set([...Object.values(TIPO_CAT),...S.fatture.map(f=>catTipo(f.tipo)),'spese per attività']);
const usoCat=id=>S.movimenti.filter(m=>m.cat===id).length;
const usoConto=id=>S.movimenti.filter(m=>m.conto===id||m.verso===id).length;
const usoNota=n=>S.movimenti.filter(m=>m.nota===n).length+S.cointestato.filter(c=>c.nota===n).length;
const nMov=n=>n?`${n} mov.`:'non usata';
const opz=(lista,v)=>lista.map(([k,n])=>`<option value="${esc(k)}" ${k===v?'selected':''}>${esc(n)}</option>`).join('');
const PASTELLI=[["#b8d8c4","menta"],["#cbe6c7","pistacchio"],["#8fb78f","matcha"],["#b4cccf","azzurro"],["#c4916b","caramello"],["#d9a7cf","malva"],["#f3b2ab","rosso"],["#f7d58a","zafferano"],["#f5c1bc","rosso chiaro"],["#e2dccd","grigio"]];
const pickCol=(attr,v)=>`<span class="col-pick"><button type="button" class="col-btn" data-col-apri style="--c:${v}" title="Cambia colore"></button><input type="color" class="col-nat" ${attr} value="${v}" tabindex="-1" aria-label="Colore"></span>`;
function apriColori(btn){
  chiudiColori();const inp=btn.parentNode.querySelector('.col-nat'), v=(inp.value||'').toLowerCase();
  const pop=document.createElement('div');pop.id='col-pop';
  pop.innerHTML=PASTELLI.map(([c,n])=>`<button type="button" data-col-v="${c}" class="${c===v?'on':''}" style="--c:${c}" title="${n}"></button>`).join('')+`<button type="button" class="piu ${PASTELLI.some(([c])=>c===v)?'':'on'}" data-col-piu title="Altri colori">+</button>`;
  document.body.appendChild(pop);const r=btn.getBoundingClientRect();
  pop.style.left=Math.min(window.innerWidth-pop.offsetWidth-8,r.left+window.scrollX)+'px';pop.style.top=(r.bottom+window.scrollY+6)+'px';
  pop._inp=inp;
}
function chiudiColori(){const p=$('#col-pop');if(p)p.remove()}
function scegliColore(inp,v){inp.value=v;const b=inp.parentNode.querySelector('.col-btn');if(b)b.style.setProperty('--c',v);inp.dispatchEvent(new Event('change',{bubbles:true}))}
function rigaCat(c){
  const u=usoCat(c.id), prot=catProtette().has(c.id);
  return `<div class="voce" data-cat="${esc(c.id)}">
    ${pickCol('data-cat-campo="colore"',c.colore)}
    <input type="text" data-cat-campo="nome" value="${esc(c.nome)}" aria-label="Nome categoria">
    <select data-cat-campo="bolla" aria-label="Macrocategoria">${opz(BOLLE_NOMI,c.bolla||'')}</select>
    <span class="uso">${nMov(u).replace('usata','usata')}</span>
    <span class="sposta" title="Sposta in un altro gruppo">⇄<select data-cat-campo="gruppo" aria-label="Sposta in un altro gruppo">${opz(S.gruppi.map(g=>[g.id,g.nome]),c.gruppo)}</select></span>
    <button class="x" data-act="cat-elimina" ${prot?'disabled title="Serve alle fatture: puoi rinominarla ma non eliminarla"':'title="Elimina"'}>✕</button></div>`;
}
function schedaCategorie(){
  return `<div class="scheda imp-cat"><h3>🏷️ Categorie</h3><p>Raccolte in gruppi. Il colore lo vedi in Movimenti e nel calendario; la macrocategoria dice in quale totale finiscono ("fuori dai totali" per i movimenti tra conti).</p>
  <div class="imp-gruppi">
  ${S.gruppi.map((g,i)=>{const cs=S.categorie.filter(c=>c.gruppo===g.id);return `<div class="gruppo-blocco" style="--g:${g.colore||'#e2dccd'}">
    <div class="gruppo-testa">${pickCol(`data-gr-col="${esc(g.id)}"`,g.colore||'#e2dccd')}<input type="text" data-gr-nome="${esc(g.id)}" value="${esc(g.nome)}" title="Nome del gruppo: clicca per cambiarlo">
      ${cs.length?'':`<button class="x" data-act="gr-elimina" data-gr="${esc(g.id)}" title="Elimina il gruppo vuoto">✕</button>`}</div>
    <div class="elenco"><div class="voce voce-testa"><span></span><span>Nome</span><span>Macrocategoria</span><span></span><span></span><span></span></div>${cs.map(rigaCat).join('')}</div>
    <button class="agg" data-act="cat-nuova" data-gr="${esc(g.id)}">+ Categoria in ${esc(g.nome)}</button></div>`}).join('')}
  <button class="gruppo-nuovo" data-act="gr-nuovo">+ Nuovo gruppo</button></div></div>`;
}
function schedaConti(){
  return `<div class="scheda imp-conti"><h3>🏦 Conti</h3><p>La sigla è il nome corto in Movimenti. Le carte si addebitano il mese dopo. Il saldo al 1° gennaio va in Dati di partenza.</p>
  <div class="elenco"><div class="voce v-conto voce-testa"><span></span><span>Nome</span><span>Sigla</span><span>Tipo</span><span>Dettaglio</span><span></span><span></span></div>
  ${S.conti.map(c=>{const u=usoConto(c.id), coi=c.tipo==='cointestato', prot=coi||c.id==='CONTO';
    const extra=c.tipo==='carta'?`<select data-conto-campo="addebito" title="Conto su cui si addebita">${opz(S.conti.filter(x=>x.tipo==='conto').map(x=>[x.id,'addebito su '+(x.sigla||x.id)]),c.addebito)}</select>`
      :coi?`<span class="c-input"><input type="text" data-conto-campo="quota" value="${numIt((c.quota??1)*100).replace(/,00$/,'')}" title="La tua quota"><i>%</i></span>`:'<span></span>';
    return `<div class="voce v-conto" data-cid="${esc(c.id)}">
      ${pickCol('data-conto-campo="colore"',c.colore)}
      <input type="text" data-conto-campo="nome" value="${esc(c.nome)}" aria-label="Nome del conto">
      <input type="text" data-conto-campo="sigla" value="${esc(c.sigla||c.id)}" aria-label="Sigla" style="text-transform:uppercase">
      <select data-conto-campo="tipo" ${prot?'disabled title="Il tipo di questo conto non si cambia"':''}>${coi?'<option>Cointestato</option>':opz(TIPI_CONTO,c.tipo)}</select>
      ${extra}
      <span class="uso">${coi?'pagina sua':nMov(u).replace('non usata','non usato')}</span>
      <button class="x" data-act="conto-elimina" ${prot?`disabled title="${coi?'Il cointestato ha la sua pagina: non si elimina':'È il conto principale (incassi delle fatture): non si elimina'}"`:'title="Elimina"'}>✕</button></div>`}).join('')}</div>
  <button class="agg" data-act="conto-nuovo">+ Nuovo conto</button></div>`;
}
function schedaNote(){
  return `<div class="scheda imp-note"><h3>📌 Note</h3>
  <p>Etichette per i movimenti. Con "colora la riga" la riga in Movimenti prende il colore della nota.</p>
  <div class="elenco"><div class="voce v-nota voce-testa"><span></span><span>Nome</span><span>Colora</span><span></span><span></span></div>${S.note.map((n,i)=>`<div class="voce v-nota" data-nid="${i}">
    ${pickCol('data-nota-campo="colore"',n.colore)}
    <input type="text" data-nota-campo="nome" value="${esc(n.nome)}" aria-label="Nome della nota">
    <label class="chk" title="Colora tutta la riga in Movimenti"><input type="checkbox" data-nota-campo="evidenzia" ${n.evidenzia?'checked':''}><span class="chk-t"> colora la riga</span></label>
    <span class="uso">${nMov(usoNota(n.nome))}</span>
    <button class="x" data-act="nota-elimina" title="Elimina (la nota sparisce dai movimenti)">✕</button></div>`).join('')}</div>
  <button class="agg" data-act="nota-nuova">+ Nuova nota</button></div>`;
}
function nomeLibero(base,usati){let n=base,i=2;while(usati.includes(n.toLowerCase()))n=base+' '+i++;return n}
function apriSposta(tipo,id){
  const isCat=tipo==='cat', el=isCat?S.categorie.find(c=>c.id===id):S.conti.find(c=>c.id===id);
  const n=isCat?usoCat(id):usoConto(id);
  const alt=isCat?S.categorie.filter(c=>c.id!==id).map(c=>[c.id,(S.gruppi.find(g=>g.id===c.gruppo)||{}).nome+' › '+c.nome])
                 :contiMov().filter(c=>c.id!==id).map(c=>[c.id,c.nome]);
  $('#modale').innerHTML=`<div class="velo" data-act="chiudi-velo"><div class="finestra" role="dialog" aria-modal="true"><button type="button" class="fin-x" data-act="chiudi" title="Chiudi" aria-label="Chiudi">✕</button>
    <h3>Elimina ${isCat?'la categoria':'il conto'} “${esc(el.nome)}”</h3>
    <p style="margin-top:0">${n} moviment${n===1?'o usa':'i usano'} ${isCat?'questa categoria':'questo conto'}. Dove li sposto?</p>
    <div class="campi"><label>Sposta in<select id="sposta-in">${opz(alt,'')}</select></label></div>
    <div class="azioni"><button class="btn chiaro" data-act="chiudi">Annulla</button><button class="btn" data-act="sposta-ok" data-tipo-el="${tipo}" data-id-el="${esc(id)}">Sposta ed elimina</button></div>
  </div></div>`;
}
function eliminaCon(tipo,id,verso){
  modifica(()=>{
    if(tipo==='cat'){S.movimenti.forEach(m=>{if(m.cat===id)m.cat=verso});S.categorie=S.categorie.filter(c=>c.id!==id)}
    else{S.movimenti.forEach(m=>{if(m.conto===id)m.conto=verso;if(m.verso===id)m.verso=verso});S.conti=S.conti.filter(c=>c.id!==id)}
  });
  toast((tipo==='cat'?'Categoria':'Conto')+' eliminat'+(tipo==='cat'?'a':'o'),true);
}
function focusUltimo(sel){setTimeout(()=>{const l=[...document.querySelectorAll(sel)].pop();if(l){l.focus();l.select&&l.select();l.scrollIntoView({block:'center'})}},30)}
/* ---- Impostazioni e backup ---- */
function aiutoSaldo(c,anno,valPrec){
  if(c.tipo==='carta') return 'carte di dicembre, escono a gennaio';
  if(c.tipo==='cointestato') return `saldo intero · tua quota ${Math.round((c.quota??1)*100)}%`;
  return valPrec!=null?`previsto al 31/12/${anno-1}: ${euro(valPrec)}`:'&nbsp;';
}
function campiFiscali(a,d,attr){
  const pcv=v=>numIt((+v||0)*100).replace(/,00$/,'').replace(/,(\d)0$/,',$1');
  const FK={s:'sogg',i:'integr',m:'mat',aS:'sogg',aI:'imposta'};
  const c=(k,nome,v,unit,aiuto)=>`<label class="campo col" style="--c:${FIS_COL[FK[k]||FK[k[0]]]}"><span class="c-nome"><i class="c-q"></i>${nome}</span><span class="c-input"><input ${attr}="${k}" ${unit==='%'?'data-pc="1"':''} value="${unit==='%'?pcv(v):numIt(+v||0)}" inputmode="decimal"><i>${unit}</i></span><small>${aiuto}</small></label>`;
  return `<div class="campi-anno campi-fis">
    ${c('s1','Soggettivo · rata I',d.s1,'€','minimi, si paga a giugno')}${c('s2','Soggettivo · rata II',d.s2,'€','minimi, si paga a settembre')}
    ${c('i1','Integrativo · rata I',d.i1,'€','minimi, si paga a giugno')}${c('i2','Integrativo · rata II',d.i2,'€','minimi, si paga a settembre')}
    ${c('m1','Maternità · rata I',d.m1,'€','si paga a giugno')}${c('m2','Maternità · rata II',d.m2,'€','si paga a settembre')}
    ${c('aS','Aliquota soggettivo',d.aS,'%','per il conguaglio Inarcassa')}${c('aI','Aliquota imposta',d.aI,'%','5% i primi 5 anni, poi 15%')}
    <label class="campo col" style="--c:${FIS_COL.sogg}"><span class="c-nome"><i class="c-q"></i>Conguaglio ${a}</span><span class="c-input"><select ${attr}="rate" class="c-sel"><option value="1" ${(+d.rate||1)>1?'':'selected'}>in un'unica rata (dicembre ${a+1})</option><option value="3" ${(+d.rate||1)>1?'selected':''}>in 3 rate nel ${a+2} (+1% interessi)</option></select></span><small>marzo, luglio, novembre</small></label>
  </div>`;
}
function campoSaldi(anno,valori,attr,prec){
  return `<div class="campi-anno">${S.conti.map(c=>`<label class="campo col" style="--c:${c.tipo==='cointestato'?'var(--coi)':c.colore||'#e2dccd'}"><span class="c-nome" title="${esc(c.nome)}"><i class="c-dot">${ico(ICONE[c.tipo]?c.tipo:"netto")}</i>${esc(c.nome)}</span>
    <span class="c-input"><input ${attr}="${c.id}" value="${numIt(+valori[c.id]||0)}" inputmode="decimal"><i>€</i></span>
    <small>${c.tipo==='carta'&&prec?`previste al 31/12/${anno-1}: ${euro(prec[c.id]||0)}`:aiutoSaldo(c,anno,prec?prec[c.id]||0:null)}</small></label>`).join('')}</div>`;
}
function schedaTrimPrec(a){ // serve solo se il IV trimestre dell'anno prima non è nell'app
  const d=datiTrim(a-1,4); if(d&&d.a===a-1&&d.q===4) return '';
  const tp=(S.impostazioni.trimPrec||{})[a]||{}, perc=S.impostazioni.accantonamento[a]??0.25;
  const inc=tp.inc||0, acc=tp.acc??inc*perc, att=tp.att||0, netto=inc-acc-att;
  const COL={inc:['#cbe6c7','entrate'],acc:['#ded7c9','salvadanaio'],att:[coloreCat('spese per attività')||'#f7d58a','fiscali']};
  const campo=(k,nome,v,aiuto,ph)=>`<label class="campo col" style="--c:${COL[k][0]}"><span class="c-nome"><i class="c-dot">${ico(COL[k][1])}</i>${nome}</span><span class="c-input"><input data-trimprec="${k}" value="${v==null?'':numIt(v)}" placeholder="${ph||''}" inputmode="decimal"><i>€</i></span><small>${aiuto}</small></label>`;
  return `<div class="tp-box"><h4>IV trimestre ${a-1} · per lo stipendio di gennaio – marzo ${a}</h4>
    <p>L'app parte dal 1° gennaio ${a}, quindi non conosce ottobre – dicembre ${a-1}. Scrivi questi tre numeri e il I trimestre avrà il suo stipendio come gli altri.</p>
    <div class="campi-anno">
      ${campo('inc','Incassato ott – dic '+(a-1),tp.inc,'entrate arrivate su Unicredit')}
      ${campo('acc','Accantonamento',tp.acc,tp.acc==null?'se lo lasci vuoto: '+Math.round(perc*100)+'% dell\'incassato':'quanto hai spostato sul Revolut',inc?numIt(inc*perc):'')}
      ${campo('att','Spese per l\'attività',tp.att,'pagate da Unicredit (Inarcassa, tasse…)')}
    </div>
    ${inc?`<div class="tp-ris"><span>Netto IV trim ${a-1} <b>${euro(netto)}</b></span><span>→ stipendio gen – mar <b>${euro(netto/3)}</b> al mese</span></div>`:''}
  </div>`;
}
function schedaTetto(a){
  const riga=y=>{const T=((S.impostazioni.tetto||{})[y])||{};return `<div class="tt-riga"><span class="tt-a">${y}</span>
    <label class="tt-base"><span>€ al mese</span><span class="tt-in"><input data-tetto="${y}" value="${T.base!=null?numIt(T.base).replace(/,00$/,''):''}" placeholder="nessuno" inputmode="decimal"></span></label>
    <div class="tt-mesi">${MESI3.map((n,i)=>{const v=T.m&&T.m[i+1]!=null?T.m[i+1]:null;return `<label class="${v!=null?'div':''}"><span>${n}</span><input data-tetto-m="${y}-${i+1}" value="${v!=null?numIt(v).replace(/,00$/,''):''}" placeholder="${T.base!=null?numIt(T.base).replace(/,00$/,''):''}" inputmode="decimal" title="Solo se ${MESI[i]} vuoi un tetto diverso"></label>`}).join('')}</div></div>`};
  return `<div class="imp-sez imp-tetto"><h4>${ico('variabili')} Tetto delle spese variabili</h4>
    <p>Quanto ti imposti di spendere al mese di variabili (le fisse no: sono obbligatorie; le spese di coppia con la nota DA DIVIDERE nemmeno: le tenete a parte su Splitwise). Se un mese vuoi un tetto diverso, scrivilo sotto il mese. Vuoto = nessun tetto.</p>
    ${riga(a)}${riga(a+1)}</div>`;
}