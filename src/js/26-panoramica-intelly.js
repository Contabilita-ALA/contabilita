/* ===== Panoramica (Paolo 18/12, sul modello che ha mandato) =====
   A sinistra: saluto con una frase che riassume la giornata, quattro riquadri colorati con le cifre e un piccolo grafico ciascuno,
   sotto i prossimi pagamenti e le cose da fare. A destra: calendario del mese e la giornata scelta.
   Regole di Paolo: niente barre con la lineetta; incassato/previsto solo dal selettore in alto (qui conta quello scelto).
   Usa solo calcoli già esistenti (h3Dati, budStip, h3Anno, datiFatture, paMesi, calEventi): nessuna logica contabile nuova. */
var PN_CAL=null, PN_GIORNO=null, PD_PREV='lato'; // PD_PREV: 'sotto' o 'lato' (dove sta il previsto, in piccolo) // mese mostrato nel calendario e giorno scelto (solo per la sessione)

function renderPanoramica(){
  const X=h3Dati(), {a,m}=X, d=new Date(), nm=MESI[m-1], prev=pvBase()==='prev';
  const GS=['domenica','lunedì','martedì','mercoledì','giovedì','venerdì','sabato'];
  const n0=v=>numIt(Math.round(Math.abs(v))).replace(/,00$/,''), e0=v=>(v<-0.5?'−\u00a0':'')+'€\u00a0'+n0(v);
  // --- questo mese
  const P=budStip(a,m), conT=P.T!=null&&P.completo, resta=conT?P.rim:P.restaStip;
  const LF=datiFatture(a);
  // --- da fare
  const AR=X.corr?h3AllarmeRev():null, SG=paSegnali(a,m);
  const fare=[...(AR?[{st:'no',tit:`Il Revolut non basta per il ${+AR.primo.d.slice(8)} ${MESI3[+AR.primo.d.slice(5,7)-1]}`,sub:`sposta ${paE(Math.ceil(AR.min))} da Unicredit`,att:`data-rev-sposta="${Math.ceil(AR.min)}"`,az:'Registra'}]:[]),
    ...X.fare.filter(f=>f.st!=='fatto').map(f=>({...f,az:f.az?f.az.replace(' →','').replace(/^./,c=>c.toUpperCase()):''})),
    ...SG.map(s=>({st:'seg',tit:`${nomeCat(s.k)[0].toUpperCase()+nomeCat(s.k).slice(1)}: ${paE(s.ora)} a ${nm}`,sub:`+${s.p}% rispetto alla media di ${paE(s.med)}`,att:`data-an-vai="${esc(s.k)}" data-m="${m}"`,az:'Vedi'}))];
  const nInc=LF.filter(x=>!x.inc&&x.dataInc&&x.dataInc<=X.oggi).length;
  // --- frase del giorno
  const ora=d.getHours(), saluto=ora<13?'Buongiorno':ora<18?'Buon pomeriggio':'Buonasera', nome=(S.impostazioni.nome||'').trim();
  const frase=X.corr?`Oggi è ${GS[d.getDay()]} ${d.getDate()} ${nm}.` // Paolo 2/1/2027: solo la data (budget e cose da fare sono già nei riquadri e nel pulsante in alto)
    :`Stai guardando il ${a}.`;
  const D0=(()=>{try{return datiConti(a)}catch(e){return null}})(), ini=D0?D0.tot(D0.serie[0]):null;
  // --- Paolo 30/12: tre riquadri-domanda. Spese sempre al lordo: rimborsi e regali (importi negativi nelle variabili) alzano il budget
  //     invece di comparire come spese col segno +, così un regalo girato sul Revolut non compare due volte. Stessi totali di budStip.
  const GU=giriUni(a,[m]), q=Math.ceil(m/3), mProx=MESI[m%12];
  const isVar=x=>!x.giro&&daUni(x)&&bollaMov(x)==='variabili'&&!diCoppia(x), mv=f=>S.movimenti.filter(x=>annoDi(x.data)===a&&meseDi(x.data)===m&&f(x));
  const vl=mv(x=>isVar(x)&&x.eur>0).reduce((s,x)=>s+x.eur,0), rimb=vl-P.sp; // P.sp = variabili al netto dei rimborsi
  const Tb=(conT?P.T:P.base)+rimb, baseL=P.base+rimb, dS=Math.min(Tb,Math.max(0,baseL)), ext=Math.max(0,Tb-Math.max(0,baseL));
  const uS=Math.min(vl,dS), uR=Math.max(0,vl-dS), pc=(u,c)=>c>0?Math.min(100,u/c*100):u>0?100:0;
  const st=(cls,tit,v,sx,u,cap,giu)=>`<div class="pd-st ${cls}"><b class="t">${tit}</b><b class="v ${v<-0.5?'neg':''}">${e0(v)}</b><small>${sx}</small><small class="r">restano</small><span class="tr"><i style="width:${pc(u,cap)}%"></i></span><small class="g">${giu}</small></div>`;
  // Paolo 2/1/2027: anche il riquadro scuro a tessere centrate (nome, cifra, "di …", spiegazione), come gli altri riquadri
  const dt=(cls,tit,v,di,sub)=>`<div class="pd-qt pd-dk ${cls}"><h2>${tit}</h2><b class="pn-big ${v<-0.5?'neg':''}">${e0(v)}</b><small class="pd-pv">${di||'&nbsp;'}</small><p class="pn-sub">${sub||'&nbsp;'}</p></div>`; // riga vuota: stesse righe delle tessere accanto, cifre allineate
  const k1=`<section class="pn-p pd-qb pd-q1" data-tb-tet="${a}-${q}" title="${conT?'Budget del mese: clicca per cambiarlo':'Clicca per fissare un budget delle variabili'}">
      <strong class="pd-qq">Quanto posso ancora spendere?</strong><div class="pd-qg">
      ${dt('pd-dk-tot','Restano a '+nm,resta,`/ ${e0(Tb)}`,X.corr&&X.gRest>1&&resta>0.5?`circa ${e0(resta/X.gRest)} al giorno`:'budget del mese')}
      ${dt('','1 · Dallo stipendio',dS-uS,`/ ${e0(dS)}`,`usati ${e0(uS)}`)}
      ${dt('','2 · Dai risparmi',ext-uR,`/ ${e0(ext)}`,ext<0.5&&uR>0.5?`fuori budget ${e0(uR)}`:uR>0.5?`usati ${e0(uR)}`:ext>0.5?'non toccati':'niente in più')}</div></section>`;
  // Paolo 2/1/2027: tessere centrate come su iPhone, con le stesse righe in tutte (nome, cifra, previsto anche vuoto, spiegazione) così i numeri stanno alla stessa altezza
  const tl=(bg,att,tit,cifra,sub,neg,pvs)=>`<div class="pd-qt" style="background:var(--${bg})" ${att}><h2>${tit}</h2><b class="pn-big ${neg?'neg':''}">${cifra}</b>${pvs||'<small class="pd-pv">&nbsp;</small>'}<p class="pn-sub">${sub}</p></div>`; // Paolo 2/1/2027: qui le descrizioni restano (le ha chieste lui)
  const qb=(cls,dom,tiles)=>`<section class="pn-p pd-qb ${cls}"><strong class="pd-qq">${dom}</strong><div class="pd-qg">${tiles.join('')}</div></section>`;
  // colonna 2: il mese in corso
  const MM=paMesi(a)[m-1], eM=MM.eP+(prev?MM.eV:0), fisM=P.fisse;
  const daP=mv(x=>!x.giro&&daUni(x)&&!x.ok&&x.eur>0&&['fisse','variabili'].includes(bollaMov(x))).reduce((s,x)=>s+x.eur,0);
  const carta=X.corr?X.conti.find(r=>r.carta):(()=>{const C=contiVisibili().filter(c=>c.tipo==='carta');if(!C.length)return null; // Paolo 30/12: anche fuori dall'anno in corso
    return {cifra:S.movimenti.filter(x=>!x.giro&&C.some(c=>c.id===x.conto)&&annoDi(x.data)===a&&meseDi(x.data)===m).reduce((s,x)=>s+x.eur,0)}})();
  // Paolo 30/12: in grande l'effettivo (fatto, incassato), accanto o sotto in piccolo il previsto
  const okM=mv(x=>x.ok&&!x.giro&&daUni(x)&&x.eur>0&&((bollaMov(x)==='variabili'&&!diCoppia(x))||bollaMov(x)==='fisse')).reduce((s,x)=>s+x.eur,0);
  const LFi=LF.filter(x=>x.inc), sFi=(L,k)=>L.reduce((s,x)=>s+x.c[k],0);
  const pv=(eff,tot)=>Math.abs(tot-eff)<0.5?'':(PD_PREV==='lato'?`<small class="pd-pv">/ ${e0(tot)}</small>`:`<small class="pd-pv">previsti ${e0(tot)}</small>`);
  const k2=qb('pd-q2',X.corr?`Come sta andando ${nm}?`:`${nm[0].toUpperCase()+nm.slice(1)} ${a}`,[
    tl('salvia-ch',`data-bolla-mov="entrate" title="Entrate di ${nm}: incassate e, in piccolo, comprese le attese"`,'Entrate',e0(MM.eP),MM.eV>0.5?'già incassate':'tutte incassate',0,pv(MM.eP,MM.eP+MM.eV)),
    tl('corallo-ch',`data-sez="movimenti" title="Spese fisse e variabili di ${nm} da Unicredit, fatte e previste"`,'Spese',e0(okM),'fisse + variabili pagate',0,pv(okM,fisM+vl)),
    // Paolo 2/1/2027: al posto di Da pagare lo stipendio del mese (netto del trimestre prima ÷ 3, più i giroconti in entrata), in piccolo quanto avanza dopo le spese del mese (previste comprese)
    tl('cappuccino-ch',`data-pag="trimestre" title="Stipendio di ${nm}: netto del trimestre prima diviso 3, più i giroconti arrivati su Unicredit. In piccolo quanto avanza togliendo le spese fisse e variabili del mese, previste comprese"`,'Stipendio',e0(P.stip),`netto ${q===1?'IV trim '+(a-1):ROMANI[q-2]+' trim'} ÷ 3`,0,(()=>{const av=P.stip-fisM-vl;return `<small class="pd-pv ${av<-0.5?'neg':''}">${av<-0.5?'mancano':'avanzano'} € ${n0(av)}</small>`})()),
    // Paolo 2/1/2027: sotto l'importo, "/ totale" comprese le spese sulle carte segnate ma non ancora confermate
    (()=>{const C=contiVisibili().filter(c=>c.tipo==='carta'), mc=S.movimenti.filter(x=>!x.giro&&C.some(c=>c.id===x.conto)&&annoDi(x.data)===a&&meseDi(x.data)===m&&x.eur>0), cOk=mc.filter(x=>x.ok).reduce((s,x)=>s+x.eur,0), cTot=mc.reduce((s,x)=>s+x.eur,0);
      return tl('giallo-ch',`data-pag="movimenti" title="Carte Unicredit di ${nm}: confermate e, in piccolo, comprese quelle segnate e non ancora confermate"`,'Carte Unicredit',C.length?e0(cOk):'—',`escono a ${mProx}`,0,C.length?pv(cOk,cTot):'')})()]);
  // colonna 3: l'anno
  const A3=h3Anno(X);
  // Paolo 2/1/2027: l'accantonamento riferito sempre alle fatture dell'anno guardato (per trimestre: spostato o coperto / dovuto)
  const AC={fatto:0,dov:0};[1,2,3,4].forEach(qq=>{const T=datiTrim(a,qq);if(T){AC.fatto+=T.spostato+T.coperto;AC.dov+=T.accant}});
  const SA=sommeBolle(a,0).fiscali||{pag:0,prv:0};
  const k3a=qb('pd-q3',`Come va il ${a}?`,[
    tl('azzurro-ch','data-pag="fatture" title="Apri Fatture"',`Fatturato ${a}`,e0(sFi(LFi,'conBollo')),'già incassato',0,pv(sFi(LFi,'conBollo'),sFi(LF,'conBollo'))),
    tl('salvia-ch','data-pag="fatture" title="Fatturato meno accantonamento"','Netto',e0(sFi(LFi,'netto')),'tolte le tasse',0,pv(sFi(LFi,'netto'),sFi(LF,'netto'))),
    tl('cappuccino-ch',`data-pag="trimestre" title="Accantonamento delle fatture ${a}: messo sul Revolut (anche se spostato a gennaio dell'anno dopo) e, in piccolo, quanto va messo in tutto"`,`Accantonato ${a}`,e0(AC.fatto),`dalle fatture ${a}`,0,pv(AC.fatto,AC.dov)),
    tl('giallo-ch',`data-bolla-mov="fiscali" title="Spese per l'attività del ${a} (con Inarcassa e tasse): pagate e, in piccolo, comprese quelle da pagare"`,`Spese attività`,e0(SA.pag),'pagate, tasse comprese',0,pv(SA.pag,SA.pag+SA.prv))]);
  // --- Paolo 2/1/2027 (proposta A): i conti come gli altri riquadri-domanda, con la sola cifra di oggi (negli altri anni: a fine anno)
  const CK={CONTO:'uni',REVOLUT:'rev',DEPOSITO:'dep'}, chiave=c=>c.tipo==='cointestato'?'coi':CK[c.id]||null;
  const CR=X.corr?X.conti.filter(r=>!r.carta):contiVisibili().filter(c=>c.tipo!=='carta').map(c=>{const k=chiave(c);return {c,cifra:D0&&k?D0.fine[k]:null}});
  const cTit=r=>r.c.tipo==='cointestato'?['Cointestato','la tua metà','corallo-ch']:r.c.id==='CONTO'?['Unicredit','dopo le carte','salvia-ch']:r.c.id==='REVOLUT'?['Revolut','accantonamento','giallo-ch']:r.c.id==='DEPOSITO'?['Deposito','risparmi','cappuccino-ch']:[r.c.nome,'','azzurro-ch'];
  const totC=X.corr?X.tuoi:(D0?D0.tot(D0.fine):null);
  const k3=`<section class="pn-p pd-qb pd-conti" data-pag="conti" title="Apri Conti e risparmi"><strong class="pd-qq">${X.corr?'Come vanno i conti ad oggi?':`Come erano i conti a fine ${a}?`}</strong>
      <div class="pd-qg">${CR.map(r=>{const [t,s,bg]=cTit(r);return `<div class="pd-qt" style="background:var(--${bg})"><h2>${esc(t)}</h2><b class="pn-big ${r.cifra!=null&&r.cifra<-0.5?'neg':''}">${r.cifra==null?'—':e0(r.cifra)}</b></div>`}).join('')}
      <div class="pd-qt pd-dk pd-dk-nero" title="${X.corr&&ini!=null?`${X.tuoi-ini>=0?'+':'−'} € ${n0(X.tuoi-ini)} da gennaio`:''}"><h2>In tutto</h2><b class="pn-big ${totC!=null&&totC<-0.5?'neg':''}">${totC==null?'—':e0(totC)}</b></div></div></section>`;
  const pros=pnSegna(X);
  // Paolo 18/12: niente riquadro Da fare: basta il pulsante con il numerino nella barra in alto
  $('#main').innerHTML=`<div class="pn" data-no-adatta>
    <header class="pn-testa"><h1>${saluto}${nome?', '+esc(nome):''}</h1><p>${frase}</p></header>
    ${k1}${k2}${k3a}${k3}
    <div class="pn-dx" id="pn-dx">${pnCalendario(X)}</div>${pros}</div>`;
  try{preparaNuova();preparaNuovaFat()}catch(e){}
  requestAnimationFrame(()=>{pnGrafici(a,m,X);pnAdatta()});
}

/* Paolo 2/1/2027 (proposta A): colonna "Segna" a destra per inserire spese, entrate e fatture senza aprire finestre.
   Stessi campi (id ma-* e fa-*) e stesse regole delle righe veloci di Movimenti e Fatture: maAggiungi / faAggiungi.
   Sotto, gli ultimi movimenti segnati (in ordine di inserimento). */
var PN_SEG='spesa';
function pnSegna(X){
  const oggi=oggiISO(), dM=MA_DATA&&annoDi(MA_DATA)===S.anno?MA_DATA:X.corr?oggi:S.anno+'-01-01', fd=(()=>{try{return FA_DATA}catch(e){return null}})(), dF=fd&&annoDi(fd)===S.anno?fd:X.corr?oggi:S.anno+'-01-01';
  const conto=UI.maConto&&S.conti.some(c=>c.id===UI.maConto)?UI.maConto:'CONTO';
  const tipo=UI.faTipo&&tipiFat().some(([k])=>k===UI.faTipo)?UI.faTipo:(tipiFat()[0]||['APE'])[0];
  const colCat=id=>(S.categorie.find(c=>c.id===id)||{}).colore;
  const ap=S.movimenti.filter(x=>!x.giro&&!x.auto&&x.data<=oggi).sort((p,q)=>q.id-p.id).slice(0,14)
    .map(m=>({m,det:m.det,eur:m.eur,ok:m.ok,tipo:m.eur<0?'ent':'usc',col:colCat(m.cat),sub:nomeCat(m.cat)||'',data:m.data}));
  const sp=PN_SEG==='spesa';
  return `<section class="pn-p pn-seg" data-no-adatta><strong class="pd-qq">Segna</strong>
    <div class="pn-seg-tab"><button data-pn-seg="spesa" class="${sp?'on':''}">Spesa o entrata</button><button data-pn-seg="fattura" class="${sp?'':'on'}">Fattura</button></div>
    <div class="pn-seg-f" id="mv-add" ${sp?'':'hidden'}>
      <label>Data<input id="ma-data" value="${dataIt(dM)}" placeholder="gg/mm/aaaa"></label>
      <label>Importo<input id="ma-imp" class="num" placeholder="0,00" inputmode="decimal" title="Positivo = uscita · negativo = entrata · puoi scrivere una somma (12+8,50)"></label>
      <label class="w">Dettaglio<input id="ma-det" list="ma-sugg" placeholder="scrivi e scegli tra gli ultimi usati" autocomplete="off"></label><datalist id="ma-sugg"></datalist>
      <label>Categoria<select id="ma-cat">${opzioniCat().replace('<option value=""></option>','<option value="" disabled selected>Scegli…</option>')}</select></label>
      <label>Conto<select id="ma-conto">${opzioniConto().replace(`value="${conto}"`,`value="${conto}" selected`)}</select></label>
      <button class="btn" data-act="ma-aggiungi" title="Aggiungi (Invio)">Aggiungi</button></div>
    <div class="pn-seg-f" id="ft-add" ${sp?'hidden':''}>
      <label>Data<input id="fa-data" value="${dataIt(dF)}" placeholder="gg/mm/aaaa"></label>
      <label>Prestazione<input id="fa-prest" class="num" placeholder="0,00" inputmode="decimal" title="Importo della prestazione (senza bollo e integrativo): puoi scrivere una somma, es. 150+30"></label>
      <label class="w">Cliente<input id="fa-rif" list="fa-sugg" placeholder="scrivi o scegli tra i clienti" autocomplete="off"></label><datalist id="fa-sugg"></datalist>
      <label>Tipo<select id="fa-tipo">${tipiFat().map(([k,n])=>`<option value="${esc(k)}" ${k===tipo?'selected':''}>${esc(n)}</option>`).join('')}</select></label>
      <label class="pn-seg-inc"><input type="checkbox" id="fa-inc" ${dF<=oggi?'checked':''}>incassata</label>
      <button class="btn" data-act="fa-aggiungi" title="Aggiungi (Invio)">Aggiungi fattura</button></div>
    </section>
    <section class="pn-p pn-ap"><header><h3>Appena segnati</h3><button class="pn-link" data-pag="movimenti">Movimenti →</button></header>
      <div class="pn-lista">${ap.length?ap.map(x=>pnRiga(x,`${+x.data.slice(8,10)} ${MESI3[+x.data.slice(5,7)-1]}${annoDi(x.data)!==S.anno?' '+annoDi(x.data):''}`)).join(''):'<p class="pn-vuoto">Ancora niente.</p>'}</div></section>`;
}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-pn-seg]');if(!b)return;PN_SEG=b.dataset.pnSeg;
  document.querySelectorAll('[data-pn-seg]').forEach(x=>x.classList.toggle('on',x===b));$('#mv-add').hidden=PN_SEG!=='spesa';$('#ft-add').hidden=PN_SEG!=='fattura';
  const f=$(PN_SEG==='spesa'?'#ma-det':'#fa-rif');if(f)f.focus();pnAdatta()});

// una riga di elenco, uguale negli Ultimi movimenti e nella giornata del calendario: dettaglio sopra, data e categoria sotto (18/12: così il dettaglio non si taglia)
function pnRiga(x,data){return `<div class="pn-r" ${x.tipo==='acc'?'data-act="dafare"':x.m?`data-vedi-mov="${x.m.id}"`:''} title="${esc(x.det)} · ${esc(x.sub||'')}"><span class="pn-rt"><span class="pn-rn"><i class="${x.ok?'':'pr'}" style="--c:${x.col||'var(--grigio-chiaro)'}" title="${x.ok?'fatto':'previsto'}"></i>${esc(x.det)}</span><small>${[data,x.sub&&x.tipo!=='acc'?esc(x.sub.split(' · ')[0]):''].filter(Boolean).join(' · ')}</small></span><b class="${x.tipo==='ent'?'pos':''}">${x.tipo==='ent'?'+\u00a0':''}${numIt(Math.abs(x.eur))}</b></div>`}

/* calendario del mese a destra, con la giornata scelta sotto */
function pnCalendario(X){
  const o=X.oggi, [ca,cm]=(PN_CAL||o.slice(0,7)).split('-').map(Number), primo=new Date(ca,cm-1,1), gg=new Date(ca,cm,0).getDate();
  const iso=g=>`${ca}-${String(cm).padStart(2,'0')}-${String(g).padStart(2,'0')}`, ev=calEventi(iso(1),iso(gg)), per={};
  ev.forEach(x=>{(per[x.data]=per[x.data]||[]).push(x)});
  const sel=PN_GIORNO&&PN_GIORNO.slice(0,7)===iso(1).slice(0,7)?PN_GIORNO:(o.slice(0,7)===iso(1).slice(0,7)?o:iso(1));
  const vuote=(primo.getDay()+6)%7;let celle='';
  for(let i=0;i<vuote;i++)celle+='<span></span>';
  for(let g=1;g<=gg;g++){const k=iso(g), L=per[k]||[], fe=festivo(k)||[0,6].includes(new Date(ca,cm-1,g).getDay());
    celle+=`<button data-pn-g="${k}" class="${k===o?'oggi':''} ${k===sel?'sel':''} ${fe?'fe':''}">${g}${L.length?`<i>${L.slice(0,3).map(x=>`<u style="--c:${x.col||'var(--grigio)'}" class="${x.ok?'':'pr'}"></u>`).join('')}</i>`:''}</button>`}
  let Ls=(per[sel]||[]).slice().sort((x,y)=>(x.tipo==='ent'?0:1)-(y.tipo==='ent'?0:1)), dopo=false;
  if(sel===o){const f=new Date(+o.slice(0,4),+o.slice(5,7)-1,+o.slice(8,10)+60), fi=f.getFullYear()+'-'+String(f.getMonth()+1).padStart(2,'0')+'-'+String(f.getDate()).padStart(2,'0'); // Paolo 2/1/2027: oggi = tutte le prossime voci, non solo quelle di oggi
    Ls=calEventi(o,fi).filter(x=>x.data>o||!x.ok).slice(0,30);dopo=true}
  else if(!Ls.length){const f=new Date(+sel.slice(0,4),+sel.slice(5,7)-1,+sel.slice(8,10)+40), fi=f.getFullYear()+'-'+String(f.getMonth()+1).padStart(2,'0')+'-'+String(f.getDate()).padStart(2,'0');
    Ls=calEventi(sel,fi).filter(x=>x.data>sel).slice(0,12);dopo=true}
  const ds=new Date(+sel.slice(0,4),+sel.slice(5,7)-1,+sel.slice(8,10)), GS=['domenica','lunedì','martedì','mercoledì','giovedì','venerdì','sabato'];
  const tit=sel===o?'Oggi':GS[ds.getDay()][0].toUpperCase()+GS[ds.getDay()].slice(1)+' '+ds.getDate()+' '+MESI[ds.getMonth()];
  return `<section class="pn-p pn-cal"><header><h3>${MESI[cm-1]} ${ca}</h3></header>
    <div class="pn-cg">${['L','M','M','G','V','S','D'].map(x=>`<small>${x}</small>`).join('')}${celle}</div></section>
    <section class="pn-p pn-l pn-day"><header><h3 title="${dopo?tit+': niente. Le prossime voci':''}">${dopo?(sel===o?'Prossimi giorni':'Dopo il '+ds.getDate()+' '+MESI[ds.getMonth()]):tit}</h3><button class="pn-link" data-pag="calendario">Calendario →</button></header>
    <div class="pn-lista">${Ls.length?Ls.map(x=>pnRiga(x,dopo?`${+x.data.slice(8,10)} ${MESI3[+x.data.slice(5,7)-1]}`:'')).join(''):'<p class="pn-vuoto">Niente in questo giorno.</p>'}</div></section>`;
}
function festivo(iso){try{return festivi(+iso.slice(0,4)).has(iso)}catch(e){return false}}
document.addEventListener('click',e=>{
  const g=e.target.closest('[data-pn-g]');if(g){PN_GIORNO=g.dataset.pnG;$('#pn-dx').innerHTML=pnCalendario(h3Dati());pnAdatta();return}
  const mm=e.target.closest('[data-pn-mese]');if(mm){const [y,m]=(PN_CAL||oggiISO().slice(0,7)).split('-').map(Number), d=new Date(y,m-1+(+mm.dataset.pnMese),1);
    PN_CAL=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');PN_GIORNO=null;$('#pn-dx').innerHTML=pnCalendario(h3Dati());pnAdatta();return}
});

/* quattro grafici dello stesso tipo: colonne sottili sulla stessa linea di base, il periodo in corso pieno,
   il passato a mezzo tono, il previsto appena accennato. Niente linee di riferimento né tacche. */
function pnGrafici(a,m,X){
  if(document.body.classList.contains('mob'))return;
  const cur=X.corr?m-1:-1, prev=pvBase()==='prev';
  try{const D=datiConti(a);document.querySelectorAll('.pn-ct-g').forEach(el=>{const k=el.dataset.k;if(!k)return;
    pnColonne(el,D.serie.slice(1).map(s=>({v:k==='tot'?D.tot(s):s[k],fut:!!s.stima})),cur,(i,x)=>`fine ${MESI[i]}${x.fut?' (previsto)':''}: ${euro(x.v)}`)})}catch(e){}
}
function pnColonne(el,v,cur,tit){ // colonne a passo fisso; con valori negativi la base sale e le colonne scendono sotto
  if(!el||el.clientWidth<60||el.clientHeight<20)return;
  const W=el.clientWidth,H=el.clientHeight, n=v.length, mxP=Math.max(0,...v.map(x=>x.v)), mxN=Math.max(0,...v.map(x=>-x.v)), tot=Math.max(1,mxP+mxN);
  const base=H*mxP/tot, step=W/n, w=Math.max(2,Math.min(14,step*0.56)), r=Math.min(2,w/2);
  el.innerHTML=`<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img"><line x1="0" x2="${W}" y1="${base.toFixed(1)}" y2="${base.toFixed(1)}" class="b"/>${v.map((x,i)=>{
    const h=Math.abs(x.v)<0.005?0:Math.max(2,Math.abs(x.v)/tot*H), y=x.v>=0?base-h:base, cx=i*step+(step-w)/2;
    return `<rect x="${cx.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="${r}" class="${x.v<0?'neg':''} ${x.fut?'p':''} ${i===cur?'o':''}"><title>${tit(i,x)}</title></rect><rect x="${(i*step).toFixed(1)}" y="0" width="${step.toFixed(1)}" height="${H}" class="hit"><title>${tit(i,x)}</title></rect>`}).join('')}</svg>`}
function pnAdatta(){const q1=document.querySelector('.pd-q1');if(q1){q1.classList.remove('s1','s2'); // Paolo 30/12: se il riquadro è basso, prima via le righe di spiegazione, poi quelle sotto le barre
    if(q1.scrollHeight>q1.clientHeight+1)q1.classList.add('s1');if(q1.scrollHeight>q1.clientHeight+1)q1.classList.add('s2')}
  const pn=document.querySelector('.pn');if(pn&&q1){pn.classList.remove('pd-s'); // tessere basse o strette: meno spazio interno e cifre più piccole
    const fuori=()=>[...pn.querySelectorAll('.pd-qt,.pd-qt>*')].some(e=>e.scrollHeight>e.clientHeight+1||e.scrollWidth>e.clientWidth+1);if(fuori())pn.classList.add('pd-s')}
  document.querySelectorAll('.pn .pn-lista').forEach(L=>{L.style.gridAutoRows='';const r=[...L.children];r.forEach(x=>{x.hidden=false;x.style.flex=''});const lim=L.getBoundingClientRect().bottom+0.5;
  for(let i=r.length-1;i>0&&r[i].getBoundingClientRect().bottom>lim;i--)r[i].hidden=true;
    // Paolo 2/1/2027: niente spazio vuoto in fondo: le righe rimaste si allungano e riempiono il riquadro
    const v=r.filter(x=>!x.hidden&&x.classList.contains('pn-r'));if(!v.length)return;const H=L.clientHeight, gr=getComputedStyle(L).display==='grid';
    if(gr){const righe=Math.ceil(v.length/2);L.style.gridAutoRows=(H/righe).toFixed(1)+'px'}else v.forEach(x=>x.style.flex='1 1 0')})}
addEventListener('resize',()=>{if(UI.pagina==='home'&&$('.pn')){pnGrafici(S.anno,new Date().getMonth()+1,h3Dati());pnAdatta()}});
