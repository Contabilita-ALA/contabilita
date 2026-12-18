function renderTrimestre(){
  const a=S.anno, q=+UI.trim||1, D=datiTrim(a,q), P=datiTrim(a,q-1);
  const nomeQ=`${ROMANI[q-1]} trimestre ${a}`, mesiTxt=`${MESI[q*3-3]} – ${MESI[q*3-1]}`;
  const o=new Date(), oggiK=o.getFullYear()===a?o.getMonth()+1:(o.getFullYear()>a?13:0);
  const stato=oggiK>q*3?['concluso','ok']:oggiK>=q*3-2?['in corso','corso']:['previsione','fut'];
  if(!D){$('#main').innerHTML=`<div class="tq"><div class="tq-testa"><h1>${nomeQ}</h1></div><div class="presto-box"><p>Nessun movimento in questo trimestre.</p></div></div>`;return}
  const nomeP=P?`${ROMANI[P.q-1]} trim${P.a!==a?' '+P.a:''}`:'';
  // KPI
  const kpi=(cls,ic,tit,val,sub,dl)=>`<div class="tq-k ${cls}"><div class="tq-k-t"><span>${ico(ic)}${tit}</span>${dl||''}</div><div class="tq-k-v">${val}</div><div class="tq-k-s">${sub}</div></div>`;
  const pctAcc=D.accant>0.5?Math.min(999,D.spostato/D.accant*100):null;
  const kpis=kpi('k-e','entrate','Entrate',euro(D.entratePag),D.entrate-D.entratePag>0.5?`previste in tutto ${euro(D.entrate)}`:'tutte incassate',P?delta(D.entrate,P.entrate,true):'')
    +kpi('k-s','variabili','Spese',euro(D.spese),`di tutti i giorni: fisse e variabili`,P?delta(D.spese,P.spese,false):'')
    +kpi('k-a','salvadanaio','Accantonato',euro(D.accant),pctAcc==null?'nessuna entrata da accantonare':`sul Revolut ${euro(D.spostato)}`,pctAcc==null?'':`<span class="tq-d ${pctAcc>=99.5?'ok':'no'}" title="Quota dell'accantonamento già spostata sul Revolut">${pctAcc.toFixed(0)}%</span>`);
  // A: mese per mese
  const SPC=[['fisse','var(--azzurro)','Fisse'],['variabili','var(--lavanda)','Variabili'],['fiscali','var(--cappuccino)','Attività']];
  const tt=(x,id)=>Math.max(0,x[id].pag+x[id].prv);
  const totQ={m:0};['entrate',...SPC.map(x=>x[0])].forEach(id=>totQ[id]={pag:D.perMese.reduce((s,x)=>s+tt(x,id),0),prv:0});
  const colQ=[...D.perMese,totQ];
  const maxM=Math.max(1,...colQ.map(x=>Math.max(tt(x,'entrate'),SPC.reduce((s,[id])=>s+tt(x,id),0))));
  const colonne=colQ.map(x=>{const e=tt(x,'entrate'),sp=SPC.reduce((s,[id])=>s+tt(x,id),0);
    return `<div class="tq-mc${x.m?'':' tot'}"><div class="tq-mc-barre">
      <div class="tq-b ent" style="height:${e/maxM*100}%" title="Entrate ${euro(e)}"><span>${euroK(e)}</span></div>
      <div class="tq-b sp" style="height:${sp/maxM*100}%" title="Uscite ${euro(sp)}"><span>${euroK(sp)}</span>${SPC.map(([id,c,n])=>{const v=tt(x,id);return v>0.5?`<i style="flex:${v};background:${c}" title="${n} ${euro(v)}"></i>`:''}).join('')}</div></div>
</div>`}).join('');
  const nomiM=D.perMese.map(x=>`<span>${MESI[x.m-1]}</span>`).join('')+`<span class="tot">${ROMANI[q-1]} trim</span>`;
  const legA=`<span><i style="background:var(--salvia)"></i>entrate</span>`+SPC.map(([id,c,n])=>`<span><i style="background:${c}"></i>${n.toLowerCase()}</span>`).join('');
  // B: categorie
  const perCat={};D.mov.filter(x=>!x.giro&&x.eur>0&&bollaMov(x)&&bollaMov(x)!=='entrate').forEach(x=>perCat[x.cat]=(perCat[x.cat]||0)+x.eur);
  const cats=Object.entries(perCat).sort((x,y)=>y[1]-x[1]), totCat=cats.reduce((s,x)=>s+x[1],0), top=cats.slice(0,14), maxC=Math.max(1,...top.map(x=>x[1]));
  const righeC=top.map(([c,v])=>`<div class="r tq-cr" data-fit-v="${v}" data-vedi-cat="${esc(c)}" title="Clicca per vedere i movimenti"><span class="tq-cr-n">${esc(nomeCat(c))}</span><span class="tq-cr-b"><i style="width:${v/maxC*100}%;background:${coloreCat(c)||'#ddd'}"></i></span><span class="n tq-pc">${(v/totCat*100).toFixed(0)}%</span><b class="n">${euro(v)}</b></div>`).join('')
    +`<div class="r tq-cr altro" data-fit-altro data-n="${Math.max(0,cats.length-14)}" data-v="${cats.slice(14).reduce((s,x)=>s+x[1],0)}"><span class="tq-cr-n"></span><span></span><span></span><b class="n"></b></div>`;
  // C: conti inizio → fine
  const reali=saldiMensili(a,true), prev=saldiMensili(a,false), mc=o.getFullYear()===a?o.getMonth()+1:(o.getFullYear()>a?12:0);
  const rigaAl=k=>k<=0?null:(k<=mc?reali[k]:prev[k]);
  const si=S.impostazioni.saldiIniziali[a]||{};
  const ini=q===1?Object.fromEntries(S.conti.map(c=>[c.id,+si[c.id]||0])):rigaAl(q*3-3), fin=rigaAl(q*3);
  const contiQ=contiVisibili().filter(c=>c.tipo!=='carta');
  const val=(r,c)=>(r[c.id]||0)*(c.tipo==='cointestato'?(c.quota??1):1);
  const totI=contiQ.reduce((s,c)=>s+val(ini,c),0), totF=contiQ.reduce((s,c)=>s+val(fin,c),0);
  const righeK=contiQ.map(c=>{const vi=val(ini,c),vf=val(fin,c),dd=vf-vi;
    return `<div class="r"><span class="tq-kr-n"><i style="background:${c.colore}"></i>${esc(({CONTO:'Unicredit',REVOLUT:'Revolut acc.',DEPOSITO:'Revolut dep.',COINTESTATO:'Cointestato ½'})[c.id]||c.nome)}</span><span class="n">${numIt(vi)}</span><b class="n">${numIt(vf)}</b>${diffEuro(dd,true)}</div>`}).join('');
  // ===== metà destra: il trimestre dopo =====
  // Paolo 10/11/2026: si vive solo con Unicredit (conto + carte che addebitano sul conto); il Revolut paga l'attività
  const daUni=x=>x.conto==='CONTO'||(S.conti.find(c=>c.id===x.conto)||{}).addebito==='CONTO';
  const sommaU=(d,f)=>d?d.mov.filter(x=>!x.giro&&daUni(x)&&f(bollaMov(x))).reduce((s,x)=>s+x.eur,0):0;
  const entU=d=>-sommaU(d,b=>b==='entrate'), attQ=d=>sommaU(d,b=>b==='fiscali'), speseU=d=>sommaU(d,b=>b==='fisse'||b==='variabili'), fisseU=d=>sommaU(d,b=>b==='fisse');
  const nettoDi=d=>d?entU(d)-d.accNetto-attQ(d):null;
  const dopoDi=(aa,qq)=>qq===4?{a:aa+1,q:1}:{a:aa,q:qq+1};
  const nomeT=(aa,qq)=>`${ROMANI[qq-1]} trim${aa!==a?' '+aa:''}`;
  const tutteSp=[];for(const aa of [a-1,a,a+1])for(let k=1;k<=4;k++){const d=datiTrim(aa,k);if(d&&d.a===aa&&d.q===k&&(aa<o.getFullYear()||(aa===o.getFullYear()&&k*3<oggiK)))tutteSp.push(speseU(d))}
  const medSp=tutteSp.length?[...tutteSp].sort((x,y)=>x-y)[Math.floor(tutteSp.length/2)]:D.spese; // mediana dei trimestri conclusi
  const N1=dopoDi(a,q), N2=dopoDi(N1.a,N1.q);
  const datiEsatti=(aa,qq)=>{const d=datiTrim(aa,qq);return d&&d.a===aa&&d.q===qq?d:null};
  const DN=datiEsatti(N1.a,N1.q), DN2=datiEsatti(N2.a,N2.q);
  const nettoQ=nettoDi(D), budgetN=nettoQ, stipN=budgetN/3;
  const speseN=DN?speseU(DN):medSp, stimaN=!DN, mancaN=budgetN-speseN;
  const nomeN=nomeT(N1.a,N1.q), nomeN2=nomeT(N2.a,N2.q), nomeQc=nomeT(a,q);
  const mesiN=[N1.q*3-2,N1.q*3-1,N1.q*3], mesiNtxt=`${MESI[mesiN[0]-1].toLowerCase()} – ${MESI[mesiN[2]-1].toLowerCase()}`;
  const kpiD=kpi('k-e','entrate',`Netto ${ROMANI[q-1]} trim`,euro(nettoQ),'da spendere dopo')
    +kpi('k-a','salvadanaio','Stipendio',euro(stipN),'al mese, netto ÷ 3')
    +kpi('k-s','variabili',`Spese ${ROMANI[N1.q-1]} trim`,euro(speseN),stimaN?'stimate, da Unicredit':`${euro(Math.round(speseN/3)).replace(/,00$/,'')} al mese`)
    +kpi('k-r '+(mancaN<0?'neg':'')+(DN&&N1.a===a?' perche" data-perche="'+mesiN.join(','):''),'netto',mancaN<0?'Mancano':'Avanzano',(mancaN<0?'− ':'+ ')+euro(Math.abs(mancaN)),(mancaN<0&&DN&&N1.a===a?'<span class="ps-q">perché?</span> <span class="ps-q-t">clicca qui</span>':'netto − spese'));
  // staffetta: il trimestre e il successivo
  const budQ=nettoDi(P)??nettoTrim(a,q-1), grp=[{n:nomeQc,b:budQ,s:speseU(D),st:false},{n:nomeN,b:budgetN,s:speseN,st:stimaN}];
  const mxS=Math.max(1,...grp.map(g=>Math.max(g.b||0,g.s)));
  const staff=`<div class="tq-st">${grp.map(g=>{const df=g.b==null?null:g.b-g.s;return `<div class="tq-st-g"><div class="tq-st-b">
      ${g.b==null?`<div class="tq-st-c nd" style="height:30%"><span>n.d.</span></div>`:`<div class="tq-st-c bud" style="height:${g.b/mxS*100}%"><span>${euroK(g.b)}</span></div>`}
      <div class="tq-st-c sp ${g.st?'stima':''}" style="height:${g.s/mxS*100}%"><span>${euroK(g.s)}</span></div></div>
      <div class="tq-st-n">${g.n}</div>${df==null?'<span class="tq-d neutro">mancano i dati di prima</span>':`<span class="tq-d ${df<0?'no':'ok'}">${df<0?'mancano':'avanzano'} ${euroK(Math.abs(df))}</span>`}</div>`}).join('')}</div>
    <div class="tq-leg"><span><i style="background:var(--salvia)"></i>netto del trim. prima</span><span><i style="background:var(--rosa)"></i>spese da Unicredit</span></div>`;
  // dal fatturato al netto
  const attD=attQ(D), passi=[['Incassato',entU(D),'var(--salvia)',''],[D.concluso?'Spostato sul Revolut':'Accantonamento',D.accNetto,'#e2dccd','− '],['Spese per attività',attD,'var(--cappuccino)','− ']];
  const base=Math.max(1,entU(D));
  const pz=[[D.concluso?'Spostato sul Revolut':'Accantonamento',D.accNetto,'#e2dccd'],['Attività pagata da Unicredit',attD,'var(--cappuccino)'],['Il tuo netto',nettoQ,'#9fd3ae']];
  const incassi=D.mov.filter(x=>!x.giro&&daUni(x)&&bollaMov(x)==='entrate'&&x.eur<0).sort((x,y)=>x.eur-y.eur);
  const cascata=`<div class="tq-nb">${pz.map(([n,v,c])=>`<i style="flex:${Math.max(0,v)};background:${c}">${v/base>=0.12?Math.round(v/base*100)+'%':''}</i>`).join('')}</div>
    <div class="tq-tab tq-nleg"><div class="r"><span>Incassato su Unicredit</span><b class="n">${euro(entU(D))}</b></div>${pz.map(([n,v,c],k)=>`<div class="r ${k===2?'tot':''}"><span><i class="tq-sw" style="background:${c}"></i>${k<2?'− ':'= '}${n.toLowerCase()}</span><b class="n">${euro(v)}</b></div>`).join('')}</div>
    <div class="tq-sez">Da dove arriva · ${incassi.length} incassi</div>
    <div class="tq-tab tq-itab" data-fit-lista>${incassi.map(x=>`<div class="r" data-fit-v="${-x.eur}"><span class="tq-ar-d">${dataIt(x.data).slice(0,5)}</span><span class="tq-ar-n">${(()=>{const c=nomeCat(x.cat),d=(x.det||'').toLowerCase().trim();if(!d||d===c.toLowerCase())return esc(c);if(d.includes(c.toLowerCase().slice(0,5)))return esc(d);return esc(c)+' · '+esc(d.replace(c.toLowerCase(),'').trim())})()}</span><span class="n">${euro(-x.eur)}</span></div>`).join('')}<div class="r altro" data-fit-altro data-n="0" data-v="0"><span></span><span class="tq-ar-n"></span><span class="n"></span></div></div>`;
  // quanto resta per le variabili, mese per mese
  const BOB=['fisse'];
  const spDi=(m,ids)=>S.movimenti.filter(x=>annoDi(x.data)===N1.a&&meseDi(x.data)===m&&!x.giro&&daUni(x)&&ids.includes(bollaMov(x)));
  const obbMedia=fisseU(D)/3;
  const mesiV=mesiN.map(m=>{const ob=spDi(m,BOB),va=spDi(m,['variabili']),vuoto=!ob.length&&!va.length;
    return {m,vuoto,obb:vuoto?obbMedia:ob.reduce((s,x)=>s+x.eur,0),vPag:va.filter(x=>x.ok).reduce((s,x)=>s+x.eur,0),vPrv:va.filter(x=>!x.ok).reduce((s,x)=>s+x.eur,0)}});
  const totObb=mesiV.reduce((s,x)=>s+x.obb,0), perVar=nettoQ-totObb, varMese=perVar/3;
  const vm=Math.max(0,varMese), mxV=Math.max(vm,...mesiV.map(x=>x.vPag+x.vPrv),1);
  const righeV=mesiV.map(x=>{const v=x.vPag+x.vPrv,resta=vm-v;
    return `<div class="r"><span class="tq-vm-n">${MESI[x.m-1].slice(0,3).toLowerCase()}</span><span class="n tq-vm-o">${x.vuoto?'≈ ':''}${numIt(x.obb)}</span>
      <span class="n">${numIt(v)}</span><span class="n tq-vm-r ${resta<0?'no':'ok'}">${numIt(resta)}</span></div>`}).join('');
  const variabili=`<div class="tq-vm3"><div><small>Netto</small><b>${euro(nettoQ)}</b></div><div><small>Fisse</small><b>${euro(totObb)}</b></div>
      <div class="fin ${perVar<0?'no':'ok'}"><small>Variabili</small><b>${perVar<0?'− ':''}${euro(Math.abs(perVar))}</b><span>${perVar>0?'€ '+numIt(varMese).split(',')[0]+'/mese':'niente'}</span></div></div>
    <div class="tq-tab tq-vtab"><div class="r h"><span>in €</span><span>fisse</span><span>variabili</span><span>resta</span></div>${righeV}</div>
    ${mesiV.some(x=>x.vuoto)?'<div class="tq-vm-f">≈ = fisse stimate sul trimestre</div>':''}`;
  // le tue variabili del trimestre rispetto al budget del trimestre dopo
  const chiaveV=x=>{let d=(x.det||'').toLowerCase().split(' - ')[0].trim();if(/^prelievo/.test(d))d='prelievi';return d||nomeCat(x.cat)};
  const varQ=D.mov.filter(x=>!x.giro&&daUni(x)&&bollaMov(x)==='variabili'), perV={};
  varQ.forEach(x=>{const k=chiaveV(x);perV[k]=(perV[k]||0)+x.eur});
  const voci=Object.entries(perV).filter(([,v])=>v>0.5).sort((x,y)=>y[1]-x[1]), totVar=varQ.reduce((s,x)=>s+x.eur,0), mediaVar=totVar/3;
  const taglio=mediaVar-vm, maxVo=Math.max(1,...voci.map(x=>x[1]));
  const abitudini=`<div class="tq-vm3 due"><div><small>Media ${ROMANI[q-1]} trim</small><b>${euro(mediaVar)}</b><span>al mese in variabili</span></div>
      <div class="fin ${taglio>0.5?'no':'ok'}"><small>${taglio>0.5?'Da tagliare':'Ti avanzano'}</small><b>${euro(Math.abs(taglio))}</b><span>al mese${mediaVar>0&&taglio>0.5?` · ${Math.min(100,taglio/mediaVar*100).toFixed(0)}% in meno`:''}</span></div></div>
    <div class="tq-sez">Le voci più pesanti · al mese</div>
    <div class="tq-tab tq-votab" data-fit-lista>${voci.map(([k,v])=>`<div class="r" data-fit-v="${v/3}"><span class="tq-ar-n">${esc(k)}</span><span class="tq-cr-b"><i style="width:${v/maxVo*100}%;background:var(--lavanda)"></i></span><span class="n">${euro(v/3)}</span></div>`).join('')}<div class="r altro" data-fit-altro data-n="0" data-v="0"><span class="tq-ar-n"></span><span></span><span class="n"></span></div></div>`;
  // ===== pagelle e consigli (Paolo 11/11: al posto dei grafici) =====
  const VOTI=[['ottimo','Ottimo'],['bene','Bene'],['att','Occhio'],['male','Da rivedere']];
  const voto=(r,s)=>r==null?null:r<=s[0]?0:r<=s[1]?1:r<=s[2]?2:3;
  const pill=v=>typeof v==='string'?`<span class="pg-v nd pg-cor">${v}</span>`:v==null?'<span class="pg-v nd">—</span>':`<span class="pg-v ${VOTI[v][0]}">${VOTI[v][1]}</span>`;
  const barra=(r,v,tk)=>`<span class="pg-b"><i class="${v==null||typeof v==='string'?'nd':VOTI[v][0]}" style="width:${Math.min(100,Math.max(0,(r||0)*100))}%"></i>${r>1?'<em></em>':''}${tk!=null&&tk<0.995?`<s style="left:${(tk*100).toFixed(1)}%" title="Tempo trascorso del trimestre"></s>`:''}</span>`;
  const riga=(nome,r,v,txt,tip)=>`<div class="pg-r" title="${esc(tip||'')}"><span class="pg-n">${nome}</span>${pill(v)}${barra(r,v)}<span class="pg-t">${txt}</span></div>`;
  const e0=v=>'€ '+numIt(Math.round(v)).replace(/,00$/,'');
  const tempo=stato[1]==='ok'?'sei stata':stato[1]==='corso'?'stai andando':'sarai';
  const spQ=speseU(D), fQ=fisseU(D), vQ=spQ-fQ, budV=budQ!=null?budQ-fQ:null;
  const rSt=budQ>0.5?spQ/budQ:null, rV=budV>0.5?vQ/budV:null, fP=P?fisseU(P):null, rF=fP>0.5?fQ/fP:null;
  const rAcc=D.accant>0.5?D.spostato/D.accant:null, eP=P?entU(P):null, rE=eP>0.5?entU(D)/eP:null;
  const vE=rE==null?null:rE>=1?0:rE>=0.9?1:rE>=0.7?2:3, vA=rAcc==null?null:rAcc>=0.995?0:rAcc>=0.8?2:3;
  // categorie sopra il solito (media dei trimestri conclusi prima)
  const precQ=[];{let aa=a,qq=q;for(let k=0;k<4;k++){qq--;if(qq<1){qq=4;aa--}const d=datiEsatti(aa,qq);if(d&&d.concluso)precQ.push(d)}}
  const perC=d=>{const r={};d.mov.filter(x=>!x.giro&&daUni(x)&&['fisse','variabili'].includes(bollaMov(x))).forEach(x=>r[x.cat]=(r[x.cat]||0)+x.eur);return r};
  const oraC=perC(D), solito={};precQ.forEach(d=>{const c=perC(d);for(const k in c)solito[k]=(solito[k]||0)+c[k]/precQ.length});
  const sopra=precQ.length?Object.keys(oraC).map(k=>[k,oraC[k]-(solito[k]||0)]).filter(x=>x[1]>30).sort((x,y)=>y[1]-x[1]).slice(0,3):[];
  const avanzo=budQ!=null?budQ-spQ:null;
  const risp=avanzo>0.5?`<div class="pg-risp"><span title="Quello che avanza dallo stipendio del trimestre: è un risparmio a parte, non cambia lo stipendio dopo">${ico('salvadanaio')} Risparmio${stato[1]==='ok'?'':' <small>se resti così</small>'}</span><b>${euro(avanzo)}</b><button class="btn piccolo" data-risp-giro="${Math.round(avanzo*100)/100}" data-risp-nome="${esc(nomeQc)}" title="Apre un giroconto da Unicredit al deposito con questa cifra">Metti da parte</button></div>`:'';
  const fisN=S.movimenti.filter(x=>annoDi(x.data)===N1.a&&mesiN.includes(meseDi(x.data))&&!x.giro&&['inarcassa','tasse stato'].includes(x.cat)).reduce((s,x)=>s+x.eur,0);
  const revN=dispPeriodo(N1.a,mesiN).rev, rRev=fisN>0.5?fisN/Math.max(1,revN):null, rSN=budgetN>0.5?speseN/budgetN:null, rVN=mediaVar>0.5&&vm>0?mediaVar/vm:null;
  // consigli con le cifre
  const percA=S.impostazioni.accantonamento[a]??0.25, C=[];
  if(mancaN<-0.5) C.push(['no','€',`Per coprire il ${nomeN} mancano <b>${euro(-mancaN)}</b>: dovresti incassare almeno <b>${euro(-mancaN/(1-percA))}</b> lordi in più, oppure spendere meno.`]);
  if(taglio>0.5) C.push(['att','↓',`Nel ${nomeN} potrai spendere <b>${euro(vm)}</b> al mese di variabili: <b>${euro(taglio)}</b> in meno rispetto alla media di questo trimestre (${euro(mediaVar)}).`]);
  sopra.slice(0,2).forEach(([k,v])=>C.push(['att','!',`<span class="ps-n">${esc(nomeCat(k))}</span> è <b>${euro(v)}</b> sopra il solito: tornare alla media vale ${euro(v)} a trimestre.`]));
  if(voci.length&&voci[0][1]>150) C.push(['att','✂',`La voce più pesante è <span class="ps-n">${esc(voci[0][0])}</span>, ${euro(voci[0][1]/3)} al mese: tagliarla del 20% vale <b>${euro(voci[0][1]*0.2)}</b> a trimestre.`]);
  if(D.concluso&&rAcc!=null&&rAcc<0.995&&D.accant-D.spostato-(D.coperto||0)>=0.5) C.push(['no','€',`Sposta ancora <b>${euro(D.accant-D.spostato)}</b> sul Revolut: è l'accantonamento del ${nomeQc} che manca.`]);
  if(rRev!=null&&rRev>1) C.push(['no','!',`Nel ${nomeN} paghi ${euro(fisN)} tra tasse e Inarcassa ma sul Revolut ci saranno ${euro(revN)}: mancano <b>${euro(fisN-revN)}</b>.`]);
  if(!C.some(x=>x[0]!=='ok')) C.push(['ok','✓',`Stai andando bene: le spese stanno dentro lo stipendio e l'accantonamento è in pari.`]);
  const consigli=`<div class="ps-ls pg-cons">${C.map(([c,i,txt])=>`<div class="ps-l ${c==='ok'?'ok':c==='att'?'att':''}"><span class="ps-l-i">${i}</span><span>${txt}</span></div>`).join('')}</div>`;
  const statoN=N1.a<o.getFullYear()||(N1.a===o.getFullYear()&&o.getMonth()+1>mesiN[2])?'concluso':(N1.a===o.getFullYear()&&o.getMonth()+1>=mesiN[0]?'in corso':'previsione');

  // ===== Paolo 11/11 sera: solo giudizi. Ogni riquadro = un voto, con il numero, la barra e i 3 mesi =====
  const n0=v=>numIt(Math.round(v)).replace(/,00$/,''), mAb=m=>MESI[m-1].slice(0,3).toLowerCase();
  const uM=(d,m,f)=>d?d.mov.filter(x=>!x.giro&&daUni(x)&&meseDi(x.data)===m&&f(bollaMov(x))).reduce((s,x)=>s+x.eur,0):0;
  const mini=(ms,fn,cls)=>{const vs=ms.map(fn),mx=Math.max(1,...vs.map(v=>Math.abs(v||0)));return `<div class="pk-m">${ms.map((m,k)=>{const v=vs[k];return `<span><small>${mAb(m)}</small><i class="${v<-0.5?'neg':''}" style="--h:${Math.max(2,Math.abs(v||0)/mx*100).toFixed(0)}%"></i><b class="${cls&&v<-0.5?'no':''}">${v==null?'—':n0(v)}</b></span>`}).join('')}</div>`};
  const tile=(cls,ic,tit,v,big,r,sub,mm,extra,tk)=>`<div class="pk ${cls}"${extra||''}><div class="pk-c"><div class="pk-t"><span>${ico(ic)}${tit}</span><span class="pk-v">${big}</span></div>${Array.isArray(r)?barraR(r[0],v,r[1],tk):barra(r,v,tk)}<div class="pk-s">${sub}</div></div>${mm||''}<div class="pk-pv">${pill(v)}</div></div>`;
  const testaR=ms=>`<div class="pk-h"><span></span><span class="pk-hm">${ms.map(m=>`<span>${mAb(m)}</span>`).join('')}</span><span>voto</span></div>`;
  const barraR=(r,v,lbl,tk)=>{if(r==null||!isFinite(r))return `<span class="pk-br"><span class="pg-b vuota"></span><span class="pk-pct nd">${lbl?'—':''}</span></span>`;
    const S=Math.max(1.25,Math.min(2,r)), cl=v==null||typeof v==='string'?'nd':VOTI[v][0];
    return `<span class="pk-br" title="La barra intera arriva a ${Math.round(S*100)}%; la tacca nera è il 100%${tk!=null&&tk<0.995?', quella a puntini dove dovresti essere oggi':''}"><span class="pg-b"><i class="${cl}" style="width:${Math.min(r,S)/S*100}%"></i><s class="rif" style="left:${100/S}%"></s>${tk!=null&&tk<0.995?`<s style="left:${(tk/S*100).toFixed(1)}%"></s>`:''}</span><span class="pk-pct">${Math.round(r*100)}% ${lbl}</span></span>`};
  const media=vs=>{const x=vs.filter(v=>typeof v==='number');return x.length?Math.round(x.reduce((s,v)=>s+v,0)/x.length):null};
  const fs=b=>b==='fisse'||b==='variabili';
  // sinistra: com'è andato. Paolo 12/11: conta solo quello che è successo davvero (incassato e pagato); i previsti sono a parte
  const fut=stato[1]==='fut', inCorsoQ=stato[1]==='corso', conta=x=>fut||x.ok;
  const tQ=inCorsoQ?Math.max(0.03,Math.min(1,(o-new Date(a,q*3-3,1))/(new Date(a,q*3,1)-new Date(a,q*3-3,1)))):null;
  const sF=(d,f,m)=>d.mov.filter(x=>!x.giro&&conta(x)&&daUni(x)&&(m==null||meseDi(x.data)===m)&&f(bollaMov(x))).reduce((s,x)=>s+x.eur,0);
  const sPr=(d,f)=>fut?0:d.mov.filter(x=>!x.giro&&!x.ok&&daUni(x)&&f(bollaMov(x))).reduce((s,x)=>s+x.eur,0);
  const isE=b=>b==='entrate', isF=b=>b==='fisse', isV=b=>b==='variabili';
  const entF=-sF(D,isE), entPr=-sPr(D,isE), spF=sF(D,fs), spPr=sPr(D,fs), fF=sF(D,isF), fPr=sPr(D,isF), vFt=sF(D,isV), vPr=sPr(D,isV);
  const accDov=fut?D.accant:D.perMese.reduce((s,x)=>s+x.accPag,0);
  const vT=(r,s)=>voto(r==null?null:r/(tQ||1),s); // in corso: confronto con la parte di trimestre già passata
  const nP=P?nomeT(P.a,P.q):(q===1?'IV trim '+(a-1):'trim. prima'), e0p=v=>v>0.5?e0(v):'';
  const rE2=eP>0.5?entF/eP:null, vE2=inCorsoQ?'in corso':rE2==null?null:rE2>=1?0:rE2>=0.9?1:rE2>=0.7?2:3;
  const rSt2=budQ>0.5?spF/budQ:null, rV2=budV!=null&&budV>0.5?vFt/budV:null, rF2=fP>0.5?fF/fP:null;
  const vSt2=vT(rSt2,[0.9,1,1.1]), vV2=vT(rV2,[0.9,1,1.15]), vF2=vT(rF2,[1,1.05,1.15]);
  const rA2=accDov>0.5?D.spostato/accDov:null, vA2=inCorsoQ?'a fine trim':rA2==null?null:rA2>=0.995?0:rA2>=0.8?2:3;
  // conti: in corso → i saldi di oggi (solo movimenti fatti)
  const finR=inCorsoQ?reali[mc]:fin, totF2=finR?contiQ.reduce((s,c)=>s+val(finR,c),0):totF;
  const dT=totF2-totI, vC=inCorsoQ?'in corso':dT>=-0.5?0:dT>-0.02*totI?1:dT>-0.05*totI?2:3, rC=totI>0?Math.min(1,Math.max(0.04,0.5+dT/totI*5)):null;
  const totAl=k=>{if(!fut&&k>mc&&a===o.getFullYear())return null;const r=k===mc&&inCorsoQ?reali[mc]:rigaAl(k);return r?contiQ.reduce((s,c)=>s+val(r,c),0):null};
  const prv=v=>v>0.5?` · <span class="pk-prv">previste ${e0(v)}</span>`:'';
  const tilesQ=tile('k-e','entrate','Entrate',vE2,euro(entF),[rE2,'delle entrate del '+nP],`incassate su Unicredit${eP!=null?` · ${nP} ${e0(eP)}`:''}${entPr>0.5?` · <span class="pk-prv">da incassare ${e0(entPr)}</span>`:''}`,mini(D.mesi,m=>-sF(D,isE,m)))
    +tile('k-s','variabili','Stipendio',vSt2,euro(spF),[rSt2,'del netto'],budQ==null?'fisse e variabili pagate · manca il netto di prima':`fisse e variabili pagate, sul netto ${e0(budQ)}${prv(spPr)}`,mini(D.mesi,m=>sF(D,fs,m)),'',tQ)
    +tile('k-v','variabili','Variabili',vV2,euro(vFt),[rV2,'di quanto avevi per le variabili'],budV==null?'variabili pagate':`pagate, su ${e0(Math.max(0,budV))} per le variabili${prv(vPr)}`,mini(D.mesi,m=>sF(D,isV,m)),'',tQ)
    +tile('k-f','fisse','Fisse',vF2,euro(fF),[rF2,'delle fisse del '+nP],`pagate${fP==null?'':` · ${nP} ${e0(fP)}`}${prv(fPr)}`,mini(D.mesi,m=>sF(D,isF,m)),'',tQ)
    +tile('k-a','salvadanaio','Accantonato',vA2,euro(D.spostato),[rA2,'del dovuto'],accDov<0.5?'nessuna entrata da accantonare':inCorsoQ?`dovuti finora ${e0(accDov)}: si spostano sul Revolut a fine trimestre`:`spostati sul Revolut su ${e0(accDov)} dovuti`,mini(D.mesi,m=>{const x=D.perMese.find(y=>y.m===m)||{};return fut?x.accant||0:x.accPag||0}))
    +tile('k-c','conto','I tuoi conti',vC,(dT>=0?'+ ':'− ')+euro(Math.abs(dT)),[totI>0.5?totF2/totI:null,'di quanto avevi a inizio trimestre'],`da ${e0(totI)} a ${e0(totF2)}${inCorsoQ?' oggi':''}, cointestato a metà`,mini(D.mesi,m=>totAl(m)));
  // riquadri riassuntivi: da dove arrivano i numeri delle righe
  const rb=(tit,val,txt,cls)=>`<div class="rb ${cls||''}"><small>${tit}</small><b>${val}</b><span>${txt}</span></div>`;
  const mesiQtxt=`${mAb(q*3-2)}–${mAb(q*3)}`;
  const rbSx=`<div class="rb-r">${budQ==null?rb(`Netto ${nP}`,'—','manca il trimestre prima (Impostazioni → Dati di partenza)'):
      rb(`Netto ${nP}`,e0(budQ),P?`incassati ${e0(entU(P))} − ${P.concluso?'spostati sul Revolut':'accantonamento'} ${e0(P.accNetto)} − attività ${e0(attQ(P))}`:'dai dati scritti in Impostazioni')
      +rb('Stipendio',e0(budQ/3)+'<small> al mese</small>',`il netto ÷ 3: quanto puoi spendere ogni mese di ${mesiQtxt}`)
      +rb(`Fisse ${nomeQc}`,e0(fQ),`da Unicredit: pagate ${e0(fF)}${fPr>0.5?`, ancora da pagare ${e0(fPr)}`:''}`)
      +rb('Per le variabili',budV<0?'− '+e0(-budV):e0(budV),`netto − fisse: quello che resta per tutto il resto`,'fin')}</div>`;
  const votoQ=media([vE2,vSt2,vV2,vF2,vA2,vC]);
  // destra: cosa ti aspetta
  const spN=m=>DN?uM(DN,m,fs):speseN/3;
  const vM=mancaN>=-0.5?0:mancaN>-0.05*budgetN?2:3;
  const fisM=m=>S.movimenti.filter(x=>annoDi(x.data)===N1.a&&meseDi(x.data)===m&&!x.giro&&['inarcassa','tasse stato'].includes(x.cat)).reduce((s,x)=>s+x.eur,0);
  const vSN=voto(rSN,[0.9,1,1.1]), vVN=voto(rVN,[0.9,1,1.15]), vRN=fisN>0.5?voto(rRev,[0.8,1,1.2]):0;
  const perche=mancaN<0&&DN&&N1.a===a?` data-perche="${mesiN.join(',')}" title="Clicca per vedere perché"`:'';
  const tilesN=tile('k-e','salvadanaio','Stipendio',vSN,euro(stipN)+'<small> al mese</small>',[rSN,'del netto andrà in spese'],`netto del ${nomeQc} ${e0(budgetN)} · spese ${stimaN?'stimate ':''}${e0(speseN)}`,mini(mesiN,spN)+(stimaN?'':''))
    +tile('k-v','variabili','Variabili',vVN,euro(vm)+'<small> al mese</small>',[rVN,'del possibile: quello che spendi oggi'],`quanto puoi spendere · ora ne spendi ${e0(mediaVar)} · sotto: quanto resta`,mini(mesiN,m=>{const x=mesiV.find(y=>y.m===m);return vm-(x.vPag+x.vPrv)},true))
    +tile('k-a','fiscali','Tasse e Inarcassa',vRN,euro(fisN),[fisN>0.5?rRev:null,'di quanto ci sarà sul Revolut'],fisN>0.5?`da pagare · sul Revolut ci saranno ${e0(revN)}`:'niente da pagare in questo trimestre',mini(mesiN,fisM))
    +tile('k-r'+(mancaN<-0.5?' neg':''),'netto',mancaN<-0.5?'Mancano':'Avanzano',vM,(mancaN<-0.5?'− ':'+ ')+euro(Math.abs(mancaN)),[rSN,'del netto andrà in spese'],mancaN<-0.5?`servirebbero ${e0(-mancaN/(1-percA))} lordi in più${perche?' · <u>perché?</u>':''}`:'risparmio atteso, da mettere sul deposito',mini(mesiN,m=>stipN-spN(m),true),perche);
  const votoN=media([vSN,vVN,vRN,vM]);
  const rbDx=`<div class="rb-r">${rb(`Netto ${nomeQc}${D.concluso?'':' previsto'}`,e0(nettoQ),`${D.concluso?'incassati':'incassati e da incassare'} ${e0(entU(D))} − ${D.concluso?'spostati sul Revolut':'accantonamento'} ${e0(D.accNetto)} − attività ${e0(attD)}`)
      +rb('Stipendio',e0(stipN)+'<small> al mese</small>',`il netto ÷ 3: quanto potrai spendere ogni mese di ${mAb(mesiN[0])}–${mAb(mesiN[2])}`)
      +rb(`Spese ${nomeN}`,e0(speseN),stimaN?'stimate: la spesa tipica dei trimestri già chiusi (mediana)':'fisse e variabili già segnate da Unicredit')
      +rb('Per le variabili',e0(vm)+'<small> al mese</small>',`(netto − fisse ${e0(totObb)}) ÷ 3`,'fin')}</div>`;
  // ===== Paolo 12/11 (2): il risparmio DEL trimestre (sx) e quello atteso nel trimestre dopo (dx) =====
  const dep=S.conti.find(c=>c.tipo==='deposito'), depId=dep?dep.id:'DEPOSITO';
  const giriDep=S.movimenti.filter(x=>x.giro&&x.verso===depId&&x.ok&&(annoDi(x.data)===a||annoDi(x.data)===a+1));
  const trimDi=x=>{const mm=(x.det||'').toUpperCase().match(/RISPARMIO\s+(IV|III|II|I)\s+TRIM(?:\S*)?(?:\s+(\d{4}))?/);if(!mm)return null;
    const qq=ROMANI.indexOf(mm[1])+1;let aa=mm[2]?+mm[2]:annoDi(x.data);if(!mm[2]&&qq*3-2>meseDi(x.data))aa--;return {a:aa,q:qq}};
  const messoDi=(aa,k)=>giriDep.filter(x=>{const t2=trimDi(x);return t2&&t2.a===aa&&t2.q===k}).reduce((s,x)=>s+x.eur,0);
  const qOggi=a===o.getFullYear()?Math.ceil((o.getMonth()+1)/3):a<o.getFullYear()?5:0;
  const righeR=[];for(let k=1;k<=4;k++){const dk=datiEsatti(a,k), cor=k===qOggi, fu=k>qOggi;
    const st=nettoDi(datiEsatti(k===1?a-1:a,k===1?4:k-1))??nettoTrim(a,k-1);
    const sp=dk&&!fu?dk.mov.filter(x=>!x.giro&&(x.ok||cor)&&daUni(x)&&fs(bollaMov(x))).reduce((s,x)=>s+x.eur,0):0;
    righeR.push({k,cor,fu,st,sp,av:st==null||fu?null:st+aggiuntiUni(a,[k*3-2,k*3-1,k*3])-sp,messo:messoDi(a,k)})}
  const chiusi=righeR.filter(r=>!r.cor&&!r.fu&&r.av!=null), totAv=chiusi.reduce((s,r)=>s+r.av,0), totMes=righeR.reduce((s,r)=>s+r.messo,0), daSp=Math.max(0,totAv-totMes);
  const salDep=(reali[Math.max(1,mc)]||{})[depId];
  const pc=v=>(v<0?'− ':'')+Math.abs(Math.round(v*100))+'%';
  // barra: lo stipendio diviso in fisse, variabili e avanzo (se le spese lo superano: tacca dello stipendio e sforo)
  const flusso=(st,segs)=>{const sp=segs.reduce((s,x)=>s+Math.max(0,x.v),0), av=st-sp, tot=Math.max(1,st,sp);
    const pz=segs.filter(x=>x.v>0.5).map(x=>`<i class="${x.cls}${x.hat?' hat':''}" style="width:${x.v/tot*100}%" title="${x.n} ${euro(x.v)}"></i>`).join('')+(av>0.5?`<i class="rq-av" style="width:${av/tot*100}%" title="Avanzo ${euro(av)}"></i>`:'');
    const leg=segs.filter(x=>x.v>0.5).map(x=>`<span><i class="${x.cls}${x.hat?' hat':''}"></i>${x.n} <b>${e0(x.v)}</b> <em>${st>0.5?pc(x.v/st):''}</em></span>`).join('')
      +`<span class="${av<-0.5?'no':'ok'}"><i class="${av<-0.5?'rq-sf':'rq-av'}"></i>${av<-0.5?'Sforo':'Avanzo'} <b>${e0(Math.abs(av))}</b> <em>${st>0.5?pc(Math.abs(av)/st):''}</em></span>`;
    return `<div class="rq-bar">${pz}${av<-0.5?`<s style="left:${st/tot*100}%"><b>stipendio ${e0(st)}</b></s><u style="left:${st/tot*100}%"></u>`:''}</div><div class="rq-leg">${leg}</div>`};
  const tasso=(extra)=>{const col=[...righeR.filter(r=>!r.fu&&!(extra&&N1.a===a&&r.k===N1.q)).map(r=>({n:ROMANI[r.k-1],r:r.st>0.5&&r.av!=null?r.av/r.st:null,cor:r.cor,qui:r.k===q&&!extra})),...(extra?[extra]:[])];
    const mx=Math.min(0.5,Math.max(0.25,...col.map(c=>Math.abs(c.r||0)))), neg=col.some(c=>c.r!=null&&c.r<0), pos=col.some(c=>c.r!=null&&c.r>0), z=neg&&pos?55:neg?0:100;
    return `<div class="rq-tr" style="--z:${z}%">${col.map(c=>{const zona=c.r!=null&&c.r<0?100-z:z, h=c.r==null?0:Math.max(4,Math.min(zona,Math.abs(c.r)/mx*zona));
      return `<span class="${c.qui?'qui':''}${c.prev||c.cor?' prev':''}" title="${c.r==null?'':'Avanzo ÷ stipendio: '+pc(c.r)}"><span class="rq-tr-a"><i class="${c.r!=null&&c.r<0?'neg':''}" style="height:${h}%;${c.r!=null&&c.r<0?'top:'+(100-z)+'%':'bottom:'+z+'%'}"></i></span><em class="${c.r!=null&&c.r<0?'no':''}">${c.r==null?'—':pc(c.r).replace(' ','')}</em><small>${c.n}</small></span>`}).join('')}</div>`};
  // sinistra
  const spSx=fF+fPr+vFt+vPr, avQ=budQ==null?null:budQ-spSx, ipot=inCorsoQ||(fPr+vPr>0.5);
  const messoQ=messoDi(a,q), restaQ=avQ==null?0:avQ-messoQ, propQ=D.concluso?Math.min(Math.max(0,restaQ),daSp):0;
  const rispQ=budQ==null?`<section class="tq-p rq"><h3>${ico('salvadanaio')} Il risparmio del ${nomeQc}</h3><p class="rq-nd">Manca lo stipendio del trimestre (il netto del trimestre prima): scrivilo in Impostazioni → Dati di partenza.</p></section>`:
  `<section class="tq-p rq"><h3>${ico('salvadanaio')} Il risparmio del ${nomeQc}${ipot?'<small>con le spese previste: se resti così</small>':''}</h3>
    ${flusso(budQ,[{n:'Fisse',v:fF,cls:'rq-f'},{n:'previste',v:fPr,cls:'rq-f',hat:1},{n:'Variabili',v:vFt,cls:'rq-v'},{n:'previste',v:vPr,cls:'rq-v',hat:1}])}
    <div class="rq-4">
      <div><small>${avQ<-0.5?'Hai speso in più':'Hai risparmiato'}</small><b class="${avQ<-0.5?'no':'ok'}">${avQ<-0.5?'− ':''}${e0(Math.abs(avQ))}</b><span>${pc(avQ/budQ)} dello stipendio di ${e0(budQ)}</span></div>
      <div><small>Messo sul deposito</small><b>${e0(messoQ)}</b>${propQ>0.5?`<button class="btn piccolo" data-risp-giro="${Math.round(propQ*100)/100}" data-risp-nome="${esc(nomeT(a,q)+' '+a)}" title="Apre un giroconto da Unicredit al deposito con questa cifra">Metti da parte ${e0(propQ)}</button>`:`<span>${inCorsoQ?'si sposta a fine trimestre':avQ<-0.5?'niente da spostare':restaQ>0.5?`i trimestri in rosso dell'anno ne hanno già usati ${e0(restaQ)}`:restaQ>-0.5?'✓ tutto spostato':''}</span>`}</div>
      <div><small>Nel ${a}, trim. chiusi</small><b class="${totAv<-0.5?'no':''}">${totAv<-0.5?'− ':''}${e0(Math.abs(totAv))}</b><span>${chiusi.length?`avanzi ${chiusi.map(r=>ROMANI[r.k-1]).join('+')} · sul deposito ${e0(totMes)}`:'nessun trimestre chiuso'}</span></div>
      <div class="rq-trc"><small>% di stipendio risparmiata</small>${tasso()}</div>
    </div></section>`;
  // destra: il gemello per il trimestre dopo
  const varN=Math.max(0,speseN-totObb), obb10=budgetN*0.1, varMax=(budgetN-obb10-totObb)/3;
  const rispN=`<section class="tq-p rq"><h3>${ico('salvadanaio')} Il risparmio atteso nel ${nomeN}<small>${stimaN?'spese stimate sui trimestri chiusi':'con le spese già segnate'}</small></h3>
    ${flusso(budgetN,[{n:'Fisse',v:totObb,cls:'rq-f',hat:1},{n:stimaN?'Variabili al solito':'Variabili',v:varN,cls:'rq-v',hat:1}])}
    <div class="rq-4">
      <div><small>${mancaN<-0.5?'Spenderai in più':'Risparmierai'}</small><b class="${mancaN<-0.5?'no':'ok'}">${mancaN<-0.5?'− ':''}${e0(Math.abs(mancaN))}</b><span>${budgetN>0.5?pc(mancaN/budgetN)+' dello stipendio di '+e0(budgetN):'manca lo stipendio'}</span></div>
      <div><small>Per risparmiare il 10%</small><b>${varMax>0?e0(varMax):'—'}<small> al mese</small></b><span>${varMax>0?`di variabili al massimo (${e0(obb10)} da parte) · oggi ne spendi ${e0(mediaVar)}`:'le fisse da sole superano il 90% dello stipendio'}</span></div>
      <div><small>Deposito a fine ${nomeN}</small><b>${salDep==null?'—':e0(salDep+daSp+Math.max(0,mancaN))}</b><span>oggi ${e0(salDep||0)}${daSp>0.5?` + da spostare ${e0(daSp)}`:''} + risparmio atteso</span></div>
      <div class="rq-trc"><small>% risparmiata · ${ROMANI[N1.q-1]}${N1.a!==a?" '"+String(N1.a).slice(2):''} previsto</small>${tasso({n:ROMANI[N1.q-1]+(N1.a!==a?"'"+String(N1.a).slice(2):''),r:budgetN>0.5?mancaN/budgetN:null,prev:1,qui:1})}</div>
    </div></section>`;
  const vTit=v=>v==null?'':`<span class="pk-voto">voto ${pill(v)}</span>`;

  $('#main').innerHTML=`<div class="tq tq2">
    <div class="tq-testa"><h1>${nomeQ}</h1><span class="tq-mesi">${mesiTxt}</span><span class="tq-stato ${stato[1]}">${stato[0]}</span>
      <span class="spazio"></span>
      <button class="btn chiaro piccolo" data-trim-vai="${q-1}" ${q<=1?'disabled':''}>‹ ${q>1?ROMANI[q-2]:''}</button><button class="btn chiaro piccolo" data-trim-vai="${q+1}" ${q>=4?'disabled':''}>${q<4?ROMANI[q]:''} ›</button></div>
    <div class="tq-due sub">
      <div class="tq-meta">
        <div class="tq-meta-t"><span class="n">1</span>Com'è andato il ${nomeQc}${P?`<small>rispetto al ${nomeP}</small>`:''}${vTit(votoQ)}</div>
        ${rbSx}
        <div class="pk-mid"><div class="pk-l sx">${testaR(D.mesi)}${tilesQ}</div></div>
        ${rispQ}
      </div>
      <div class="tq-meta dx">
        <div class="tq-meta-t"><span class="n">2</span>Cosa ti aspetta nel ${nomeN}<small>${mesiNtxt} · ${statoN}</small>${vTit(votoN)}</div>
        ${rbDx}
        <div class="pk-mid"><div class="pk-l dx">${testaR(mesiN)}${tilesN}</div>
        <section class="tq-p tq-cons pk-cons"><h3>${ico('netto')} Come migliorare</h3>${propQ>0.5?consigli.replace(/<\/div>$/,`<div class="ps-l ok"><span class="ps-l-i">✓</span><span>Dallo stipendio del ${nomeQc} ti avanzano <b>${euro(propQ)}</b> ancora su Unicredit: mettili da parte sul deposito (sotto, «Il risparmio del ${nomeQc}»).</span></div></div>`):consigli}</section></div>
        ${rispN}
      </div>
    </div></div>`;
  adattaListe();
}
/* Toglie le ultime righe delle liste che non stanno nel riquadro e le somma in "altre" */
function adattaListe(){
  document.querySelectorAll('[data-fit-lista]').forEach(L=>{
    const box=L.closest('.tq-p'), altro=L.querySelector('[data-fit-altro]'); if(!box||!altro) return;
    let n=+altro.dataset.n||0, v=+altro.dataset.v||0;
    const scrivi=()=>{if(n>0){const lab=altro.querySelector('.tq-cr-n,.tq-ar-n');if(lab)lab.textContent=`altre ${n} voci`;altro.lastElementChild.textContent=euro(v);altro.style.display=''}else altro.style.display='none'};
    scrivi();
    let righe=[...L.querySelectorAll('[data-fit-v]')];box.scrollTop=0;
    const trabocca=()=>box.scrollHeight>box.clientHeight+1||L.scrollHeight>L.clientHeight+1;
    while(trabocca()&&righe.length>0){const r=righe.pop();v+=+r.dataset.fitV;n++;r.remove();scrivi()}
  });
}
const euroK=v=>v>=1000?'€ '+(v/1000).toFixed(1).replace('.',',')+'k':'€ '+Math.round(v);
/* ---- Infografica del mese (o dell'anno) in cima a Movimenti ---- */
function mesiSel(v){ // '' → tutto l'anno, 'q3' → trimestre, '5' → mese
  if(!v) return null;
  if(String(v)[0]==='q'){const q=+String(v).slice(1);return [q*3-2,q*3-1,q*3]}
  return [+v];
}
function nomePeriodo(v){
  if(!v) return 'Tutto il '+S.anno;
  if(String(v)[0]==='q') return ROMANI[+String(v).slice(1)-1]+' trimestre '+S.anno;
  return MESI[+v-1].replace(/^./,c=>c.toUpperCase())+' '+S.anno;
}
function sommeBolle(a,m){ // m: 0/null → tutto l'anno, numero → mese, array → più mesi
  const ms=Array.isArray(m)?m:(m?[m]:null);
  const mov=S.movimenti.filter(x=>annoDi(x.data)===a&&(!ms||ms.includes(meseDi(x.data)))&&!x.giro);
  const out={};
  for(const b of BOLLE){const l=mov.filter(b.filtro),seg=b.entrata?-1:1;
    out[b.id]={pag:l.filter(x=>x.ok).reduce((s,x)=>s+seg*x.eur,0),prv:l.filter(x=>!x.ok).reduce((s,x)=>s+seg*x.eur,0)}}
  const perc=S.impostazioni.accantonamento[a]??0.25, ent=BOLLE.find(b=>b.id==='entrate').filtro;
  const accDi=x=>x.fat?(x.fatParte==='rimborso'?0:calcFattura(S.fatture.find(f=>f.id===x.fat)||{prest:0,data:x.data}).accant):(ent(x)&&x.cat!=='bonifici a mio favore'?-x.eur*perc:0);
  out.accPag=mov.filter(x=>x.ok).reduce((s,x)=>s+accDi(x),0);
  out.accPrv=mov.filter(x=>!x.ok).reduce((s,x)=>s+accDi(x),0);
  out.accant=out.accPag+out.accPrv;
  return out;
}
function obiettivo(a,m,bid){ // tetto delle variabili, poi budget del Piano budget, altrimenti media dei mesi conclusi
  if(bid==='variabili'){const t=tettoVar(a,Array.isArray(m)?m:(m||null));if(t!=null)return {v:t,tipo:'tetto'}}
  const cats=S.categorie.filter(c=>c.bolla===bid).map(c=>c.id);
  const sel=Array.isArray(m)?m:(m?[m]:null), mesi=sel||[1,2,3,4,5,6,7,8,9,10,11,12];
  let bud=null;for(const k of mesi)for(const c of cats){const v=limiteBudget(a,k,c);if(v!=null)bud=(bud||0)+v}
  if(bud!=null) return {v:bud,tipo:'obiettivo'};
  if(!sel) return null;
  const o=new Date(), fino=a<o.getFullYear()?12:a===o.getFullYear()?o.getMonth():0;
  const conclusi=[];for(let k=1;k<=fino;k++)if(!sel.includes(k))conclusi.push(k);
  if(!conclusi.length) return null;
  const b=BOLLE.find(x=>x.id===bid);
  const tot=S.movimenti.filter(x=>annoDi(x.data)===a&&conclusi.includes(meseDi(x.data))&&x.ok&&b.filtro(x)).reduce((s,x)=>s+x.eur,0);
  return {v:tot/conclusi.length*sel.length,tipo:'media',n:conclusi.length};
}
/* Disponibilità reale: si vive solo con Unicredit (conto + carte che addebitano sul conto) */
function daUni(x){return x.conto==='CONTO'||(S.conti.find(c=>c.id===x.conto)||{}).addebito==='CONTO'}
function nettoTrim(a,q){ // netto del trimestre: entrate su Unicredit − accantonamento − attività pagata da Unicredit
  if(q<1){a--;q=4}
  const d=datiTrim(a,q); if(!d||d.a!==a||d.q!==q){ // trimestre fuori dall'app: dati scritti a mano in Impostazioni
    const tp=q===4?((S.impostazioni.trimPrec||{})[a+1]):null;
    return tp&&tp.inc>0?tp.inc-(tp.acc??tp.inc*(S.impostazioni.accantonamento[a+1]??0.25))-(tp.att||0):null;}
  const su=f=>d.mov.filter(x=>!x.giro&&daUni(x)&&f(bollaMov(x))).reduce((s,x)=>s+x.eur,0);
  return -su(b=>b==='entrate')-d.accNetto-su(b=>b==='fiscali');
}
// Paolo 16/12/2026: i giroconti che arrivano su Unicredit da un altro tuo conto (Revolut, deposito, cointestato…) sono soldi in più
// da spendere nel mese: si sommano allo stipendio, così una spesa o un prelievo fatto con quei soldi non diventa uno sforo.
function aggiuntiUni(a,mesi){const carta=id=>(S.conti.find(c=>c.id===id)||{}).addebito==='CONTO';
  return S.movimenti.filter(x=>x.giro&&x.verso==='CONTO'&&x.conto!=='CONTO'&&!carta(x.conto)&&annoDi(x.data)===a&&mesi.includes(meseDi(x.data))).reduce((s,x)=>s+x.eur,0)}
function daChiAgg(a,mesi){const c=new Set(S.movimenti.filter(x=>x.giro&&x.verso==='CONTO'&&x.conto!=='CONTO'&&annoDi(x.data)===a&&mesi.includes(meseDi(x.data))).map(x=>x.conto));
  return c.size===1&&c.has('REVOLUT')?'da Revolut':'da altri conti'}
function dispPeriodo(a,ms){ // quanto puoi davvero spendere nel periodo
  const mesi=ms==null?[1,2,3,4,5,6,7,8,9,10,11,12]:(Array.isArray(ms)?ms:[ms]);
  let stip=0;const mesiB=[];for(const m of mesi){const n=nettoTrim(a,Math.ceil(m/3)-1);if(n!=null){stip+=n/3;mesiB.push(m)}}
  const agg=aggiuntiUni(a,mesiB), bud=stip+agg;
  const sel=x=>annoDi(x.data)===a&&mesi.includes(meseDi(x.data));
  const fisseU=S.movimenti.filter(x=>sel(x)&&!x.giro&&daUni(x)&&bollaMov(x)==='fisse').reduce((s,x)=>s+x.eur,0);
  const k0=mesi[0]-1, prev=saldiMensili(a,false);
  const revIni=k0<1?(+(S.impostazioni.saldiIniziali[a]||{}).REVOLUT||0):((prev[k0]||{}).REVOLUT||0);
  const revVers=S.movimenti.filter(x=>sel(x)&&x.giro&&x.verso==='REVOLUT').reduce((s,x)=>s+x.eur,0);
  return {bud,stip,agg,mesiB,completo:mesiB.length===mesi.length,fisseU,revIni,revVers,rev:revIni+revVers};
}
// Paolo 15/11/2026: le spese con nota DA DIVIDERE (di coppia, conto a parte su Splitwise) restano nel saldo ma stanno FUORI dal tetto delle variabili,
// come le spese per l'attività pagate da Unicredit. id 'tetto' = variabili senza quelle di coppia; 'coppia' = le variabili di coppia (le fisse di coppia, es. bollette, restano fisse)
const NOTA_COPPIA='DA DIVIDERE';
function diCoppia(x){return String((x&&x.nota)||'').trim().toUpperCase()===NOTA_COPPIA}
// Paolo 25/11/2026: spese ANTICIPATE PER ALTRI (x.altri = nome della persona) e i loro RIMBORSI (x.rimb = id della spesa, '-' se non collegato).
// Restano nei saldi dei conti (la spesa esce dalla carta/conto, il rimborso entra dove arriva) ma stanno fuori da tutti i totali:
// budget, tetto delle variabili, entrate, accantonamento. Si compensano tra loro anche se sono su conti diversi.
function fuoriBud(x){return !!(x&&!x.giro&&(x.altri||x.rimb))}
function bollaMov(x){return fuoriBud(x)?'':bollaDi(x.cat)}
function rimborsatoDi(id){return S.movimenti.filter(x=>x.rimb===id).reduce((s,x)=>s-x.eur,0)}
function nomiAltri(){return [...new Set(S.movimenti.map(x=>x.altri).filter(Boolean))].sort()}
function speseUni(a,mesi,id){const r={pag:0,prv:0};for(const x of S.movimenti){if(annoDi(x.data)!==a||!mesi.includes(meseDi(x.data))||x.giro||!daUni(x))continue;const b=bollaMov(x);
  if(id==='tetto'?b==='variabili'&&!diCoppia(x):id==='coppia'?b==='variabili'&&diCoppia(x):b===id)r[x.ok?'pag':'prv']+=x.eur}return r}
function coppiaMedia(a){ // variabili di coppia al mese, media dei mesi chiusi (per le stime dei mesi futuri: tetto + coppia)
  const o=new Date(), oa=o.getFullYear(), fino=a<oa?12:a===oa?o.getMonth():0, aa=fino?a:a-1, n=fino||12;
  let s=0;for(let k=1;k<=n;k++)s+=speseUni(aa,[k],'coppia').pag;return Math.max(0,s/n)}
function stipendioHome(a,m,giornoOggi,giorniMese){ // riquadro Home: stipendio del mese, speso, rimane
  const D=dispPeriodo(a,m); if(!D.completo) return null;
  const F=speseUni(a,[m],'fisse'), V=speseUni(a,[m],'variabili'), bF=BOLLE.find(b=>b.id==='fisse'), bV=BOLLE.find(b=>b.id==='variabili');
  const tF=F.pag+F.prv, tV=V.pag+V.prv, tt=tF+tV, lim=D.bud, d=lim-tt, puoi=Math.max(0,lim-tF), scala=Math.max(lim,tt,1), w=v=>Math.max(0,v)/scala*100;
  const pag=F.pag+V.pag, prv=F.prv+V.prv;
  const over=tt>lim+0.5?`<b class="over" style="left:${lim/scala*100}%;width:${100-lim/scala*100}%"></b><em style="left:${lim/scala*100}%"></em>`:'';
  const alGiorno=giornoOggi&&d>0?d/(giorniMese-giornoOggi+1):null;
  const html=`<div class="h-stip" data-act="stip-mov" title="Stipendio = netto del trimestre precedente ÷ 3 (solo Unicredit). Spese = fisse e variabili uscite da Unicredit. Clicca per vedere i movimenti del mese.">
    <div class="hs-r1"><small>Stipendio del mese</small><span class="im-st ${d>=-0.5?'ok':'no'}">${d>=-0.5?'restano '+euro(Math.max(0,d)):'sfori '+euro(-d)}</span></div>
    <div class="hs-r2"><b>${euro(lim)}</b><span title="Pagate ${euro(pag)}${prv>0.5?' + previste '+euro(prv):''}">spese <b>${euro(tt)}</b></span></div>
    <div class="im-g-bar lim im-u-bar"><i class="p" style="--b:${bF.colore};width:${w(F.pag)}%"></i><i class="v" style="--b:${bF.colore};width:${w(F.prv)}%"></i><i class="p" style="--b:${bV.colore};width:${w(V.pag)}%"></i><i class="v" style="--b:${bV.colore};width:${w(V.prv)}%"></i>${over}<em class="im-m-tacca" style="left:${Math.min(tF,scala)/scala*100}%"></em></div>
    <div class="hs-r4"><span><i style="--b:${bF.colore}"></i>fisse ${euro(tF)}</span><span><i style="--b:${bV.colore}"></i>variabili ${euro(tV)} di ${euro(puoi)}</span></div></div>`;
  return {html,d,alGiorno};
}
// Paolo 26/11: "al 85%" → "all'85%" (anche 8%, 11%, 80-89%)
function alPerc(f){const n=Math.round(f*100);return (n===8||n===11||(n>=80&&n<=89)?"all'":'al ')+n+'%'}
function badgeDisp(aa,mm){ // Movimenti: anno e periodo guardati; Home (Paolo 23/11): mese di oggi, sopra la colonna del mese
  const a=aa??S.anno, mesi=mm||mesiSel(UI.mese)||[1,2,3,4,5,6,7,8,9,10,11,12];
  let bud=0,manca=0;const mesiB=[];for(const m of mesi){const n=nettoTrim(a,Math.ceil(m/3)-1);if(n==null)manca++;else{bud+=n/3;mesiB.push(m)}}
  if(!mesiB.length) return '';
  const agg=aggiuntiUni(a,mesiB); bud+=agg;
  const mov=S.movimenti.filter(x=>annoDi(x.data)===a&&mesiB.includes(meseDi(x.data))&&!x.giro&&daUni(x)&&['fisse','variabili'].includes(bollaMov(x)));
  const pag=mov.filter(x=>x.ok).reduce((s,x)=>s+x.eur,0), prv=mov.filter(x=>!x.ok).reduce((s,x)=>s+x.eur,0), resta=bud-pag-prv;
  const o=new Date(), ini=new Date(a,mesiB[0]-1,1), fin=new Date(a,mesiB[mesiB.length-1],1);
  const tempo=Math.max(0,Math.min(1,(o-ini)/(fin-ini))), usato=bud>0?pag/bud:0, inCorso=tempo>0&&tempo<1;
  const cls=resta<0?'no':(inCorso&&usato>tempo+0.1?'att':'ok');
  const stato=resta<0?`Sfori di ${euro(-resta)}`:`Restano ${euro(resta)}`;
  const nomeBud=mesi.length===1?'Stipendio del mese':mesi.length===3?'Stipendio del trimestre':'Stipendi dell\'anno';
  const pq=resta<0&&mesiB.length<=3?` perche" data-perche="${mesiB.join(',')}`:'';
  return `<span class="bd-disp ${cls}${pq}" title="Stipendio = netto del trimestre precedente ÷ 3 (entrate su Unicredit − accantonamento − attività pagata da Unicredit).${agg>0.5?' Più '+euro(agg)+' che hai girato su Unicredit dagli altri tuoi conti in questo periodo.':''} Spese = fisse e variabili uscite da Unicredit: pagate ${euro(pag)} + ancora da pagare ${euro(prv)} (solo le spese segnate come previste nei Movimenti, non il budget). Usato = quanto dello stipendio hai già pagato. Mese al = parte del mese già passata.${manca?' Per '+manca+' mesi manca il trimestre precedente: sono esclusi dal conto.':''}">
    <b>${stato}${pq?' <i class="ps-q">perché?</i>':''}</b><span><i class="bd-a">stipendio${manca?' '+MESI[mesiB[0]-1].slice(0,3).toLowerCase()+'–'+MESI[mesiB[mesiB.length-1]-1].slice(0,3).toLowerCase():''} ${euro(bud-agg)}${agg>0.5?' + '+daChiAgg(a,mesiB)+' '+euro(agg):''} − spese ${euro(pag+prv)}</i>${inCorso?` <i class="bd-a">· usato ${Math.round(usato*100)}%, ${mesi.length===1?'mese':'periodo'} ${alPerc(tempo)}</i>`:''}</span></span>`;
}
function infoMese(){
  const a=S.anno, m=mesiSel(UI.mese), B=sommeBolle(a,m);
  const tot=id=>B[id].pag+B[id].prv;
  const entr=tot('entrate'), spese=tot('variabili')+tot('fisse')+tot('fiscali'), acc=B.accant, resta=entr-acc-spese;
  const prev=B.entrate.prv+B.variabili.prv+B.fisse.prv>0.005;
  const B3=(tit,tot,a1,v1,a2,v2,cls)=>`<div class="im-col c-${cls}"><small>${tit}</small><b>${euro(tot)}</b><span><em>${a1}</em> ${euro(v1)}</span><span><em>${a2}</em> ${euro(v2)}</span></div>`;
  const spPag=B.variabili.pag+B.fisse.pag+B.fiscali.pag, spPrv=B.variabili.prv+B.fisse.prv+B.fiscali.prv;
  const SP=['fisse','variabili','fiscali'].map(id=>BOLLE.find(b=>b.id===id));
  const stile=window.STILE_SPESE||'A';
  const barraSp=`<div class="im-stack">${SP.map(b=>{const v=Math.max(0,B[b.id].pag+B[b.id].prv);return v>0.005?`<i style="flex:${v};--b:${b.colore}" title="${esc(b.nome)} ${euro(v)}"></i>`:''}).join('')}</div>`;
  const hero=stile==='A'
    ?`<div class="im-hero"><div class="im-3 due">${B3('Entrate',entr,'reg.',B.entrate.pag,'prev.',B.entrate.prv,'e')}${B3('Accantonare',acc,'reg.',B.accPag,'prev.',B.accPrv,'a').replace('<small>',` <span class="im-perc" title="Percentuale di accantonamento del ${a}, si cambia in Impostazioni">${Math.round((S.impostazioni.accantonamento[a]??0.25)*100)}%</span><small>`)}</div></div>`
    :`<div class="im-hero"><div class="im-3">${B3('Entrate',entr,'reg.',B.entrate.pag,'prev.',B.entrate.prv,'e')}${B3('Accantonare',acc,'reg.',B.accPag,'prev.',B.accPrv,'a').replace('</b>',` <span class="im-perc" title="Percentuale di accantonamento del ${a}, si cambia in Impostazioni">${Math.round((S.impostazioni.accantonamento[a]??0.25)*100)}%</span></b>`)}
      <div class="im-col c-s"><small>Totale spese</small><b>${euro(spese)}</b>${barraSp}<span><em>reg.</em> ${euro(spPag)}</span><span><em>prev.</em> ${euro(spPrv)}</span></div></div></div>`;
  const D=dispPeriodo(a,m);
  const gauge=b=>{
    const x=B[b.id], t=x.pag+x.prv, ob=b.id==='fiscali'?null:obiettivo(a,m,b.id);
    let lim=null, limTxt='', limTip='';
    if(b.id==='fiscali'){const fu=speseUni(a,m||[1,2,3,4,5,6,7,8,9,10,11,12],'fiscali'),uF=fu.pag+fu.prv;lim=D.rev+uF;limTxt='sul Revolut';var soloUni=uF>0.5&&D.rev<0.5,revTxt=euro(D.rev);limTip=`Disponibile sul Revolut: saldo a inizio periodo ${euro(D.revIni)} + accantonamenti del periodo ${euro(D.revVers)}`+(uF>0.5?`. Le spese per attività pagate da Unicredit (${euro(uF)}) sono già tolte dal netto del trimestre, quindi sono coperte e non sono uno sforo.`:'')}
    else if(D.completo&&b.id==='fisse'){lim=D.bud;limTxt='stipendio';limTip=`Stipendio del periodo: netto del trimestre precedente ÷ 3 = ${euro(D.bud)}`}
    else if(D.completo&&b.id==='variabili'){lim=Math.max(0,D.bud-D.fisseU);limTxt='puoi spendere';limTip=`Stipendio ${euro(D.bud)} − spese fisse da Unicredit ${euro(D.fisseU)}`}
    let scala, pp, pv, over='', stato='', sotto='';
    if(lim!=null){
      scala=Math.max(lim,t,1); pp=Math.max(0,x.pag)/scala*100; pv=Math.max(0,x.prv)/scala*100;
      const d=lim-t;
      if(t>lim+0.5) over=`<b class="over" style="left:${lim/scala*100}%;width:${100-lim/scala*100}%"></b><em style="left:${lim/scala*100}%"></em>`;
      stato=d>=-0.5?`<span class="im-st ok" title="${esc(limTip)}">restano ${euro(Math.max(0,d))}</span>`:`<span class="im-st no" title="${esc(limTip)}">sfori ${euro(-d)}</span>`;
      sotto=`<span title="${esc(limTip)}">${limTxt} ${b.id==='fiscali'?revTxt:euro(lim)}</span>`;
      if(b.id==='fiscali'&&soloUni){sotto=`<span title="${esc(limTip)}">pagate da Unicredit</span>`;stato=`<span class="im-st ok" title="${esc(limTip)}">già tolte dal netto</span>`}
    } else { // manca lo stipendio (trimestre precedente assente): resta il confronto con la media
      scala=Math.max(t,ob?ob.v:0,1)*1.08; pp=Math.max(0,x.pag)/scala*100; pv=Math.max(0,x.prv)/scala*100;
      if(ob){const d=ob.v-t;stato=d>=0?`<span class="im-st ok">▼ ${euro(d)}</span>`:`<span class="im-st no">▲ ${euro(-d)}</span>`;over=`<em style="left:${ob.v/scala*100}%"></em>`;sotto=`<span>media ${euro(ob.v)}</span>`}
    }
    const tO=ob&&ob.tipo==='tetto'?(z=>z.pag+z.prv)(speseUni(a,m||[1,2,3,4,5,6,7,8,9,10,11,12],'tetto')):t; // sul tetto: senza le spese di coppia
    const avviso=lim!=null&&ob&&tO>ob.v+0.5?`<span class="im-avv" title="${ob.tipo==='tetto'?'Il tuo tetto (spese di coppia escluse)':ob.tipo==='obiettivo'?'Obiettivo del Piano budget':'Media dei mesi conclusi'}: ${euro(ob.v)}. Questo periodo sei ${euro(tO-ob.v)} sopra.">↑ ${euro(tO-ob.v)} sopra la ${ob.tipo==='tetto'?'tetto':ob.tipo==='obiettivo'?'obiettivo':'media'}</span>`:'';
    return `<div class="im-g ${b.id==='fiscali'?'im-g-fisc':''} ${UI.cat==='b:'+b.id?'sel':''}" style="--b:${b.colore}" data-bolla-mov="${b.id}" title="${esc(b.spiega)}. Clicca per vedere solo questi movimenti.">
      <div class="im-g-testa"><span class="ic-ico">${ico(b.ico)}</span><span>${esc(b.nome)}</span>${avviso}</div>
      <div class="im-g-cifra" title="Pagato ad oggi / totale del periodo (pagato + ancora da pagare)">${euro(x.pag)}<span class="im-g-tot"> / ${euro(t)}</span></div>
      <div class="im-g-bar ${lim!=null?'lim':''}"><i class="p" style="width:${pp}%"></i><i class="v" style="width:${pv}%"></i>${over}</div>
      <div class="im-g-ob">${sotto}${stato}</div></div>`;
  };
  const barre=window.STILE_BARRE||'misto';
  const mesiP=m||[1,2,3,4,5,6,7,8,9,10,11,12];
  const uni=id=>{const r={pag:0,prv:0};for(const x of S.movimenti)if(annoDi(x.data)===a&&mesiP.includes(meseDi(x.data))&&!x.giro&&daUni(x)&&bollaMov(x)===id)r[x.ok?'pag':'prv']+=x.eur;return r};
  const FU=uni('fisse'), VU=uni('variabili'), VT=speseUni(a,mesiP,'tetto'), VTt=VT.pag+VT.prv, CPv=tV0=>tV0-VTt; // VT: variabili sul tetto, senza le spese di coppia
  const avvMedia=(b,t)=>{const ob=obiettivo(a,m,b.id);if(ob&&ob.tipo==='tetto')t=VTt;return ob&&t>ob.v+0.5?`<span class="im-avv" title="${ob.tipo==='tetto'?'Il tuo tetto':ob.tipo==='obiettivo'?'Obiettivo del Piano budget':'Media dei mesi conclusi'}: ${euro(ob.v)}">${b.id==='fisse'?'fisse':'variabili'} ↑ ${euro(t-ob.v)} sopra la media</span>`:''};
  // Versione 1: fisse + variabili sulla stessa barra, il totale è lo stipendio
  const gaugeUnito=()=>{
    const F=FU, V=VU, bF=SP[0], bV=SP[1], tF=F.pag+F.prv, tV=V.pag+V.prv, tt=tF+tV, lim=D.bud, scala=Math.max(lim,tt,1), d=lim-tt;
    const w=v=>Math.max(0,v)/scala*100;
    const over=tt>lim+0.5?`<b class="over" style="left:${lim/scala*100}%;width:${100-lim/scala*100}%"></b><em style="left:${lim/scala*100}%"></em>`:'';
    const stato=d>=-0.5?`<span class="im-st ok">restano ${euro(Math.max(0,d))}</span>`:`<span class="im-st no">sfori ${euro(-d)}</span>`;
    const voce=(b,x,tot)=>`<span class="im-u-voce" style="--b:${b.colore}" data-bolla-mov="${b.id}" title="${esc(b.nome)}: pagato ${euro(x.pag)}, previsto ${euro(x.prv)}. Clicca per vedere solo questi movimenti."><i></i>${b.id==='fisse'?'fisse':'variabili'} <b>${euro(tot)}</b></span>`;
    return `<div class="im-g im-g-unito ${UI.cat==='b:fisse'||UI.cat==='b:variabili'?'sel':''}" title="Stipendio del periodo = netto del trimestre precedente ÷ 3. Fisse e variabili lo consumano insieme.">
      <div class="im-g-testa"><span class="ic-ico" style="--b:${bF.colore}">${ico(bF.ico)}</span><span class="ic-ico" style="--b:${bV.colore}">${ico(bV.ico)}</span><span>Stipendio: fisse + variabili</span>${avvMedia(bF,tF)}${avvMedia(bV,tV)}</div>
      <div class="im-g-cifra" title="Spese fisse + variabili (pagate + previste) / stipendio del periodo">${euro(tt)}<span class="im-g-tot"> / ${euro(lim)}</span></div>
      <div class="im-g-bar lim im-u-bar"><i class="p" style="--b:${bF.colore};width:${w(F.pag)}%"></i><i class="v" style="--b:${bF.colore};width:${w(F.prv)}%"></i><i class="p" style="--b:${bV.colore};width:${w(V.pag)}%"></i><i class="v" style="--b:${bV.colore};width:${w(V.prv)}%"></i>${over}</div>
      <div class="im-g-ob"><span class="im-u-leg">${voce(bF,F,tF)}${voce(bV,V,tV)}<span class="im-u-voce vuoto"><i></i>stipendio <b>${euro(lim)}</b></span></span>${stato}</div></div>`;
  };
  // Versione 2: barre separate, cambia il totale. Fisse = quanto degli impegni del mese è già pagato; variabili = stipendio − fisse
  const gaugeFisseImpegni=()=>{
    const b=SP[0], x=FU, t=x.pag+x.prv, sc=Math.max(t,1), manca=x.prv;
    return `<div class="im-g ${UI.cat==='b:fisse'?'sel':''}" style="--b:${b.colore}" data-bolla-mov="fisse" title="Spese fisse del periodo: quanto hai già pagato sul totale da pagare. Clicca per vedere solo questi movimenti.">
      <div class="im-g-testa"><span class="ic-ico">${ico(b.ico)}</span><span>${esc(b.nome)}</span>${avvMedia(b,t).replace('fisse ↑','↑')}</div>
      <div class="im-g-cifra">${euro(x.pag)}<span class="im-g-tot"> / ${euro(t)}</span></div>
      <div class="im-g-bar lim"><i class="p im-p-tondo" style="width:${Math.max(0,x.pag)/sc*100}%"></i><i class="v" style="width:${Math.max(0,x.prv)/sc*100}%"></i></div>
      <div class="im-g-ob"><span>pagate ${Math.round(Math.max(0,x.pag)/sc*100)}% degli impegni</span>${manca>0.5?`<span class="im-st att">da pagare ${euro(manca)}</span>`:`<span class="im-st ok">tutte pagate</span>`}</div></div>`;
  };
  const gaugeVarStip=()=>{
    const b=SP[1], x=VU, t=x.pag+x.prv, fis=FU.pag+FU.prv, lim=Math.max(0,D.bud-fis), scala=Math.max(lim,t,1), d=lim-t;
    const over=t>lim+0.5?`<b class="over" style="left:${lim/scala*100}%;width:${100-lim/scala*100}%"></b><em style="left:${lim/scala*100}%"></em>`:'';
    return `<div class="im-g ${UI.cat==='b:variabili'?'sel':''}" style="--b:${b.colore}" data-bolla-mov="variabili" title="Quanto puoi spendere = stipendio − tutte le spese fisse del periodo (pagate e da pagare). Clicca per vedere solo questi movimenti.">
      <div class="im-g-testa"><span class="ic-ico">${ico(b.ico)}</span><span>${esc(b.nome)}</span>${avvMedia(b,t).replace('variabili ↑','↑')}</div>
      <div class="im-g-cifra">${euro(t)}<span class="im-g-tot"> / ${euro(lim)}</span></div>
      <div class="im-g-bar lim"><i class="p" style="width:${Math.max(0,x.pag)/scala*100}%"></i><i class="v" style="width:${Math.max(0,x.prv)/scala*100}%"></i>${over}</div>
      <div class="im-g-ob"><span title="Stipendio ${euro(D.bud)} − fisse ${euro(fis)}">stipendio − fisse</span>${d>=-0.5?`<span class="im-st ok">restano ${euro(d)}</span>`:`<span class="im-st no">sfori ${euro(-d)}</span>`}</div></div>`;
  };
  // Versione 3 (unione): una barra sullo stipendio divisa in due zone; sotto, fisse = impegni pagati/da pagare, variabili = stipendio − fisse
  const gaugeMisto=()=>{
    const F=FU, V=VU, bF=SP[0], bV=SP[1], tF=F.pag+F.prv, tV=V.pag+V.prv, tt=tF+tV, lim=D.bud, scala=Math.max(lim,tt,1), d=lim-tt, puoi=Math.max(0,lim-tF);
    const w=v=>Math.max(0,v)/scala*100;
    const over=tt>lim+0.5?`<b class="over" style="left:${lim/scala*100}%;width:${100-lim/scala*100}%"></b><em style="left:${lim/scala*100}%"></em>`:'';
    const taccaF=`<em class="im-m-tacca" style="left:${Math.min(tF,scala)/scala*100}%" title="Fine delle spese fisse: da qui inizia quello che puoi spendere"></em>`;
    const eu=mesiP.length>1?(v=>euro(Math.round(v)).replace(/,00$/,'')):euro; // nei periodi lunghi niente centesimi nelle righe sotto
    const pill=(ok,txt,cls)=>`<span class="im-st ${cls||(ok?'ok':'no')}">${txt}</span>`;
    return `<div class="im-g im-g-unito ${UI.cat==='b:fisse'||UI.cat==='b:variabili'?'sel':''}" title="Stipendio del periodo = netto del trimestre precedente ÷ 3 (solo Unicredit). Prima le spese fisse, il resto è quello che puoi spendere per le variabili.">
      <div class="im-g-testa"><span>Stipendio del ${mesiP.length===1?'mese':'periodo'}</span>${avvMedia(bF,tF)}${avvMedia(bV,tV)}</div>
      <div class="im-m-riga"><div class="im-g-cifra">${euro(lim)}</div><div class="im-m-tot" title="Fisse + variabili da Unicredit, pagate e previste">spese ${euro(tt)}</div></div>
      <div class="im-g-bar lim im-u-bar"><i class="p" style="--b:${bF.colore};width:${w(F.pag)}%"></i><i class="v" style="--b:${bF.colore};width:${w(F.prv)}%"></i><i class="p" style="--b:${bV.colore};width:${w(V.pag)}%"></i><i class="v" style="--b:${bV.colore};width:${w(V.prv)}%"></i>${over}${taccaF}</div>
      <div class="im-m-sotto">
        <div class="im-m-voce" style="--b:${bF.colore}" data-bolla-mov="fisse" title="Spese fisse da Unicredit: pagate ${eu(F.pag)}, da pagare ${eu(F.prv)}. Clicca per vedere solo questi movimenti."><i class="im-m-q"></i><span class="im-m-nome">Fisse <b>${eu(F.pag)}</b><em>/${eu(tF).replace('€ ','')}</em></span>${F.prv>0.5?pill(0,'da pagare '+eu(F.prv),'att'):pill(1,'tutte pagate')}</div>
        <div class="im-m-voce" style="--b:${bV.colore}" data-bolla-mov="variabili" title="Variabili da Unicredit: ${eu(tV)} su ${eu(puoi)} che puoi spendere (stipendio ${eu(lim)} − fisse ${eu(tF)}). Clicca per vedere solo questi movimenti."><i class="im-m-q"></i><span class="im-m-nome">Variabili <b>${eu(tV)}</b><em>/${eu(puoi).replace('€ ','')}</em></span>${pill(d>=-0.5,d>=-0.5?'restano '+eu(Math.max(0,d)):'sfori '+eu(-d))}</div>
      </div></div>`;
  };
  const corpo=!D.completo?SP.map(gauge).join('')
    :barre==='unita'?gaugeUnito()+gauge(SP[2])
    :barre==='misto'?gaugeMisto()+gauge(SP[2])
    :barre==='nuove'?gaugeFisseImpegni()+gaugeVarStip()+gauge(SP[2])
    :SP.map(gauge).join('');
  const fisc=gauge(BOLLE.find(b=>b.id==='fiscali'));
  if(window.STILE_TESTA!=='vecchia'){ // griglia unica: ogni riquadro ha le stesse 4 righe (titolo · cifra · barra · dettaglio)
    const eu=mesiP.length>1?(v=>numIt(Math.round(v)).replace(/,00$/,'')):numIt;
    const pill=(cls,txt,tip)=>`<span class="im-st ${cls}"${tip?` title="${esc(tip)}"`:''}>${txt}</span>`;
    const barRP=(pag,prv,col)=>{const s=Math.max(pag+prv,0.01);return `<div class="tg-bar"><i class="p" style="--b:${col};width:${Math.max(0,pag)/s*100}%"></i><i class="v" style="--b:${col};width:${Math.max(0,prv)/s*100}%"></i></div>`};
    const card=o=>`<div class="tg-c ${o.cls||''} ${o.sel?'sel':''}" style="--b:${o.col};--t:${o.tinta}" ${o.bolla?`data-bolla-mov="${o.bolla}"`:''} ${o.attr||''} title="${esc(o.tip||'')}">
      <div class="tg-h"><span class="tg-l">${o.label}</span>${o.dx||''}</div>
      <div class="tg-n"><b>${o.num}</b>${o.numDx?`<span class="tg-nd">${o.numDx}</span>`:''}</div>
      ${o.bar||'<div class="tg-bar vuota"></div>'}
      <div class="tg-f">${o.fl||''}${o.fr||''}</div></div>`;
    const bE=BOLLE.find(b=>b.id==='entrate'), bA=SP[2], perc=Math.round((S.impostazioni.accantonamento[a]??0.25)*100);
    const cE=card({cls:'tg-e',col:'var(--salvia)',tinta:'#8fb78f',label:'Entrate',bolla:'entrate',sel:UI.cat==='b:entrate',tip:`Entrate incassate ${euro(B.entrate.pag)}; con quelle da incassare il totale è ${euro(entr)}. Clicca per vedere solo le entrate.`,
      num:euro(B.entrate.pag),bar:barRP(B.entrate.pag,B.entrate.prv,'var(--salvia)'),fl:`<span class="tg-lungo">incassate ${eu(B.entrate.pag)}</span>`,fr:B.entrate.prv>0.5?pill('att','+ '+eu(B.entrate.prv)+' previste'):pill('ok',entr>0.5?'tutte incassate':'nessuna')});
    const cA=card({cls:'tg-a',col:'#bab8ac',tinta:'#ded7c9',label:'Accantonare',dx:`<span class="im-perc tg-perc" title="Percentuale di accantonamento del ${a}, si cambia in Impostazioni">${perc}%</span>`,tip:`Il ${perc}% delle entrate incassate: ${euro(B.accPag)}; con le entrate previste il totale è ${euro(acc)}. Da spostare sul Revolut.`,
      num:euro(B.accPag),bar:barRP(B.accPag,B.accPrv,'#bab8ac'),fl:`<span class="tg-lungo">su incassate ${eu(B.accPag)}</span>`,fr:B.accPrv>0.5?pill('neutro','+ '+eu(B.accPrv)+' previsti'):pill('neutro','sulle entrate')});
    const tGiorni=B.fisse.pag+B.fisse.prv+B.variabili.pag+B.variabili.prv, tAtt=B.fiscali.pag+B.fiscali.prv, cAtt=SP[2].colore;
    const stk=`<div class="tg-bar tg-stack">${SP.map(b=>{const v=Math.max(0,B[b.id].pag+B[b.id].prv);return v>0.005?`<i style="flex:${v};--b:${b.colore}" title="${esc(b.nome)} ${euro(v)}"></i>`:''}).join('')}</div>`;
    const leg=(c,txt,v,tip)=>`<span class="tg-leg" title="${esc(tip)}">${c?`<i class="im-m-q" style="--b:${c}"></i>`:''}${txt} <b>${eu(v)}</b></span>`;
    const carteIds=S.conti.filter(c=>c.tipo==='carta'&&c.addebito==='CONTO').map(c=>c.id), cC={pag:0,prv:0};
    for(const x of S.movimenti)if(annoDi(x.data)===a&&mesiP.includes(meseDi(x.data))&&!x.giro&&carteIds.includes(x.conto))cC[x.ok?'pag':'prv']+=x.eur;
    const cMf=Math.max(...mesiP), cS=card({cls:'tg-s tg-car',col:'#8fc4a6',tinta:'#d8eae0',label:'Carte Unicredit',attr:`data-carte-mov="${carteIds[0]||''}"`,sel:carteIds.includes(UI.conto),
      tip:`Spese fatte con le carte Unicredit nel ${mesiP.length===1?'mese':'periodo'}: registrate ${euro(cC.pag)}${cC.prv>0.5?`, previste ${euro(cC.prv)}`:''}. Si addebitano sul conto il mese dopo${mesiP.length===1?` (a ${MESI[cMf%12]})`:''}. Clicca per vedere solo questi movimenti.`,
      num:euro(cC.pag),bar:barRP(cC.pag,cC.prv,'#8fc4a6'),fl:`<span class="car-q">${mesiP.length===1?'esce a '+MESI3[cMf%12]:'mese dopo'}</span>`,fr:cC.prv>0.5?pill('att','+ '+eu(cC.prv)+' previste'):pill('neutro',cC.pag>0.5?'tutte registrate':'nessuna')});
    let cMid;
    if(D.completo){
      const F=FU, V=VU, bF=SP[0], bV=SP[1], tF=F.pag+F.prv, tV=V.pag+V.prv, tt=tF+tV, lim=D.bud, scala=Math.max(lim,tt,1), d=lim-tt, puoi=Math.max(0,lim-tF), w=v=>Math.max(0,v)/scala*100;
      const over=tt>lim+0.5?`<b class="over" style="left:${lim/scala*100}%;width:${100-lim/scala*100}%"></b>`:'';
      const voce=(b,x,tot,su,stato,tip)=>`<span class="tg-v" style="--b:${b.colore}" data-bolla-mov="${b.id}" title="${esc(tip)}"><i class="im-m-q"></i><span class="tg-vn">${b.id==='fisse'?'Fisse':'Variabili'} <b>${eu(b.id==='fisse'?x.pag:tot)}</b><em>/${eu(su)}</em></span>${stato}</span>`;
      cMid=card({cls:'tg-st',col:'#9ec3e6',tinta:'#e3eef8',label:`Stipendio del ${mesiP.length===1?'mese':'periodo'}`,dx:`<span class="tg-avv">${(avvMedia(bF,tF)+avvMedia(bV,tV)).replace(/ sopra la media/g,'').replace(/↑ € ([\d.]+),\d\d/g,'↑ $1')}</span>`,sel:UI.cat==='b:fisse'||UI.cat==='b:variabili',
        tip:'Stipendio = netto del trimestre precedente ÷ 3 (solo Unicredit). Prima le spese fisse, il resto è quello che puoi spendere per le variabili.',
        num:`${euro(tt)}<span class="tg-di">di ${euro(lim)}</span>`,
        bar:`<div class="tg-bar lim"><i class="p" style="--b:${bF.colore};width:${w(F.pag)}%"></i><i class="v" style="--b:${bF.colore};width:${w(F.prv)}%"></i><i class="p" style="--b:${bV.colore};width:${w(V.pag)}%"></i><i class="v" style="--b:${bV.colore};width:${w(V.prv)}%"></i>${over}</div>`,
        fl:voce(bF,F,tF,tF,F.prv>0.5?pill('att','da pagare '+eu(F.prv)):pill('ok','tutte pagate'),`Spese fisse da Unicredit: pagate ${eu(F.pag)}, da pagare ${eu(F.prv)}. Clicca per vederle.`),
        fr:(()=>{const TVm=tettoVar(a,mesiP), cp=CPv(tV);return TVm!=null?voce(bV,V,VTt,TVm,VTt<=TVm+0.5?pill(tettoCl(VTt,TVm)==='att'?'att':'ok','tetto: restano '+eu(TVm-VTt)):pill('no','sopra il tetto di '+eu(VTt-TVm)),`Variabili da Unicredit: ${eu(VTt)} sul tetto di ${eu(TVm)} che ti sei dato${cp>0.5?` (più ${eu(cp)} di spese di coppia, DA DIVIDERE, che stanno fuori dal tetto)`:''}. Clicca per vederle.`)
          :voce(bV,V,tV,puoi,d>=-0.5?pill('ok','restano '+eu(Math.max(0,d))):pill('no','sfori '+eu(-d)),`Variabili da Unicredit: ${eu(tV)} su ${eu(puoi)} che puoi spendere (stipendio − fisse). Clicca per vederle.`)})()});
    } else { // manca lo stipendio: fisse e variabili confrontate con la media
      cMid=SP.slice(0,2).map(b=>{const x=B[b.id],tt=x.pag+x.prv,ob=obiettivo(a,m,b.id),sc=Math.max(tt,ob?ob.v:0,1)*1.08;
        return card({cls:'tg-g',col:b.colore,tinta:`color-mix(in srgb,${b.colore} 35%,#fff)`,label:esc(b.nome),bolla:b.id,sel:UI.cat==='b:'+b.id,tip:esc(b.spiega),
          num:euro(tt),bar:`<div class="tg-bar"><i class="p" style="--b:${b.colore};width:${Math.max(0,x.pag)/sc*100}%"></i><i class="v" style="--b:${b.colore};width:${Math.max(0,x.prv)/sc*100}%"></i>${ob?`<em style="left:${ob.v/sc*100}%"></em>`:''}</div>`,
          fl:ob?`<span>${ob.tipo==='tetto'?'tetto':'media'} ${eu(ob.v)}</span>`:'<span></span>',fr:ob?(tc=>tc<=ob.v?pill('ok','▼ '+eu(ob.v-tc)):pill('no','▲ '+eu(tc-ob.v)))(ob.tipo==='tetto'?VTt:tt):''})}).join(''); // sul tetto: senza le spese di coppia
    }
    const x=B.fiscali, tA=x.pag+x.prv, fu=speseUni(a,mesiP,'fiscali'), uF=fu.pag+fu.prv, limA=D.rev+uF, scA=Math.max(limA,tA,1), dA=limA-tA, soloUni=uF>0.5&&D.rev<0.5;
    const cF=card({cls:'tg-att',col:bA.colore,tinta:'#e9e2d4',label:'Spese per attività',bolla:'fiscali',sel:UI.cat==='b:fiscali',
      tip:`Disponibile sul Revolut: saldo a inizio periodo ${euro(D.revIni)} + accantonamenti del periodo ${euro(D.revVers)}`+(uF>0.5?`. Le spese pagate da Unicredit (${euro(uF)}) sono già tolte dal netto del trimestre.`:''),
      num:euro(tA),bar:`<div class="tg-bar lim"><i class="p" style="--b:${bA.colore};width:${Math.max(0,x.pag)/scA*100}%"></i><i class="v" style="--b:${bA.colore};width:${Math.max(0,x.prv)/scA*100}%"></i>${tA>limA+0.5?`<b class="over" style="left:${limA/scA*100}%;width:${100-limA/scA*100}%"></b>`:''}</div>`,
      fl:soloUni?'<span>da Unicredit</span>':`<span>Revolut ${eu(D.rev)}</span>`,fr:soloUni?pill('ok','già tolte dal netto'):dA>=-0.5?pill('ok','restano '+eu(Math.max(0,dA))):pill('no','sfori '+eu(-dA))});
    const DC=datiCoi(a), mF=Math.max(...mesiP), mI=Math.min(...mesiP), cv=DC.mesi.filter(x=>x&&mesiP.includes(x.m)), cAcc=cv.reduce((s,x)=>s+x.acc,0), cAdd=cv.reduce((s,x)=>s+x.add,0), cR=cAcc-cAdd, sF=DC.mesi[mF].saldo, sI=mI>1?DC.mesi[mI-1].saldo:DC.ini, cPrv=cv.some(x=>x.prv);
    const scC=Math.max(cAcc,cAdd,1);
    const cCoi=card({cls:'tg-coi',col:'var(--coi-forte)',tinta:'var(--coi-chiaro)',label:'Cointestato',attr:'data-coi-mov="1"',sel:UI.conto===idCoi(),
      tip:`Conto cointestato, fuori dai totali di questa pagina. Saldo a fine ${mesiP.length===1?MESI[mF-1]:'periodo'} ${euro(sF)} (all'inizio ${euro(sI)}); versati ${euro(cAcc)}, usciti ${euro(cAdd)}${cPrv?', compresi i previsti':''}. Tua metà ${euro(sF*DC.q)}. Clicca per vedere i suoi movimenti nella lista.`,
      num:euro(sF),
      bar:`<div class="tg-bar"><i class="p" style="--b:var(--coi);width:${cAdd/scC*100}%"></i>${cR>0?`<i class="v" style="--b:var(--coi);width:${cR/scC*100}%"></i>`:''}</div>`,
      fl:`<span><span class="coi-lungo">tua </span>metà <b>${eu(sF*DC.q)}</b></span>`,fr:Math.abs(cR)<0.5?pill('neutro','pari'):cR>0?pill('ok','+ '+eu(cR)+'<span class="coi-lungo"> da parte</span>'):pill('no','− '+eu(-cR))});
    const nGr=D.completo?2:3, perT=mesiP.length===1?'mese':'periodo';
    const cGr=`<div class="tg-grp" style="grid-column:span ${nGr}" title="Tutte le spese del ${perT}: fisse, variabili e per attività, da qualsiasi conto"><div class="tg-gh"><span class="tg-l">Spese del ${perT}</span><span class="tg-gv">pagate <b>${euro(spPag)}</b></span><span class="tg-gp">${spPrv>0.5?`previste in tutto <b>${euro(spese)}</b>`:'tutte pagate'}</span></div>${cMid}${cF}</div>`;
    // Paolo 27/11: barra in alto più compatta e con i saldi dei conti (Unicredit soprattutto)
    if(window.STILE_TESTA!=='griglia'){
      const oggi=oggiISO(), aO=annoDi(oggi), mO=meseDi(oggi);
      let R, quando;
      if(a<aO||(a===aO&&mF<mO)){R=saldiMensili(a,true)[mF];quando=`a fine ${MESI3[mF-1]}`}
      else if(a===aO&&mI<=mO){R=infoOggi().reali[mO];quando='oggi'}
      else {R=saldiMensili(a,false)[mF];quando=`previsti a fine ${MESI3[mF-1]}`}
      const cUni=S.conti.find(c=>c.tipo==='conto'), cRev=S.conti.find(c=>c.tipo==='salvadanaio'), cDep=S.conti.find(c=>c.tipo==='deposito'), cCo=S.conti.find(c=>c.tipo==='cointestato');
      const carta=cUni&&S.conti.find(c=>c.tipo==='carta'&&c.addebito===cUni.id);
      const v=c=>c&&R?(+R[c.id]||0):0, uni=v(cUni), car=carta?v(carta):0, coiV=v(cCo), q=cCo?(cCo.quota??0.5):0.5;
      const eN=x=>(x<-0.005?'− ':'')+'€ '+numIt(Math.abs(x)), eK=x=>(x<-0.5?'− ':'')+numIt(Math.abs(Math.round(x))).replace(/,00$/,'');
      const neg=x=>x<-0.5?' neg':'';
      const conti=[
        cUni&&{id:cUni.id,cls:'uni',col:cUni.colore||'#b8d8c4',label:'Unicredit',num:eN(uni),sub:carta?`dopo le carte <b>${eK(uni-car)}</b>`:'',neg:uni,
          tip:`Saldo del conto Unicredit ${quando}: ${euro(uni)} (movimenti segnati come fatti). Le carte del mese (${euro(car)}) escono dal conto il mese dopo: tolte quelle restano ${euro(uni-car)}. Clicca per vedere i movimenti del conto.`},
        cRev&&{id:cRev.id,cls:'rev',col:cRev.colore||'#e6d6bd',label:'Revolut',num:eN(v(cRev)),sub:'accantonati',neg:v(cRev),tip:`Revolut accantonamenti ${quando}: ${euro(v(cRev))}. Clicca per vedere i suoi movimenti.`},
        cDep&&{id:cDep.id,cls:'dep',col:cDep.colore||'#d2bc9c',label:'Deposito',num:eN(v(cDep)),sub:'Revolut',neg:v(cDep),tip:`Revolut deposito ${quando}: ${euro(v(cDep))}. Clicca per vedere i suoi movimenti.`},
        cCo&&{id:cCo.id,cls:'coi',col:'var(--coi-forte)',label:'Cointestato',num:eN(coiV),sub:`tua metà <b>${eK(coiV*q)}</b>`,neg:coiV,coi:1,tip:`Conto cointestato ${quando}: ${euro(coiV)}, tua metà ${euro(coiV*q)}. Fuori dai totali. Clicca per vedere le sue voci nella lista.`}].filter(Boolean);
      // Variante A: una sola fila di riquadri bassi (titolo + cifra), barra sottile sul bordo in basso
      const st=(pag,prv,col)=>{const s=Math.max(pag+prv,0.01);return `<div class="tgx-bar"><i style="--b:${col};width:${Math.max(0,pag)/s*100}%"></i><i class="v" style="--b:${col};width:${Math.max(0,prv)/s*100}%"></i></div>`};
      const tile=o=>`<div class="tgx-c ${o.cls||''}${o.sel?' sel':''}" style="--b:${o.col};flex:${o.fx||1}" ${o.attr||''} title="${esc(o.tip||'')}"><div class="tgx-h"><span class="tgx-l">${o.label}</span>${o.pill||''}</div><div class="tgx-n"><b class="${o.ncls||''}">${o.num}</b></div><div class="tgx-s">${o.sub||''}</div>${o.bar||`<div class="tgx-bar"><i style="--b:${o.col};width:100%"></i></div>`}</div>`;
      const pillS=(cls,t)=>`<span class="im-st ${cls}">${t}</span>`;
      const tc=[
        tile({...conti[0],fx:1.25,attr:`data-carte-mov="${conti[0].id}"`,sel:UI.conto===conti[0].id,ncls:neg(uni)}),
        carta&&tile({cls:'car',col:'#8fc4a6',fx:1.05,label:`Carte ${mesiP.length===1?MESI3[mF-1]:''}`,num:eN(cC.pag),sub:mesiP.length===1?`esce a ${MESI3[mF%12]}`:'',attr:`data-carte-mov="${carta.id}"`,sel:UI.conto===carta.id,
          pill:cC.prv>0.5?pillS('att','+ '+eK(cC.prv)):'',bar:st(cC.pag,cC.prv,'#8fc4a6'),tip:`Spese con le carte Unicredit: registrate ${euro(cC.pag)}${cC.prv>0.5?`, previste ${euro(cC.prv)}`:''}. Escono dal conto il mese dopo. Clicca per vederle.`}),
        ...conti.slice(1).map(o=>tile({...o,fx:o.coi?1.15:1,attr:o.coi?'data-coi-mov="1"':`data-carte-mov="${o.id}"`,sel:UI.conto===o.id,ncls:neg(o.neg),pill:o.coi&&Math.abs(cR)>=0.5?pillS(cR>0?'ok':'no',(cR>0?'+ ':'− ')+eK(Math.abs(cR))):''}))].filter(Boolean).join('');
      const xE=B.entrate, xF=B.fiscali, tA2=xF.pag+xF.prv, fu2=speseUni(a,mesiP,'fiscali'), uF2=fu2.pag+fu2.prv, limA2=D.rev+uF2, dA2=limA2-tA2;
      const tm=[
        tile({cls:'ent',col:'var(--salvia)',label:'Entrate',num:eN(xE.pag),sub:xE.prv>0.5?`in tutto <b>${eK(entr)}</b>`:'tutte incassate',pill:xE.prv>0.5?pillS('att','+ '+eK(xE.prv)):'',bar:st(xE.pag,xE.prv,'var(--salvia)'),attr:'data-bolla-mov="entrate"',sel:UI.cat==='b:entrate',tip:`Entrate incassate ${euro(xE.pag)}; con quelle previste ${euro(entr)}. Clicca per vederle.`}),
        tile({cls:'acc',col:'#bab8ac',label:'Accantonare',num:eN(B.accPag),pill:`<span class="im-perc tg-perc">${perc}%</span>`,sub:B.accPrv>0.5?`+ ${eK(B.accPrv)} previsti`:'sulle entrate',bar:st(B.accPag,B.accPrv,'#bab8ac'),tip:`Il ${perc}% delle entrate incassate: ${euro(B.accPag)}; con le previste ${euro(acc)}. Da spostare sul Revolut.`}),
        D.completo?(()=>{const F=FU,V=VU,bF=SP[0],bV=SP[1],tF=F.pag+F.prv,tV=V.pag+V.prv,tt=tF+tV,lim=D.bud,sc=Math.max(lim,tt,1),d=lim-tt,w=x=>Math.max(0,x)/sc*100;
          return tile({cls:'stp',col:'#9ec3e6',fx:1.9,label:`Stipendio del ${perT}`,num:`${eN(tt)}<span class="tgx-di">di ${eK(lim)}</span>`,sub:`<span data-bolla-mov="fisse">fisse <b>${eK(tF)}</b></span> · <span data-bolla-mov="variabili">variabili <b>${eK(tV)}</b></span>`,
            pill:d>=-0.5?pillS('ok','restano '+eK(d)):pillS('no','sfori '+eK(-d)),sel:UI.cat==='b:fisse'||UI.cat==='b:variabili',
            bar:`<div class="tgx-bar"><i style="--b:${bF.colore};width:${w(F.pag)}%"></i><i class="v" style="--b:${bF.colore};width:${w(F.prv)}%"></i><i style="--b:${bV.colore};width:${w(V.pag)}%"></i><i class="v" style="--b:${bV.colore};width:${w(V.prv)}%"></i></div>`,
            tip:`Stipendio = netto del trimestre precedente ÷ 3: ${euro(lim)}. Spese fisse ${euro(tF)} (da pagare ${euro(F.prv)}) e variabili ${euro(tV)} da Unicredit, pagate e previste.`})})()
          :SP.slice(0,2).map(b=>{const x=B[b.id];return tile({col:b.colore,label:esc(b.nome),num:eN(x.pag+x.prv),bar:st(x.pag,x.prv,b.colore),attr:`data-bolla-mov="${b.id}"`,sel:UI.cat==='b:'+b.id,tip:esc(b.spiega)})}).join(''),
        tile({cls:'att',col:bA.colore,fx:1.15,label:'Per attività',num:eN(tA2),sub:uF2>0.5&&D.rev<0.5?'da Unicredit':`dal Revolut`,pill:uF2>0.5&&D.rev<0.5?pillS('ok','tolte dal netto'):dA2>=-0.5?pillS('ok','restano '+eK(dA2)):pillS('no','sfori '+eK(-dA2)),bar:st(xF.pag,xF.prv,bA.colore),attr:'data-bolla-mov="fiscali"',sel:UI.cat==='b:fiscali',
          tip:`Spese per attività ${euro(tA2)}. Disponibile sul Revolut: ${euro(D.rev)}. Clicca per vederle.`})].join('');
      return `<div class="info-mese tgx"><div class="tgx-g gc"><div class="tgx-gh"><span>Conti</span><em>${quando}</em></div><div class="tgx-r">${tc}</div></div>
        <div class="tgx-g gm"><div class="tgx-gh"><span>${mesiP.length===1?MESI[mF-1]:'Periodo'}</span><em>spese pagate <b>${eK(spPag)}</b>${spPrv>0.5?` · in tutto <b>${eK(spese)}</b>`:''}</em></div><div class="tgx-r">${tm}</div></div></div>`;
    }
    return `<div class="info-mese tgm ${D.completo?'':'senza-stip'}">${cE}${cA}${cS}${cGr}${cCoi}</div>`;
  }
  if(stile==='A') return `<div class="info-mese st-a">${hero}<div class="im-gruppo"><div class="im-gr-testa"><small>Totale spese</small><b>${euro(spese)}</b><span><em><span class="lungo">registrate</span><span class="corto">reg.</span></em> ${euro(spPag)} · <em><span class="lungo">previste</span><span class="corto">prev.</span></em> ${euro(spPrv)}</span><span class="im-gr-nota">= fisse + variabili + attività</span></div><div class="im-gr-corpo ${D.completo&&(barre==='unita'||barre==='misto')?'unito':''}">${corpo}</div></div></div>`;
  return `<div class="info-mese st-b">${hero}${SP.map(gauge).join('')}</div>`;
}
/* ---- Conti in stile infografica: cifra di oggi + andamento dell'anno ---- */
function spark(vals,mc,tipo){
  const W=160,H=30,v=vals.slice(1), mn=Math.min(0,...v), mx=Math.max(0,...v), rg=(mx-mn)||1;
  const Y=x=>2+(H-4)*(1-(x-mn)/rg), X=i=>i*W/11, z=Y(0);
  let s='';
  if(tipo==='carta'){
    const bw=W/12-3;
    v.forEach((x,i)=>{const xx=i*W/12+1.5, y=Y(x), h=Math.max(1,z-y);
      s+=`<rect x="${xx}" y="${z-h}" width="${bw}" height="${h}" rx="1" class="${i+1<mc?'b-pass':i+1===mc?'b-ora':'b-fut'}"/>`});
  }else{
    const past=v.slice(0,mc), pts=v.map((x,i)=>`${X(i)},${Y(x)}`);
    if(mn<0) s+=`<line x1="0" x2="${W}" y1="${z}" y2="${z}" class="l-zero"/>`;
    s+=`<path d="M0,${z} L${past.map((x,i)=>`${X(i)},${Y(x)}`).join(' L')} L${X(mc-1)},${z} Z" class="a-pass"/>`;
    s+=`<polyline points="${pts.slice(0,mc).join(' ')}" class="l-pass"/>`;
    if(mc<12) s+=`<polyline points="${pts.slice(mc-1).join(' ')}" class="l-fut"/>`;
    s+=`<line x1="${X(mc-1)}" x2="${X(mc-1)}" y1="0" y2="${H}" class="l-ora"/>`;
    v.forEach((x,i)=>{if(x<-0.005)s+=`<line x1="${X(i)}" x2="${X(i)}" y1="${z}" y2="${Y(x)}" class="l-neg"/>`});
  }
  return `<svg class="spark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${s}</svg>`;
}
function contiInfo(selez){
  const {mc,reali,prev}=infoOggi(), R=reali[mc], P=prev[12], V=contiVisibili();
  const serie=f=>{const a=[null];for(let k=1;k<=12;k++)a.push(f(k<=mc?reali[k]:prev[k]));return a};
  return `<div class="info-conti" style="--n:${V.length}">`+V.map(c=>{
    let tit=c.nome, cifra=R[c.id], riga='', allarme='', vals=serie(r=>r[c.id]||0);
    if(c.tipo==='carta'){tit+=' · '+MESI3[mc-1];riga=`speso a ${MESI[mc-1]} · esce a ${MESI[mc%12]}`}
    else if(c.tipo==='cointestato'){const q=c.quota??1;tit=(c.id==='COINTESTATO'?'Cointestato':c.nome)+' · tua quota';cifra=R[c.id]*q;vals=serie(r=>(r[c.id]||0)*q);riga=`conto ${euro(R[c.id])} · 31/12 ${euro(P[c.id]*q)}`}
    else{
      if(c.id==='REVOLUT')tit='Revolut · accantonati';
      const carta=c.tipo==='conto'?S.conti.find(x=>x.tipo==='carta'&&x.addebito===c.id):null;
      if(carta){tit=(c.id==='CONTO'?'Unicredit':c.nome)+' · disponibile';cifra=R[c.id]-R[carta.id];riga=`sul conto ${euro(R[c.id])} − carte ${euro(R[carta.id])}`}
      else riga=`previsto al 31/12: ${euroH(P[c.id])}`;
      const neg=prev.slice(1).find(r=>r[c.id]<-0.005);
      if(neg) allarme=`⚠ a ${MESI[neg.mese-1]} va a ${euro(neg[c.id])}`;
      if(c.tipo==='deposito'&&!(S.impostazioni.saldiIniziali[S.anno]||{})[c.id]&&!S.movimenti.some(m=>annoDi(m.data)===S.anno&&(m.conto===c.id||m.verso===c.id))) riga='saldo iniziale da inserire';
    }
    return `<div class="ic ${selez===c.id?'sel':''}" style="--tape:${c.colore}" data-conto="${c.id}" title="${c.tipo==='cointestato'?'Movimenti nella pagina Conto cointestato':(selez===c.id?'Clicca per togliere il filtro':'Clicca per vedere solo i movimenti di questo conto')}">
      <div class="ic-testa"><span class="ic-ico">${ico(c.tipo)}</span><span class="ic-nome">${esc(tit)}</span></div>
      <div class="ic-cifra ${cifra<-0.005?'neg':''}">${euroH(cifra)}</div>
      ${spark(vals,mc,c.tipo)}<div class="ic-asse"><span>gen</span><span>dic</span></div>
      <div class="ic-riga ${allarme?'allarme':''}" title="${allarme||riga.replace(/<[^>]+>/g,'')}">${allarme||riga}</div></div>`;
  }).join('')+'</div>';
}
function contiCompatti(selez){
  const {mc,reali,prev}=infoOggi(), R=reali[mc], P=prev[12];
  return contiVisibili().map(c=>{
    let tit=c.nome, cifra=R[c.id], riga='', allarme='';
    if(c.tipo==='carta'){tit+=` · ${MESI3[mc-1]}`;riga=`esce dal conto a ${MESI[mc%12]}`}
    else if(c.tipo==='cointestato'){const q=c.quota??1;tit=(c.id==='COINTESTATO'?'Cointestato':c.nome)+' · tua quota';cifra=R[c.id]*q;riga=`saldo conto ${euro(R[c.id])}`}
    else{
      if(c.id==='REVOLUT')tit='Revolut · accantonati';
      const carta=c.tipo==='conto'?S.conti.find(x=>x.tipo==='carta'&&x.addebito===c.id):null;
      if(carta){tit=(c.id==='CONTO'?'Unicredit':c.nome)+' · disponibile';cifra=R[c.id]-R[carta.id];riga=`sul conto ${euro(R[c.id])}<br>carte da addebitare ${euro(R[carta.id])}`}
      else riga=`previsto al 31/12: ${euroH(P[c.id])}`;
      const neg=prev.slice(1).find(r=>r[c.id]<-0.005);
      if(neg) allarme=`<div class="cc-allarme" title="A ${MESI[neg.mese-1]} andrebbe a ${euro(neg[c.id])}${c.tipo==='salvadanaio'?': hai accantonato meno di quanto devi pagare':''}">⚠ a ${MESI[neg.mese-1]} va a ${euro(neg[c.id])}</div>`;
      if(c.tipo==='deposito'&&!(S.impostazioni.saldiIniziali[S.anno]||{})[c.id]&&!S.movimenti.some(m=>annoDi(m.data)===S.anno&&(m.conto===c.id||m.verso===c.id))) riga='saldo iniziale da inserire';
    }
    return `<div class="cc ${selez&&selez===c.id?'sel':''}" style="--tape:${c.colore}" data-conto="${c.id}" title="${c.tipo==='cointestato'?'Movimenti nella pagina Conto cointestato':'Clicca per vedere i movimenti di questo conto'}">
      <div class="cc-nome">${ico(c.tipo)}${esc(tit)}</div><div class="cc-cifra">${euroH(cifra)}</div><div class="cc-riga">${riga}</div>${allarme}</div>`;
  }).join('');
}