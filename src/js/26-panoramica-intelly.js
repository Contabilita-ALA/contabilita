/* ===== Panoramica (Paolo 18/12, sul modello che ha mandato) =====
   A sinistra: saluto con una frase che riassume la giornata, quattro riquadri colorati con le cifre e un piccolo grafico ciascuno,
   sotto i prossimi pagamenti e le cose da fare. A destra: calendario del mese e la giornata scelta.
   Regole di Paolo: niente barre con la lineetta; incassato/previsto solo dal selettore in alto (qui conta quello scelto).
   Usa solo calcoli già esistenti (h3Dati, budStip, h3Anno, datiFatture, paMesi, calEventi): nessuna logica contabile nuova. */
var PN_CAL=null, PN_GIORNO=null; // mese mostrato nel calendario e giorno scelto (solo per la sessione)

function renderPanoramica(){
  const X=h3Dati(), {a,m}=X, d=new Date(), nm=MESI[m-1], prev=pvBase()==='prev';
  const GS=['domenica','lunedì','martedì','mercoledì','giovedì','venerdì','sabato'];
  const n0=v=>numIt(Math.round(Math.abs(v))).replace(/,00$/,''), e0=v=>(v<-0.5?'− ':'')+'€ '+n0(v);
  // --- questo mese
  const P=budStip(a,m), conT=P.T!=null&&P.completo, resta=conT?P.rim:P.restaStip;
  // --- l'anno (segue il selettore in alto: con "incassato" le entrate previste non contano)
  const M=paMesi(a), ent=M.reduce((s,x)=>s+x.eP+(prev?x.eV:0),0), spe=M.reduce((s,x)=>s+x.sP+x.sV,0);
  // --- fatture e accantonamento
  const LF=datiFatture(a), inc=LF.filter(x=>x.inc).reduce((s,x)=>s+x.c.conBollo,0), daInc=LF.filter(x=>!x.inc).reduce((s,x)=>s+x.c.conBollo,0), Y=h3Anno(X);
  const accF=X.fare.find(f=>/^data-tb-acc/.test(f.att||'')&&!f.st);
  // --- da fare
  const AR=X.corr?h3AllarmeRev():null, SG=paSegnali(a,m);
  const fare=[...(AR?[{st:'no',tit:`Il Revolut non basta per il ${+AR.primo.d.slice(8)} ${MESI3[+AR.primo.d.slice(5,7)-1]}`,sub:`sposta ${paE(Math.ceil(AR.min))} da Unicredit`,att:`data-rev-sposta="${Math.ceil(AR.min)}"`,az:'Registra'}]:[]),
    ...X.fare.filter(f=>f.st!=='fatto').map(f=>({...f,az:f.az?f.az.replace(' →','').replace(/^./,c=>c.toUpperCase()):''})),
    ...SG.map(s=>({st:'seg',tit:`${nomeCat(s.k)[0].toUpperCase()+nomeCat(s.k).slice(1)}: ${paE(s.ora)} a ${nm}`,sub:`+${s.p}% rispetto alla media di ${paE(s.med)}`,att:`data-an-vai="${esc(s.k)}" data-m="${m}"`,az:'Vedi'}))];
  const nInc=LF.filter(x=>!x.inc&&x.dataInc&&x.dataInc<=X.oggi).length;
  // --- frase del giorno
  const ora=d.getHours(), saluto=ora<13?'Buongiorno':ora<18?'Buon pomeriggio':'Buonasera', nome=(S.impostazioni.nome||'').trim();
  const frase=X.corr?[`Oggi è ${GS[d.getDay()]} ${d.getDate()} ${nm}.`,
      resta<-0.5?`Questo mese sei oltre il budget di <b>${e0(-resta)}</b>.`:`Questo mese puoi ancora spendere <b>${e0(resta)}</b>${X.gRest>1?`, circa ${e0(resta/X.gRest)} al giorno`:''}.`,
      fare.length?`Hai <b>${fare.length} ${fare.length===1?'cosa':'cose'} da fare</b>${nInc?` e ${nInc} ${nInc===1?'fattura da incassare':'fatture da incassare'}`:''}.`:'Non c\'è niente da fare.'].join(' ')
    :`Stai guardando il ${a}.`;
  // --- quattro riquadri con la stessa anatomia: etichetta, una cifra, una riga di dettaglio, un grafico a colonne, l'asse
  const kk=(cls,att,et,cifra,neg,sub,id,ax)=>`<section class="pn-k ${cls}" ${att}><h2>${et}</h2><b class="pn-big ${neg?'neg':''}">${cifra}</b><p class="pn-sub">${sub}</p><div class="pn-gr" id="${id}"></div><div class="pn-ax"><span>${ax[0]}</span><span>${ax[1]}</span></div></section>`;
  const mA=['gen','dic'], dif=ent-spe, D0=(()=>{try{return datiConti(a)}catch(e){return null}})(), ini=D0?D0.tot(D0.serie[0]):null;
  // --- in primo piano: quanto puoi ancora spendere questo mese, con il conto che lo spiega
  const conto=conT?[['Budget delle variabili',P.T,''],['Variabili spese e previste',-P.sp,''],['Puoi ancora spendere',resta,'t']]
    :[['Stipendio del mese',P.stip,''],['Spese fisse',-P.fisse,''],['Spese variabili',-P.sp,''],['Puoi ancora spendere',resta,'t']];
  const k1=`<section class="pn-k pn-k1" data-tb-tet="${a}-${Math.ceil(m/3)}" title="${conT?'Budget del mese: clicca per cambiarlo':'Clicca per fissare un budget delle variabili'}">
      <div class="pn-k1-sx"><h2>${nm[0].toUpperCase()+nm.slice(1)} · puoi ancora spendere</h2><b class="pn-big pn-hero ${resta<-0.5?'neg':''}">${e0(resta)}</b>
        <p class="pn-sub">${resta<-0.5?'oltre il budget del mese':X.corr&&X.gRest>1?`circa ${e0(resta/X.gRest)} al giorno per ${X.gRest} giorni`:'fino a fine mese'}</p>
        <div class="pn-gr" id="pn-g1"></div><div class="pn-ax"><span>1 ${MESI3[m-1]}</span><span>spese variabili giorno per giorno</span><span>${X.giorniMese} ${MESI3[m-1]}</span></div></div>
      <dl class="pn-conto">${conto.map(([l,v,c])=>`<div class="${c}"><dt>${l}</dt><dd class="${v<-0.5&&c?'neg':''}">${c?e0(v):(v<-0.5?'− ':'')+'€ '+n0(v)}</dd></div>`).join('')}</dl></section>`;
  const k2=`<section class="pn-k pn-k2" data-sez="anno" title="Entrate ${prev?'previste':'incassate'} ${e0(ent)} · spese ${e0(spe)}. Clicca per aprire Anno">
      <h2>Il ${a} · entrate meno spese</h2><b class="pn-big ${dif<-0.5?'neg':''}">${dif>=0?'+ ':''}${e0(dif)}</b><p class="pn-sub">fatture incassate ${e0(inc)}${daInc>0.5?` · attese ${e0(daInc)}`:''}</p>
      <div class="pn-gr" id="pn-g2"></div><div class="pn-ax"><span>gen</span><span>dic</span></div></section>`;
  // --- i conti: oggi, a fine anno e l'andamento dei 12 mesi, sulle stesse colonne
  const CK={CONTO:'uni',REVOLUT:'rev',DEPOSITO:'dep'}, chiave=c=>c.tipo==='cointestato'?'coi':CK[c.id]||null;
  const CR=X.conti.filter(r=>!r.carta).map(r=>({...r,k:chiave(r.c)}));
  const cTit=r=>r.c.tipo==='cointestato'?['Cointestato','la tua metà']:r.c.id==='CONTO'?['Unicredit','disponibile, dopo le carte']:r.c.id==='REVOLUT'?['Revolut','accantonamento']:r.c.id==='DEPOSITO'?['Deposito','risparmi']:[r.c.nome,''];
  const fineV=k=>D0&&k?D0.fine[k]:null;
  const k3=`<section class="pn-p pn-conti" data-sez="conti" title="Apri Conti e risparmi"><header><h3>I tuoi conti</h3><button class="pn-link" data-pag="conti">Conti e risparmi →</button></header>
      <div class="pn-ct"><div class="pn-ct-h"><span></span><span>oggi</span><span>fine ${a}</span><span>fine mese, gen → dic</span></div>
      ${CR.map((r,i)=>{const [t,s]=cTit(r), f=fineV(r.k);return `<div class="pn-ct-r"><span class="pn-ct-n"><i style="--c:${(r.c.colore||'var(--grigio-chiaro)')}"></i><b>${t}</b><small>${s}</small></span><b class="${r.cifra<-0.5?'neg':''}">${e0(r.cifra)}</b><span class="${f!=null&&f<-0.5?'neg':''}">${f==null?'—':e0(f)}</span><span class="pn-ct-g" id="pn-gc${i}" data-k="${r.k||''}"></span></div>`}).join('')}
      <div class="pn-ct-r pn-ct-t"><span class="pn-ct-n"><i></i><b>In tutto</b><small>${ini!=null&&X.corr?`${X.tuoi-ini>=0?'+ ':'− '}${e0(Math.abs(X.tuoi-ini))} dal 1° gennaio`:''}</small></span><b>${X.corr?e0(X.tuoi):'—'}</b><span>${D0?e0(D0.tot(D0.fine)):'—'}</span><span class="pn-ct-g" id="pn-gct" data-k="tot"></span></div></div></section>`;
  // --- ultimi movimenti registrati (i prossimi stanno nel calendario a destra: niente doppioni)
  const dd=iso=>`${+iso.slice(8,10)} ${MESI3[+iso.slice(5,7)-1]}`;
  const riga=pnRiga;
  const ul=calEventi(X.fra(-45),X.oggi).filter(x=>x.ok&&x.tipo!=='acc'&&x.m).sort((p,q)=>q.data<p.data?-1:q.data>p.data?1:q.m.id-p.m.id).slice(0,20);
  const pros=`<section class="pn-p pn-l pn-ul"><header><h3>Ultimi movimenti</h3><button class="pn-link" data-pag="movimenti">Movimenti →</button></header>
    <div class="pn-lista">${ul.length?ul.map(x=>riga(x,dd(x.data))).join(''):'<p class="pn-vuoto">Nessun movimento nelle ultime settimane.</p>'}</div></section>`;
  // Paolo 18/12: niente riquadro Da fare: basta il pulsante con il numerino nella barra in alto
  $('#main').innerHTML=`<div class="pn" data-no-adatta>
    <header class="pn-testa"><h1>${saluto}${nome?', '+esc(nome):''}</h1><p>${frase}</p></header>
    ${k1}${k2}${k3}${pros}
    <div class="pn-dx" id="pn-dx">${pnCalendario(X)}</div></div>`;
  requestAnimationFrame(()=>{pnGrafici(a,m,X);pnAdatta()});
}

// una riga di elenco, uguale negli Ultimi movimenti e nella giornata del calendario
function pnRiga(x,data){return `<div class="pn-r" ${x.tipo==='acc'?'data-act="dafare"':x.m?`data-vedi-mov="${x.m.id}"`:''} title="${esc(x.det)} · ${esc(x.sub||'')}"><span class="pn-d">${data}</span><span class="pn-rt"><i class="${x.ok?'':'pr'}" style="--c:${x.col||'var(--grigio-chiaro)'}" title="${x.ok?'fatto':'previsto'}"></i>${esc(x.det)}</span><b class="${x.tipo==='ent'?'pos':''}">${x.tipo==='ent'?'+ ':''}${numIt(Math.abs(x.eur))}</b></div>`}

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
  if(!Ls.length){const f=new Date(+sel.slice(0,4),+sel.slice(5,7)-1,+sel.slice(8,10)+40), fi=f.getFullYear()+'-'+String(f.getMonth()+1).padStart(2,'0')+'-'+String(f.getDate()).padStart(2,'0');
    Ls=calEventi(sel,fi).filter(x=>x.data>sel).slice(0,12);dopo=true}
  const ds=new Date(+sel.slice(0,4),+sel.slice(5,7)-1,+sel.slice(8,10)), GS=['domenica','lunedì','martedì','mercoledì','giovedì','venerdì','sabato'];
  const tit=sel===o?'Oggi':GS[ds.getDay()][0].toUpperCase()+GS[ds.getDay()].slice(1)+' '+ds.getDate()+' '+MESI[ds.getMonth()];
  return `<section class="pn-p pn-cal"><header><button data-pn-mese="-1" aria-label="Mese precedente">‹</button><h3>${MESI[cm-1]} ${ca}</h3><button data-pn-mese="1" aria-label="Mese successivo">›</button></header>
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
  {const n=X.giorniMese, v=Array(n).fill(0), pv=Array(n).fill(0);
   S.movimenti.forEach(x=>{if(x.giro||annoDi(x.data)!==a||meseDi(x.data)!==m||bollaMov(x)!=='variabili'||x.eur<=0)return;const k=+x.data.slice(8,10)-1;(x.ok?v:pv)[k]+=x.eur});
   pnColonne($('#pn-g1'),v.map((x,i)=>({v:x+pv[i],fut:x<0.005&&pv[i]>0.005})),X.corr?X.gOggi-1:-1,(i,x)=>`${i+1} ${MESI3[m-1]}: ${x.v?euro(x.v)+(x.fut?' previsti':''):'niente'}`)}
  {const D=paMesi(a);pnColonne($('#pn-g2'),D.map((x,i)=>({v:x.eP+(prev?x.eV:0)-x.sP-x.sV,fut:cur>=0&&i>cur})),cur,(i,x)=>`${MESI[i]}: entrate meno spese ${x.v<0?'− ':'+ '}${euro(Math.abs(x.v))}${x.fut?' (previsto)':''}`)}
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
function pnAdatta(){document.querySelectorAll('.pn .pn-lista').forEach(L=>{const r=[...L.children];r.forEach(x=>x.hidden=false);const lim=L.getBoundingClientRect().bottom+0.5;
  for(let i=r.length-1;i>0&&r[i].getBoundingClientRect().bottom>lim;i--)r[i].hidden=true})}
addEventListener('resize',()=>{if(UI.pagina==='home'&&$('.pn')){pnGrafici(S.anno,new Date().getMonth()+1,h3Dati());pnAdatta()}});
