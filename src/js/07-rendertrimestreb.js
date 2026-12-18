function renderTrimestreB(){conScen(()=>{
  const a=S.anno, q=+UI.trim||1, o=new Date(), e0=v=>(v<-0.5?'− ':'')+'€ '+numIt(Math.abs(Math.round(v))).replace(/,00$/,'');
  const oggiK=o.getFullYear()===a?o.getMonth()+1:(o.getFullYear()>a?13:0);
  const stato=oggiK>q*3?['concluso','ok']:oggiK>=q*3-2?['in corso','corso']:['previsione','fut'];
  const nav=`<span class="spazio"></span><button class="btn chiaro piccolo" data-trim-vai="${q-1}" ${q<=1?'disabled':''}>‹ ${q>1?ROMANI[q-2]:''}</button><button class="btn chiaro piccolo" data-trim-vai="${q+1}" ${q>=4?'disabled':''}>${q<4?ROMANI[q]:''} ›</button>`;
  const scen=pvBase()==='prev'?'fatture previste comprese':'solo fatture incassate';
  const testa=`<div class="tq-testa"><h1>${ROMANI[q-1]} trimestre ${a}</h1><span class="tq-mesi">${MESI[q*3-3]} – ${MESI[q*3-1]}</span><span class="tq-stato ${stato[1]}">${stato[0]}</span><span class="tb-scen" title="Si cambia con il tasto in alto">${scen}</span>${nav}</div>`;
  const B=trimB(a,q);
  if(!B){$('#main').innerHTML=`<div class="tq tb">${testa}<div class="presto-box"><p>Nessun movimento in questo trimestre.</p></div></div>`;return}
  const chiuso=B.d.concluso;
  const P=trimB(a,q-1), media=[];{let aa=a,qq=q;for(let k=0;k<4;k++){qq--;if(qq<1){qq=4;aa--}const x=trimB(aa,qq);if(x&&x.d.concluso)media.push(x)}}
  const med=f=>{const v=media.map(f).filter(x=>x!=null);return v.length?v.reduce((s,x)=>s+x,0)/v.length:null};
  const N=q===4?{a:a+1,q:1}:{a,q:q+1}, mesiN=[N.q*3-2,N.q*3-1,N.q*3], nomeN=ROMANI[N.q-1]+' trim'+(N.a!==a?' '+N.a:''), nomeP=P?P.nome:ROMANI[(q+2)%4]+' trim';
  const mAb=m=>MESI[m-1].slice(0,3).toLowerCase(), mesiNtxt=`${mAb(mesiN[0])}–${mAb(mesiN[2])}`;
  // ---- sinistra: bilancio ----
  const righe=[['Incassato su Unicredit',x=>x.inc,1,'entrate da fatture e altro, sul conto','ent'],['Spese per l\'attività',x=>x.att,0,'pagate da Unicredit','att'],['Netto',x=>x.netto,1,'incassato − Revolut − attività: è lo stipendio del trim dopo','net'],
    ['Stipendio di questo trim',x=>x.stip,1,'il netto del trimestre prima','sti'],['Fisse',x=>x.fis,0,'','fis'],['Variabili',x=>x.vari,0,'','var'],['Risparmio del trimestre',x=>x.avanzo,1,'stipendio − fisse − variabili: resta su Unicredit','ris']];
  // giudizio: ▲ verde = meglio, ▼ rosso = peggio, = giallo = più o meno uguale (per le spese "meglio" vuol dire spendere meno)
  const giud=(v,ref,piu)=>{if(ref==null||v==null)return null;const dd=v-ref;if(Math.abs(dd)<Math.max(30,Math.abs(ref)*0.05))return 0;return (piu?dd>0:dd<0)?1:-1};
  const simb=g=>g==null?'<span class="tb-g nd">—</span>':g>0?'<span class="tb-g su" title="meglio del trimestre prima">▲</span>':g<0?'<span class="tb-g giu" title="peggio del trimestre prima">▼</span>':'<span class="tb-g ug" title="più o meno come il trimestre prima">=</span>';
  const dTxt=(v,ref,g)=>v==null||ref==null?'<span class="gr">—</span>':`<span class="${g>0?'ok':g<0?'no':'gi'}">${v-ref>=0?'+':'−'} ${e0(Math.abs(v-ref)).slice(2)}</span>`;
  const val=v=>v==null?'<span class="gr">—</span>':e0(v);
  const G=righe.map(([n,f,piu])=>giud(f(B),P?f(P):null,piu));
  const tab=`<div class="tb-tab tb-bil"><div class="r h"><span></span><span>${B.nome}</span><span>${P?nomeP:''}</span><span>${P?'differenza':''}</span><span></span></div>
    ${righe.map(([n,f,piu,sp,cc],i)=>{const v=f(B),vp=P?f(P):null;
      return `<div class="r c-${cc}${i===6?' tot':''}${i===2||i===3?' sep':''}"><span><i class="tb-sw"></i>${n}${sp?`<em>${sp}</em>`:''}</span><b class="q ${i===6&&v!=null&&v<0?'neg':''}">${val(v)}</b>${P?`<span>${val(vp)}</span>${dTxt(v,vp,G[i])}${simb(G[i])}`:'<span></span><span></span><span></span>'}</div>`}).join('')}</div>`;
  // pagella: voto sul risparmio, poi cosa è andato meglio e peggio
  const pr=B.avanzo!=null&&B.stip>0.5?B.avanzo/B.stip:null;
  const VT=pr==null?null:pr>=0.15?['ottimo','Ottimo']:pr>=0.05?['bene','Bene']:pr>=-0.05?['att','Occhio']:['male','Da rivedere'];
  const nomiR=['l\'incassato','le spese per l\'attività','il netto','lo stipendio','le fisse','le variabili','il risparmio'];
  const meglio=G.map((g,i)=>g>0&&i!==6&&i!==3?nomiR[i]:null).filter(Boolean), peggio=G.map((g,i)=>g<0&&i!==6&&i!==3?nomiR[i]:null).filter(Boolean);
  const elenco=l=>l.length>1?l.slice(0,-1).join(', ')+' e '+l[l.length-1]:l[0];
  const pagella=`<section class="tq-p tb-pag ${VT?VT[0]:''}"><div class="tb-pag-v">${VT?`<span class="pg-v ${VT[0]}">${VT[1]}</span>`:'<span class="pg-v nd">—</span>'}<small>${chiuso?'voto':'voto finora'}</small></div>
    <div class="tb-pag-t"><b>${pr==null?'Manca lo stipendio del trimestre prima: il voto non si può dare.':B.avanzo>=0?`Hai risparmiato il ${Math.round(pr*100)}% dello stipendio (${e0(B.avanzo)}).`:`Hai speso ${e0(-B.avanzo)} più dello stipendio (${Math.round(-pr*100)}%).`}</b>
      <span>${!P?'Il trimestre prima non è nell\'app: niente confronto.':`Rispetto al ${nomeP} <span class="ok">▲ meglio</span> ${meglio.length?elenco(meglio):'niente'} · <span class="no">▼ peggio</span> ${peggio.length?elenco(peggio):'niente'}.`}</span></div></section>`;
  // spese: sempre 8 righe. Con il trimestre prima: le 4 salite di più e le 4 scese di più
  const perC=X=>{const r={};X.d.mov.filter(x=>!x.giro&&daUni(x)&&['fisse','variabili'].includes(bollaMov(x))).forEach(x=>{r[x.cat]=(r[x.cat]||0)+x.eur});return r};
  const oC=perC(B), pC=P?perC(P):{}, tutte=[...new Set([...Object.keys(oC),...Object.keys(pC)])].map(k=>({k,v:oC[k]||0,vp:pC[k]||0})).map(x=>({...x,dd:x.v-x.vp}));
  const totSp=Object.values(oC).reduce((s,v)=>s+v,0);
  const rigaC=x=>x?`<div class="r" data-vedi-cat="${esc(x.k)}" title="Clicca per vedere i movimenti"><span><i style="background:${coloreCat(x.k)||'#ddd'}"></i>${esc(nomeCat(x.k))}</span><b class="q" style="--cc:${coloreCat(x.k)||'#eee'}">${e0(x.v)}</b>${P?`<span>${e0(x.vp)}</span>${dTxt(x.v,x.vp,giud(x.v,x.vp,0))}${simb(giud(x.v,x.vp,0))}`:`<span></span><span class="gr">${totSp>0.5?Math.round(x.v/totSp*100)+'%':''}</span><span></span>`}</div>`:'<div class="r vuota"><span>—</span><span></span><span></span><span></span><span></span></div>';
  const quattro=l=>[0,1,2,3].map(k=>rigaC(l[k])).join('');
  const salite=tutte.filter(x=>x.dd>=1).sort((x,y)=>y.dd-x.dd), scese=tutte.filter(x=>x.dd<=-1).sort((x,y)=>x.dd-y.dd);
  const camb=`<div class="tb-tab tb-camb tb-bil">${P?`<div class="r h"><span>salite di più</span><span>${B.nome}</span><span>${nomeP}</span><span>differenza</span><span></span></div>${quattro(salite)}
      <div class="r h sub"><span>scese di più</span><span></span><span></span><span></span><span></span></div>${quattro(scese)}`
    :`<div class="r h"><span>le più pesanti (il trimestre prima non è nell'app)</span><span>${B.nome}</span><span></span><span>sul totale</span><span></span></div>${quattro(tutte.filter(x=>x.v>0.5).sort((x,y)=>y.v-x.v))}<div class="r h sub"><span></span><span></span><span></span><span></span><span></span></div>${quattro(tutte.filter(x=>x.v>0.5).sort((x,y)=>y.v-x.v).slice(4))}`}</div>`;
  // ---- destra: cose da fare ----
  const acc=B.d.accant, spo=B.d.spostato, cop=B.d.coperto||0, accRes=acc-spo-cop;
  const voce=(st,tit,sub,cifra,cc)=>`<div class="tb-t ${st} c-${cc||''}"><span class="tb-c">${st==='fatto'?'✓':st==='no'?'!':''}</span><span><b>${tit}</b><small>${sub}</small></span><strong>${cifra}</strong></div>`;
  const vAcc=acc<0.5?voce('fatto','Accantonamento sul Revolut','nessuna entrata da accantonare','€ 0','acc')
    :!chiuso?(spo>=0.5?voce(accRes<0.5?'fatto':'','Accantonamento sul Revolut',`già spostati ${e0(spo)} su ${e0(acc)} dovuti finora`,e0(accRes<0.5?spo:accRes),'acc')
      :voce('','Accantonamento sul Revolut',`dovuti finora ${e0(acc)}: si spostano a inizio ${MESI[(q*3)%12].toLowerCase()}`,e0(acc),'acc'))
    :accRes<0.5?voce('fatto','Accantonamento sul Revolut',cop>0.5?`fatto: spostati ${e0(spo)}, coperti in altro modo ${e0(cop)}`:`fatto: spostati ${e0(spo)} su ${e0(acc)} dovuti`,e0(spo+cop),'acc')
    :voce('','Sposta l\'accantonamento sul Revolut',`dovuti ${e0(acc)}, già spostati ${e0(spo)}`,e0(accRes),'acc');
  const vAccC=accRes>=0.5?vAcc.replace('<div class="tb-t',`<div data-tb-acc="${Math.round(accRes*100)/100}" data-tb-per="${a}-${q}" title="Clicca per registrare il giroconto Unicredit → Revolut" class="tb-clic tb-t`).replace(/<\/strong><\/div>$/,'<em class="tb-az">registra →</em></strong></div>'):vAcc;
  const vRis=B.avanzo==null?voce('','Il risparmio del trimestre','manca lo stipendio del trimestre prima (Impostazioni → Dati di partenza)','—')
    :B.avanzo>=-0.5?voce('fatto',`Il risparmio del ${B.nome}${chiuso?'':' (finora)'}`,`stipendio ${e0(B.stip)} − spese ${e0(B.fis+B.vari)}: resta su Unicredit`,e0(B.avanzo),'ris')
    :voce('no',`Nel ${B.nome} hai speso più dello stipendio`,`stipendio ${e0(B.stip)} − spese ${e0(B.fis+B.vari)}`,e0(B.avanzo));
  const movN=S.movimenti.filter(x=>annoDi(x.data)===N.a&&mesiN.includes(meseDi(x.data))&&!x.giro);
  const fisN=movN.filter(x=>daUni(x)&&bollaMov(x)==='fisse').reduce((s,x)=>s+x.eur,0);
  const stipN=B.netto, vStip=stipN==null?voce('','Il tuo stipendio','manca il netto','—')
    :voce(chiuso?'fatto':'',`Il tuo stipendio da ${MESI[mesiN[0]-1].toLowerCase()}`,`netto del ${B.nome} ${e0(stipN)} ÷ 3${chiuso?'':' · cambia finché il trimestre non è chiuso'}`,e0(stipN/3)+'<small>/mese</small>','sti');
  // tetto variabili
  const tetQ=tettoVar(a,B.d.mesi), tetN=tettoVar(N.a,mesiN), tm=tettoMese(N.a,mesiN[0])??tettoMese(a,q*3);
  const varM=B.d.mesi.map(m=>({m,v:B.su((b,x)=>b==='variabili'&&!diCoppia(x),m),t:tettoMese(a,m)})); // senza le spese di coppia (DA DIVIDERE)
  const copN=tetN!=null?coppiaMedia(N.a)*3:0, fisNs=fisN>0.5?fisN:B.fis, restoN=stipN==null?null:stipN-fisNs-(tetN??0)-copN;
  const vTet=tm==null?voce('','Tetto alle variabili','non l\'hai ancora fissato: clicca qui per fissarlo','<em class="tb-az">fissa →</em>','var').replace('<div class="tb-t',`<div data-tb-tet="${N.a}-${N.q}" title="Clicca per fissare il tetto" class="tb-clic tb-t`)
    :`<div class="tb-t tet c-var tb-clic" data-tb-tet="${N.a}-${N.q}" title="Clicca per cambiare il tetto"><span class="tb-c">€</span><span><b>Tetto alle variabili: ${e0(tm)} al mese</b><small>nel ${B.nome} hai speso ${varM.map(x=>`${mAb(x.m)} <i class="${tettoCl(x.v,x.t)}">${e0(x.v)}</i>`).join(' · ')}</small>
      ${restoN==null?'':`<small>nel ${nomeN}: stipendio ${e0(stipN)} − fisse ${fisN>0.5?'':'≈ '}${e0(fisNs)} − tetto ${e0(tetN??0)}${copN>0.5?` − coppia ≈ ${e0(copN)}`:''} = <i class="${restoN<-0.5?'no':'ok'}">${restoN<-0.5?'mancano':'restano'} ${e0(Math.abs(restoN))}</i></small>`}</span><strong>${e0(varM.reduce((s,x)=>s+x.v,0))}<small> su ${tetQ==null?'—':e0(tetQ)}</small><em class="tb-az">cambia →</em></strong></div>`;
  // scadenze del trimestre dopo
  const scad=movN.filter(x=>['inarcassa','tasse stato'].includes(x.cat)).sort((x,y)=>x.data<y.data?-1:1);
  const totSc=scad.reduce((s,x)=>s+x.eur,0), rev=dispPeriodo(N.a,mesiN).rev, mancaR=totSc-rev;
  const scadenze=`<section class="tq-p tb-sca c-att"><h3>${ico('fiscali')} Tasse e Inarcassa nel ${nomeN}<small>sul Revolut ci saranno ${e0(rev)}</small></h3>
    ${scad.length?`<div class="tb-tab"><div class="r h"><span>quando</span><span>cosa</span><span>da pagare</span></div>${scad.map(x=>`<div class="r"><span>${dataIt(x.data).slice(0,5)}</span><span>${esc(nomeCat(x.cat))}${x.det?' · '+esc(x.det.toLowerCase()):''}${x.ok?' <em>pagato</em>':''}</span><b>${e0(x.eur)}</b></div>`).join('')}
      <div class="r tot"><span></span><span class="${mancaR>0.5?'no':'ok'}">${mancaR>0.5?`sul Revolut mancano ${e0(mancaR)}`:`il Revolut basta, avanzano ${e0(-mancaR)}`}</span><b>${e0(totSc)}</b></div></div>`:'<p class="gr">Nessuna scadenza segnata in questo trimestre.</p>'}</section>`;
  // il trimestre dopo mese per mese: stipendio, fisse, tetto variabili, tasse dal Revolut
  const fisM=m=>movN.filter(x=>daUni(x)&&meseDi(x.data)===m&&bollaMov(x)==='fisse').reduce((s,x)=>s+x.eur,0);
  const scM=m=>scad.filter(x=>meseDi(x.data)===m).reduce((s,x)=>s+x.eur,0);
  const colN=mesiN.map(m=>{const f=fisM(m),st=f<0.5;return {m,sti:stipN==null?null:stipN/3,fis:st?B.fis/3:f,stima:st,tet:tettoMese(N.a,m),tas:scM(m)}});
  colN.forEach(c=>{c.cop=c.tet!=null?copN/3:0;c.resta=c.sti==null?null:c.sti-c.fis-(c.tet||0)-c.cop});
  const totC=k=>colN.reduce((s,c)=>s+(c[k]||0),0);
  const rigaN=(n,k,cc,segno,nota)=>`<div class="r c-${cc}"><span><i class="tb-sw"></i>${n}${nota?`<em>${nota}</em>`:''}</span>${colN.map(c=>`<span>${c[k]==null?'—':(segno||'')+(k==='fis'&&c.stima?'≈ ':'')+e0(c[k])}</span>`).join('')}<b class="q">${(segno||'')+e0(totC(k))}</b></div>`;
  const prossimo=`<section class="tq-p tb-pro"><h3>${ico('calendario')} Il ${nomeN} mese per mese<small>${stipN==null?'manca lo stipendio':chiuso?'con lo stipendio nuovo':'stipendio con i numeri di oggi'}</small></h3>
    <div class="tb-tab tb-mm"><div class="r h"><span></span>${mesiN.map(m=>`<span>${MESI[m-1]}</span>`).join('')}<span>trimestre</span></div>
      ${rigaN('Stipendio','sti','sti','','il netto del '+B.nome+' ÷ 3')}
      ${rigaN('Fisse','fis','fis','− ',colN.some(c=>c.stima)?'≈ stimate come nel '+B.nome:'già segnate')}
      ${rigaN('Tetto variabili','tet','var','− ',colN.some(c=>c.tet!=null)?'quello che ti concedi':'nessun tetto impostato')}
      ${copN>0.5?rigaN('Spese di coppia','cop','var','− ','≈ media, fuori dal tetto').replace(/<span>− /g,'<span>− ≈ ').replace('<b class="q">− ','<b class="q">− ≈ '):''}
      <div class="r tot"><span>Resta</span>${colN.map(c=>`<span class="${c.resta!=null&&c.resta<-0.5?'no':'ok'}">${c.resta==null?'—':e0(c.resta)}</span>`).join('')}<b class="q ${totC('resta')<-0.5?'neg':''}">${e0(totC('resta'))}</b></div>
      <div class="r c-att tas"><span><i class="tb-sw"></i>Tasse e Inarcassa<em>dal Revolut, non dallo stipendio</em></span>${colN.map(c=>`<span>${c.tas>0.5?e0(c.tas):'—'}</span>`).join('')}<b class="q">${scad.length?e0(totC('tas')):'—'}</b></div>
      ${scad.length?`<div class="r rev"><span>${scad.map(x=>`${dataIt(x.data).slice(0,5)} ${esc(nomeCat(x.cat))}${x.det?' · '+esc(x.det.toLowerCase().replace(nomeCat(x.cat).toLowerCase(),'').trim()):''} ${e0(x.eur)}${x.ok?' ✓':''}`).join(' · ')}</span><span class="${mancaR>0.5?'no':'ok'}">${mancaR>0.5?`sul Revolut ci saranno ${e0(rev)}: mancano ${e0(mancaR)}`:`sul Revolut ci saranno ${e0(rev)}: bastano`}</span></div>`:`<div class="r rev"><span>Non sono previste tasse né Inarcassa nel ${nomeN}.</span><span class="ok">sul Revolut ci saranno ${e0(rev)}</span></div>`}
    </div></section>`;
  const titDx=chiuso?`Cosa fare adesso<small>per chiudere il ${B.nome} e partire col ${nomeN}</small>`:`Cosa fare a fine trimestre<small>con i numeri di oggi</small>`;
  $('#main').innerHTML=`<div class="tq tb">${testa}
    <div class="tb-due">
      <div class="tb-meta"><div class="tq-meta-t"><span class="n">1</span>Il bilancio del ${B.nome}<small>${P?`▲ meglio · = uguale · ▼ peggio del ${nomeP}`:'il trimestre prima non è nell\'app'}</small></div>
        ${pagella}
        <section class="tq-p">${tab}</section>
        <section class="tq-p"><h3>${ico('variabili')} ${P?'Le spese che sono cambiate':'Le spese più pesanti'}<small>clic per i movimenti</small></h3>${camb}</section></div>
      <div class="tb-meta dx"><div class="tq-meta-t"><span class="n">2</span>${titDx}</div>
        <div class="tb-todo">${vAccC}${vRis}${vStip}${vTet}</div>
        ${prossimo}</div>
    </div></div>`;
  pareggiaTrim();
})}

/* ---- Calendario (13/11): il mese giorno per giorno + cosa ti aspetta da oggi ---- */
function calEventi(da,a){ // tutte le voci tra due date (iso), comprese le fatture attese e gli accantonamenti di fine trimestre
  const L=[];
  S.movimenti.filter(x=>x.data>=da&&x.data<=a).forEach(x=>{
    const tas=['inarcassa','tasse stato'].includes(x.cat), ent=x.eur<0&&!x.giro, accG=x.giro&&(S.conti.find(c=>c.id===x.verso)||{}).tipo==='salvadanaio';
    if(x.giro&&!accG) return;
    L.push({tipo:tas?'tas':accG?'accG':ent?'ent':'spe',data:x.data,m:x,ok:!!x.ok,eur:Math.abs(x.eur),det:x.det||nomeCat(x.cat),col:accG?'#ded7c9':coloreCat(x.cat)||'#ddd',
      sub:(accG?'giroconto → '+nomeConto(x.verso):nomeCat(x.cat))+' · '+nomeConto(x.conto)});
  });
  // accantonamento: si sposta a inizio del mese dopo la fine del trimestre
  const y0=+da.slice(0,4),y1=+a.slice(0,4);
  for(let y=y0-1;y<=y1;y++)for(let q=1;q<=4;q++){
    const d=q===4?`${y+1}-01-01`:`${y}-${String(q*3+1).padStart(2,'0')}-01`; if(d<da||d>a) continue;
    const T=datiTrim(y,q); if(!T||T.accant<0.5) continue;
    const res=T.accant-T.spostato-(T.coperto||0);
    L.push({tipo:'acc',data:d,ok:res<0.5,eur:res<0.5?T.spostato:res,a:y,q,det:`Accantonamento ${ROMANI[q-1]} trim${y!==+d.slice(0,4)?' '+y:''}`,col:'#ded7c9',
      sub:res<0.5?`fatto: spostati ${euro(T.spostato)} sul Revolut${T.coperto>0.5?', coperti in altro modo '+euro(T.coperto):''}`:`dovuti ${euro(T.accant)}${T.spostato>0.5?', già spostati '+euro(T.spostato):''}: Unicredit → Revolut`});
  }
  const ord={tas:0,acc:1,accG:1,ent:2,spe:3};
  return L.sort((x,y)=>x.data<y.data?-1:x.data>y.data?1:(ord[x.tipo]-ord[y.tipo])||(y.eur-x.eur));
}