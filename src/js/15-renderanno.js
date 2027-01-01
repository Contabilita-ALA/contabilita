function renderAnno(){
  const a=S.anno, sm=saldiMensili(a,false), si=saldiIni(a);
  const oggi=new Date(), mOra=oggi.getFullYear()===a?oggi.getMonth()+1:(oggi.getFullYear()>a?13:0);
  const M=[1,2,3,4,5,6,7,8,9,10,11,12], chiusi=UI.annoChiusi||{};
  const movAll=S.movimenti.filter(x=>annoDi(x.data)===a&&!x.giro);
  const contiF=S.conti.filter(c=>!['contanti','cointestato'].includes(c.tipo)&&movAll.some(x=>x.conto===c.id));
  const fC=contiF.some(c=>c.id===UI.annoConto)?UI.annoConto:'', cF=S.conti.find(c=>c.id===fC);
  const n0=v=>numIt(Math.round(v)).replace(/,00$/,'');
  const cls=m=>m===mOra?'ora':(m>mOra?'fut':'');
  const conto=id=>S.conti.find(c=>c.id===id)||{};
  // Paolo 1/1/2027: con "previsto" le spese variabili dei mesi da oggi in poi arrivano fino al limite del mese (tetto):
  // si aggiunge la parte non ancora spesa, come ipotesi, e abbassa i saldi previsti dell'Unicredit e il totale
  const ipo=annoIpoVar(a,mOra,fC&&fC!=='CONTO'?fC:''), ipoC=[0];for(let m=1;m<=12;m++)ipoC[m]=ipoC[m-1]+(ipo?ipo.v[m]:0);
  const coi=S.conti.find(c=>c.tipo==='cointestato'), q=coi?(coi.quota??1):1;
  // saldo a inizio mese = fine mese precedente (come "saldo iniziale" del foglio)
  const ini=(m,id)=>m===1?(+si[id]||0):(sm[m-1][id]||0);
  const iniTot=m=>patrimonio(m===1?si:sm[m-1]);
  const fin=id=>sm[12][id]||0;
  const cella=(v,m,o={})=>{const z=Math.abs(v)<0.5, tt=typeof o.tit==='function'?o.tit(m):o.tit;
    return `<td class="${cls(m)} ${o.c||''} ${o.segno&&v<-0.5?'neg':''} ${z?'zero':''} ${o.prv?'prv':''} ${o.sc?'pv-rev-scop':''}"${o.vai?` data-an-vai="${o.vai}" data-m="${m}" data-c="${fC}"`:''}${o.pop&&!z?` data-an-pop="${o.pop}" data-m="${m}"`:''} title="${esc((tt?tt+' · ':'')+MESI[m-1]+': '+euro(v)+(o.prv?' (di cui previsto '+euro(o.prv)+')':'')+(o.sc?' · '+o.sc:''))}">${z?'–':n0(v)}</td>`};
  const riga=(nome,vals,o={})=>`<tr class="${o.r||''}"${o.g?` data-an-g="${o.g}"`:''}><th class="${o.c||''}"${o.tit?` title="${esc(o.tit)}"`:''}>${o.dot?`<i class="an-dot" style="background:${o.dot}"></i>`:''}${nome}</th>${M.map(m=>cella(vals[m],m,{c:o.c,segno:o.segno,vai:o.vai,pop:o.pop,prv:o.prv?o.prv[m]:0,tit:o.tt})).join('')}<td class="tot ${o.c||''} ${o.segno&&o.tot<-0.5?'neg':''}"${o.pop&&o.tot?` data-an-pop="${o.pop}" data-m="0"`:''} title="${esc(o.titTot||(o.pop?'Clicca per vedere i movimenti dell\'anno':''))}">${o.tot==null?'':n0(o.tot)}</td><td class="med ${o.c||''}">${o.med==null?'':n0(o.med)}</td></tr>`;
  const arr=f=>[null,...M.map(f)];
  // ---- conti ----
  const uni=arr(m=>ini(m,'CONTO')-ipoC[m-1]), add=arr(m=>sm[m].addebito), disp=arr(m=>uni[m]-add[m]);
  const rev=arr(m=>ini(m,'REVOLUT')), dep=arr(m=>ini(m,'DEPOSITO')), cq=arr(m=>coi?ini(m,coi.id)*q:0), tot=arr(m=>iniTot(m)-ipoC[m-1]);
  const avg=v=>v.slice(1).reduce((s,x)=>s+x,0)/12;
  const finDisp=fin('CONTO')-ipoC[12]-(sm[12].carte||0), sT0=v=>v.slice(1).reduce((s,x)=>s+x,0), nz0=v=>v.slice(1).some(x=>Math.abs(x)>=0.5);
  // Paolo 20/12: Anno come la Previsione, un blocco per conto; le righe dei saldi sono scure (pv-saldo)
  const RC={};
  // Paolo 18/12: niente righe di passaggio (carte, accantonati): una riga per conto, il calcolo nel suggerimento
  const accL=S.movimenti.filter(x=>annoDi(x.data)===a&&x.giro&&isAcc(x)), accM=arr(m=>accL.filter(x=>meseDi(x.data)===m).reduce((s,x)=>s+x.eur,0));
  RC.uni=riga(`${esc(conto('CONTO').nome||'Unicredit conto')} <small>meno le carte</small>`,disp,{r:'pv-saldo',segno:1,tot:finDisp,
    tit:'Saldo del conto il 1° del mese meno le spese con le carte del mese prima, che vengono addebitate in questo mese. Passa su una cifra per il dettaglio',
    tt:m=>`saldo ${euro(uni[m])} − carte del mese prima ${euro(add[m])}${ipoC[m-1]>0.5?` · già tolte le variabili ipotetiche dei mesi prima (${euro(ipoC[m-1])})`:''}`,titTot:`Saldo a fine anno ${euro(fin('CONTO')-ipoC[12])} − carte di dicembre ${euro(sm[12].carte||0)}${ipoC[12]>0.5?` (già tolte le spese variabili ipotetiche fino al limite, ${euro(ipoC[12])})`:''}`});
  RC.rev=riga(esc(conto('REVOLUT').nome||'Revolut'),rev,{r:'pv-saldo',tot:fin('REVOLUT'),segno:1,pop:nz0(accM)?'acc':'',
    tit:'Saldo il 1° del mese. Clicca una cifra per vedere gli accantonamenti del mese',
    tt:m=>Math.abs(accM[m])>=0.5?`saldo a inizio mese · accantonati nel mese ${euro(accM[m])}`:'saldo a inizio mese',titTot:'Saldo a fine anno'});
  if(S.conti.some(c=>c.id==='DEPOSITO')) RC.dep=riga(esc(conto('DEPOSITO').nome),dep,{r:'pv-saldo',tot:fin('DEPOSITO'),segno:1,tt:'saldo a inizio mese',titTot:'Saldo a fine anno'});
  if(coi) RC.coi=riga(`${esc(coi.nome)} <small>tua metà</small>`,cq,{r:'pv-saldo',tot:fin(coi.id)*q,tit:'La tua quota del conto cointestato',segno:1,tt:'tua quota a inizio mese',titTot:'Tua quota a fine anno'});
  RC.tot=riga('Totale soldi tuoi',tot,{segno:1,r:'tot',tot:patrimonio(sm[12])-ipoC[12],tit:'Unicredit + Revolut + deposito + tua quota del cointestato, meno le carte da addebitare',titTot:'A fine anno'});
  let h='';
  // ---- sintesi ----
  const movF=movAll.filter(x=>!fC||x.conto===fC);
  const isEnt=x=>bollaMov(x)==='entrate', isSpesa=x=>{const b=bollaMov(x);return b&&b!=='entrate'};
  const sum=(m,f,seg)=>movF.filter(x=>meseDi(x.data)===m&&f(x)).reduce((s,x)=>s+seg*x.eur,0);
  const ent=arr(m=>sum(m,isEnt,-1)), usc=arr(m=>sum(m,isSpesa,1));
  // con un conto scelto contano anche i soldi che arrivano o partono verso gli altri tuoi conti (giroconti, chiusura Mediobanca…)
  const movG=fC?S.movimenti.filter(x=>annoDi(x.data)===a&&(x.giro?(x.conto===fC||x.verso===fC):(x.conto===fC&&!bollaMov(x)))):[];
  const gIn=arr(m=>movG.filter(x=>meseDi(x.data)===m).reduce((s,x)=>s+(x.giro?(x.verso===fC?x.eur:0):(x.eur<0?-x.eur:0)),0));
  const gOut=arr(m=>movG.filter(x=>meseDi(x.data)===m).reduce((s,x)=>s+(x.giro?(x.conto===fC?x.eur:0):(x.eur>0?x.eur:0)),0));
  // carte che si addebitano sul conto scelto: la spesa del mese prima esce da qui
  const appDi=c=>S.conti.some(x=>x.id===c.addebito)?c.addebito:(S.conti.find(x=>x.tipo==='conto')||{}).id;
  const carteQui=fC?S.conti.filter(c=>c.tipo==='carta'&&appDi(c)===fC):[];
  const addC=arr(m=>carteQui.reduce((s,c)=>s+(m===1?(+si[c.id]||0):(sm[m-1][c.id]||0)),0));
  const dif=arr(m=>ent[m]+gIn[m]-usc[m]-gOut[m]-addC[m]);
  const sT=v=>v.slice(1).reduce((s,x)=>s+x,0);
  // gradini: entrate → − spese per attività → = netto → − altre spese → = risultato
  const isFisc=x=>bollaMov(x)==='fiscali';
  const fisc=arr(m=>sum(m,isFisc,1)), netto=arr(m=>ent[m]-fisc[m]);
  const nz=v=>v.slice(1).some(x=>Math.abs(x)>=0.5);
  const inM=(x,m)=>!m||meseDi(x.data)===m;
  AN_POP={fC,
    ent:{nome:'Entrate',seg:-1,L:m=>movF.filter(x=>inM(x,m)&&isEnt(x))},
    piva:{nome:'Spese per attività',seg:1,L:m=>movF.filter(x=>inM(x,m)&&isFisc(x))},
    spese:{nome:'Tutte le altre spese',seg:1,L:m=>movF.filter(x=>inM(x,m)&&isSpesa(x)&&!isFisc(x))},
    gin:{nome:'Arrivati dagli altri tuoi conti',seg:1,giro:'in',L:m=>movG.filter(x=>inM(x,m)&&(x.giro?x.verso===fC:x.eur<0))},
    addC:{nome:'Addebito delle carte',seg:1,L:m=>S.movimenti.filter(x=>annoDi(x.data)===a&&!x.giro&&carteQui.some(c=>c.id===x.conto)&&(m?meseDi(x.data)===m-1:meseDi(x.data)<=11)),
      extra:m=>(!m||m===1)?carteQui.reduce((s,c)=>s+(+si[c.id]||0),0):0, spiega:m=>m?(m===1?'Spese con le carte di dicembre dell\'anno prima, addebitate a gennaio':'Spese con le carte di '+MESI[m-2]+', addebitate a '+MESI[m-1]):'Carte di dicembre dell\'anno prima + carte da gennaio a novembre (quelle di dicembre si addebitano l\'anno dopo)'},
    acc:{nome:'Accantonamenti sul Revolut',seg:1,giro:'out',L:m=>[...S.movimenti.filter(x=>annoDi(x.data)===a&&x.giro&&isAcc(x)&&inM(x,m)),...previstiAuto(a).giri.filter(x=>inM(x,m))]},
    gout:{nome:'Mandati agli altri tuoi conti',seg:1,giro:'out',L:m=>movG.filter(x=>inM(x,m)&&(x.giro?x.conto===fC:x.eur>0))}};
  const hPrima=h; // sezione "Il mese in sintesi" nascosta per ora (Paolo 11/11: fa confusione); il codice resta per una pagina futura
  h+=`<tr class="an-sez"><th colspan="15">Il mese in sintesi <span>${fC?'solo '+esc(cF.nome)+', compresi i giroconti con gli altri tuoi conti · ':''}dove va ogni euro che entra · pagati e previsti</span></th></tr>`;
  h+=riga('Entrate',ent,{c:'pos',pop:'ent',tit:'Fatture incassate (al lordo) e bonifici a tuo favore',tot:sT(ent),med:sT(ent)/12});
  if(nz(fisc)) h+=riga('− spese per attività',arr(m=>-fisc[m]),{c:'piva',pop:'piva',tit:'Inarcassa, tasse e spese per l\'attività',tt:'spese per attività',tot:-sT(fisc),med:-sT(fisc)/12});
  h+=riga('= netto',netto,{r:'sub',c:'netto',segno:1,tit:'Entrate meno spese per attività',tot:sT(netto),med:sT(netto)/12});
  if(nz(gIn)) h+=riga('+ arrivati dagli altri tuoi conti',gIn,{c:'pos',pop:'gin',tit:'Giroconti in entrata (es. accantonamento da Unicredit) e altri passaggi tra i tuoi conti',tt:'arrivati da altri conti',tot:sT(gIn),med:sT(gIn)/12});
  h+=riga('− tutte le altre spese',arr(m=>-(usc[m]-fisc[m])),{c:'neg',pop:'spese',tit:'Tutte le spese tranne quelle per attività: generiche, varie, bollette, abbonamenti (resi già sottratti)',tt:'altre spese',tot:-(sT(usc)-sT(fisc)),med:-(sT(usc)-sT(fisc))/12});
  if(nz(addC)) h+=riga('− addebito carte del mese prima',arr(m=>-addC[m]),{c:'neg',pop:'addC',tit:'Le spese con '+carteQui.map(c=>c.nome).join(', ')+' del mese prima, che escono da questo conto',tt:'addebito carte',tot:-sT(addC),med:-sT(addC)/12});
  if(nz(gOut)) h+=riga('− mandati agli altri tuoi conti',arr(m=>-gOut[m]),{c:'neg',pop:'gout',tit:'Giroconti in uscita verso gli altri tuoi conti',tt:'mandati ad altri conti',tot:-sT(gOut),med:-sT(gOut)/12});
  h+=riga('= risultato del mese',dif,{r:'tot an-ris',segno:1,tot:sT(dif),med:sT(dif)/12,tit:fC?'Quanto cambia il saldo del conto nel mese':'Netto meno tutte le altre spese'});
  h=hPrima;
  // ---- categorie ----
  const mov=movF;
  const perCat=(id,seg)=>{const v=arr(()=>0),p=arr(()=>0);for(const x of mov)if(x.cat===id&&!fuoriBud(x)){const k=meseDi(x.data);v[k]+=seg*x.eur;if(!x.ok)p[k]+=seg*x.eur}return {v,p}};
  const somma=(L)=>{const v=arr(()=>0),p=arr(()=>0);L.forEach(o=>M.forEach(m=>{v[m]+=o.v[m];p[m]+=o.p[m]}));return {v,p}};
  const blocchi=[];
  const gruppo=(g,sc)=>{
    const seg=g.tipo==='entrata'?-1:1, cats=S.categorie.filter(c=>c.gruppo===g.id&&c.bolla);
    const L=cats.map(c=>({c,...perCat(c.id,seg)}));
    if(ipo&&g.id===ipo.g&&nz(ipo.v)) L.push({ipo:1,v:ipo.v,p:ipo.v});
    const T=somma(L), chiuso=!!chiusi[g.id];
    blocchi.push({g,T}); if(!L.some(o=>o.v.some(x=>x&&Math.abs(x)>=0.005))) return '';
    const col=`color-mix(in srgb,${g.colore||'#e2dccd'} 55%,#fff)`, tA=sT(T.v), mesiPassati=Math.max(1,Math.min(12,mOra-1));
    let s=`<tr class="an-gr ${chiuso?'chiuso':''}" data-an-g="${g.id}" style="--gc:${col}"><th title="Clicca per ${chiuso?'aprire':'chiudere'} il gruppo"><span class="an-fr">${chiuso?'▸':'▾'}</span>${esc(g.nome)}</th>${M.map(m=>cella(T.v[m],m,{c:g.tipo==='entrata'?'pos':'',vai:'g:'+g.id,prv:T.p[m],tit:g.nome,sc:sc?sc(m,T.v[m]):''})).join('')}<td class="tot ${g.tipo==='entrata'?'pos':''}">${n0(tA)}</td><td class="med">${n0(tA/12)}</td></tr>`;
    if(!chiuso) for(const o of L){const ta=sT(o.v);if(!o.v.some(x=>x&&Math.abs(x)>=0.005))continue;
      if(o.ipo){s+=riga('fino al limite <small>ipotetiche</small>',o.v,{r:'an-c an-ipo',prv:o.p,tt:m=>`limite ${euro(ipo.lim[m])} − variabili già segnate ${euro(ipo.gia[m])}`,
        tit:`Con "previsto": quanto manca per arrivare al limite delle spese variabili (${ipo.fonte}), dal mese di oggi in poi. Conta come spesa e abbassa i saldi previsti`,tot:ta,med:ta/12});continue}
      s+=riga(esc(nomeCat(o.c.id)),o.v,{r:'an-c',dot:o.c.colore||g.colore,vai:o.c.id,prv:o.p,tt:nomeCat(o.c.id),tot:ta,med:ta/12});}
    return s;
  };
  // Paolo 20/12: stessa struttura della Previsione, un blocco per conto secondo da dove escono i soldi
  const stacco='<tr class="pv-stacco"><td colspan="15"></td></tr>', gRev=S.gruppi.filter(g=>g.tipo==='fiscale'), gUni=S.gruppi.filter(g=>g.tipo!=='entrata'&&g.tipo!=='fiscale');
  const AP=previstiAuto(a), accV=arr(m=>AP.giri.filter(x=>meseDi(x.data)===m).reduce((s,x)=>s+x.eur,0)); // Paolo 1/1/2027: accantonamento ancora da spostare, previsto
  const accA=arr(m=>S.movimenti.filter(x=>annoDi(x.data)===a&&x.giro&&x.verso==='REVOLUT'&&!dalMese(x)&&meseDi(x.data)===m).reduce((s,x)=>s+x.eur,0)+accV[m]);
  const accTt=m=>accV[m]>=0.5?`accantonamento · previsto ${euro(accV[m])} (${AP.giri.filter(x=>meseDi(x.data)===m).map(x=>nomePer(x.per)).join(', ')}, ancora da spostare)`:'accantonamento';
  const dmA=arr(m=>S.movimenti.filter(x=>annoDi(x.data)===a&&dalMese(x)&&meseDi(x.data)===m).reduce((s,x)=>s+x.eur,0)); // Paolo 25/12: soldi del mese girati su altri conti
  // Unicredit: entrate, − accantonamento spostato sul Revolut, = netto, spese di tutti i giorni
  h+=RC.uni;
  const entG=S.gruppi.filter(g=>g.tipo==='entrata');for(const g of entG) h+=gruppo(g);
  const entT=somma(blocchi.filter(b=>b.g.tipo==='entrata').map(b=>b.T)).v;
  if(nz(accA)) h+=riga('− accantonamento',arr(m=>-accA[m]),{c:'neg',pop:'acc',prv:accV,tit:'Giroconti verso il Revolut: l\'accantonamento spostato nel mese. Nei mesi da oggi in poi, quello dei trimestri non ancora spostato (previsto)',tt:accTt,tot:-sT(accA),med:-sT(accA)/12});
  const netA=arr(m=>entT[m]-accA[m]);
  h+=riga('= netto',netA,{r:'tot',c:'pos',segno:1,tit:'Entrate meno l\'accantonamento spostato sul Revolut',tot:sT(netA),med:sT(netA)/12});
  if(nz(dmA)) h+=riga('− messi da parte (accantonamento libero)',arr(m=>-dmA[m]),{c:'neg',tit:'Giroconti da Unicredit segnati come accantonamento libero o soldi del mese: escono dal budget del mese, senza trimestre',tt:'messi da parte',tot:-sT(dmA),med:-sT(dmA)/12});
  const iU=blocchi.length;for(const g of gUni) h+=gruppo(g);
  const spU=somma(blocchi.slice(iU).map(b=>b.T)), tU=sT(spU.v);
  h+=`<tr class="tot an-totsp"><th>Spese da ${esc(conto('CONTO').nome||'Unicredit')}</th>${M.map(m=>cella(spU.v[m],m,{c:'neg',prv:spU.p[m],tit:'spese di tutti i giorni'})).join('')}<td class="tot neg">${n0(tU)}</td><td class="med neg">${n0(tU/12)}</td></tr>`;
  // Paolo 20/12: sotto le spese dell'Unicredit, quante sono passate dalle carte (spese fatte nel mese con le carte Unicredit)
  const carteU=S.conti.filter(c=>c.tipo==='carta'), isCarta=x=>carteU.some(c=>c.id===x.conto)&&isSpesa(x)&&!isFisc(x);
  const spC=arr(m=>movF.filter(x=>meseDi(x.data)===m&&isCarta(x)).reduce((s,x)=>s+x.eur,0)), prC=arr(m=>movF.filter(x=>meseDi(x.data)===m&&isCarta(x)&&!x.ok).reduce((s,x)=>s+x.eur,0));
  AN_POP.carte={nome:'Spese con '+(carteU.map(c=>c.nome).join(', ')||'le carte'),seg:1,L:m=>movF.filter(x=>inM(x,m)&&isCarta(x))};
  if(nz(spC)) h+=riga('di cui Carte Unicredit',spC,{c:'neg',pop:'carte',prv:prC,tit:'Spese fatte nel mese con le carte (si addebitano sul conto il mese dopo). Clicca una cifra per vedere i movimenti',tt:'con le carte',tot:sT(spC),med:sT(spC)/12});
  // Revolut: + accantonamento, spese per attività, Inarcassa e tasse; in rosso i mesi in cui non basta
  h+=stacco+RC.rev;
  if(nz(accA)) h+=riga('+ accantonamento',accA,{c:'pos',pop:'acc',prv:accV,tit:'Arrivato dall\'Unicredit con i giroconti. Nei mesi da oggi in poi, quello dei trimestri non ancora spostato (previsto)',tt:accTt,tot:sT(accA),med:sT(accA)/12});
  for(const g of gRev) h+=gruppo(g,(m,v)=>{const fin=rev[m]+accA[m]-v;return v>0.5&&fin<-0.5?`il Revolut non copre: mancano ${euro(-fin)}`:''});
  // altri conti
  if(RC.dep) h+=stacco+RC.dep;
  if(RC.coi){h+=stacco+RC.coi;
    const coiL=(S.cointestato||[]).filter(c=>annoDi(c.data)===a&&+c.add), V={};coiL.forEach(c=>{const k=(c.cat||c.ogg||'ALTRO').trim().toUpperCase();(V[k]=V[k]||arr(()=>0))[meseDi(c.data)]+=(+c.add)*q});
    AP.coi.forEach((x,m)=>{if(x)for(const [k,v] of Object.entries(x.voci))(V[k]=V[k]||arr(()=>0))[m]+=v*q}); // Paolo 1/1/2027: mesi senza voci = spese come l'anno prima (previste)
    const vers=perCat('rata mutuo',1).v;
    if(nz(vers)) h+=riga(`+ versamento <small>voce ${esc(nomeCat('rata mutuo'))}</small>`,vers,{r:'pv-sub',c:'pos',vai:'rata mutuo',tt:'versamento',tot:sT(vers),med:sT(vers)/12});
    const ks=Object.keys(V).sort((x,y)=>sT(V[y])-sT(V[x]));
    if(ks.length){const T=arr(m=>ks.reduce((s,k)=>s+V[k][m],0)), ch=!!chiusi.__coi, gc=`color-mix(in srgb,${coi.colore||'#f3b2ab'} 45%,#fff)`;
      h+=`<tr class="an-gr ${ch?'chiuso':''}" data-an-g="__coi" style="--gc:${gc}"><th title="Clicca per ${ch?'aprire':'chiudere'} le voci"><span class="an-fr">${ch?'▸':'▾'}</span>− spese <small>tua metà</small></th>${M.map(m=>cella(-T[m],m,{c:'neg',tit:'spese del cointestato, tua metà'})).join('')}<td class="tot neg">${n0(-sT(T))}</td><td class="med neg">${n0(-sT(T)/12)}</td></tr>`;
      if(!ch)ks.forEach(k=>h+=riga(esc(k.charAt(0)+k.slice(1).toLowerCase()),V[k],{r:'an-c',dot:coi.colore||'#f3b2ab',tt:k.toLowerCase()+', tua metà',tot:sT(V[k]),med:sT(V[k])/12}))}
  }
  h+=stacco+RC.tot;
  const testa=`<tr><th class="an-v">${a}</th>${M.map(m=>`<th class="${cls(m)}">${MESI[m-1].slice(0,3)}${m===mOra?'<i>oggi</i>':''}</th>`).join('')}<th class="tot">fine anno<small>/ totale</small></th><th class="med">media<small>al mese</small></th></tr>`;
  $('#main').innerHTML=`<div class="tq an">
    <div class="tq-testa"><h1>Il ${a} mese per mese</h1><span class="spazio"></span>
      <div class="an-filt" title="Scegli un conto: entrate, uscite e categorie mostrano solo i suoi movimenti">${[['','Tutti i conti'],...contiF.map(c=>[c.id,c.nome])].map(([id,n])=>`<button data-an-conto="${id}" class="${fC===id?'on':''}">${id?`<i class="an-cdot" style="background:${conto(id).colore||'#e2dccd'}"></i>`:''}${esc(n)}</button>`).join('')}</div>
      <button class="btn chiaro piccolo" data-an-tutti="${Object.values(chiusi).some(Boolean)?'apri':'chiudi'}">${Object.values(chiusi).some(Boolean)?'Apri tutti i gruppi':'Chiudi i gruppi'}</button></div>
    <div class="an-wrap"><table class="an-t"><thead>${testa}</thead><tbody>${h}</tbody></table></div>
  </div>`;
}

// Paolo 1/1/2027: spese variabili ipotetiche per la pagina Anno con "previsto". Dal mese di oggi in poi (tutto l'anno se è futuro):
// limite del mese (tetto delle variabili, o quello dell'anno prima se l'anno non ne ha) − variabili già segnate su Unicredit (senza coppia)
function annoIpoVar(a,mOra,contoAltro){
  if(pvBase()!=='prev'||contoAltro||mOra>12) return null;
  const cv=S.categorie.find(c=>c.bolla==='variabili'&&c.id==='spese variabili')||S.categorie.find(c=>c.bolla==='variabili');if(!cv) return null;
  const T0=(S.impostazioni.tetto||{})[a-1], base0=T0&&+T0.base>0?+T0.base:null, proprio=!!((S.impostazioni.tetto||{})[a]);
  const v=[0],lim=[0],gia=[0];let c=0;
  for(let m=1;m<=12;m++){const l=tettoMese(a,m)??(base0!=null?base0+aggiuntiUni(a,[m]):null), s=speseUni(a,[m],'tetto');
    lim[m]=l||0;gia[m]=s.pag+s.prv;v[m]=m>=mOra&&l!=null?Math.max(0,Math.round((l-gia[m])*100)/100):0;if(l!=null)c++}
  if(!c) return null;
  return {g:cv.gruppo,v,lim,gia,fonte:proprio?'Impostazioni, anno '+a:'quello del '+(a-1)+', finché non lo scrivi per il '+a}}

/* ---- Movimenti ---- */
function gruppoDi(catid){const c=S.categorie.find(c=>c.id===catid);return c?S.gruppi.find(g=>g.id===c.gruppo):null}
function coloreCat(id){const c=S.categorie.find(c=>c.id===id);return c?c.colore:''}
function bollaDi(id){const c=S.categorie.find(c=>c.id===id);return c?c.bolla:''}
function notaDi(nome){return S.note.find(n=>n.nome===nome)}
function scurisci(hex,f){const n=parseInt(String(hex).slice(1),16);if(isNaN(n))return hex;const c=[n>>16,(n>>8)&255,n&255].map(v=>Math.round(v*(1-f)));return '#'+c.map(v=>v.toString(16).padStart(2,'0')).join('')}
function nomeCat(id){const c=S.categorie.find(c=>c.id===id);return c?c.nome:id}
function nomeConto(id){const c=S.conti.find(c=>c.id===id);return c?c.nome:id}
function opzioniCat(){
  return '<option value=""></option>'+S.gruppi.map(g=>`<optgroup label="${esc(g.nome)}">`+S.categorie.filter(c=>c.gruppo===g.id).map(c=>`<option value="${esc(c.id)}"${c.colore?` style="background:${c.colore}"`:''}>${esc(c.nome)}</option>`).join('')+'</optgroup>').join('');
}
const contiMov=()=>S.conti.filter(c=>c.tipo!=='cointestato');
function opzioniConto(){return contiMov().map(c=>`<option value="${c.id}">${esc(c.sigla||c.id)}</option>`).join('')}
function opzioniNota(){return '<option value=""></option>'+noteNomi().map(n=>`<option>${esc(n)}</option>`).join('')}
const sel=(html,v)=>html.replace(`value="${String(v).replace(/"/g,'&quot;')}"`,`value="${String(v).replace(/"/g,'&quot;')}" selected`).replace(`<option>${v}</option>`,`<option selected>${v}</option>`);

const ORD_CHIAVI={data:m=>m.data,det:m=>m.det.toLowerCase(),ok:m=>m.ok?1:0,eur:m=>m.eur,cat:m=>m.giro?'~':nomeCat(m.cat).toLowerCase(),conto:m=>m.conto,nota:m=>m.nota||'~',rip:m=>m.rip?1:0};
function ordinaMov(a,b){
  const o=UI.ord||{c:'data',d:1}, k=ORD_CHIAVI[o.c]||ORD_CHIAVI.data, x=k(a), y=k(b);
  const r=x<y?-1:x>y?1:0;
  return r*o.d||(a.data<b.data?-1:a.data>b.data?1:(a.coi?1:0)-(b.coi?1:0)||(a.coi&&b.coi?a.coi.id-b.coi.id:a.id-b.id));
}
function thOrd(c,label,cls,tit){
  const o=UI.ord||{c:'data',d:1}, on=o.c===c;
  return `<th class="ord ${cls||''} ${on?'on':''}" data-ord="${c}" title="${tit?tit+' · ':''}Clicca per ordinare">${label}<span class="freccia">${on?(o.d>0?'▲':'▼'):'⇅'}</span></th>`;
}
function filtrati(){
  const q=UI.q.trim().toLowerCase();
  return S.movimenti.filter(m=>annoDi(m.data)===S.anno
    &&(!UI.mese||mesiSel(UI.mese).includes(meseDi(m.data)))
    &&(!UI.cat||(UI.cat.startsWith('b:')?(BOLLE.find(b=>b.id===UI.cat.slice(2))||{filtro:()=>true}).filtro(m):UI.cat.startsWith('g:')?(gruppoDi(m.cat)||{}).id===UI.cat.slice(2):m.cat===UI.cat))
    &&(!UI.conto||m.conto===UI.conto||m.verso===UI.conto)
    &&(!UI.stato||(UI.stato==='ok'?m.ok:!m.ok))
    &&(!UI.nota||m.nota===UI.nota)
    &&(!q||(m.det+' '+nomeCat(m.cat)+' '+m.nota+' '+numIt(Math.abs(m.eur))).toLowerCase().includes(q)))
    .sort(ordinaMov);
}
const SVG_OK='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" class="f"/><path d="M7.5 12.5l3 3 6-6.5" class="s"/></svg>';
const SVG_PREV='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.2" class="d"/><path d="M12 7.5V12l3 2" class="s"/></svg>';
const SVG_RIP='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17 3l3 3-3 3"/><path d="M4 11V9a3 3 0 0 1 3-3h13"/><path d="M7 21l-3-3 3-3"/><path d="M20 13v2a3 3 0 0 1-3 3H4"/></svg>';
function btnStato(m){const e=m.eur<0&&!m.giro;
  return `<button class="tg tg-ok ${m.ok?'on':''}" data-tog="ok" title="${m.ok?(e?'Incassata':'Pagata')+' · clicca per segnarla come prevista':'Prevista · clicca quando '+(e?'la incassi':'la paghi')}" aria-pressed="${m.ok}">${m.ok?SVG_OK:SVG_PREV}</button>`}
function btnRip(m){return `<button class="tg tg-rip ${m.rip?'on':''}" data-tog="rip" title="${m.rip?'Si ripete: è ricopiata come prevista nell\'anno dopo':'Non si ripete · clicca se torna ogni anno'}" aria-pressed="${!!m.rip}">${SVG_RIP}</button>`}
function chipAltri(m){
  if(m.giro)return '';
  if(m.altri){const r=rimborsatoDi(m.id), tutto=r>=m.eur-0.005;return `<button type="button" class="chip-alt ${tutto?'ok':''}" data-act="modifica" title="Anticipata per ${esc(m.altri)}: fuori dal budget. ${r>0.005?'Rimborsati '+euro(r)+' su '+euro(m.eur):'Nessun rimborso ancora segnato'}">per ${esc(m.altri)}${tutto?' ✓':''}</button>`}
  if(m.rimb){const sp=S.movimenti.find(x=>x.id===m.rimb);return `<button type="button" class="chip-alt rim" data-act="modifica" title="Rimborso${sp?' della spesa del '+dataIt(sp.data)+' ('+esc(sp.det||'')+')':''}: non conta come entrata">rimborso${sp?' '+esc(sp.altri):''}</button>`}
  return '';
}
function rigaMovEdit(m,OC,OK,ON){
  const f=m.fat?S.fatture.find(x=>x.id===m.fat):null, nt=notaDi(m.nota);
  let cls=(m.ok?'':'prev ')+(nt&&nt.evidenzia?'div ':'')+(SEL.has(m.id)?'sel ':'');
  const eur=f?`<span class="calc ${m.eur<0?'entrata':''}" title="${m.fatParte==='rimborso'?`Spese non imponibili della fattura n. ${f.n}: rimborso che riduce le spese per attività, fuori dal fatturato.`:`Calcolato dalla fattura n. ${f.n}: prestazione ${euro(f.prest)} + bollo + 4% integrativo.`} Si modifica dalla fattura (✎).">${numIt(m.eur)}</span>`
            :`<input class="ed num ${m.eur<0?'entrata':''}" data-f="eur" value="${numIt(m.eur).replace('−','-')}" inputmode="decimal">`;
  const cat=m.giro?`<td><span class="giro-lbl">Giroconto →</span>${versoSalv(m)||puoMese(m)?`<select data-f="per" class="sel-per" title="${versoSalv(m)?`Per quale trimestre è questo accantonamento (auto: ${esc(nomePer(periodoGiro({...m,per:null})))})`:'Che soldi sono'}. Dal mese = soldi dello stipendio di questo mese: escono dal budget">${opzioniGiro(m,true)}</select>`:''}</td>`:`<td class="c-cat" style="--g:${coloreCat(m.cat)||'var(--cella)'}"><select data-f="cat">${sel(OC,m.cat)}</select></td>`;
  const conto=m.giro?`<td><select data-f="conto" title="da">${sel(OK,m.conto)}</select> <select data-f="verso" title="verso">${sel(OK,m.verso)}</select></td>`:`<td><select data-f="conto" ${m.conto===idCoi()?'class="sel-coi"':''}>${sel(OK,m.conto)}${m.fat?'':`<option value="${idCoi()}">${esc((S.conti.find(k=>k.id===idCoi())||{}).sigla||'COINTESTATO')}</option>`}</select></td>`;
  return `<tr data-id="${m.id}" class="${cls}" ${nt&&nt.evidenzia?`style="--riga:${nt.colore};--riga-forte:${scurisci(nt.colore,.3)}"`:''}>
    <td class="c-mese" data-sel-riga title="Clicca per selezionare e vedere la somma (Maiusc+clic per un intervallo, oppure Ctrl+clic su qualsiasi punto della riga)"><i class="sel-q"></i>${MESI3[meseDi(m.data)-1]}</td>
    <td style="width:104px"><input class="ed" data-f="data" value="${dataIt(m.data)}" placeholder="gg/mm/aaaa"></td>
    <td style="min-width:200px">${chipAltri(m)?`<div class="det-w"><input class="ed" data-f="det" value="${esc(m.det)}">${chipAltri(m)}</div>`:`<input class="ed" data-f="det" value="${esc(m.det)}">`}</td>
    <td class="c-chk">${btnStato(m)}</td>
    <td style="width:112px">${eur}</td>
    ${cat}${conto}
    <td class="c-nota" style="width:140px${nt?';--g:'+nt.colore:''}"><select data-f="nota">${sel(ON,m.nota)}</select></td>
    <td class="c-chk">${btnRip(m)}</td>
    <td class="c-act"><button data-act="modifica" title="Apri nella finestra">✎</button><button data-act="elimina" title="Elimina (si può annullare)">✕</button></td></tr>`;
}