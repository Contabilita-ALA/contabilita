function renderPrevisione(){
  const a=S.anno, vaX=pvVaX(a+1), D=datiPrevisione(a,vaX), N=D.N;
  const vista=`<div class="an-filt" title="Come vedere la previsione">${[['tabella','Tabella'],['riquadri','Riquadri']].map(([k,n])=>`<button data-pv-vista="${k}" class="${(UI.prevVista||'tabella')===k?'on':''}">${n}</button>`).join('')}</div>`;
  if((UI.prevVista||'tabella')==='tabella') return renderPrevisioneTab(D,vista);
  const n0=v=>numIt(Math.round(v)).replace(/,00$/,''), pc=v=>Math.round(v*100)+'%';
  const kpi=(cls,ic,tit,val,sub,dl)=>`<div class="tq-k ${cls}"><div class="tq-k-t"><span>${ico(ic)}${tit}</span>${dl||''}</div><div class="tq-k-v">${val}</div><div class="tq-k-s">${sub}</div></div>`;
  const revFine=D.acc26+D.acc-D.tFis-D.tAtt;
  const kpis=kpi('k-vol','entrate',`Entrate ${N}`,euro(D.lordo),D.lordo>0.5?'le tue ipotesi, mese per mese':'ancora nessuna: aggiungile nella Tabella')
    +kpi('k-net','netto','Netto previsto',euro(D.netto),`entrate − ${pc(D.perc)} di accantonamento`,`<span class="tq-d neutro">${euro(D.netto/12)} al mese</span>`)
    +kpi('k-s','variabili','Spese di tutti i giorni',euro(D.giorni),`fisse e variabili · ${euro(D.giorni/12)} al mese`)
    +kpi('k-r '+(revFine<-0.5?'neg':''),'salvadanaio',`Revolut a fine ${N}`,(revFine<-0.5?'−\u00a0':'')+euro(Math.abs(revFine)),`<span title="${esc(revPartenzaTesto(D.R0,a))}">${D.R0.reale?'Revolut a fine '+a:'accantonato '+a} ${n0(D.acc26)}</span> + accant. ${N} ${n0(D.acc)} − tasse ${n0(D.tFis)} − attività ${n0(D.tAtt)}`);
  const M=[1,2,3,4,5,6,7,8,9,10,11,12], tot=m=>D.fisse[m]+D.vari[m]+D.att[m]+D.fis[m];
  const c=(v,cls)=>`<span class="n ${cls||''} ${Math.abs(v)<0.5?'z':''}">${Math.abs(v)<0.5?'–':n0(v)}</span>`;
  const sT=v=>v.slice(1).reduce((s,x)=>s+x,0);
  // Paolo 20/12: tabella più compatta con a destra la barra di ogni mese (fisse, variabili, attività, fisco) in scala sul mese più caro
  const mxT=Math.max(1,...M.map(tot)), bar=m=>`<span class="pv-bar" title="${esc(`${MESI[m-1]}: fisse ${euro(D.fisse[m])}, variabili ${euro(D.vari[m])}, attività ${euro(D.att[m])}, Inarcassa e F24 ${euro(D.fis[m])}`)}">${[['fi',D.fisse[m]],['va',D.vari[m]],['at',D.att[m]],['fs',D.fis[m]]].map(([k,v])=>v>0.5?`<i class="${k}" style="width:${(v/mxT*100).toFixed(2)}%"></i>`:'').join('')}</span>`;
  const tab=`<div class="pv-tab"><div class="r hh"><span>${N}</span><span class="n"><i class="pv-lg fi"></i>fisse</span><span class="n"><i class="pv-lg va"></i>variabili</span><span class="n"><i class="pv-lg at"></i>attività</span><span class="n" title="Inarcassa e F24"><i class="pv-lg fs"></i>fisco</span><span class="n">totale</span><span></span></div>
    ${M.map(m=>`<div class="r ${[3,6,9].includes(m)?'trim':''}"><span>${MESI[m-1]}</span>${c(D.fisse[m])}${c(D.vari[m])}${c(D.att[m])}${c(D.fis[m],'fis')}${c(tot(m),'t')}${bar(m)}</div>`).join('')}
    <div class="r tt"><span>Totale</span>${c(sT(D.fisse))}${c(sT(D.vari))}${c(sT(D.att))}${c(sT(D.fis),'fis')}${c(M.reduce((s,m)=>s+tot(m),0),'t')}<span></span></div></div>`;
  const NOMI={inaI:'Inarcassa rata I',inaII:'Inarcassa rata II',cong:'Conguaglio Inarcassa '+(N-1),congR1:'Conguaglio '+(N-2)+' rata 1',congR2:'Conguaglio '+(N-2)+' rata 2',congR3:'Conguaglio '+(N-2)+' rata 3',f24g:'F24 saldo + 1° acconto',f24n:'F24 2° acconto'};
  const pag=D.pag.slice().sort((x,y)=>x.data<y.data?-1:1).map(x=>`<div class="r"><span class="d">${dataIt(x.data).slice(0,5)}</span><span><i class="pv-q" style="--c:${x.cat==='inarcassa'?FIS_COL.sogg:FIS_COL.imposta}"></i>${NOMI[x.k]}</span><span class="n">${euro(x.eur)}</span></div>`).join('');
  const COME={rip:['↻','ripetuta','Movimenti segnati "si ripete ogni anno"'],stima:['≈','come il '+a,'Nessun movimento segnato ↻: stessi importi del '+a+' mese per mese'],fatt:['∝','sul fatturato','Spesa del '+a+' in proporzione al volume d\'affari previsto'],media:['ø','media '+a,'Media mensile del '+a]};
  const sM=v=>M.reduce((s,m)=>s+(v[m]||0),0), totG={};
  D.L.forEach(x=>{const k=(S.categorie.find(c=>c.id===x.id)||{}).gruppo;totG[k]=(totG[k]||0)+x.tot});
  const GR=S.gruppi.filter(g=>g.tipo!=='entrata'&&totG[g.id]>0.5).sort((x,y)=>totG[y.id]-totG[x.id]), tG=GR.reduce((s,g)=>s+totG[g.id],0), mx=Math.max(1,...GR.map(g=>totG[g.id]));
  const n0g=v=>numIt(Math.round(v)).replace(/,00$/,'');
  const barra=`<div class="pv-stk">${GR.map(g=>`<i style="width:${(totG[g.id]/tG*100).toFixed(2)}%;background:${g.colore||'#e2dccd'}" title="${esc(g.nome)} ${Math.round(totG[g.id]/tG*100)}%"></i>`).join('')}</div>`;
  // Paolo 11/11 sera: una sola tabella allineata (gruppi, voci, Inarcassa e F24), niente buchi
  const tAll=tG+D.tFis, pcT=v=>tAll>0.5?Math.round(v/tAll*100)+'%':'';
  const rg=(cls,nome,v,o={})=>`<div class="pd-r ${cls}"${o.at||''}${o.st?` style="${o.st}"`:''}><span class="pd-n">${nome}</span><span class="pd-b">${o.bar!=null?`<i style="width:${Math.max(1,o.bar*100).toFixed(1)}%;background:${o.bc}"></i>`:''}</span><span class="pd-p">${o.p||''}</span><span class="pd-t">${euro(v)}</span><span class="pd-m">${o.m===false?'':euro(v/12)}</span></div>`;
  const tAtt=totG.attivita||0, tFA=D.tFis+tAtt, GRv=GR.filter(g=>g.id!=='attivita');
  const mxR=Math.max(1,...GRv.map(g=>totG[g.id]),tFA);
  let voci=`<div class="pd-r pd-h"><span class="pd-n"></span><span class="pd-b"></span><span class="pd-p">%</span><span class="pd-t">in tutto</span><span class="pd-m">al mese</span></div>`;
  GRv.forEach(g=>{const col=g.colore||'#e2dccd',cs=D.L.filter(x=>(S.categorie.find(c=>c.id===x.id)||{}).gruppo===g.id&&x.tot>0.5).sort((x,y)=>y.tot-x.tot);
    voci+=rg('pd-g',esc(g.nome),totG[g.id],{p:pcT(totG[g.id]),bar:totG[g.id]/mxR,bc:col,st:`--gc:color-mix(in srgb,${col} 40%,#fff)`,at:` data-pv-vai="${g.id}" title="Apri il gruppo nella tabella"`});
    if(!(cs.length===1&&nomeCat(cs[0].id).toLowerCase()===g.nome.toLowerCase()))cs.forEach(x=>voci+=rg('pd-c',`<i class="pd-dot" style="background:${coloreCat(x.id)||col}"></i>${esc(nomeCat(x.id))}`,x.tot))});
  const colF='#f7d58a';
  voci+=rg('pd-g pd-fis','Spese per attività, Inarcassa e F24',tFA,{p:pcT(tFA),bar:tFA/mxR,bc:colF,st:`--gc:color-mix(in srgb,${colF} 45%,#fff)`,at:` data-pag="fiscale" title="Calcolati sul fatturato ${a} ${pvBase()==='prev'?'previsto':'incassato'} · apri il Riepilogo fiscale"`});
  D.L.filter(x=>(S.categorie.find(c=>c.id===x.id)||{}).gruppo==='attivita'&&x.tot>0.5).sort((x,y)=>y.tot-x.tot).forEach(x=>voci+=rg('pd-c',`<i class="pd-dot" style="background:${coloreCat(x.id)||colF}"></i>${esc(nomeCat(x.id))}`,x.tot));
  D.pag.slice().sort((x,y)=>x.data<y.data?-1:1).forEach(x=>voci+=rg('pd-c',`<span class="pd-d">${dataIt(x.data).slice(0,5)}</span>${NOMI[x.k]}`,x.eur,{m:false}));
  voci+=`<div class="pd-tot"><span class="pd-n">Totale spese <small>senza Inarcassa e F24</small></span><span></span><span></span><span class="pd-t">${euro(tG)}</span><span class="pd-m">${euro(tG/12)}</span></div>`
    +`<div class="pd-tot pd-tot2"><span class="pd-n">Con Inarcassa e F24</span><span></span><span></span><span class="pd-t">${euro(tAll)}</span><span class="pd-m">${euro(tAll/12)}</span></div>`;
  $('#main').innerHTML=`<div class="tq pv pv2">
    <div class="tq-testa"><h1 title="Si aggiorna da sola con i movimenti del ${a}">Previsione ${N}</h1>${pillPerc('prev',S.impostazioni.accantonamento[N]??S.impostazioni.accantonamento[a]??0.25,true)}
      ${pvSwitch(D)}<span class="spazio"></span>${vista}</div>
    <div class="tq-kpi">${kpis}</div>
    <div class="pv-g">
      <section class="tq-p"><h3>${ico('calendario')} Le uscite del ${N} mese per mese</h3>${tab}</section>
      <div class="pv-dx pd">
        <section class="tq-p pd-p0"><h3>${ico('variabili')} Dove vanno i soldi del ${N}</h3><div class="pd-l">${voci}</div></section>
      </div>
    </div></div>`;
}
const PV_SIMB={rip:['↻','si ripete ogni anno'],stima:['≈','come nel 2026'],ent:['∝','in proporzione al volume d\'affari'],fatt:['∝','in proporzione al volume d\'affari'],media:['ø','media mensile'],fis:['€','calcolato dai dati fiscali'],nuova:['✎','aggiunta da te']};
const pvMeseSel=(m,lab)=>`<select class="pv-mese" title="Sposta in un altro mese">${MESI.map((n,k)=>`<option value="${k+1}" ${k+1===m?'selected':''}>${n.slice(0,3).toLowerCase()}</option>`).join('')}</select>`;
const pvSimb=(k,a)=>k!=='rip'?'<span class="pv-sb vuoto"></span>':`<span class="pv-sb ${k}" title="${esc(PV_SIMB[k][1].replace('2026',a))}">${PV_SIMB[k][0]}</span>`;
function pvRighe(a,D,c,cat,m){
  const N=a+1, mm=MESI[m-1].toLowerCase(), fis=!!D.fisCat[cat], ent=D.ent.some(x=>x.id===cat);
  const sel=f=>S.movimenti.filter(x=>annoDi(x.data)===a&&!x.giro&&!x.fat&&x.cat===cat&&!fuoriBud(x)&&f(x)).sort((p,q)=>p.data<q.data?-1:1);
  const fisAuto=x=>x.auto||/F24|INARCASSA|ACCONTO|SALDO|CONGUAGLIO|RATA/i.test(x.det||'');
  const rip=sel(x=>x.rip&&meseDi(x.data)===m&&!(fis&&fisAuto(x))).map(x=>({id:x.id,data:x.data,det:x.det,st:ent?-x.eur:x.eur,sub:`dai Movimenti ${a}`,s:'rip'}));
  let L=[], fonte=[], sp=[];
  if(fis){L=D.pag.filter(x=>x.cat===cat&&meseDi(x.data)===m).map(x=>({id:x.k,data:x.data,det:x.det,st:x.eur,sub:`sul fatturato ${a} ${pvBase()==='prev'?'previsto':'incassato'}`,s:'fis'}));sp.push(`Inarcassa e tasse calcolate sul fatturato ${a} ${pvBase()==='prev'?'previsto':'incassato'} (${euro(D.va26)}).`)}
  L=L.concat(rip);if(rip.length)sp.push(`↻ = segnate "si ripete ogni anno" in Movimenti.`);
  if(ent)sp.push(rip.length?'Aggiungi qui sotto le altre entrate che ti aspetti.':`Nessuna entrata ↻ a ${mm}: aggiungi qui sotto quelle che ti aspetti.`);
  else if(!fis&&c.come==='stima'){const al=sel(x=>!x.rip&&meseDi(x.data)===m).map(x=>({id:x.id,data:x.data,det:x.det,st:x.eur,sub:`dai Movimenti ${a}`,s:'stima'}));L=L.concat(al);if(al.length)sp.push(`Nessuna spesa della voce è segnata ↻: riprendo quelle di ${mm} ${a}.`)}
  else if(!fis&&c.come==='media'){fonte=sel(x=>!x.rip);const tot=fonte.reduce((s,x)=>s+x.eur,0);if(tot>0.005){L.push({id:'base',data:null,det:`Media ${a}`,st:c.media,sub:'',s:'media'});sp.push(`Le altre spese del ${a} diventano una media mensile: le trovi qui sotto.`)}}
  const tutte=S.movimenti.filter(x=>annoDi(x.data)===a&&!x.giro&&x.cat===cat&&!fuoriBud(x)&&meseDi(x.data)===m&&(ent||!x.fat)).sort((p,q)=>p.data<q.data?-1:1);
  return {L,fonte,tutte,spiega:sp.join(' ')};
}
function apriPopPrev(cat,m){
  const a=S.anno, N=a+1, vaX=pvVaX(N), D=datiPrevisione(a,vaX);
  const c=cat.startsWith('__coi:')?pvCoiVoce(D,cat):D.L.find(x=>x.id===cat)||D.ent.find(x=>x.id===cat)||D.fisCat[cat]; if(!c) return;
  const ent=D.ent.includes(c), fis=!!D.fisCat[cat], come=fis?'fis':ent?'ent':c.come, mm=MESI[m-1].toLowerCase();
  const seg=ent?-1:1, k=ent?D.scala:1, C=(((S.previsione||{})[N]||{})[cat])||{}, RV=C['r'+m]||{}, XS=C['x'+m]||[];
  const {L,fonte,tutte,spiega}=pvRighe(a,D,c,cat,m);
  const rigaE=x=>{const v=RV[x.id]!=null?RV[x.id]:x.st;return `<div class="ap-r pv-r ${RV[x.id]===0?'pv-tolta':''}" data-det="${esc((x.det||'').trim().toUpperCase())}"><span class="ap-d">${x.data&&x.s!=='fis'?pvMeseSel(m):`<span class="pv-mfix">${MESI[m-1].slice(0,3).toLowerCase()}</span>`}</span>${pvSimb(x.s,a)}<span class="ap-t">${esc(x.det||'')}${x.sub?`<small>${x.sub}</small>`:''}</span><span class="pv-xa"><button type="button" class="pv-tm1" data-pv-tm ${x.s==='fis'?'hidden':''} title="Metti il totale di questo mese in tutti i mesi del ${N}">↦ tutti i mesi</button><button type="button" class="pv-xv" data-pv-via title="Togli questa spesa">✕</button><input class="pv-ri ${RV[x.id]!=null?'ov':''}" data-pv-riga="${esc(String(x.id))}" data-st="${x.st}" data-or="${numIt(v)}" value="${numIt(v)}" inputmode="decimal" title="Importo previsto nel ${N}"></span></div>`};
  const rigaX=(x={det:'',eur:''})=>`<div class="ap-r pv-r pv-x"><span class="ap-d">${pvMeseSel(m)}</span>${pvSimb('nuova',a)}<span class="ap-t"><input class="pv-xd" placeholder="descrizione" value="${esc(x.det||'')}"></span><span class="pv-xa">${ent?'':`<button type="button" class="pv-tm1" data-pv-tm title="Metti il totale di questo mese in tutti i mesi del ${N}">↦ tutti i mesi</button><button type="button" class="pv-xv" data-pv-xvia title="Togli questa spesa">✕</button>`}${ent?`<input class="pv-xf" value="${x.prest!=null&&x.prest!==''?numIt(x.prest):''}" placeholder="fattura" inputmode="decimal" title="Importo della fattura (prestazione): il lordo si calcola da solo, + bollo 2 € e + 4%"><span class="pv-fa">→</span>`:''}<input class="pv-ri pv-xe" data-or="${x.eur===''?'':numIt(x.eur)}" value="${x.eur===''?'':numIt(x.eur)}" placeholder="${ent?'lordo':'0,00'}" inputmode="decimal"${ent?' title="Lordo incassato: si calcola dalla fattura, ma lo puoi anche scrivere"':''}>${ent?`<button type="button" class="pv-tm1" data-pv-tm title="Metti il totale di questo mese in tutti i mesi del ${N}">↦ tutti i mesi</button><button type="button" class="pv-xv" data-pv-xvia title="Togli questa entrata">✕</button>`:''}</span></div>`;
  const totale=L.reduce((s,x)=>s+(RV[x.id]!=null?RV[x.id]:x.st),0)+XS.reduce((s,x)=>s+(+x.eur||0),0);
  $('#modale').innerHTML=`<div class="velo" data-act="chiudi-velo"><div class="finestra ap-fin pvf${ent?' pv-fin-ent':''}" role="dialog" aria-modal="true"><button type="button" class="fin-x" data-act="chiudi" title="Chiudi" aria-label="Chiudi">✕</button>
    <h3><i class="pvf-dot" style="background:${coloreCat(cat)||'var(--grigio-chiaro)'}"></i>${esc(c.nome||nomeCat(cat))} <span class="ap-per">${mm} ${N}</span></h3>
    <p class="ap-nota pvf-nota">${spiega} Ogni importo si può cambiare.</p>
    <div class="pvf-hh"><span>mese</span><span>${ent?'entrata':'spesa'}</span><span>importo ${N}</span></div>
    <div class="ap-lista" id="pv-righe">${L.map(rigaE).join('')}${XS.map(rigaX).join('')}${!L.length&&!XS.length?'<p class="pv-vuoto" style="padding:8px 4px;color:var(--grigio)">'+(ent?'Nessuna entrata prevista: aggiungila qui sotto.':'Nessuna spesa prevista: aggiungila qui sotto.')+'</p>':''}</div>
    <button type="button" class="btn chiaro piccolo pv-add" data-pv-add>${ent?'+ Aggiungi un\'entrata':'+ Aggiungi una spesa'}</button>
    ${tutte.length?`<details class="pv-fonte" ${UI.pvFonteAperta?'open':''}><summary>${ent?'Entrate':'Spese'} di ${mm} ${a} · <b>${euro(tutte.reduce((s,x)=>s+seg*x.eur,0))}</b> in tutto <small>(${tutte.length})</small></summary><div class="pv-fl">${tutte.map(x=>`<div class="ap-r pv-fr"><span class="ap-d">${dataIt(x.data).slice(0,5)}</span><span class="ap-t">${esc(x.det||'')}${x.rip?' <span class="pv-sb rip" title="si ripete ogni anno">↻</span>':''}</span><b>${euro(seg*x.eur)}</b><button type="button" class="pv-tm1" data-pv-prendi data-det="${esc((x.det||'').trim().toUpperCase())}" data-eur="${Math.round(seg*x.eur*100)/100}" title="Aggiungi questa spesa a ${mm} ${N}">+ ${mm.slice(0,3)}</button></div>`).join('')}</div></details>`:''}
    <div class="ap-tot"><span>Totale</span><b id="pv-tot" data-or="${Math.round(totale*100)/100}">${euro(totale)}</b></div>
    <div class="azioni">${c.ov[m]?`<button class="btn chiaro" data-pv-stima="${esc(cat)}" data-m="${m}" style="margin-right:auto">↺ torna alla stima</button>`:''}<button class="btn chiaro" data-act="chiudi">Chiudi</button><button class="btn" data-pv-salva="${esc(cat)}" data-m="${m}">Salva</button></div>
  </div></div>`;
  window._pvRigaX=rigaX;
  setTimeout(()=>{const i=$('.pv-ri');if(i){i.focus();i.select()}},20);
}
// Paolo 20/12 sera: le spese del cointestato nella Previsione, voce per voce (come nella pagina Conto cointestato) e mese per mese
// come il 2026, solo la tua metà; ogni voce si cambia come le spese generiche (S.previsione[N]['__coi:VOCE'] = {mese: importo}).
function pvCoiVoci(D){
  const a=D.a, N=D.N, M=[1,2,3,4,5,6,7,8,9,10,11,12], coi=S.conti.find(c=>c.tipo==='cointestato');
  if(!coi)return [];
  const q=coi.quota??1, P=(S.previsione||{})[N]||{}, V={};
  (S.cointestato||[]).filter(c=>annoDi(c.data)===a&&+c.add).forEach(c=>{const k=(c.cat||c.ogg||'ALTRO').trim().toUpperCase();(V[k]=V[k]||Array(13).fill(0))[meseDi(c.data)]+=(+c.add)*q});
  Object.keys(P).filter(k=>k.startsWith('__coi:')).forEach(k=>{const n=k.slice(6);V[n]=V[n]||Array(13).fill(0)});
  return Object.keys(V).sort((x,y)=>V[y].reduce((s,v)=>s+v,0)-V[x].reduce((s,v)=>s+v,0)).map(n=>{
    const id='__coi:'+n, O=P[id]||{}, stima=V[n].slice(), mesi=stima.slice(), ov=Array(13).fill(false);
    M.forEach(m=>{if(O[m]!=null){mesi[m]=+O[m];ov[m]=true}});
    return {id,nome:n.charAt(0)+n.slice(1).toLowerCase(),coi:true,stima,mesi,ov,tot:M.reduce((s,m)=>s+mesi[m],0)}});
}
function pvCoiVoce(D,id){return pvCoiVoci(D).find(x=>x.id===id)}
function apriPopMesi(cat){
  const a=S.anno, N=a+1, D=datiPrevisione(a,pvVaX(N));
  const c=cat.startsWith('__coi:')?pvCoiVoce(D,cat):D.L.find(x=>x.id===cat)||D.ent.find(x=>x.id===cat)||D.fisCat[cat]; if(!c) return;
  const M=[1,2,3,4,5,6,7,8,9,10,11,12], r2=v=>Math.round(v*100)/100;
  $('#modale').innerHTML=`<div class="velo" data-act="chiudi-velo"><div class="finestra ap-fin pm-fin pvf" role="dialog" aria-modal="true"><button type="button" class="fin-x" data-act="chiudi" title="Chiudi" aria-label="Chiudi">✕</button>
    <h3><i class="pvf-dot" style="background:${coloreCat(cat)||'var(--grigio-chiaro)'}"></i>${esc(c.nome||nomeCat(cat))} <span class="ap-per">tutti i mesi del ${N}</span></h3>
    <div class="pm-ug"><label for="pm-ug">Uguale ogni mese</label><input id="pm-ug" class="pv-ri" placeholder="es. 250" inputmode="decimal"><button type="button" class="btn chiaro piccolo" data-pm-tutti>Metti in tutti i mesi</button></div>
    <div class="pm-g">${M.map(m=>`<label class="pm-m"><span>${MESI[m-1]}</span><input class="pv-ri pm-v ${c.ov[m]?'ov':''}" data-m="${m}" data-st="${r2(c.stima[m])}" data-or="${r2(c.mesi[m])}" value="${numIt(r2(c.mesi[m]))}" inputmode="decimal" title="Stima: ${euro(c.stima[m])}"></label>`).join('')}</div>
    <p class="ap-nota pvf-nota pvf-nota2">${c.coi?`Stima: le uscite del cointestato per questa voce nello stesso mese del ${a}, la tua metà.`:'Se cambi un mese, nella sua schedina trovi la differenza come "importo del mese" o nella media.'}</p>
    <div class="ap-tot"><span>Totale ${N}<small class="pv-st"> · stima ${euro(c.stima.slice(1).reduce((s,v)=>s+v,0))}</small></span><b id="pm-tot">${euro(c.tot)}</b></div>
    <div class="azioni">${c.ov.some(Boolean)?`<button class="btn chiaro" data-pm-stima="${esc(cat)}" style="margin-right:auto">↺ tutto alla stima</button>`:''}<button class="btn chiaro" data-act="chiudi">Chiudi</button><button class="btn" data-pm-salva="${esc(cat)}">Salva</button></div>
  </div></div>`;
  setTimeout(()=>{const i=$('#pm-ug');if(i)i.focus()},20);
}
function pmSomma(){let s=0;document.querySelectorAll('.pm-v').forEach(i=>{const x=parseNum(i.value);if(!isNaN(x))s+=x;i.classList.toggle('ov',!isNaN(x)&&Math.abs(x-(+i.dataset.st))>0.004)});const t=$('#pm-tot');if(t)t.textContent=euro(s);return s}
function pvScriviMese(C,k,Lk,mod){const r2=v=>Math.round(v*100)/100,rv={},xs=(mod.xs||[]).map(x=>Object.assign({det:x.det,eur:r2(x.eur)},x.prest!=null?{prest:x.prest}:{}));
  Lk.forEach(r=>{const v=r.id==='base'?(mod.base!=null?mod.base:r.st):(mod.keep?r.st:0);if(Math.abs(v-r.st)>0.004)rv[r.id]=r2(v)});
  const tot=Lk.reduce((s,r)=>s+(rv[r.id]!=null?rv[r.id]:r.st),0)+xs.reduce((s,x)=>s+x.eur,0);
  if(!Object.keys(rv).length&&!xs.length){delete C[k];delete C['r'+k];delete C['x'+k];return}
  C[k]=r2(tot);if(Object.keys(rv).length)C['r'+k]=rv;else delete C['r'+k];if(xs.length)C['x'+k]=xs;else delete C['x'+k]}
function pvModMese(Lk,v){const b=Lk.find(r=>r.id==='base'),altri=Lk.filter(r=>r.id!=='base').reduce((s,r)=>s+r.st,0);
  if(b&&v-altri>=-0.004)return {base:Math.max(0,v-altri),keep:true};return {base:0,xs:v>0.004?[{det:'IMPORTO DEL MESE',eur:v}]:[]}}
function pvLordo(p,N){return calcFattura({prest:p,data:N+'-06-30'}).lordo}
function pvSomma(){let s=0;document.querySelectorAll('#pv-righe .pv-ri').forEach(i=>{const x=parseNum(i.value);if(!isNaN(x))s+=x});const t=$('#pv-tot');if(t)t.textContent=euro(s);document.querySelectorAll('#pv-righe .pv-r').forEach(r=>{const i=r.querySelector('.pv-ri'),b=r.querySelector('[data-pv-tm]');if(!i||!b)return;const x=parseNum(i.value),o=parseNum(i.dataset.or||'');b.hidden=b.hidden&&!r.classList.contains('pv-x')&&!r.querySelector('[data-pv-riga]')?true:b.hidden;b.title=`Ripete questo mese (${euro(s)}) in tutti i mesi: le stesse spese con gli stessi importi`});return s}
// Paolo 20/12: la Previsione è ordinata per conto, secondo da dove escono i soldi:
// Unicredit (conto + carte) = entrate, accantonamento, netto e le spese di tutti i giorni;
// Revolut = accantonamento che arriva, spese per attività, Inarcassa e tasse (mesi non coperti in rosso);
// poi deposito e cointestato (tua metà: versamento e spese stimate dal 2026). Ogni cifra compare una volta sola.
function renderPrevisioneTab(D,vista){
  const a=D.a, N=D.N, M=[1,2,3,4,5,6,7,8,9,10,11,12], chiusi=UI.prevChiusi||{};
  const n0=v=>numIt(Math.round(v)).replace(/,00$/,''), sT=v=>M.reduce((s,m)=>s+(v[m]||0),0);
  const cella=(v,c,cat,m,ov,sc)=>{const z=Math.abs(v)<0.5;return `<td class="${c||''} ${z?'zero':''} ${ov?'pv-ov':''} ${sc&&sc.cl?'pv-rev-scop':''}"${cat?` data-pv-cella="${esc(cat)}" data-m="${m}" title="${ov?'Importo cambiato a mano · ':''}Clicca per vedere da dove viene e cambiarlo"`:sc&&sc.tit?` title="${esc(sc.tit)}"`:''}>${z?'–':n0(v)}</td>`};
  const riga=(nome,v,o={})=>`<tr class="${o.r||''}"${o.g?` data-pv-g="${o.g}" style="--gc:${o.gc}"`:''}><th class="${o.c||''}" title="${esc(o.cat?'Clicca per cambiare i 12 mesi insieme':o.tit||'')}"${o.cat?` data-pv-nome="${esc(o.cat)}"`:''}>${o.fr||''}${o.dot?`<i class="an-dot" style="background:${o.dot}"></i>`:''}${nome}</th>${M.map(m=>cella(v[m]||0,o.c,o.cat,m,o.ov&&o.ov[m],o.sc&&o.sc[m])).join('')}<td class="tot ${o.c||''}">${n0(sT(v))}</td><td class="med ${o.c||''}">${n0(sT(v)/12)}</td></tr>`;
  const sez=(primo)=>primo?'':'<tr class="pv-stacco"><td colspan="15"></td></tr>'; // Paolo 20/12: un blocco per conto, ben staccato dagli altri
  // categorie di spesa con la loro previsione; Inarcassa e tasse dai pagamenti calcolati
  const perCat={};D.L.forEach(c=>perCat[c.id]={v:c.mesi,come:c.come,ov:c.ov});
  Object.values(D.fisCat).forEach(c=>{if(sT(c.mesi)>0.5)perCat[c.id]={v:c.mesi,come:'fis',ov:c.ov}});
  const gruppo=(g,src,c,tot,sc)=>{const cats=S.categorie.filter(k=>k.gruppo===g.id&&src[k.id]&&(c==='pos'||sT(src[k.id].v||src[k.id].mesi)>0.5||(src[k.id].ov||[]).some(Boolean)));if(!cats.length)return '';
    const vv=k=>src[k.id].v||src[k.id].mesi, T=Array(13).fill(0);cats.forEach(k=>M.forEach(m=>T[m]+=vv(k)[m]));if(tot)M.forEach(m=>tot[m]+=T[m]);
    const ch=!!chiusi[g.id], gc=`color-mix(in srgb,${g.colore||'#e2dccd'} 55%,#fff)`;
    let s=riga(esc(g.nome),T,{r:'an-gr'+(ch?' chiuso':''),g:g.id,gc,c,sc,fr:`<span class="an-fr">${ch?'▸':'▾'}</span>`,tit:'Clicca per '+(ch?'aprire':'chiudere')+' il gruppo'});
    if(!ch)cats.forEach(k=>s+=riga(esc(k.nome),vv(k),{r:'an-c',dot:k.colore||g.colore,c,cat:k.id,ov:src[k.id].ov}));return s};
  const gRev=S.gruppi.filter(g=>g.tipo==='fiscale'), gUni=S.gruppi.filter(g=>g.tipo!=='entrata'&&g.tipo!=='fiscale');
  // entrate e accantonamento. Paolo 11/11: l'accantonamento si sposta sul Revolut a trimestre: I→aprile, II→luglio, III→ottobre, IV→dicembre
  const perEnt={};D.ent.forEach(c=>perEnt[c.id]={mesi:c.mesi,come:'ent',ov:c.ov});
  const totE=Array(13).fill(0);D.ent.forEach(c=>M.forEach(m=>totE[m]+=c.mesi[m]));
  const acc=Array(13).fill(0);M.forEach(m=>{const q=Math.ceil(m/3);acc[[0,4,7,10,12][q]]+=totE[m]*D.perc});
  const R0=D.R0, daSp=R0.reale?R0.daSp||0:0, accM=acc.slice();accM[1]+=daSp;
  const net=M.reduce((o,m)=>(o[m]=totE[m]-acc[m],o),Array(13).fill(0)), pc=Math.round(D.perc*100), e2=v=>euro(Math.abs(v));
  const rev=Array(13).fill(0);let sr=D.acc26;M.forEach(m=>{sr+=acc[m]-D.fis[m]-D.att[m];rev[m]=sr}); // Paolo 19/11: anche le spese per attività escono dal Revolut
  const notaRev=R0.reale?`Gennaio = saldo previsto al 31/12/${a} (oggi ${euro(R0.oggi)}${R0.usc>0.5?`, − ${e2(R0.usc)} di uscite previste entro dicembre`:R0.usc<-0.5?`, + ${e2(R0.usc)} di entrate previste entro dicembre`:''}${Math.abs(R0.vers)>0.5?`, ${R0.vers>0?'+':'−'} ${e2(R0.vers)} di giroconti previsti`:''})`
    :revPartenzaTesto(R0,a)+` ${pvBase()==='prev'?'previsto':'incassato'} (${euro(D.va26)})`;
  const K=pvConti(D,accM,rev,totE,n0,notaRev);
  // --- Unicredit
  let h=sez(true);
  h+=K.uni;
  for(const g of S.gruppi.filter(g=>g.tipo==='entrata'))h+=gruppo(g,perEnt,'pos');
  h+=riga(`− accantonamento ${pc}%`,acc.map(v=>-v),{c:'neg',tit:`Il ${pc}% delle entrate di ogni trimestre va sul Revolut ad aprile, luglio, ottobre e dicembre`});
  if(daSp>0.5){const v=Array(13).fill(0);v[1]=-daSp;h+=riga(`− da spostare del ${a}`,v,{c:'neg',tit:`Accantonamento sul fatturato ${a} ${pvBase()==='prev'?'previsto':'incassato'} ${euro(R0.acc26)}${R0.spost>0.5?` − ${euro(R0.spost)} già spostati`:''}${R0.cop>0.5?` − ${euro(R0.cop)} coperti in altro modo`:''}: va sul Revolut a gennaio`});}
  h+=riga('= netto',net,{r:'tot',c:'pos',tit:`Entrate meno l'accantonamento ${pc}%: resta sul conto${daSp>0.5?` (il da spostare del ${a} è già sul conto: esce a gennaio ma non tocca il netto del ${N})`:''}`});
  const totU=Array(13).fill(0);for(const g of gUni)h+=gruppo(g,perCat,'',totU);
  h+=riga(`Spese da ${esc(K.uniNome)}`,totU,{r:'tot an-totsp',c:'neg',tit:'Tutte le spese qui sopra: escono dal conto o dalle carte'});
  // --- Revolut: l'accantonamento arriva, escono attività, Inarcassa e tasse; in rosso i mesi in cui non basta
  const usc=M.map(m=>(D.fis[m]||0)+(D.att[m]||0));usc.unshift(0);
  const sc=M.map(m=>{const ini=m===1?K.rev0:rev[m-1], fin=ini+accM[m]-usc[m];return usc[m]>0.5?{cl:fin<-0.5,tit:fin<-0.5?`Il Revolut non copre le uscite di ${MESI[m-1]}: mancano ${euro(-fin)}`:`Coperto: dopo le uscite restano ${euro(fin)}`}:null});sc.unshift(null);
  h+=sez();
  h+=K.rev;
  h+=riga('+ accantonamento',accM,{c:'pos',tit:`Arriva dall'Unicredit ad aprile, luglio, ottobre e dicembre${daSp>0.5?`; a gennaio anche quello del ${a} da spostare`:''}`});
  for(const g of gRev)h+=gruppo(g,perCat,'',null,sc);
  // --- altri conti e totale
  h+=sez()+K.altri;
  const testa=`<tr><th class="an-v">${N}</th>${M.map(m=>`<th>${MESI[m-1].slice(0,3)}</th>`).join('')}<th class="tot">fine anno<small>/ totale</small></th><th class="med">media<small>al mese</small></th></tr>`;
  $('#main').innerHTML=`<div class="tq an pv2">
    <div class="tq-testa"><h1 title="Si aggiorna da sola con i movimenti del ${a}">Previsione ${N}</h1>${pillPerc('prev',S.impostazioni.accantonamento[N]??S.impostazioni.accantonamento[a]??0.25,true)}
      ${pvSwitch(D)}
      <span class="spazio"></span><button class="btn chiaro piccolo" data-pv-tutti="${Object.values(chiusi).some(Boolean)?'apri':'chiudi'}">${Object.values(chiusi).some(Boolean)?'Apri tutti i gruppi':'Chiudi i gruppi'}</button>${vista}</div>
    <div class="an-wrap"><table class="an-t"><thead>${testa}</thead><tbody>${h}</tbody></table></div></div>`;
}
// Paolo 20/11: i saldi dei conti a inizio mese stimati per l'anno prossimo, partendo dai saldi previsti al 31/12 della pagina Anno.
// Unicredit: + netto − spese (tutte tranne attività, Inarcassa e tasse, che escono dal Revolut); gennaio = saldo 31/12 − carte di dicembre.
// Deposito: cresce con gli interessi; cointestato (tua metà): cresce della media mensile dell'anno in corso.
// Paolo 20/12: restituisce le righe dei saldi per i blocchi conto per conto della Previsione.
function pvConti(D,accM,rev,totE,n0,notaRev){
  const a=D.a, N=D.N, M=[1,2,3,4,5,6,7,8,9,10,11,12], sm=saldiMensili(a,false), si=saldiIni(a);
  const conto=id=>S.conti.find(c=>c.id===id)||{};
  const uniId=(S.conti.find(c=>c.tipo==='conto')||{}).id||'CONTO', revC=S.conti.find(c=>c.tipo==='salvadanaio');
  const coi=S.conti.find(c=>c.tipo==='cointestato'), q=coi?(coi.quota??1):1, dep=S.conti.find(c=>c.id==='DEPOSITO');
  const dir=Array(13).fill(0);D.L.filter(c=>c.b!=='fiscali').forEach(c=>M.forEach(m=>dir[m]+=c.mesi[m]));
  const carDic=sm[12].carte||0, u0=(sm[12][uniId]||0)-carDic;
  const uni=Array(13).fill(0);let u=u0;M.forEach(m=>{u+=totE[m]-accM[m]-dir[m];uni[m]=u});
  const ini=(v,v0)=>{const o=M.map(m=>m===1?v0:v[m-1]);o.unshift(0);return o};
  const uI=ini(uni,u0), R0=D.R0, r0=R0.reale?R0.fine:D.acc26, rI=ini(rev,r0);
  // Paolo 20/11: il deposito cresce con il tasso di interesse (quello scritto in "Aggiorna saldo"), interessi ogni mese
  const dTs=dep?tassoAl(dep,`${N}-01-01`):null, dInt=dep?S.movimenti.filter(x=>x.conto===dep.id&&x.cat==='interessi'&&annoDi(x.data)===a&&x.eur<0):[], dMesi=new Set(dInt.map(x=>meseDi(x.data))).size;
  const dTi=dep&&dTs==null&&dMesi?(-dInt.reduce((s,x)=>s+x.eur,0))/Math.max(1,sm[12][dep.id]||0)*12/dMesi*100:null;
  const dT=dTs!=null?+dTs:(dTi!=null?Math.round(dTi*100)/100:0), d0=dep?(sm[12][dep.id]||0):0, dF=Array(13).fill(0);{let d=d0;M.forEach(m=>{d*=1+dT/100/12;dF[m]=d})}
  const dI=ini(dF,d0);
  const c0=coi?(sm[12][coi.id]||0)*q:0, cA=coi?(+si[coi.id]||0)*q:0, cMed=(c0-cA)/12, cF=Array(13).fill(0);
  // Paolo 24/11: la voce "mutuo+risparmi" è il bonifico verso il cointestato: se la cambi la differenza va anche nella tua metà del cointestato.
  const cMu=D.L.find(c=>c.id==='rata mutuo'), cDif=Array(13).fill(0);if(cMu&&cMu.stima)M.forEach(m=>cDif[m]=(cMu.mesi[m]||0)-(cMu.stima[m]||0));
  // Paolo 20/12: le spese della tua metà sono una cifra fissa al mese (media del versamento stimato − crescita media), così cambiando i versamenti cambia solo il saldo
  // Paolo 20/12: tua metà = + il tuo versamento − la tua metà delle spese del cointestato, voce per voce come il 2026
  const CV=pvCoiVoci(D), cSp=Array(13).fill(0);CV.forEach(v=>M.forEach(m=>cSp[m]+=v.mesi[m]));
  {let c=c0;M.forEach(m=>{c+=cMu?(cMu.mesi[m]||0)-cSp[m]:cMed;cF[m]=c})}
  const cI=ini(cF,c0), tot=M.map(m=>uI[m]+rI[m]+dI[m]+cI[m]);tot.unshift(0);
  const totFin=uni[12]+rev[12]+dF[12]+cF[12], sT=v=>M.reduce((s,m)=>s+(v[m]||0),0);
  const cella=(v,o={})=>{const z=Math.abs(v)<0.5;return `<td class="${o.c||''} ${o.segno&&v<-0.5?'neg':''} ${z?'zero':''}">${z?'–':n0(v)}</td>`};
  const riga=(nome,v,o={})=>`<tr class="${o.r||''}"${o.cc?` style="--cc:${o.cc}"`:''}><th class="${o.c||''}"${o.tit?` title="${esc(o.tit)}"`:''}>${nome}</th>${M.map(m=>cella(v[m],o)).join('')}<td class="tot ${o.c||''} ${o.segno&&o.tot<-0.5?'neg':''}"${o.titTot?` title="${esc(o.titTot)}"`:''}>${o.tot==null?'':n0(o.tot)}</td><td class="med ${o.c||''}">${o.med==null?'':n0(o.med)}</td></tr>`;
  const K={uniNome:conto(uniId).nome||'Unicredit',revNome:revC?revC.nome:'Revolut',rev0:r0};
  K.uni=riga(`${esc(K.uniNome)}`,uI,{r:'pv-saldo',segno:1,tot:uni[12],tit:`Entrate, accantonamento e spese di tutti i giorni (conto e carte). Saldo del conto il 1° del mese. Il mese dopo = questo + netto − spese qui sotto. Gennaio = saldo previsto al 31/12/${a}${carDic>0.5?` meno le carte di dicembre (${euro(carDic)})`:''}`,titTot:`Saldo al 31/12/${N}`});
  K.rev=riga(`${esc(K.revNome)}`,rI,{r:'pv-saldo',segno:1,tot:rev[12],tit:`Riceve l'accantonamento e paga spese per attività, Inarcassa e tasse: in rosso i mesi in cui non basta. Saldo del Revolut il 1° del mese. Il mese dopo = questo + accantonamento − le spese qui sotto. ${notaRev||''}`,titTot:`Saldo al 31/12/${N}`});
  let h='';
  if(dep)h+=riga(esc(dep.nome)+(dT?` <small>${String(dT).replace('.',',')}%</small>`:''),dI,{r:'pv-saldo',segno:1,tot:dF[12],tit:dT?`Saldo il 1° del mese: cresce con gli interessi al ${String(dT).replace('.',',')}% annuo (${euro(dF[12]-d0)} nel ${N}), ${dTs!=null?'tasso da "Aggiorna saldo" in Conti e risparmi':`tasso ricavato dagli interessi registrati nel ${a} (${dMesi} mesi): scrivilo in "Aggiorna saldo" per usare quello esatto`}. Nessun versamento previsto`:'Il deposito resta fermo: scrivi il tasso in Conti e risparmi (Aggiorna saldo) per vedere gli interessi',titTot:`Saldo al 31/12/${N}, interessi compresi`});
  if(coi){
    if(h)h+='<tr class="pv-stacco"><td colspan="15"></td></tr>';
    h+=riga(`${esc(coi.nome)} <small>tua metà</small>`,cI,{r:'pv-saldo',segno:1,tot:cF[12],tit:`La tua metà del cointestato il 1° del mese: + il tuo versamento − la tua metà delle spese`});
    if(cMu){const ve=cMu.mesi.slice();
      // il versamento si cambia qui come le altre voci (clic sul numero o sul nome per tutti i mesi): è la stessa voce delle spese Unicredit
      h+=`<tr class="pv-sub"><th title="Clicca per cambiare i 12 mesi insieme. È il bonifico verso il cointestato: la stessa voce delle spese Unicredit" data-pv-nome="${esc(cMu.id)}">+ versamento <small>voce ${esc(nomeCat(cMu.id))}</small></th>${M.map(m=>{const z=Math.abs(ve[m])<0.5;return `<td class="pos ${z?'zero':''} ${cMu.ov&&cMu.ov[m]?'pv-ov':''}" data-pv-cella="${esc(cMu.id)}" data-m="${m}" title="Clicca per cambiare il versamento di ${MESI[m-1]}">${z?'–':n0(ve[m])}</td>`}).join('')}<td class="tot pos">${n0(sT(ve))}</td><td class="med pos">${n0(sT(ve)/12)}</td></tr>`;
      // spese: una tendina come i gruppi di spese, voce per voce
      const ch=!!(UI.prevChiusi||{}).__coi, gc=`color-mix(in srgb,${coi.colore||'#f3b2ab'} 45%,#fff)`;
      h+=`<tr class="an-gr${ch?' chiuso':''}" data-pv-g="__coi" style="--gc:${gc}"><th title="Clicca per ${ch?'aprire':'chiudere'} le voci"><span class="an-fr">${ch?'▸':'▾'}</span>− spese <small>tua metà, come il ${a}</small></th>${M.map(m=>{const z=cSp[m]<0.5;return `<td class="neg ${z?'zero':''}">${z?'–':n0(-cSp[m])}</td>`}).join('')}<td class="tot neg">${n0(-sT(cSp))}</td><td class="med neg">${n0(-sT(cSp)/12)}</td></tr>`;
      if(!ch)CV.forEach(v=>{h+=`<tr class="an-c"><th data-pv-nome="${esc(v.id)}" title="Clicca per cambiare i 12 mesi insieme"><i class="an-dot" style="background:${coi.colore||'#f3b2ab'}"></i>${esc(v.nome)}</th>${M.map(m=>{const z=Math.abs(v.mesi[m])<0.5;return `<td class="${z?'zero':''} ${v.ov[m]?'pv-ov':''}" data-pv-nome="${esc(v.id)}" title="${v.ov[m]?'Importo cambiato a mano · ':''}Stima ${esc(euro(v.stima[m]))} (${MESI[m-1]} ${a}) · clicca per cambiarlo">${z?'–':n0(v.mesi[m])}</td>`}).join('')}<td class="tot">${n0(v.tot)}</td><td class="med">${n0(v.tot/12)}</td></tr>`});}
  }
  h+='<tr class="pv-stacco"><td colspan="15"></td></tr>';
  h+=riga('Totale soldi tuoi',tot,{segno:1,r:'tot',tot:totFin,tit:'Unicredit + Revolut + deposito + tua metà del cointestato, a inizio mese'});
  K.altri=h;return K;
}
/* ---- Anno (totali) ---- */
let AN_POP=null;
function apriPopAnno(k,m){
  const P=AN_POP&&AN_POP[k]; if(!P) return;
  const per=m?MESI[m-1]+' '+S.anno:'tutto il '+S.anno, dataB=d=>dataIt(d).slice(0,5);
  let righe='', tot=0, nota='';
  if(P.coi){
    const L=P.coi(m).sort((x,y)=>x.data<y.data?-1:1);
    righe=L.map(c=>{const v=((+c.acc||0)-(+c.add||0));tot+=v*P.q;return `<div class="ap-r"><span class="ap-d">${dataB(c.data)}</span><span class="ap-t">${esc(c.ogg||c.cat||'')}<small>${v>=0?'versato sul cointestato':'uscita dal cointestato'}</small></span><b class="${v>=0?'pos':'neg'}">${v>=0?'+\u00a0':'−\u00a0'}${euro(Math.abs(v))}</b></div>`}).join('');
    nota=`Movimenti del conto cointestato. La tua metà è la crescita del conto diviso 2: ${euro(tot/P.q)} ÷ 2 = <b>${euro(tot)}</b>.`;
  }else{
    const L=P.L(m).sort((x,y)=>x.data<y.data?-1:x.data>y.data?1:x.id-y.id);
    righe=L.map(x=>{const v=P.giro?Math.abs(x.eur):P.seg*x.eur;tot+=v;
      const sub=x.giro?(P.giro==='in'?'da '+esc(nomeConto(x.conto)):'verso '+esc(nomeConto(x.verso))):esc(nomeCat(x.cat))+' · '+esc(nomeConto(x.conto));
      if(x.virt)return `<div class="ap-r prv" title="Calcolato dall'app: sparisce quando segni il giroconto"><span class="ap-d">${dataB(x.data)}</span><span class="ap-t">${esc(x.det)}<small>${sub} · previsto, ancora da spostare</small></span><b>${euro(Math.abs(v))}</b></div>`;
      return `<button class="ap-r ${x.ok?'':'prv'}" data-vedi-mov="${x.id}" title="Clicca per aprire il movimento"><span class="ap-d">${dataB(x.data)}</span><span class="ap-t">${esc(x.det)}<small>${sub}${x.ok?'':' · previsto'}</small></span><b class="${v<0?'pos':''}">${v<0?'−\u00a0':''}${euro(Math.abs(v))}</b></button>`}).join('');
    if(P.extra){const e=P.extra(m); if(e>0.005){tot+=e;righe=`<div class="ap-r"><span class="ap-d">01/01</span><span class="ap-t">Carte di dicembre ${S.anno-1}<small>saldo iniziale delle carte, da Impostazioni</small></span><b>${euro(e)}</b></div>`+righe}}
    if(P.spiega) nota=P.spiega(m)+'.';
    if(P.meno){const r=P.meno(m); if(Math.abs(r)>=0.005){nota=`Somma dei movimenti ${euro(tot)}, meno ${euro(r)} che restano come risparmio nel cointestato (dal bonifico mutuo+risparmi) = <b>${euro(tot-r)}</b>.`;tot-=r}}
    if(!nota&&L.some(x=>P.seg*x.eur<0&&!P.giro)) nota='Gli importi con il segno meno sono resi e rimborsi, già sottratti.';
  }
  $('#modale').innerHTML=`<div class="velo" data-act="chiudi-velo"><div class="finestra ap-fin" role="dialog" aria-modal="true"><button type="button" class="fin-x" data-act="chiudi" title="Chiudi" aria-label="Chiudi">✕</button>
    <h3>${esc(P.nome)} <span class="ap-per">${per}${AN_POP.fC?' · '+esc(nomeConto(AN_POP.fC)):''}</span></h3>
    <div class="ap-lista">${righe||'<p>Nessun movimento.</p>'}</div>
    <div class="ap-tot"><span>Totale</span><b>${euro(tot)}</b></div>
    ${nota?`<p class="ap-nota">${nota}</p>`:''}
    <div class="azioni"><button class="btn chiaro" data-act="chiudi">Chiudi</button></div>
  </div></div>`;
}