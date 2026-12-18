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
  // --- riquadri
  const st=(v,l,cls)=>`<span class="pn-st"><b class="${cls||''}">${v}</b><small>${l}</small></span>`;
  const k1=`<section class="pn-k pn-k1" data-tb-tet="${a}-${Math.ceil(m/3)}" title="${conT?'Budget del mese: clicca per cambiarlo':'Stipendio − spese fisse − variabili. Clicca per fissare un budget'}">
      <h2>${nm[0].toUpperCase()+nm.slice(1)}</h2>
      <div class="pn-sts">${st(e0(resta),'puoi ancora spendere',resta<-0.5?'neg':'')}${st(e0(P.fisse),'spese fisse')}${st(e0(P.sp),'variabili')}</div>
      <div class="pn-gr" id="pn-g1"></div><div class="pn-ax"><span>1 ${MESI3[m-1]}</span><span>spese variabili giorno per giorno</span><span>${X.giorniMese} ${MESI3[m-1]}</span></div></section>`;
  const k2=`<section class="pn-k pn-k2" data-sez="anno" title="Apri Anno">
      <h2>Il ${a}</h2>
      <div class="pn-sts">${st(e0(ent),prev?'entrate previste':'entrate incassate')}${st(e0(spe),'spese fisse e variabili')}${st((ent-spe>=0?'+ ':'')+e0(ent-spe),'differenza',ent-spe<-0.5?'neg':'')}</div>
      <div class="pn-gr" id="pn-g2"></div><div class="pn-ax pn-mesi">${MESI3.map((x,i)=>`<span class="${i+1===m&&X.corr?'on':''}">${x}</span>`).join('')}</div></section>`;
  const cc=X.conti.filter(r=>!r.carta).slice(0,4);
  const k3=`<section class="pn-k pn-k3" data-sez="conti" title="Apri Conti e risparmi">
      <h2>Conti oggi</h2><b class="pn-big ${X.tuoi<-0.5?'neg':''}">${X.corr?e0(X.tuoi):'—'}</b>
      <div class="pn-gr pn-gb" id="pn-g3"></div>
      <div class="pn-sts pn-sts4">${cc.map(r=>st(e0(r.cifra),esc(r.tit.replace(/<[^>]+>/g,'').replace(/ · .*/,'')),r.cifra<-0.5?'neg':'')).join('')}</div></section>`;
  const k4=`<section class="pn-k pn-k4">
      <h2>Fatture ${a} <button class="pn-link" data-pag="fatture">Fatture →</button></h2>
      <div class="pn-sts">${st(e0(inc),'incassato')}${st(e0(daInc),'da incassare')}${st(e0(Y.spo),'accantonato')}</div>
      <div class="pn-gr pn-gb" id="pn-g4"></div><div class="pn-ax pn-mesi">${MESI3.map((x,i)=>`<span class="${i+1===m&&X.corr?'on':''}">${x}</span>`).join('')}</div>
      </section>`;
  // --- prossimi pagamenti
  // --- ultimi movimenti registrati (i prossimi stanno nel calendario a destra: niente doppioni)
  const ul=calEventi(X.fra(-45),X.oggi).filter(x=>x.ok&&x.tipo!=='acc'&&x.m).sort((p,q)=>q.data<p.data?-1:q.data>p.data?1:q.m.id-p.m.id).slice(0,20), dd=iso=>`${+iso.slice(8,10)} ${MESI3[+iso.slice(5,7)-1]}`;
  const pros=`<section class="pn-l"><header><h3>Ultimi movimenti</h3><button class="pn-link" data-pag="movimenti">Movimenti →</button></header>
    <div class="pn-lista">${ul.length?ul.map(x=>`<div class="pn-r" data-vedi-mov="${x.m.id}"><i class="pn-ic" style="--c:${x.col||'var(--grigio-chiaro)'}"></i><span class="pn-rt">${esc(x.det)}<small>${esc(x.sub)}</small></span><span class="pn-d">${dd(x.data)}</span><b class="${x.tipo==='ent'?'pos':''}">${x.tipo==='ent'?'+ ':''}${numIt(Math.abs(x.eur))}</b></div>`).join(''):'<p class="pn-vuoto">Nessun movimento nelle ultime settimane.</p>'}</div></section>`;
  const daf=`<section class="pn-l pn-df"><header><h3>Da fare${fare.length?' · '+fare.length:''}</h3></header>
    <div class="pn-lista">${fare.length?fare.map(f=>`<div class="pn-f ${f.st||''}"><span class="pn-rt"><b>${f.tit}</b><small>${f.sub}</small></span>${f.att?`<button class="pn-btn" ${f.att}>${f.az||'Apri'}</button>`:''}</div>`).join(''):'<p class="pn-vuoto">Tutto in ordine.</p>'}</div></section>`;
  $('#main').innerHTML=`<div class="pn" data-no-adatta>
    <div class="pn-sx">
      <div class="pn-testa"><h1>${saluto}${nome?', '+esc(nome):''}</h1><p>${frase}</p></div>
      <div class="pn-ks">${k1}${k2}${k3}${k4}</div>
      <div class="pn-sotto">${pros}${daf}</div>
    </div>
    <aside class="pn-dx" id="pn-dx">${pnCalendario(X)}</aside></div>`;
  requestAnimationFrame(()=>{pnGrafici(a,m,X);pnAdatta()});
}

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
  return `<div class="pn-cal"><header><button data-pn-mese="-1" aria-label="Mese precedente">‹</button><b>${MESI[cm-1][0].toUpperCase()+MESI[cm-1].slice(1)} ${ca}</b><button data-pn-mese="1" aria-label="Mese successivo">›</button></header>
    <div class="pn-cg">${['L','M','M','G','V','S','D'].map(x=>`<small>${x}</small>`).join('')}${celle}</div></div>
    <div class="pn-day"><h3>${sel===o?'Oggi':GS[ds.getDay()][0].toUpperCase()+GS[ds.getDay()].slice(1)+' '+ds.getDate()} <small>${sel===o?GS[ds.getDay()]+' '+ds.getDate()+' '+MESI[ds.getMonth()]:MESI[ds.getMonth()]}</small></h3>
    ${dopo?'<p class="pn-vuoto">Niente in questo giorno. Poi:</p>':''}<div class="pn-lista">${Ls.length?Ls.map(x=>{const att=x.tipo==='acc'?'data-act="dafare"':x.m?`data-vedi-mov="${x.m.id}"`:'';
      return `<div class="pn-ev ${x.ok?'':'pr'}" ${att} style="--c:${x.col||'var(--grigio-chiaro)'}">${dopo?`<span class="pn-d">${+x.data.slice(8,10)} ${MESI3[+x.data.slice(5,7)-1]}</span>`:''}<span class="pn-rt">${esc(x.det)}<small>${esc(x.sub||'')}${x.ok?'':' · previsto'}</small></span><b class="${x.tipo==='ent'?'pos':''}">${x.tipo==='ent'?'+ ':''}${numIt(Math.abs(x.eur))}</b></div>`}).join(''):'<p class="pn-vuoto">Niente in questo giorno.</p>'}</div></div>
    <button class="btn pn-tutto" data-pag="calendario">Apri il calendario</button>`;
}
function festivo(iso){try{return festivi(+iso.slice(0,4)).has(iso)}catch(e){return false}}
document.addEventListener('click',e=>{
  const g=e.target.closest('[data-pn-g]');if(g){PN_GIORNO=g.dataset.pnG;$('#pn-dx').innerHTML=pnCalendario(h3Dati());pnAdatta();return}
  const mm=e.target.closest('[data-pn-mese]');if(mm){const [y,m]=(PN_CAL||oggiISO().slice(0,7)).split('-').map(Number), d=new Date(y,m-1+(+mm.dataset.pnMese),1);
    PN_CAL=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');PN_GIORNO=null;$('#pn-dx').innerHTML=pnCalendario(h3Dati());pnAdatta();return}
});

/* due piccoli grafici disegnati alla misura del riquadro: niente lineette, solo le barre e la linea */
function pnGrafici(a,m,X){
  if(document.body.classList.contains('mob'))return;
  const g1=$('#pn-g1'), g2=$('#pn-g2'), NS='http://www.w3.org/2000/svg';
  if(g1&&g1.clientWidth>100&&g1.clientHeight>30){const W=g1.clientWidth,H=g1.clientHeight, n=X.giorniMese, v=Array(n+1).fill(0), pv=Array(n+1).fill(0);
    S.movimenti.forEach(x=>{if(x.giro||annoDi(x.data)!==a||meseDi(x.data)!==m||bollaMov(x)!=='variabili'||x.eur<=0)return;const k=+x.data.slice(8,10);(x.ok?v:pv)[k]+=x.eur});
    const mx=Math.max(1,...v.map((x,i)=>x+pv[i])), bw=W/n, gap=Math.max(1.5,bw*0.28);
    let h='';for(let i=1;i<=n;i++){const t=v[i]+pv[i], bh=t?Math.max(3,t/mx*(H-4)):2, x=(i-1)*bw+gap/2, w=bw-gap;
      h+=`<rect x="${x.toFixed(1)}" y="${(H-bh).toFixed(1)}" width="${w.toFixed(1)}" height="${bh.toFixed(1)}" rx="${Math.min(3,w/2)}" class="${!t?'z':pv[i]>0.005&&!v[i]?'p':X.gOggi===i?'o':''}"><title>${i} ${MESI3[m-1]}: ${t?euro(t)+(pv[i]>0.005?' (previsto '+euro(pv[i])+')':''):'niente'}</title></rect>`}
    g1.innerHTML=`<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${h}</svg>`}
  if(g2&&g2.clientWidth>100&&g2.clientHeight>30){const W=g2.clientWidth,H=g2.clientHeight, prev=pvBase()==='prev', D=paMesi(a);
    const E=D.map(x=>x.eP+(prev?x.eV:0)), Sp=D.map(x=>x.sP+x.sV), mx=Math.max(1,...E,...Sp)*1.08;
    const X_=i=>W*(i+0.5)/12, Y_=v=>H-3-v/mx*(H-8);
    const path=arr=>arr.map((v,i)=>(i?'L':'M')+X_(i).toFixed(1)+','+Y_(v).toFixed(1)).join('');
    const cur=X.corr?m-1:-1;
    g2.innerHTML=`<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><path d="${path(Sp)}" class="sp"/><path d="${path(E)}" class="en"/>
      ${E.map((v,i)=>`<circle cx="${X_(i)}" cy="${Y_(v)}" r="${i===cur?4.5:2.5}" class="en ${i===cur?'on':''}"><title>${MESI[i]}: entrate ${euro(v)} · spese ${euro(Sp[i])}</title></circle>`).join('')}
      ${Sp.map((v,i)=>`<circle cx="${X_(i)}" cy="${Y_(v)}" r="${i===cur?4.5:2.5}" class="sp ${i===cur?'on':''}"><title>${MESI[i]}: entrate ${euro(E[i])} · spese ${euro(v)}</title></circle>`).join('')}</svg>
      <span class="pn-leg"><i class="en"></i>entrate<i class="sp"></i>spese</span>`}
  const cur=X.corr?m-1:-1;
  try{const D=datiConti(a);pnColonne($('#pn-g3'),D.serie.slice(1).map(s=>({v:D.tot(s),fut:s.stima})),cur,(i,x)=>`fine ${MESI[i]}${x.fut?' (previsto)':''}: ${euro(x.v)}`)}catch(e){}
  const prev=pvBase()==='prev', F=Array(12).fill(0), Fp=Array(12).fill(0);datiFatture(a).forEach(x=>{const k=meseDi(x.dataInc||x.f.data)-1;if(k<0||k>11)return;if(x.inc)F[k]+=x.c.conBollo;else if(prev)Fp[k]+=x.c.conBollo});
  pnColonne($('#pn-g4'),F.map((v,i)=>({v:v+Fp[i],fut:Fp[i]>0.005&&v<0.005})),cur,(i,x)=>`${MESI[i]}: ${euro(x.v)}`);
}
function pnColonne(el,v,cur,tit){ // 12 colonne arrotondate alla misura del riquadro, la corrente in bianco, i mesi futuri a contorno
  if(!el||el.clientWidth<100||el.clientHeight<24)return;const W=el.clientWidth,H=el.clientHeight, mx=Math.max(1,...v.map(x=>Math.abs(x.v))), bw=W/12, gap=bw*0.32;
  el.innerHTML=`<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${v.map((x,i)=>{const bh=Math.max(3,Math.abs(x.v)/mx*(H-2)), w=bw-gap;
    return `<rect x="${(i*bw+gap/2).toFixed(1)}" y="${(H-bh).toFixed(1)}" width="${w.toFixed(1)}" height="${bh.toFixed(1)}" rx="${Math.min(4,w/2)}" class="${x.v<0?'neg':''} ${x.fut?'p':''} ${i===cur?'o':''}"><title>${tit(i,x)}</title></rect>`}).join('')}</svg>`}
function pnAdatta(){document.querySelectorAll('.pn .pn-lista').forEach(L=>{const r=[...L.children];r.forEach(x=>x.hidden=false);const lim=L.getBoundingClientRect().bottom+1;let n=0;
  for(let i=r.length-1;i>=0&&r[i].getBoundingClientRect().bottom>lim;i--){r[i].hidden=true;n++}
  const h=L.parentNode.querySelector('h3'), old=h&&h.querySelector('.pn-altri');if(old)old.remove();
  if(n&&h){const s=document.createElement('small');s.className='pn-altri';s.textContent=`+ altre ${n}`;h.appendChild(s)}})}
addEventListener('resize',()=>{if(UI.pagina==='home'&&$('.pn')){pnGrafici(S.anno,new Date().getMonth()+1,h3Dati());pnAdatta()}});
