function renderContiRisparmi(){
  const a=S.anno, D=datiConti(a), e0=v=>'€ '+numIt(Math.round(v)).replace(/,00$/,''), n0=v=>numIt(Math.round(v)).replace(/,00$/,'');
  const sg=v=>(v<-0.5?'− ':'+ ')+e0(Math.abs(v)).replace('€ ','€ ');
  const totOggi=D.tot(D.oggi), totIni=D.tot(D.ini), totFine=D.tot(D.fine), risp=D.oggi.dep+D.oggi.coi;
  const risTrim=D.trim.filter(t=>!t.fu&&t.av!=null), rispAnno=risTrim.reduce((s,t)=>s+t.av+t.coi+t.int,0), intAnno=risTrim.reduce((s,t)=>s+t.int,0);
  const mesiFondo=D.mediaMese>0.5?D.oggi.dep/D.mediaMese:null;
  // ===== sinistra: un conto per riga =====
  const col=c=>c&&c.colore||'#e2dccd';
  const spark=(key,c)=>{const pts=D.serie.map(s=>s[key]), mn=Math.min(0,...pts), mx=Math.max(...pts,1), X=i=>i/12*100, Y=v=>92-(v-mn)/(mx-mn||1)*84;
    const P=arr=>arr.map((i,j)=>(j?'L':'M')+X(i).toFixed(1)+','+Y(pts[i]).toFixed(1)).join('');
    const re=[],st=[];for(let i=0;i<=12;i++){if(i<=D.mOra)re.push(i);if(i>=D.mOra)st.push(i)}
    return `<svg class="cr-sp" viewBox="0 0 100 100" preserveAspectRatio="none" style="--c:${col(c)}">${mn<0?`<line x1="0" x2="100" y1="${Y(0)}" y2="${Y(0)}" class="z"/>`:''}<path d="${P(re)}L${X(re[re.length-1])},100L0,100Z" class="a"/><path d="${P(re)}" class="l"/>${st.length>1?`<path d="${P(st)}" class="l pr"/>`:''}${pts.map((v,i)=>`<rect x="${X(i-0.5)}" y="0" width="${100/12}" height="100" class="hv"><title>${i?'fine '+MESI[i-1]:'1° gennaio'}${i>D.mOra?' (previsto)':''}: ${euro(v)}</title></rect>`).join('')}</svg>`};
  const prox=D.uscRev.slice(0,3).map(x=>`<span title="${esc(x.det||'')}">${dataIt(x.data).slice(0,5)} ${e0(x.eur)}</span>`).join(' · ');
  const revNeg=D.minRev&&D.minRev.v<-0.5;
  const P27=(()=>{const N=a+1, o={t:{}};let PV=null;try{PV=datiPrevisione(a,pvVaX(N))}catch(e){}
    const vaF=vaFatture(a), acc26=vaF?vaF.acc:0, spost=S.movimenti.filter(x=>annoDi(x.data)===a&&x.giro&&D.rev&&x.verso===D.rev.id&&!dalMese(x)).reduce((s,x)=>s+x.eur,0), daRev=Math.max(0,acc26-spost);
    const conEnt=PV&&PV.lordo>0.5;
    if(conEnt){const sT=v=>v.reduce((s,x)=>s+x,0), sp=sT(PV.fisse)+sT(PV.vari);
      o.uni=D.fine.uni-daRev+PV.netto-sp;o.t.uni=`fine ${a} − accantonamento ${a} ancora da spostare ${e0(daRev)} + netto ${N} ${e0(PV.netto)} − spese ${N} ${e0(sp)} (dalla Previsione)`;
      o.rev=PV.acc26+PV.acc-PV.tFis-PV.tAtt;o.t.rev=`fine ${a} ${e0(PV.acc26)} (${revPartenzaTesto(PV.R0,a)}) + accantonamento ${N} ${e0(PV.acc)} − Inarcassa e tasse ${N} ${e0(PV.tFis)} − spese per attività ${N} ${e0(PV.tAtt)}`}
    else{o.uni=null;o.rev=null}
    if(D.dep){const I=infoDeposito(D.dep,a), t=I.t||0;o.dep=D.fine.dep*(1+t/100);o.t.dep=`fine ${a} + interessi al ${String(t).replace('.',',')}% per un anno, senza nuovi versamenti`}else o.dep=0;
    const L=D.DC.L, ult=re=>{const l=L.filter(c=>re.test((c.cat+' '+c.ogg).toUpperCase()));return l.length?l[l.length-1]:null};
    const mutuo=+((ult(/MUTUO/)||{}).add||0), canone=+((ult(/CANONE/)||{}).add||0), bollo=L.filter(c=>/BOLLO/.test(c.cat.toUpperCase())).reduce((s,c)=>s+(+c.add||0),0);
    const extra0=L.filter(c=>+c.add&&!/MUTUO|CANONE|BOLLO/.test(c.cat.toUpperCase())).reduce((s,c)=>s+(+c.add),0), vers=UI.coiVers!=null?UI.coiVers:+((ult(/BONIFICO PAOLO/)||{}).acc||0), extra=UI.coiExtra!=null?UI.coiExtra:Math.round(extra0/10)*10;
    const annuo=vers*2*12-(mutuo+canone)*12-bollo-extra;o.annuo=annuo;o.PV=PV;o.coi=D.fine.coi+annuo*D.q;o.t.coi=`come nella pagina Conto cointestato: + ${e0(annuo)} all'anno sul conto intero, la tua metà`;
    o.tot=o.uni==null||o.rev==null?null:o.uni+o.rev+o.dep+o.coi;
    o.spiega=conEnt?'Stima a fine '+N+': entrate e spese dalla Previsione, interessi del deposito, risparmi del cointestato':'Per Unicredit e Revolut servono le entrate '+N+' nella pagina Previsione';return o})();
  const righe=[
    {key:'uni',c:D.uni,ic:'conto',nome:D.uni.nome,ruolo:'per vivere',fr:[D.carteOra>0.5?`<span title="Spese con le carte di ${MESI[D.mOra-1]}: si addebitano il mese dopo, sono già tolte dal saldo">carte da addebitare <b>${e0(D.carteOra)}</b></span>`:'carte già addebitate']},
    D.rev&&{key:'rev',c:D.rev,ic:'salvadanaio',nome:D.rev.nome,ruolo:'per tasse e Inarcassa',neg:revNeg,fr:D.uscRev.length?[`da pagare <b>${e0(D.uscRev.reduce((s,x)=>s+x.eur,0))}</b>`,`${prox}${D.uscRev.length>3?' …':''}`,revNeg?`<span class="no">a ${MESI[D.minRev.k-1]} va sotto di ${e0(-D.minRev.v)}</span>`:''].filter(Boolean):['nessuna uscita prevista']},
    D.dep&&(()=>{const I=infoDeposito(D.dep,a), e2=v=>euro(v);return {key:'dep',c:D.dep,ic:'deposito',nome:D.dep.nome,ruolo:'risparmi'+(I.t!=null?` · tasso ${String(I.t).replace('.',',')}%`:''),fr:[`versati nel ${a} <b>${e0(D.entrDep)}</b>`,`interessi <b>${e2(I.int)}</b>${I.stima>0.5?` <span title="Stima con il tasso attuale fino al 31/12">(+ circa ${e0(I.stima)} entro fine anno)</span>`:''}`,`<button class="dp-btn ${I.daAgg?'da':''}" data-dep-agg="${esc(D.dep.id)}" title="${I.ult?'Ultimo aggiornamento '+dataIt(I.ult):'Mai aggiornato'}">${I.daAgg?'⟳ aggiorna':'⟳'}</button>`]}})(),
    {key:'coi',c:D.DC.coi,ic:'cointestato',nome:D.DC.coi.nome||'Cointestato',ruolo:'casa · la tua metà',fr:[`conto intero <b>${e0(D.DC.saldoOggi)}</b>`,`tua metà <b>+ ${e0((D.fine.coi-D.ini.coi)/12)}</b> al mese`],pag:'cointestato'}].filter(Boolean);
  // ===== Conti e risparmi a fasce (Paolo 9/12/2026): in alto "Quando ci arrivo" a tutta larghezza; sotto, a metà pagina, I tuoi conti | Quanto metti da parte (mese per mese) =====
  const O=obDati(), sgn=v=>v==null?'–':Math.abs(v)<0.5?'0':(v<0?'− ':'+ ')+n0(Math.abs(v)), em=v=>(v<-0.5?'− ':'')+'€ '+n0(Math.abs(v));
  // --- obiettivi: tabella con la linea del tempo come ultima colonna
  const L=O.L, Lt=L.filter(o=>o.target>0.5), fin=Math.max(O.nOra+12,...Lt.map(o=>Math.max(o.fine||0,o.pronto||0)))+1, span=Math.min(fin,O.nOra+36)-O.nOra, PX=n=>Math.max(0,Math.min(100,(n-O.nOra)/span*100));
  const tacche=[];for(let n=O.nOra;n<O.nOra+span;n+=(span>18?3:2))tacche.push(n);
  const obRiga=(o,j)=>{const pc=o.target>0.5?Math.min(100,o.hai/o.target*100):0, manca=Math.max(0,o.target-o.hai);
    const arr=o.fatto?['ok','fatto']:o.target<0.5?['','—']:o.pronto==null?['no','mai']:[o.inTempo?'ok':'no',obMeseTxt(o.pronto)];
    const st=o.fatto||o.target<0.5||o.pronto==null?'':o.fine==null?'senza scadenza':o.inTempo?'in tempo':(o.pronto-o.fine)+(o.pronto-o.fine===1?' mese':' mesi')+' in ritardo';
    const pr=o.pronto==null?O.nOra+span:o.pronto+1;
    const barra=o.target>0.5?`<span class="cr4-tl"><span class="cr4-tl-b">${tacche.map(n=>`<u style="left:${PX(n)}%"></u>`).join('')}<i class="${o.inTempo||o.fatto?'':'tardi'}" style="width:${Math.max(2,PX(pr))}%;background:${o.col}"></i>${o.fine!=null&&!o.fatto&&!o.inTempo&&pr>o.fine+1?`<b class="rit" style="left:${PX(o.fine+1)}%;width:${Math.max(0,PX(pr)-PX(o.fine+1))}%" title="dopo la scadenza"></b>`:''}</span></span>`:'<span></span>';
    return `<div class="r"><span class="cr4-ob"><i class="cr4-dot" style="background:${o.col}"></i><span><input class="cr4-in cr4-nm" data-ob="${o.i}" data-ob-k="nome" value="${esc(o.nome)}"><small>da parte ${em(o.hai)} · ${Math.round(pc)}%</small></span></span>
      <span class="n"><input class="cr4-in cr4-eur" data-ob="${o.i}" data-ob-k="target" inputmode="decimal" value="${o.target?n0(o.target):''}" placeholder="quanto"></span>
      <span class="n cr4-manc"><span><b>${o.target>0.5?em(manca):'–'}</b><i class="cr4-pb"><i style="width:${pc}%;background:${o.col}"></i></i></span></span>
      <span class="cr4-sel">${pnSelMese(o,O).replace('<select','<select class="cr4-in"').replace('>senza scadenza<','>quando vuoi<')}</span>
      <span class="n cr4-q"><span><b class="${arr[0]}">${arr[1]}</b>${st?`<small class="${o.inTempo?'ok':'no'}">${st}</small>`:''}</span></span>
      <span class="n">${o.alMese!=null?em(o.alMese):'–'}</span>
      <span class="cr4-az"><button data-ob-su="${o.i}" title="Più importante" ${j?'':'disabled'}>▲</button><button data-ob-giu="${o.i}" title="Meno importante" ${j<L.length-1?'':'disabled'}>▼</button><button data-ob-via="${o.i}" title="Togli">✕</button></span>
      ${barra}</div>`};
  const agg=`<select class="cr4-in cr4-agg" data-ob-agg><option value="">+ aggiungi un obiettivo</option>${OB_TIPI.map(t=>`<option value="${t[0]}">${t[1]}</option>`).join('')}</select>`;
  const obS=`<section class="tq-p cr4-p cr4-obs"><h3>${ico('calendario')} Quando ci arrivo <span class="cr4-sub">ti avanzano in media <b class="${O.A<-0.5?'no':'ok'}">${em(O.A)} al mese</b> · <i class="cr4-lg"></i>a righe: oltre la scadenza</span>${agg}</h3>
    ${L.length?`<div class="tq-tab cr4-t cr4-obt"><div class="r h"><span>obiettivo</span><span class="n">costa</span><span class="n">mancano</span><span>entro</span><span class="n">ci arrivi</span><span class="n">al mese</span><span></span><span class="cr4-ax">${tacche.map(n=>`<em style="left:${PX(n)}%">${n===O.nOra?'oggi':obMeseTxt(n).replace(/ (\d\d)(\d\d)$/,' $2')}</em>`).join('')}</span></div>
    ${L.map(obRiga).join('')}</div>`:`<p class="cr4-vuoto">Nessun obiettivo: aggiungine uno per sapere quando ci arrivi con quello che ti avanza dallo stipendio.</p>`}</section>`;
  // --- conti: colonnine mese per mese + punto più basso
  const P=D.serie.filter(s=>s.k>=1&&!s.dopo).map(s=>s.k===12?{...s,...D.fine}:s), basso=f=>{const v=P.map(f), m=Math.min(...v);return {v:m,k:P[v.indexOf(m)].k}};
  const colonne=(r)=>{const v=P.map(s=>r.key==='__tot'?D.tot(s):s[r.key]||0), mx=Math.max(...v.map(Math.abs),1), c=col(r.c);
    return `<span class="cr4-colc"><span class="cr4-cols">${P.map((s,j)=>`<i class="${s.stima?'fut':''} ${s.k===D.mOra?'ora':''} ${v[j]<0?'neg':''}" style="height:${Math.max(4,Math.abs(v[j])/mx*100)}%;background:${v[j]<0?'var(--rosso)':c}" title="${MESI[s.k-1]}${s.stima?' (previsto)':''}: ${euro(v[j])}"></i>`).join('')}</span></span>`};
  const piu=b=>`<span class="n"><span class="cr4-2"><span class="${b.v<-0.5?'no':''}">${em(b.v)}</span><small>${MESI3[b.k-1]}</small></span></span>`;
  // Paolo 18/12: i conti a colonne come la pagina Trimestri (un conto per colonna, le stesse domande per riga)
  const mesiFondoT=mesiFondo==null?'':String(Math.round(mesiFondo*10)/10).replace('.',',');
  const sub0={uni:righe[0].fr[0],rev:D.rev&&D.uscRev.length?`da pagare <b>${e0(D.uscRev.reduce((s,x)=>s+x.eur,0))}</b>`:'nessuna uscita prevista',
    dep:D.dep?`${mesiFondoT?`<span title="Spese di tutti i giorni (fisse e variabili da Unicredit), media dei mesi chiusi: ${e0(D.mediaMese)} al mese">copre <b>${mesiFondoT} mesi</b></span> · `:''}${righe.find(r=>r.key==='dep').fr[2]}`:'',
    coi:`conto intero <b>${e0(D.DC.saldoOggi)}</b>`};
  const subFine={dep:D.dep?righe.find(r=>r.key==='dep').fr[1]:'',rev:revNeg?`<span class="neg">a ${MESI[D.minRev.k-1]} va sotto di ${e0(-D.minRev.v)}</span>`:''};
  const sub27={uni:'netto − spese',rev:'accantonato − tasse',dep:'solo interessi',coi:'con i risparmi'}; // 18/12: corte, una riga; il calcolo intero è nel suggerimento
  const dfT=(df)=>Math.abs(df)<0.5?'uguale a oggi':`<span class="${df<0?'neg':'pos'}">${sgn(df)}</span> rispetto a oggi`;
  const cols=[...righe.map(r=>({...r,dot:col(r.c)})),{key:'tot',nome:'In tutto',ruolo:'conti e metà cointestato',tot:true}];
  const V=(r,o)=>r.tot?D.tot(o):o[r.key];
  const ROWS=[['Oggi','saldo con i movimenti fatti'],['Fine '+a,pvBase()==='prev'?'con entrate e spese previste':'con le spese previste'],['Più basso','il mese più difficile'],['Mese per mese','saldo a fine mese'],['Fine '+(a+1),'stima dalla Previsione']];
  let g='<div></div>'+cols.map(r=>`<div class="t4-h ${r.tot?'anno':''} ${r.pag?'cl':''}" ${r.pag?`data-pag="${r.pag}" title="Apri la pagina del conto"`:''}><b title="${esc(r.nome)}">${r.dot?`<i class="cr5-dot" style="background:${r.dot}"></i>`:''}<span>${esc(r.nome)}</span></b><small>${esc(r.ruolo).replace(/&amp;middot;|·/g,'·')}</small></div>`).join('');
  ROWS.forEach(([n,sub],i)=>{const last=i===ROWS.length-1?' last':'';g+=`<div class="t4-l"><b>${n}</b><small>${sub}</small></div>`;
    cols.forEach(r=>{let c='';
      if(i===0)c=`<div class="v ${V(r,D.oggi)<-0.5?'neg':''}">${em(V(r,D.oggi))}</div><div class="s">${r.tot?`<span class="${totOggi-totIni<-0.5?'neg':'pos'}">${sg(totOggi-totIni)}</span> dal 1° gennaio`:sub0[r.key]||''}</div>`;
      if(i===1)c=`<div class="v ${V(r,D.fine)<-0.5?'neg':''}">${em(V(r,D.fine))}</div><div class="s">${subFine[r.key]&&Math.abs(V(r,D.fine)-V(r,D.oggi))<0.5?subFine[r.key]:dfT(V(r,D.fine)-V(r,D.oggi))+(subFine[r.key]?'<br>'+subFine[r.key]:'')}</div>`;
      if(i===2){const b=basso(r.tot?(s=>D.tot(s)):(s=>s[r.key]||0));c=`<div class="v ${b.v<-0.5?'neg':''}">${em(b.v)}</div><div class="s">a fine ${MESI[b.k-1].toLowerCase()}</div>`}
      if(i===3)c=colonne(r.tot?{key:'__tot',c:{colore:'var(--inchiostro)'}}:r);
      if(i===4){const v=r.tot?P27.tot:P27[r.key];c=`<div class="v">${v==null?'—':em(v)}</div><div class="s" title="${esc(r.tot?P27.spiega:P27.t[r.key]||'')}">${r.tot?(v==null?'servono le entrate '+(a+1):'stima'):(v==null?'servono le entrate '+(a+1):sub27[r.key])}</div>`}
      g+=`<div class="t4-c${r.tot?' anno':''}${i===4?' fut':''}${i===3?' cr5-mm':''}${last}">${c}</div>`})});
  // --- quanto metti da parte: mese per mese (avanzo = stipendio − fisse − variabili)
  const v27=UI.crRisp==='27', M=(v27?obMesiN(a):obMesi(a,D)).map(x=>({...x}));
  let cum=0;M.forEach(x=>{if(x.r!=null)cum+=x.r;x.cum=x.r==null?null:cum});
  const mxR=Math.max(1,...M.map(x=>Math.abs(x.r||0))), tS=M.reduce((s,x)=>s+(x.st||0),0), tF=M.reduce((s,x)=>s+x.F,0), tV=M.reduce((s,x)=>s+x.V,0), tR=M.reduce((s,x)=>s+(x.r||0),0);
  const senzaEnt=v27&&M.some(x=>x.senzaEnt);
  const rispS=`<section class="cr5-risp"><div class="cr5-rh"><b>Quanto metti da parte</b><span>avanzo del mese = stipendio − spese fisse e variabili da Unicredit</span><span class="cr4-pil"><button data-cr-risp="26" class="${v27?'':'on'}">${a}</button><button data-cr-risp="27" class="${v27?'on':''}">${a+1} previsto</button></span></div>
    <div class="cr5-mesi">${M.map(x=>`<div class="${x.cor?'ora':''} ${x.fut?'fut':''}" title="${MESI[x.m-1]}: stipendio ${x.st==null?'–':e0(x.st)} − fisse ${e0(x.F)} − variabili ${e0(x.V)}${x.cum!=null?' · da inizio anno '+sgn(x.cum):''}"><small>${MESI3[x.m-1]}</small><b class="${x.r==null?'':x.r<0?'neg':'pos'}">${sgn(x.r)}</b><i class="cr5-b"><i class="${x.r!=null&&x.r<0?'neg':'pos'}" style="width:${x.r==null?0:Math.abs(x.r)/mxR*100}%"></i></i></div>`).join('')}<div class="tot"><small>${v27?'anno '+(a+1):'anno'}</small><b class="${tR<0?'neg':'pos'}">${sgn(tR)}</b><i class="cr5-n" title="${v27?'':`Risparmiati nel ${a}: avanzi ${e0(risTrim.reduce((s,t)=>s+t.av,0))} + metà cointestato ${e0(risTrim.reduce((s,t)=>s+t.coi,0))}${Math.abs(intAnno)>0.005?' + interessi '+e0(intAnno):''}`}">${senzaEnt?'mancano le entrate '+(a+1):v27?'stipendio '+n0(tS):`con coint. <b>${e0(rispAnno)}</b>`}</i></div></div></section>`;
  $('#main').innerHTML=`<div class="t4 cr5" data-no-adatta>
    <div class="tq-testa"><h1>Conti e risparmi ${a}</h1><span class="tq-mesi">dove sono i tuoi soldi e quanto metti da parte</span><span class="tb-scen">in grigio: stima</span></div>
    <div class="t4-g cr5-g">${g}</div>
    ${rispS}
    ${obS}
  </div>`;
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-cr-risp]');if(b){UI.crRisp=b.dataset.crRisp;render()}});
document.addEventListener('change',e=>{const s=e.target.closest('[data-ob-agg]');if(!s||!s.value)return;const T=OB_TIPI.find(t=>t[0]===s.value);if(!T)return;
  obModifica(L=>L.push({id:'ob'+nuovoId(),tipo:T[0],nome:T[0]==='altro'?'Nuovo obiettivo':T[1],target:0,entro:'',dal:obMeseISO(obMeseN(oggiISO())),ogni:T[0]==='annuali'||T[0]==='regali'?true:undefined}))});
/* ---- Deposito: saldo aggiornato a mano una volta al mese, interessi automatici (Paolo 12/11) ---- */
function catInteressi(){if(!S.categorie.some(c=>c.id==='interessi'))S.categorie.push({id:'interessi',nome:'interessi del deposito',gruppo:'entrate',colore:'#cbe6c7',bolla:''});return 'interessi'}
function saldoContoAl(id,iso){ // saldo di un conto (non carta) alla fine del giorno iso, con i soli movimenti fatti
  const a=annoDi(iso);let s=+((S.impostazioni.saldiIniziali[a]||{})[id])||0;
  for(const x of S.movimenti){if(annoDi(x.data)!==a||x.data>iso||!x.ok)continue;
    if(x.giro){if(x.verso===id)s+=x.eur;if(x.conto===id)s-=x.eur}else if(x.conto===id)s-=x.eur}
  return r2(s);
}
function tassoAl(c,iso){const l=(c.tassi||[]).filter(t=>t.dal<=iso).sort((x,y)=>x.dal<y.dal?-1:1);return l.length?l[l.length-1].t:((c.tassi||[])[0]||{}).t??null}
function infoDeposito(c,a){
  const oggi=oggiISO(), aggL=S.movimenti.filter(x=>x.conto===c.id&&x.aggSaldo).sort((x,y)=>x.data<y.data?-1:1);
  const ult=aggL.length?aggL[aggL.length-1].data:(c.ultAgg||null);
  const int=S.movimenti.filter(x=>x.conto===c.id&&x.cat==='interessi'&&annoDi(x.data)===a&&x.ok).reduce((s,x)=>s-x.eur,0);
  const t=tassoAl(c,oggi), saldo=saldoContoAl(c.id,oggi>`${a}-12-31`?`${a}-12-31`:oggi);
  const fine=new Date(a,11,31), gg=Math.max(0,Math.round((fine-new Date())/864e5));
  const stima=t!=null&&annoDi(oggi)===a?saldo*t/100*gg/365:0;
  const daAgg=annoDi(oggi)===a&&(!ult||ult<oggi.slice(0,8)+'01');
  return {ult,int,t,stima,daAgg,saldo};
}
function mesiDeposito(c){ // il 1° di ogni mese (dal primo mese con soldi sul deposito fino a oggi) + gli altri giorni già aggiornati
  const oggi=oggiISO(), a=annoDi(oggi), agg=S.movimenti.filter(x=>x.conto===c.id&&x.aggSaldo&&annoDi(x.data)===a), out=[];
  for(let m=1;m<=12;m++){const d=`${a}-${String(m).padStart(2,'0')}-01`; if(d>oggi)break;
    if(!out.length&&!agg.some(x=>x.data<=d)&&Math.abs(saldoContoAl(c.id,d))<0.005)continue;
    out.push(d)}
  for(const x of agg)if(!out.includes(x.data))out.push(x.data);
  return out.sort().map(d=>({d,mov:agg.find(x=>x.data===d)}));
}
function apriAggDeposito(id){
  const c=S.conti.find(x=>x.id===id); if(!c) return;
  const oggi=oggiISO(), t=tassoAl(c,oggi), M=mesiDeposito(c);
  const riga=(d,mov,altra)=>`<div class="r" data-dp-r="${altra?'':d}">${altra?`<span><input class="dp-d" value="" placeholder="gg/mm/aaaa" data-sd-fmt="gma" autocomplete="off" title="Un altro giorno"></span>`:`<span>${d.slice(8)==='01'?'1°':+d.slice(8)} ${MESI[+d.slice(5,7)-1]}</span>`}<span class="n dp-app"></span><span class="dp-eur">€<input class="dp-v" inputmode="decimal" value="${mov?numIt(saldoContoAl(c.id,d)):''}" placeholder="${altra?'saldo':'saldo al 1°'}"></span><span class="n dp-int"></span></div>`;
  $('#modale').innerHTML=`<div class="velo" data-act="chiudi-velo"><div class="finestra dp-fin" role="dialog" aria-modal="true"><button type="button" class="fin-x" data-act="chiudi" title="Chiudi" aria-label="Chiudi">✕</button>
    <h3>Aggiorna il saldo di ${esc(c.nome)}</h3>
    <p class="aiuto">Il 1° di ogni mese scrivi il saldo che vedi sul conto. La differenza con il saldo che conosce l'app viene registrata come <b>interessi</b> del mese prima: un movimento sul deposito, fuori da spese ed entrate. Le righe già scritte si possono correggere.</p>
    <label class="dp-tl">Tasso annuo <span class="dp-eur"><input id="dp-tasso" inputmode="decimal" value="${t==null?'':String(t).replace('.',',')}" placeholder="1,44">%</span>${(c.tassi||[]).length>1?`<small>${(c.tassi||[]).slice().sort((x,y)=>x.dal<y.dal?-1:1).map(x=>`${String(x.t).replace('.',',')}% dal ${dataIt(x.dal)}`).join(' · ')}</small>`:''}</label>
    <div class="dp-tab"><div class="r h"><span>saldo al</span><span class="n">nell'app</span><span>sul conto</span><span class="n">interessi</span></div>
      ${M.map(x=>riga(x.d,x.mov)).join('')}${riga('',null,true)}
      <div class="r tot"><span>Interessi ${annoDi(oggi)}</span><span></span><span></span><span class="n" id="dp-tot"></span></div></div>
    <div class="azioni"><button class="btn chiaro" data-act="chiudi">Annulla</button><button class="btn" data-dp-salva="${esc(c.id)}">Salva</button></div>
  </div></div>`;
  aggiornaDpConto(c.id);const v=[...document.querySelectorAll('.dp-tab .dp-v')].find(x=>!x.value);if(v)v.focus();
}
function righeDp(){return [...document.querySelectorAll('.dp-tab .r[data-dp-r]')].map(r=>{const d=r.dataset.dpR||parseData((r.querySelector('.dp-d')||{}).value||'')||'', tx=r.querySelector('.dp-v').value.trim();return {r,d,tx,v:tx?parseNum(tx):NaN}})}
function calcolaDp(id){ // simula le righe in ordine: ogni riga sostituisce l'eventuale aggiornamento già fatto in quella data
  const L=righeDp().filter(x=>x.d).sort((x,y)=>x.d<y.d?-1:1), base=S.movimenti.filter(x=>!(x.conto===id&&x.aggSaldo&&L.some(l=>l.d===x.data&&l.tx)));
  const salvo=S.movimenti;S.movimenti=base.slice();const out=[];
  try{for(const l of L){const app=saldoContoAl(id,l.d);let diff=null;
    if(l.tx&&!isNaN(l.v)){diff=r2(l.v-app);S.movimenti.push({conto:id,data:l.d,eur:-diff,ok:true,aggSaldo:true})}
    out.push({...l,app,diff})}}finally{S.movimenti=salvo}
  return out;
}
function aggiornaDpConto(id){
  if(!$('.dp-tab'))return;const C=calcolaDp(id), a=annoDi(oggiISO());
  for(const x of righeDp()){const c=C.find(y=>y.r===x.r);x.r.querySelector('.dp-app').textContent=c?euro(c.app):'';
    const el=x.r.querySelector('.dp-int');el.className='n dp-int '+(c&&c.diff!=null?(c.diff<0?'neg':'pos'):'');el.textContent=c&&c.diff!=null?(c.diff<0?'− ':'+ ')+euro(Math.abs(c.diff)):''}
  const giaPrima=S.movimenti.filter(x=>x.conto===id&&x.cat==='interessi'&&annoDi(x.data)===a&&x.ok&&!C.some(c=>c.tx&&c.d===x.data)).reduce((s,x)=>s-x.eur,0);
  const tot=giaPrima+C.filter(c=>c.diff!=null&&annoDi(c.d)===a).reduce((s,c)=>s+c.diff,0);
  $('#dp-tot').textContent=(tot<0?'− ':'+ ')+euro(Math.abs(tot));
}
document.addEventListener('input',e=>{if(e.target.closest('.dp-fin')){const b=$('[data-dp-salva]');if(b)aggiornaDpConto(b.dataset.dpSalva)}});
document.addEventListener('click',e=>{
  const a=e.target.closest('[data-dep-agg]');if(a){e.preventDefault();e.stopPropagation();apriAggDeposito(a.dataset.depAgg);return}
  const s=e.target.closest('[data-dp-salva]');if(!s)return;
  const id=s.dataset.dpSalva, c=S.conti.find(x=>x.id===id), tt=$('#dp-tasso').value.trim(), t=tt?parseNum(tt):null;
  if(tt&&isNaN(t)){toast('Controlla il tasso');$('#dp-tasso').focus();return}
  const R=righeDp();
  const bad=R.find(x=>x.tx&&isNaN(x.v));if(bad){toast('Controlla il saldo');bad.r.querySelector('.dp-v').focus();return}
  const altra=R.find(x=>!x.r.dataset.dpR);if(altra&&altra.tx&&!altra.d){toast('Scegli la data della riga in fondo');return}
  const C=calcolaDp(id).filter(x=>x.tx);
  if(!C.length&&(t==null||tassoAl(c,oggiISO())===t)){chiudi();return}
  let n=0,tot=0;
  modifica(()=>{
    if(t!=null&&tassoAl(c,oggiISO())!==t){const dal=C.length?C[C.length-1].d:oggiISO();c.tassi=(c.tassi||[]).filter(x=>x.dal!==dal);c.tassi.push({dal,t})}
    for(const x of C){
      const vecchio=S.movimenti.find(m=>m.conto===id&&m.aggSaldo&&m.data===x.d);
      if(vecchio){if(Math.abs(-vecchio.eur-x.diff)<0.005)continue;S.movimenti=S.movimenti.filter(m=>m!==vecchio)}
      S.movimenti.push({id:nuovoId(),data:x.d,det:'INTERESSI '+c.nome.toUpperCase()+' FINO AL '+dataIt(x.d),ok:true,eur:-x.diff,cat:catInteressi(),conto:id,nota:'',rip:false,aggSaldo:true});
      n++;tot+=x.diff;
    }
    if(C.length){const u=C[C.length-1].d;if(!c.ultAgg||u>c.ultAgg)c.ultAgg=u}
  });
  chiudi();toast(n?`Registrati ${n===1?'gli':''} interessi${n>1?` di ${n} mesi`:''}: ${tot<0?'− ':'+ '}${euro(Math.abs(tot))}`:'Salvato',true);
},true);

document.addEventListener('click',e=>{const b=e.target.closest('[data-cr-base]');if(!b)return;e.stopPropagation();UI.prevBase=b.dataset.crBase;salvaUI();render()},true);
/* ---- Riepilogo fiscale (come Foglio20 e ANNUARIO CONTRIBUTI) ---- */
function vaFatture(a){const L=S.fatture.filter(f=>annoDi(f.data)===a);return L.length?{va:L.reduce((s,f)=>s+calcFattura(f).conBollo,0),inc:datiFatture(a).filter(x=>x.inc).reduce((s,x)=>s+x.c.conBollo,0),n:L.length,lordo:L.reduce((s,f)=>s+calcFattura(f).lordo,0),acc:L.reduce((s,f)=>s+calcFattura(f).accant,0)}:null}
let FIS_OVR=null; // {va:{anno:volume}, min:{anno:fattore}}: usato dall'Annuario per incassato/previsto e la stima dell'anno dopo
function fiscoAnno(a,prof=0,vaX=null){
  const d=(S.fiscale||{})[a]; if(!d||prof>12) return null;
  const ov=FIS_OVR||{}, o=d.o||{}, VF=vaFatture(a), va=vaX!=null?vaX:(ov.va&&ov.va[a]!=null)?ov.va[a]:VF?VF.va:(+d.va||0), red=va*(S.impostazioni.aliquote.reddito||0.78);
  const dp=(S.fiscale||{})[a-1], fm=ov.min&&ov.min[a]&&dp?ov.min[a]:null;
  const sm=fm?((+dp.s1||0)+(+dp.s2||0))*fm:(+d.s1||0)+(+d.s2||0), im=fm?((+dp.i1||0)+(+dp.i2||0))*fm:(+d.i1||0)+(+d.i2||0), mt=(+d.m1||0)+(+d.m2||0), minimi=sm+im+mt;
  const congS=o.congS!=null?o.congS:Math.max(0,red*d.aS-sm), congI=o.congI!=null?o.congI:Math.max(0,va*0.04-im);
  const P=fiscoAnno(a-1,prof+1);
  const lm035=o.lm035!=null?o.lm035:sm+mt+(P?P.congS:0);
  const lm036=red-lm035, imposta=lm036*d.aI, acconti=P?P.imposta:0, saldo=imposta-acconti;
  // nell'anno dopo: F24 di giugno = saldo + 1° acconto (metà imposta), F24 di novembre = 2° acconto
  const rate=(+d.rate||1)>1?+d.rate:1, intCong=rate>1?(congS+congI)*(d.rateInt??0.01):0;
  return {a,d,VF,va,red,sm,im,mt,minimi,congS,congI,cong:congS+congI,rate,intCong,contributi:minimi+congS+congI,inarcassa:minimi+congS+congI+intCong,lm035,lm036,imposta,acconti,saldo,
    giugno:saldo+imposta/2,novembre:imposta/2,tasseDopo:saldo+imposta,stima:!!o.stima};
}
// Pagamenti Inarcassa e F24 previsti per l'anno Y, calcolati dai dati fiscali (si aggiornano finché non li spunti)
function pagamentiFisc(Y,va1){
  const F=S.fiscale||{}, d=F[Y]||F[Y-1]; if(!d) return [];
  const vp=y=>F[y]&&F[y].vaPrev!=null?+F[y].vaPrev:null, P1=fiscoAnno(Y-1,0,va1!=null?va1:vp(Y-1)), P2=fiscoAnno(Y-2,0,vp(Y-2)), L=[], r=v=>Math.round(v*100)/100;
  const add=(k,data,det,cat,v)=>{if(v>0.005)L.push({k,data:`${Y}-${data}`,det,cat,eur:r(v)})};
  add('inaI','06-30',`INARCASSA RATA I MINIMI ${Y}`,'inarcassa',(+d.s1||0)+(+d.i1||0)+(+d.m1||0));
  add('inaII','09-30',`INARCASSA RATA II MINIMI ${Y}`,'inarcassa',(+d.s2||0)+(+d.i2||0)+(+d.m2||0));
  if(P1&&P1.rate===1) add('cong','12-31',`INARCASSA CONGUAGLIO ${Y-1}`,'inarcassa',P1.cong);
  if(P2&&P2.rate>1) [['03-31',1],['07-31',2],['11-30',3]].slice(0,Math.min(3,P2.rate)).forEach(([g,n])=>add('congR'+n,g,`INARCASSA CONGUAGLIO ${Y-2} RATA ${n}/${P2.rate}`,'inarcassa',(P2.cong+P2.intCong)/P2.rate));
  if(P1){add('f24g','06-30',`F24 SALDO ${Y-1} + 1° ACCONTO ${Y}`,'tasse stato',P1.giugno);add('f24n','11-30',`F24 2° ACCONTO ${Y}`,'tasse stato',P1.novembre)}
  return L;
}
function rinumeraFatture(){ // Paolo 26/11 + 30/11: numeri sempre consecutivi 1, 2, 3… senza buchi: prima le incassate (emesse) in ordine di data, poi quelle da incassare in ordine di data d'incasso
  let cambiato=false;const aOra=new Date().getFullYear();
  for(const a of [...new Set(S.fatture.map(f=>annoDi(f.data)))].filter(a=>a>=aOra)){
    for(const x of datiFatture(a))if(x.m&&x.f.data!==x.m.data&&annoDi(x.m.data)===a){x.f.data=x.m.data;cambiato=true} // una sola data (Paolo 18/12)
    const L=datiFatture(a), inc=L.filter(x=>x.inc).sort((x,y)=>(x.dataInc||x.f.data).localeCompare(y.dataInc||y.f.data)||(+x.f.n||0)-(+y.f.n||0)), // 18/12: in ordine di data d'incasso, la stessa che si vede in tabella
      prev=L.filter(x=>!x.inc).sort((x,y)=>(x.dataInc||x.f.data).localeCompare(y.dataInc||y.f.data)||(+x.f.n||0)-(+y.f.n||0));
    [...inc,...prev].forEach((x,i)=>{if(x.f.n!==i+1){x.f.n=i+1;cambiato=true}})}
  return cambiato}
function aggiornaAutoFisc(){ // allinea gli importi dei pagamenti automatici non ancora pagati; crea quelli nuovi (es. rate del conguaglio)
  let cambiato=false;
  for(const Y of Object.keys(S.fiscale||{}).map(Number)){
    const d=S.fiscale[Y]; if(!d.autoPag) continue;
    const L=pagamentiFisc(Y), tolti=d.autoTolti||[];
    for(const x of L){const m=S.movimenti.find(z=>z.auto===x.k&&annoDi(z.data)===Y);
      if(!m){if(!tolti.includes(x.k)){S.movimenti.push({id:nuovoId(),data:x.data,det:x.det,ok:false,eur:x.eur,cat:x.cat,conto:'REVOLUT',nota:'',rip:false,auto:x.k});cambiato=true}}
      else if(!m.ok&&Math.abs(m.eur-x.eur)>0.004){m.eur=x.eur;cambiato=true}}
    const via=S.movimenti.filter(z=>z.auto&&!z.ok&&annoDi(z.data)===Y&&!L.some(x=>x.k===z.auto));
    if(via.length){S.movimenti=S.movimenti.filter(z=>!via.includes(z));cambiato=true}
  }
  if(cambiato) salva();
}
function ricordaTolti(L){for(const m of L)if(m&&m.auto){const d=S.fiscale[annoDi(m.data)];if(d){d.autoTolti=[...new Set([...(d.autoTolti||[]),m.auto])]}}}
const FIS_COL={sogg:'#b4cccf',integr:'#cbe6c7',mat:'#f7d58a',imposta:'#b8d8c4',saldo:'#f5c1bc',acconti:'#b8d8c4'};
const FIS_NOME={sogg:'Inarcassa soggettivo',integr:'Inarcassa integrativo',mat:'Inarcassa maternità',imposta:'Imposta sostitutiva',saldo:'Saldo imposta',acconti:'Acconti imposta'};
const fq=k=>`<i class="fi-q" style="--c:${FIS_COL[k]}" title="${FIS_NOME[k]}"></i>`;
function crescitaMinimi(fino){ // media degli aumenti dei minimi (soggettivo + integrativo) tra anni con la stessa aliquota
  const F=S.fiscale||{}, L=[];
  for(const y of Object.keys(F).map(Number).sort()){const d=F[y],p=F[y-1];if(!p||y>fino||d.aS!==p.aS)continue;
    const t=v=>(+v.s1||0)+(+v.s2||0)+(+v.i1||0)+(+v.i2||0), r=t(d)/t(p);if(t(p)>0&&r>0.9&&r<1.3)L.push({y,r})}
  return L.length?{g:L.reduce((s,x)=>s+x.r,0)/L.length-1,da:L[0].y-1,a:L[L.length-1].y}:{g:0}
}
function acVaSel(a){const VF=vaFatture(a);return pvBase()==='prev'?pvVaPrev(a):VF?VF.inc:0}