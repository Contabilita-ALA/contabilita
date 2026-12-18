function renderTrimestreInArrivo(){
  const q=+UI.trim||1;
  $('#main').innerHTML=`<h1>${ROMANI[q-1]} trimestre ${S.anno}</h1><div class="presto-box"><p><b>Pagina in arrivo.</b></p><p>Le pagine dei trimestri si stanno reimpostando da capo.</p><button class="btn" data-pag="home">Torna alla Home</button></div>`;
}
function renderPagina(){
  const p=UI.pagina;
  if(p==='home') return renderHome();
  if(p==='trimestre') return renderTrimestri(); // Paolo 1/12: una pagina, 4 colonne + anno + I trim dell'anno dopo
  if(p==='trimestreB') return renderTrimestreB(); // Paolo 13/11: proposta B "Bilancio e cose da fare" (il vecchio renderTrimestre resta nel codice)
  if(p==='movimenti') return renderMovimenti();
  if(p==='impostazioni') return renderImpostazioni();
  if(p==='fatture') return renderFatture();
  if(p==='radames') return renderRadames();
  if(p==='anno') return conScen(renderAnno); // segue il tasto incassato/previsto
  if(p==='cointestato') return renderCointestato();
  if(p==='conti') return renderContiRisparmi();
  if(p==='fiscale') return renderFiscale();
  if(p==='annuario') return renderAnnuario();
  if(p==='previsione') return renderPrevisione();
  if(p==='obiettivi'||p==='fatturare'){UI.pagina='conti';return renderContiRisparmi()} // Paolo 9/12: tolta Fatturare e risparmiare, gli obiettivi sono in Conti e risparmi
  if(p==='calendario') return renderCalendario(); // registro: mostra tutto (fatture attese comprese), come Movimenti
  if(!PAGINE.some(x=>x[0]===p)){UI.pagina='home';return renderHome()}
  const nome=PAGINE.find(x=>x[0]===p)[1];
  $('#main').innerHTML=`<h1>${esc(nome)}</h1><div class="presto-box"><p><b>Pagina in arrivo.</b></p><p>Costruiamo una pagina alla volta: questa arriva dopo che hai approvato <b>Movimenti</b>.</p><button class="btn" data-pag="movimenti">Vai a Movimenti</button></div>`;
}


/* ---- Fatture ---- */
document.addEventListener('change',e=>{if(e.target.id==='f-tipo'&&bozzaF)bozzaF.tipo=e.target.value});
const TIPI_COL={APE:'#bfe3c8',PRATICHE:'#f7c8a8',RADAMES:'#cfc7e8'}, TIPI_NOM={APE:'APE',PRATICHE:'Pratiche',RADAMES:'Radames'};
function tipiFat(){const L=catFatturabili().map(c=>{const k=codiceTipo(c);return [k,TIPI_NOM[k]||c.nome.replace(/^./,x=>x.toUpperCase()),c.colore||TIPI_COL[k]||'#e2dccd']});
  S.fatture.forEach(f=>{if(f.tipo&&!L.some(x=>x[0]===f.tipo))L.push([f.tipo,f.tipo,'#e2dccd'])});return L}
const coloreTipo=t=>(tipiFat().find(x=>x[0]===t)||[0,0,'#e2dccd'])[2];
const nomeTipo=t=>(tipiFat().find(x=>x[0]===t)||[0,t])[1];
function datiFatture(a){
  const oggi=oggiISO();
  return S.fatture.filter(f=>annoDi(f.data)===a).sort((x,y)=>x.data.localeCompare(y.data)||x.n-y.n).map(f=>{
    const c=calcFattura(f), m=S.movimenti.find(x=>x.fat===f.id&&x.fatParte!=='rimborso');
    return {f,c,m,inc:!!(m&&m.ok),dataInc:m?m.data:null,fut:f.data>oggi}});
}
function prestDaLordo(L){ // lordo (incasso) -> prestazione
  const A=S.impostazioni.aliquote, cb=L/(1+A.integrativo), s=S.impostazioni.bolloSoglia+S.impostazioni.bollo;
  return Math.max(0, cb>s?cb-S.impostazioni.bollo:(cb>S.impostazioni.bolloSoglia?S.impostazioni.bolloSoglia:cb));
}
function pillPerc(chi,perc,lunga){
  const v=numIt(Math.round(perc*1000)/10).replace(/,0+$/,'');
  return `<button class="pp${lunga?' pp-l':''}" data-pp="${chi}" title="Clicca per cambiare la percentuale${chi==='anno'?' di accantonamento del '+S.anno+' (vale per tutte le fatture dell\'anno)':chi==='prev'?' di accantonamento del '+(S.anno+1)+' (vale per tutte le fatture del '+(S.anno+1)+', anche prima di aprire l\'anno)':' solo per questo calcolo'}">${lunga?'accantono ':''}<b>${v}%</b><i>✎</i></button>`;
}
function apriPill(btn){
  const chi=btn.dataset.pp, cur=chi==='anno'?(S.impostazioni.accantonamento[S.anno]??0.25):chi==='prev'?(S.impostazioni.accantonamento[S.anno+1]??S.impostazioni.accantonamento[S.anno]??0.25):percCalc();
  const inp=document.createElement('input');inp.className='pp-in';inp.inputMode='decimal';inp.value=numIt(Math.round(cur*1000)/10).replace(/,0+$/,'');
  const wrap=document.createElement('span');wrap.className='pp pp-ed'+(btn.classList.contains('pp-l')?' pp-l':'');wrap.append(inp,Object.assign(document.createElement('em'),{textContent:'%'}));
  btn.replaceWith(wrap);inp.focus();inp.select();
  let fatto=false;
  const fine=ok=>{if(fatto)return;fatto=true;const v=parseNum(inp.value);
    if(ok&&v>=0&&v<100&&Math.abs(v/100-cur)>1e-9){
      if(chi==='anno'){modifica(()=>S.impostazioni.accantonamento[S.anno]=v/100);toast('Accantonamento '+S.anno+': '+inp.value+'%',true)}
      else if(chi==='prev'){modifica(()=>S.impostazioni.accantonamento[S.anno+1]=v/100);toast('Accantonamento '+(S.anno+1)+': '+inp.value+'%',true)}
      else{UI.fcPerc=v/100;salvaUI();render()}
    } else render();};
  inp.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();fine(true)}else if(e.key==='Escape'){e.stopPropagation();fine(false)}});
  inp.addEventListener('blur',()=>fine(true));
}
function percCalc(){return UI.fcPerc!=null?UI.fcPerc:(S.impostazioni.accantonamento[S.anno]??0.25)}
function renderCalcFat(){
  const box=$('#fc-out'); if(!box) return;
  const a=S.anno, perc=percCalc(), x=parseNum(($('#fc-x')||{}).value||''), da=UI.fcDa||'prest';
  if(!(x>0)){box.innerHTML=`<p class="fc-vuoto">Scrivi un importo: ${da==='prest'?'la prestazione che chiedi al cliente':da==='lordo'?'quanto vuoi incassare in tutto':'quanto vuoi avere in mano dopo l\'accantonamento'}. I calcoli sono gli stessi della finestra + Fattura.</p>`;return}
  const p=da==='prest'?x:da==='lordo'?prestDaLordo(x):prestDaLordo(x/(1-perc)), c=calcFattura({prest:p,data:a+'-06-01'});
  c.accant=c.lordo*perc; c.netto=c.lordo-c.accant;
  const ev=k=>(k===da?' class="fc-on"':'');
  box.innerHTML=`<div class="fc-g">
      <span class="fc-p${da==='prest'?' fc-on':''}">Prestazione</span><b class="fc-p${da==='prest'?' fc-on':''}">${euro(p)}</b>
      <span title="2 € se la prestazione supera 77,47 €">+ bollo</span><b>${euro(c.bollo)}</b>
      <span>+ integrativo 4%</span><b>${euro(c.integr)}</b>
      <span class="t c-l${da==='lordo'?' fc-on':''}">= fattura lorda</span><b class="t c-l${da==='lordo'?' fc-on':''}">${euro(c.lordo)}</b>
    </div><div class="fc-g">
      <span>Reddito 78%</span><b>${euro(c.reddito)}</b>
      <span title="soggettivo Inarcassa 14,5% + imposta sostitutiva 15%">contributi e tasse</span><b>${euro(c.sogg+c.stato)}</b>
      <span class="c-a">accanton. ${Math.round(perc*100)}%</span><b class="c-a">${euro(c.accant)}</b>
      <span class="t c-n${da==='netto'?' fc-on':''}">= netto in mano</span><b class="t c-n${da==='netto'?' fc-on':''}">${euro(c.netto)}</b>
    </div><div class="fc-az"><span>Volume d'affari ${euro(c.conBollo)}</span><button class="btn piccolo" data-fc-crea="${r2(p)}" title="Apre la finestra + Fattura con questa prestazione">+ Crea<span class="fc-lungo"> questa fattura</span></button></div>`;
}
let FT_TIPO_COL=['pr','md','nt','mn','mm']; // colonne della tabella Per tipo (Paolo 18/12)
function renderFatture(){
  const a=S.anno, L=datiFatture(a), perc=S.impostazioni.accantonamento[a]??0.25;
  const som=(arr,k)=>arr.reduce((s,x)=>s+x.c[k],0);
  const vol=som(L,'conBollo'), lordo=som(L,'lordo'), acc=som(L,'accant'), netto=som(L,'netto');
  const Li=L.filter(x=>x.inc), Ld=L.filter(x=>!x.inc), lordoInc=som(Li,'lordo'), lordoDa=som(Ld,'lordo');
  const kpi=(cls,ic,tit,val,sub,dl)=>`<div class="tq-k ${cls}"><div class="tq-k-t"><span>${ico(ic)}${tit}</span>${dl||''}</div><div class="tq-k-v">${val}</div><div class="tq-k-s">${sub}</div></div>`;
  const Lx=pvBase()==='prev'?L:Li, sx=pvBase()==='prev'?(Ld.length?`tutte le fatture, anche ${Ld.length} da incassare`:'tutte incassate'):'fatture già incassate';
  const kpis=kpi('k-vol','fattura','Volume d\'affari',euro(som(Lx,'conBollo')),sx,`<span class="ft-mese ft-mv" title="fatture incassate su quelle dell'anno · volume = prestazioni + bollo">${Li.length} di ${L.length} fatture</span>`)
    +kpi('k-e','entrate','Reddito professionale IRPEF 78%',euro(som(Lx,'reddito')),sx)
    +kpi('k-a','salvadanaio','Da accantonare',euro(som(Lx,'accant')),sx)
    +kpi('k-net','netto','Netto',euro(som(Lx,'netto')),sx,`<span class="ft-mese" title="netto diviso 12">circa <b>${euro(Math.round(som(Lx,'netto')/12)).replace(/,00$/,'')}</b> al mese</span>`);
  // tabella
  const ap=UI.fatAperta;
  const righe=[...L].sort((x,y)=>(+x.f.n||0)-(+y.f.n||0)).map(x=>{const {f,c,m}=x, aperta=ap===f.id; // elenco nell'ordine dei numeri (Paolo 18/12)
    const stato=x.inc?`<span class="ft-inc ok" title="Incassata il ${dataIt(x.dataInc)}">${SVG_OK}<em>${dataIt(x.dataInc).slice(0,5)}</em></span>`
      :`<span class="ft-inc" title="${x.dataInc?'Incasso previsto il '+dataIt(x.dataInc):'Non incassata'}">${SVG_PREV}<em>${x.dataInc?dataIt(x.dataInc).slice(0,5):''}</em></span>`;
    const det=aperta?`<div class="ft-det"><div class="ft-det-g">
        <span>Prestazione</span><b>${euro(+f.prest||0)}</b>
        <span>+ bollo ${c.bollo?'(oltre € 77,47)':'(non dovuto)'}</span><b>${euro(c.bollo)}</b>
        <span>= volume d'affari</span><b>${euro(c.conBollo)}</b>
        <span>+ integrativo Inarcassa 4%</span><b>${euro(c.integr)}</b>
        <span class="t">= fattura lorda (incasso)</span><b class="t c-l">${euro(c.lordo)}</b>
      </div><div class="ft-det-g">
        <span>Reddito imponibile 78%</span><b>${euro(c.reddito)}</b>
        <span>− soggettivo Inarcassa 14,5%</span><b>${euro(c.sogg)}</b>
        <span>= base imposta</span><b>${euro(c.base)}</b>
        <span>imposta sostitutiva 15%</span><b>${euro(c.stato)}</b>
        <span class="t">da accantonare ${Math.round(c.perc*100)}%</span><b class="t c-a">${euro(c.accant)}</b>
        <span class="t">netto (lordo − accantonamento)</span><b class="t c-n">${euro(c.netto)}</b>
      </div><div class="ft-det-a">${f.nonImp>0?`<span>+ spese non imponibili ${euro(f.nonImp)}</span>`:''}<button class="btn piccolo" data-fat-mod="${f.id}">✎ Modifica</button></div></div>`:'';
    return `<div class="ft-r ${x.inc?'':'prev'} ${x.fut?'fut':''} ${aperta?'aperta':''}" data-fat-apri="${f.id}" title="Clicca per il dettaglio dei calcoli">
      <span class="ft-n">${f.n}</span><span class="ft-s">${stato}</span>
      <span><i class="ft-tipo" style="--c:${coloreTipo(f.tipo)}">${esc(nomeTipo(f.tipo))}</i></span>
      <span class="ft-c">${esc(f.rif||'—')}</span><span class="n">${numIt(+f.prest||0)}</span><span class="n ft-v">${numIt(c.conBollo)}</span><span class="n ft-i">${numIt(c.integr)}</span><span class="n ft-l">${numIt(c.lordo)}</span><span class="n ft-a">${numIt(c.accant)}</span><span class="n ft-nt">${numIt(c.netto)}</span></div>${det}`}).join('');
  const tab=`<div class="ft-tab"><div class="ft-r h"><span>n.</span><span>data</span><span>tipo</span><span>cliente</span><span class="n">prestazione</span><span class="n" title="volume d'affari = prestazione + bollo">volume</span><span class="n" title="contributo integrativo Inarcassa 4%">integr. 4%</span><span class="n">lordo</span><span class="n" title="da accantonare per tasse e Inarcassa">accanton.</span><span class="n" title="lordo meno accantonamento">netto</span></div>
    <div class="ft-corpo">${righe||'<p class="vuoto">Nessuna fattura in questo anno.</p>'}</div>
    <div class="ft-r tot"><span></span><span></span><span></span><span>${L.length} fatture</span><span class="n">${numIt(L.reduce((s,x)=>s+(+x.f.prest||0),0))}</span><span class="n">${numIt(vol)}</span><span class="n ft-i">${numIt(som(L,'integr'))}</span><span class="n">${numIt(lordo)}</span><span class="n ft-a">${numIt(acc)}</span><span class="n ft-nt">${numIt(netto)}</span></div></div>`;
  // mese per mese per tipo
  const perM=MESI3.map((n,i)=>{const r={n};tipiFat().forEach(([t])=>r[t]=L.filter(x=>meseDi(x.f.data)===i+1&&x.f.tipo===t).reduce((s,x)=>s+x.c.conBollo,0));r.tot=tipiFat().reduce((s,[t])=>s+r[t],0);return r});
  const maxM=Math.max(1,...perM.map(r=>r.tot)), oggiM=new Date().getFullYear()===a?new Date().getMonth()+1:0;
  const kf=v=>v>=1000?(v/1000).toFixed(1).replace('.',',').replace(',0','')+'k':Math.round(v)+'';
  const barre=perM.map((r,i)=>`<div class="fm-col ${i+1===oggiM?'ora':''}" title="${MESI[i]}: ${euro(r.tot)}${tipiFat().map(([t,nm])=>r[t]?' · '+nm+' '+euro(r[t]):'').join('')}"><span class="fm-v">${r.tot?kf(r.tot):''}</span><div class="fm-b" style="height:${r.tot/maxM*100}%">${tipiFat().map(([t,,col])=>r[t]?`<i style="flex:${r[t]};background:${col}"></i>`:'').join('')}</div><span class="fm-n">${r.n}</span></div>`).join('');
  const leg=tipiFat().map(([t,nm,col])=>`<span><i style="background:${col}"></i>${nm}</span>`).join('');
  // per tipo
  const perT=tipiFat().map(([t,nm,col])=>{const xs=L.filter(x=>x.f.tipo===t), v=xs.reduce((s,x)=>s+x.c.conBollo,0), pr=xs.reduce((s,x)=>s+(+x.f.prest||0),0), nt=xs.reduce((s,x)=>s+x.c.netto,0);return {t,nm,col,n:xs.length,v,pr,nt,media:xs.length?pr/xs.length:0,mNet:xs.length?nt/xs.length:0}});
  const i0=v=>numIt(Math.round(v)).replace(/,00$/,''), totN=L.length, totPr=perT.reduce((s,r)=>s+r.pr,0);
  // mesi per la media mensile: anno in corso = mesi trascorsi (mese attuale compreso), altri anni = 12
  const oggiD=new Date(), mesiM=oggiD.getFullYear()===a?oggiD.getMonth()+1:12;
  const cols=FT_TIPO_COL.map(k=>({
    pr:['n','totale delle prestazioni','prestaz.',r=>i0(r.pr)],
    md:['n ft-md','prestazione media per pratica','media',r=>r.n?i0(r.pr/r.n):'—'],
    nt:['n ft-nt','totale netto (lordo − accantonamento '+Math.round(perc*100)+'%)','netto',r=>i0(r.nt)],
    mn:['n ft-nt ft-md','netto medio per pratica (lordo − '+Math.round(perc*100)+'%)','media<br>netta',r=>r.n?i0(r.nt/r.n):'—'],
    mm:['n ft-nt ft-mm','netto diviso '+mesiM+' mesi: quanto rende questo tipo in un mese','al mese',r=>i0(r.nt/mesiM)]}[k]));
  const celle=r=>cols.map(([c,,,f])=>`<span class="${c}">${f(r)}</span>`).join('');
  const tipoR=perT.map(r=>`<div class="r" title="${r.nm}: ${r.n} ${r.n===1?'pratica':'pratiche'} · ${totPr?Math.round(r.pr/totPr*100):0}% delle prestazioni"><span><i class="ft-tipo" style="--c:${r.col}">${r.nm}</i></span><span class="tq-cr-b"><i style="width:${totPr?r.pr/totPr*100:0}%;background:${r.col}"></i></span><span class="n">${r.n}</span>${celle(r)}</div>`).join('')
    +`<div class="r tot"><span>totale</span><span></span><span class="n">${totN}</span>${celle({n:totN,pr:totPr,nt:netto})}</div>`;
  const tipoH=`<div class="r h"><span></span><span title="quota delle prestazioni">quota</span><span class="n" title="numero di pratiche">n.</span>${cols.map(([c,t,h])=>`<span class="${c}" title="${t}">${h}</span>`).join('')}</div>`;
  const calcSalv=UI.fcX||'', daSalv=UI.fcDa||'prest';
  $('#main').innerHTML=`<div class="tq ft">
    <div class="tq-testa"><h1>Fatture ${a}</h1>${pillPerc('anno',perc,true)}<span class="tq-conf">una sola data per fattura e incasso · l'incasso si segna con la spunta</span></div>
    <div class="tq-kpi">${kpis}</div>
    <div class="ft-due">
      <section class="tq-p ft-tp"><h3>${ico('fattura')} Le fatture del ${a}<small>clicca una riga per il dettaglio</small></h3>${tab}</section>
      <div class="ft-dx">
        <section class="tq-p"><h3>${ico('anno')} Fatturato mese per mese<small class="fm-leg">${leg}</small></h3><div class="fm-graf">${barre}</div></section>
        <section class="tq-p ft-pt"><h3>${ico('entrate')} Per tipo</h3><div class="tq-tab ft-ttab">${tipoH}${tipoR}</div></section>
        <section class="tq-p ft-calc"><h3>${ico('netto')} Calcola una fattura<small class="pp-w">accantono ${pillPerc('calc',percCalc())}${UI.fcPerc!=null&&Math.abs(UI.fcPerc-perc)>1e-9?`<button class="pp-r" data-pp-reset title="Torna alla percentuale dell'anno (${Math.round(perc*100)}%)">↺</button>`:''}</small></h3>
          <div class="fc-in"><span class="fc-da">${[['prest','prestazione'],['lordo','lordo'],['netto','netto']].map(([v,n])=>`<button data-fc-da="${v}" class="${daSalv===v?'on':''}">${n}</button>`).join('')}</span><label>€<input id="fc-x" inputmode="decimal" placeholder="importo" value="${esc(calcSalv)}"></label></div>
          <div id="fc-out"></div></section>
      </div>
    </div></div>`;
  renderCalcFat();
}

/* ---- Radames ---- */
const GSETT=['dom','lun','mar','mer','gio','ven','sab'];
function radDi(a){
  if(!S.radames) S.radames={};
  if(!S.radames[a]){const p=S.radames[a-1];S.radames[a]={base:p?[...p.base]:[0,0,0,0],mezza:p?p.mezza:33.5,extra:[0,0,0,0],extraNota:['','','',''],assenze:[],fine:[null,null,null]}}
  const R0=S.radames[a];
  if(!Array.isArray(R0.fine)){ // anni già segnati: le assenze spostate a mano nel trimestre dopo diventano il confine del trimestre
    R0.fine=[null,null,null];
    for(let q=1;q<=3;q++){
      const qa=R0.assenze.filter(x=>x.q===q||x.q===q+1), fq=fineRad(a)[q-1].d;if(!qa.some(x=>x.q===q?x.d>fq:x.d<=fq))continue;
      const sp=qa.filter(x=>x.q===q+1&&Math.ceil(meseDi(x.d)/3)===q).map(x=>x.d).sort(), re=qa.filter(x=>x.q===q).map(x=>x.d).sort();
      R0.fine[q-1]=sp.length?giornoPiu(sp[0],-1):re[re.length-1];
    }
  }
  return R0;
}
const giornoPiu=(d,n)=>{const t=new Date(d+'T12:00');t.setDate(t.getDate()+n);return t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0')};
const fineCal=(a,q)=>giornoPiu(`${q===4?a+1:a}-${String(q===4?1:q*3+1).padStart(2,'0')}-01`,-1);
function fineRad(a){ // ultimo giorno di ogni trimestre: scelto a mano, altrimenti il giorno prima della fattura (se emessa prima della fine), altrimenti fine del trimestre di calendario
  const R0=radDi(a), E=[];
  for(let q=1;q<=4;q++){
    const cal=fineCal(a,q), ini=q===1?a+'-01-01':giornoPiu(E[q-2].d,1);let d=cal,da='cal';
    if(q<4){const m=R0.fine[q-1],f=fatturaRad(a,q);
      if(m){d=m;da='mano'}else if(f&&f.data<=cal&&f.data>ini){d=giornoPiu(f.data,-1);da='fat'}}
    if(d<ini||d>=a+'-12-31'&&q<4){d=cal;da='cal'}
    E.push({q,ini,d,da,cal});
  }
  return E;
}
function trimRad(a,d){const E=fineRad(a);for(const e of E)if(d<=e.d)return e.q;return 4}
function festivi(a){ // festività nazionali (Pasquetta compresa)
  const f=new Set(['01-01','01-06','04-25','05-01','06-02','08-15','11-01','12-08','12-25','12-26'].map(x=>a+'-'+x));
  const A=a%19,B=Math.floor(a/100),C=a%100,D=Math.floor(B/4),E=B%4,F=Math.floor((B+8)/25),G=Math.floor((B-F+1)/3),H=(19*A+B-D-G+15)%30,I=Math.floor(C/4),K=C%4,L=(32+2*E+2*I-H-K)%7,M=Math.floor((A+11*H+22*L)/451),mese=Math.floor((H+L-7*M+114)/31),g=((H+L-7*M+114)%31)+1;
  const pq=new Date(a,mese-1,g+1);f.add(a+'-'+String(pq.getMonth()+1).padStart(2,'0')+'-'+String(pq.getDate()).padStart(2,'0'));
  return f;
}
function fatturaRad(a,q){return S.fatture.filter(f=>f.tipo==='RADAMES'&&annoDi(f.data)===a&&Math.ceil(meseDi(f.data)/3)===q).sort((x,y)=>x.data.localeCompare(y.data))[0]||null}
function datiRad(a){
  const R0=radDi(a), E=fineRad(a), qDi=d=>{for(const e of E)if(d<=e.d)return e.q;return 4};
  return [1,2,3,4].map(q=>{
    const ass=R0.assenze.filter(x=>qDi(x.d)===q), mezze=ass.filter(x=>!x.comp).reduce((s,x)=>s+x.mezze,0), comp=ass.filter(x=>x.comp).reduce((s,x)=>s+x.mezze,0);
    // compensata in un giorno feriale = assenza già recuperata (non si scala); compensata di sabato, domenica o festivo = mezza giornata lavorata in più, che recupera un'assenza
    const fest=festivi(a), lav=ass.filter(x=>x.comp&&(fest.has(x.d)||[0,6].includes(new Date(x.d+'T12:00').getDay()))).reduce((s,x)=>s+x.mezze,0);
    const netteM=Math.max(0,mezze-lav), avanzoM=Math.max(0,lav-mezze);
    const lim=E[q-1], base=+R0.base[q-1]||0, extra=+R0.extra[q-1]||0, ded=netteM*R0.mezza, da=base-ded+extra, f=fatturaRad(a,q);
    const m=f?S.movimenti.find(x=>x.fat===f.id&&x.fatParte!=='rimborso'):null;
    return {q,lim,ass,mezze,comp,lav,netteM,avanzoM,base,extra,ded,da,f,inc:!!(m&&m.ok),diff:f?r2((+f.prest||0)-da):0};
  });
}