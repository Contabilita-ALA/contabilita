function renderObiettivi(){
  const X=obDati(), e0=v=>(v<-0.5?'− ':'')+'€ '+numIt(Math.abs(Math.round(v))).replace(/,00$/,''), n0=v=>numIt(Math.round(v)).replace(/,00$/,'');
  const sim=+UI.obSim||0, XS=sim>0.5?obDati(sim):null;
  const kpi=(cls,ic,tit,val,sub,att)=>`<div class="tq-k ${cls}" ${att||''}><div class="tq-k-t"><span>${ico(ic)}${tit}</span></div><div class="tq-k-v">${val}</div><div class="tq-k-s">${sub}</div></div>`;
  const nF=X.L.filter(o=>o.fatto).length, gap=X.servono<0.5?0:X.servono-X.A, ok=gap<=0.5, qT=`${X.a}-${Math.ceil(((X.nOra%12)+1)/3)}`, nmO=MESI[X.nOra%12];
  const kpis=kpi(X.A<-0.5?'k-s':'k-e','netto','Ti avanza in media',e0(X.A)+'<small> al mese</small>','prossimi 12 mesi: stipendio − fisse − variabili')
    +kpi('k-vol','salvadanaio','I tuoi obiettivi',e0(X.tot),X.L.length?`${X.L.length} ${X.L.length===1?'obiettivo':'obiettivi'} · ${nF?`raggiunti <b>${nF}</b>`:'nessuno ancora raggiunto'}`:'aggiungine uno qui sotto')
    +kpi(X.fattoOra?'k-e':X.quota>0.5?'k-net':'k-a','calendario',`Da mettere da parte a ${nmO}`,e0(X.quota),X.quota<0.5?'niente da mettere da parte':X.fattoOra?'<b>fatto ✓</b> clicca per annullare':'clicca quando li hai messi da parte',`data-ob-mese="${X.meseOra}" title="Segna se li hai messi da parte questo mese"`)
    +kpi(ok?'k-e':'k-s','variabili',ok?'Ci stai dentro':'Da togliere alle variabili',ok?(X.servono>0.5?e0(X.servono)+'<small> al mese</small>':'—'):e0(gap)+'<small> al mese</small>',
      ok?(X.servono>0.5?'servono per le scadenze: bastano gli avanzi':'nessuna scadenza da rispettare'):gap>=(X.tm??X.mV??0)-0.5?'tagliare le variabili non basta':X.tm!=null?`tetto da ${e0(X.tm)} a <b>${e0(Math.max(0,X.tm-gap))}</b>`:`variabili da ${e0(X.mV||0)} a <b>${e0(Math.max(0,(X.mV||0)-gap))}</b> al mese`,`data-tb-tet="${qT}" title="Clicca per cambiare il tetto delle variabili"`);
  const selMese=o=>{const y0=Math.floor(X.nOra/12);let h=`<option value="">nessuna</option>`;
    for(let y=y0;y<=y0+6;y++){h+=`<optgroup label="${y}">`;for(let m=(y===y0?X.nOra%12:0);m<12;m++){const v=`${y}-${String(m+1).padStart(2,'0')}`;h+=`<option value="${v}" ${o.entro===v?'selected':''}>${MESI3[m]} ${y}</option>`}h+='</optgroup>'}
    if(o.entro&&obMeseN(o.entro+'-01')<X.nOra&&!o.ogni)h+=`<option value="${o.entro}" selected>${obMeseTxt(obMeseN(o.entro+'-01'))}</option>`;
    if(o.ogni&&o.fine!=null&&!o.entro.startsWith(String(Math.floor(o.fine/12))))h=h.replace(`value="${obMeseISO(o.fine)}"`,`value="${obMeseISO(o.fine)}" selected`);
    return `<select data-ob="${o.i}" data-ob-k="entro">${h}</select>`};
  const card=(o,j)=>{const pc=o.target>0.5?Math.min(100,o.hai/o.target*100):0;
    const stato=o.fatto?`<span class="tq-d ok">raggiunto ✓</span>`:o.target<0.5?'<span class="tq-d neutro">scrivi la cifra</span>':o.fine==null?`<span class="tq-d neutro">${o.pronto!=null?'pronto a '+obMeseTxt(o.pronto):'non ci arrivi'}</span>`:o.inTempo?`<span class="tq-d ok">in tempo</span>`:`<span class="tq-d no">${o.pronto!=null?'in ritardo di '+(o.pronto-o.fine)+(o.pronto-o.fine===1?' mese':' mesi'):'non ci arrivi'}</span>`;
    return `<div class="ob-c ${o.fatto?'fatto':''}" style="--oc:${o.col}">
      <span class="ic-ico" style="--b:${o.col}">${ico(o.ic)}</span>
      <span class="ob-nm"><span class="ob-num">${j+1}°</span><input class="ob-nome" data-ob="${o.i}" data-ob-k="nome" value="${esc(o.nome)}">${X.perc?`<span class="ob-pc"><input data-ob="${o.i}" data-ob-k="perc" inputmode="numeric" value="${o.pc||''}" placeholder="—">%</span>`:''}</span>
      <span class="dp-eur ob-in">€<input data-ob="${o.i}" data-ob-k="target" inputmode="decimal" value="${o.target?n0(o.target):''}" placeholder="quanto"></span>
      <span class="ob-en">${selMese(o)}<button class="ob-ogni ${o.ogni?'on':''}" data-ob-ogni="${o.i}" title="${o.ogni?'Si ripete ogni anno: clicca per toglierlo':'Spesa che torna ogni anno (bollo, assicurazione, regali): clicca per ripeterla'}">↻</button></span>
      <span class="ob-az"><button data-ob-su="${o.i}" title="Più importante" ${j?'':'disabled'}>▲</button><button data-ob-giu="${o.i}" title="Meno importante" ${j<X.L.length-1?'':'disabled'}>▼</button><button data-ob-via="${o.i}" title="Togli l'obiettivo">✕</button></span>
      <div class="ob-bar"><i style="width:${pc}%"></i><b>${e0(o.hai)} <small>di ${e0(o.target)} · ${o.ogni?'ogni anno, da ':'dal '}${obMeseTxt(o.dalN)}</small></b>${stato}</div>
      <span class="ob-ris">${o.fatto?`<button class="ob-arch" data-ob-arch="${o.i}" title="Segna quanto hai speso e spostalo tra i raggiunti">archivia ✓</button>`:o.alMese!=null?`<b>${e0(o.alMese)}</b><small>al mese</small>`:o.pronto!=null?`<b>${obMeseTxt(o.pronto)}</b><small>con gli avanzi</small>`:'<small>—</small>'}</span></div>`};
  const add=`<div class="ob-add"><span>Aggiungi:</span>${OB_TIPI.map(t=>`<button data-ob-add="${t[0]}"><i style="background:${t[3]}"></i>${t[1]}</button>`).join('')}</div>`;
  const arch=X.arch.length?`<details class="ob-ar" ${UI.obArch?'open':''}><summary>Raggiunti e archiviati <b>${X.arch.length}</b></summary>${X.arch.map(o=>`<div class="ob-ar-r"><i style="background:${o.col}"></i><span>${esc(o.nome)}<small>${o.archivio?obMeseTxt(obMeseN(o.archivio+'-01')):''} · obiettivo ${e0(o.target)}</small></span>
      <label>speso davvero <span class="dp-eur ob-in">€<input data-ob="${o.i}" data-ob-k="speso" inputmode="decimal" value="${o.speso!=null?n0(o.speso):''}"></span></label>
      <span class="tq-d ${o.speso!=null&&o.speso>o.target+0.5?'no':'ok'}">${o.speso==null?'—':o.speso>o.target+0.5?'+ '+n0(o.speso-o.target)+' oltre':'− '+n0(o.target-o.speso)+' risparmiati'}</span><button class="ob-ripr" data-ob-ripr="${o.i}" title="Rimettilo tra gli obiettivi">↺</button></div>`).join('')}</details>`:'';
  const modo=`<span class="ob-pil ob-modo"><button data-ob-modo="ordine" class="${X.perc?'':'on'}">uno dopo l'altro</button><button data-ob-modo="perc" class="${X.perc?'on':''}">in percentuale</button></span>`;
  const sPc=X.L.reduce((s,o)=>s+(o.pc||0),0);
  // Paolo 13/11 sera: una fascia per obiettivo, tutto in colonna (obiettivo, quanto, entro, messi da parte, al mese, quando ci arrivi)
  const fin=Math.max(X.nOra+12,...X.L.map(o=>Math.max(o.fine||0,o.pronto||0)))+1, span=Math.min(fin,X.nOra+60)-X.nOra, P=n=>Math.max(0,Math.min(100,(n-X.nOra)/span*100));
  const anni=[];for(let n=X.nOra+1;n<X.nOra+span;n++)if(n%12===0)anni.push(n);
  // Paolo 13/11 17:00: per ogni obiettivo "ce la fai?" e "da dove tagliare" (in ordine di importanza: prima si coprono i primi)
  const TGo=obTagli(X.a,X.D).map(x=>({...x,r:x.d})), varMed=X.tm??X.mV??0; let pool=Math.max(0,X.A)+sim, varR=varMed-TGo.reduce((s,x)=>s+x.d,0);
  const CF=X.L.map(o=>{if(o.fatto||o.fine==null||o.alMese==null)return {k:'na'};const prima=pool;pool=Math.max(0,pool-o.alMese);
    let man=Math.max(0,o.alMese-prima);if(o.inTempo)return {k:'si'};if(man<1)man=Math.min(o.alMese,Math.max(10,o.alMese*0.1));
    const da=[];let r=man;for(const t of TGo){if(r<0.5)break;const q=Math.min(r,t.r);if(q>=0.5){da.push({n:t.c.nome,col:t.c.colore,q,id:t.c.id});t.r-=q;r-=q}}
    if(r>=0.5&&varR>0.5){const q=Math.min(r,varR);da.push({n:'altre variabili',q});varR-=q;r-=q}
    return {k:'no',man,da,resto:r}});
  const cfH=(o,j)=>{const c=CF[j];if(c.k==='na')return ['<span class="ob-cf neutro">—</span>','<span class="ob-dt neutro">—</span>'];
    if(c.k==='si')return ['<span class="ob-cf ok"><b>sì ✓</b><small>bastano gli avanzi</small></span>','<span class="ob-dt neutro">non serve</span>'];
    return [`<span class="ob-cf no"><b>no</b><small>mancano ${e0(c.man)} al mese</small></span>`,
      `<span class="ob-dt">${c.da.map(x=>`<span ${x.id?`data-vedi-cat="${x.id}"`:''} title="Spendi ${e0(x.q)} in meno al mese su ${esc(x.n)}"><i style="background:${x.col||'#e2c8b5'}"></i>${esc(x.n)} <b class="no">− ${n0(x.q)}</b></span>`).join('')}${c.resto>=0.5?`<span class="ob-dt-no" title="Anche tagliando le variabili non basta: servono più incassi, una scadenza più lontana o un obiettivo più piccolo">non basta: ${e0(c.resto)}</span>`:''}</span>`]};
  const fascia=(o,j)=>{const pc=o.target>0.5?Math.min(100,o.hai/o.target*100):0, pr=o.pronto==null?X.nOra+span:o.pronto, os=XS&&XS.L[j], ps=os&&(os.pronto==null?X.nOra+span:os.pronto);
    const st=o.fatto?['ok','raggiunto ✓']:o.target<0.5?['neutro','scrivi la cifra']:o.fine==null?['neutro',o.pronto!=null?'senza scadenza':'non ci arrivi']:o.inTempo?['ok','in tempo']:['no',o.pronto!=null?'in ritardo di '+(o.pronto-o.fine)+(o.pronto-o.fine===1?' mese':' mesi'):'non ci arrivi'];
    const simT=os&&!o.fatto&&os.pronto!=null&&(o.pronto==null||os.pronto<o.pronto)?`<small class="ok">con il taglio ${obMeseTxt(os.pronto)}</small>`:'';
    return `<div class="ob-f ${o.fatto?'fatto':''}" style="--oc:${o.col}">
      <span class="ic-ico" style="--b:${o.col}">${ico(o.ic)}</span>
      <span class="ob-nm"><span class="ob-num">${j+1}°</span><input class="ob-nome" data-ob="${o.i}" data-ob-k="nome" value="${esc(o.nome)}">${X.perc?`<span class="ob-pc"><input data-ob="${o.i}" data-ob-k="perc" inputmode="numeric" value="${o.pc||''}" placeholder="—">%</span>`:''}</span>
      <span class="dp-eur ob-in">€<input data-ob="${o.i}" data-ob-k="target" inputmode="decimal" value="${o.target?n0(o.target):''}" placeholder="quanto"></span>
      <span class="ob-en">${selMese(o)}<button class="ob-ogni ${o.ogni?'on':''}" data-ob-ogni="${o.i}" title="${o.ogni?'Si ripete ogni anno: clicca per toglierlo':'Spesa che torna ogni anno (bollo, assicurazione, regali): clicca per ripeterla'}">↻</button></span>
      <div class="ob-bar" title="${o.ogni?'ogni anno, da ':'dal '}${obMeseTxt(o.dalN)}"><i style="width:${pc}%"></i><b>${e0(o.hai)} <small>di ${e0(o.target)}</small></b></div>
      <span class="ob-ris">${o.fatto?`<button class="ob-arch" data-ob-arch="${o.i}" title="Segna quanto hai speso e spostalo tra i raggiunti">archivia ✓</button>`:o.alMese!=null?`<b>${e0(o.alMese)}</b><small>al mese</small>`:'<small>—</small>'}</span>
      <span class="ob-g-b">${anni.map(n=>`<u style="left:${P(n)}%"></u>`).join('')}
      ${o.fatto?`<em class="ok" style="left:0">✓</em>`:`<i class="${o.inTempo?'':'tardi'} ${o.pronto==null?'mai':''}" style="left:0;width:${Math.max(1.5,P(pr+1))}%;background:${o.col}"></i>`}
      ${os&&!o.fatto&&ps<pr?`<b class="ob-g-sim" style="left:${P(ps+1)}%" title="Con ${e0(sim)} in meno di variabili: ${obMeseTxt(ps)}"></b>`:''}
      ${o.fine!=null&&!o.fatto?`<s style="left:${P(o.fine+1)}%" title="entro ${obMeseTxt(o.fine)}"></s>`:''}</span>
      <span class="ob-qd">${o.pronto==null&&!o.fatto?`<b class="${st[0]}">${st[1]}</b>`:`<b class="${st[0]}">${o.fatto?'già fatto':obMeseTxt(o.pronto)}</b><small class="${st[0]}">${st[1]}</small>`}${simT}</span>
      ${cfH(o,j).join('')}
      <span class="ob-az"><button data-ob-su="${o.i}" title="Più importante" ${j?'':'disabled'}>▲</button><button data-ob-giu="${o.i}" title="Meno importante" ${j<X.L.length-1?'':'disabled'}>▼</button><button data-ob-via="${o.i}" title="Togli l'obiettivo">✕</button></span></div>`};
  const asse=`<span class="ob-g-b asse">${[X.nOra,...anni.filter(n=>P(n)>20)].map(n=>`<em style="left:${P(n)}%">${n===X.nOra?'oggi':Math.floor(n/12)}</em>`).join('')}</span>`;
  const sx=`<div class="tb-meta"><div class="tq-meta-t"><span class="n">1</span>I tuoi obiettivi ${modo}<small>${X.perc?(sPc>0?`dividi l'avanzo: ${sPc}% assegnato${sPc!==100?' (conta la proporzione)':''}`:'scrivi la % accanto al nome'):'quello che avanza va prima al 1°'} · <i class="ob-lg"></i>quando ci arrivi ${XS?'<i class="ob-lg g"></i>con il taglio ':''}<i class="ob-lg s"></i>la tua scadenza</small></div>
    <section class="tq-p ob-lista">${X.L.length?`<div class="ob-f ob-fh"><span></span><span>obiettivo</span><span>quanto</span><span>entro</span><span>messi da parte</span><span>al mese</span>${asse}<span>ci arrivi</span><span>ce la fai?</span><span>da dove tagliare</span><span></span></div>${X.L.map(fascia).join('')}`:`<p class="ob-vuoto">Non hai ancora obiettivi. Scegline uno qui sotto, scrivi quanto ti serve ed entro quando: ti dico quanto togliere ogni mese allo stipendio.</p>`}${arch}${add}__SOTTO__</section></div>`;
  // simulatore
  const guad=XS?X.L.map((o,j)=>({o,d:o.fatto?0:(o.pronto==null?99:o.pronto)-(XS.L[j].pronto==null?99:XS.L[j].pronto)})).filter(x=>x.d>0):[];
  const simS=`<div class="ob-sim"><span>E se spendessi</span><span class="dp-eur ob-in">€<input data-ob-sim inputmode="decimal" value="${sim?n0(sim):''}" placeholder="100"></span><span>in meno di variabili al mese?</span>
    <b>${!XS?'<small>scrivi una cifra</small>':guad.length?guad.map(x=>`${esc(x.o.nome)} <span class="ok">${x.d>=99?'ci arrivi':x.d+(x.d===1?' mese':' mesi')+' prima'}</span>`).join(' · '):'<small>non cambia nulla</small>'}</b></div>`;
  // dove tagliare
  const TG=obTagli(X.a,X.D);
  const tagli=`<div class="ob-tagli"><h3>${ico('variabili')} Dove tagliare<small>${TG.length?`ultimi 3 mesi chiusi (${TG[0].mesi.map(m=>MESI3[m-1]).join(', ')}) contro la tua media`:''}</small></h3>
    ${TG.length?TG.map(x=>{const mx=Math.max(x.rec,1);return `<div class="ob-tg" data-vedi-cat="${x.c.id}" title="Media ${e0(x.med)} al mese, ultimi 3 mesi ${e0(x.rec)} al mese"><span class="ob-tg-n"><i style="background:${x.c.colore||'#e2c8b5'}"></i>${esc(x.c.nome)}</span>
      <span class="ob-tg-b"><i style="width:${x.med/mx*100}%"></i><i class="su" style="width:${x.d/mx*100}%"></i></span><span class="ob-tg-v">${e0(x.rec)}<small>media ${e0(x.med)}</small></span><b class="no">− ${n0(x.d)}<small>al mese</small></b></div>`}).join('')
      +`<p class="qf-nota">Tornando alla media risparmieresti circa <b class="ok">${e0(TG.reduce((s,x)=>s+x.d,0))} al mese</b>.</p>`:'<p class="qf-nota">Nessuna voce variabile sopra la tua media negli ultimi 3 mesi: bene così.</p>'}</div>`;
  const dx=`<div class="ob-sotto1"><span>In tutto per le scadenze ti servono <b>${e0(X.servono)} al mese</b>, ti avanza in media <b class="${X.A<-0.5?'no':''}">${e0(X.A)}</b>${ok?' · <b class="ok">ci stai dentro</b>':''}</span>${simS}<button class="ob-tet" data-tb-tet="${qT}">cambia il tetto →</button></div>`;
  $('#main').innerHTML=`<div class="tq tb ob"><div class="tq-testa"><h1>Obiettivi di risparmio</h1><span class="tq-mesi">${X.a}</span><span class="tb-scen">si pagano con quello che avanza dallo stipendio</span></div>
    <div class="tq-kpi">${kpis}</div>${obStriscia(X,e0,n0)}<div class="tb-due ob-uno">${sx.replace('__SOTTO__',dx)}</div></div>`;
  obFit();requestAnimationFrame(obFit);if(document.fonts&&document.fonts.status!=='loaded')document.fonts.ready.then(obFit);
}
// Paolo 13/11: la pagina deve stare in una schermata. Se scorre, stringo le schede degli obiettivi a gradini.
function obFit(){const r=document.querySelector('.tq.ob');if(!r)return;const se=document.scrollingElement,tropo=()=>se.scrollHeight>se.clientHeight+1;
  r.classList.remove('f1','f2','f3','f4');const d=r.querySelector('.tb-due');if(d)d.style.height='';
  for(const c of ['f1','f2','f3']){if(!tropo())break;r.classList.add(c)}
  if(tropo()&&d){r.classList.add('f4');d.style.height=Math.max(260,d.offsetHeight-(se.scrollHeight-se.clientHeight)-2)+'px'}} // tanti obiettivi: scorre solo l'elenco, non la pagina
function obModifica(fn){modifica(()=>{S.impostazioni.obiettivi=obLista().map(o=>({...o}));fn(S.impostazioni.obiettivi)})}
// Home: in cima a "Cosa ti aspetta" il promemoria del mese per gli obiettivi
if(typeof h3Agenda==='function'){const _h3Ag=h3Agenda;h3Agenda=function(X,n){const h=_h3Ag(X,n);let P=null;try{P=obPromemoria()}catch(e){}if(!P)return h;
  const row=`<button class="cl-r ob-prom ${P.fatto?'fatto':''}" data-ob-mese="${P.mese}" style="--pc:var(--salvia)" title="${P.fatto?'Fatto: clicca per annullare':'Clicca quando li hai messi da parte'}"><span class="d">${MESI[P.m]}</span><i class="sw"></i><span class="t">Metti da parte per gli obiettivi<small>${P.fatto?'fatto, messi da parte':'dallo stipendio del mese'}</small></span><b>${euro(P.quota)}<em class="${P.fatto?'ok':''}">${P.fatto?'✓ fatto':'fatto?'}</em></b></button>`;
  return h.replace('<div class="cl-ag-l">','<div class="cl-ag-l">'+row)}}
document.addEventListener('change',e=>{
  const s=e.target.closest('[data-ob-sim]');if(s){const v=parseNum(s.value);UI.obSim=isNaN(v)||v<0?0:v;render();return}
  const i=e.target.closest('[data-ob]');if(!i)return;const n=+i.dataset.ob,k=i.dataset.obK;let v=i.value.trim();
  if(k==='target'||k==='perc'||k==='speso'){v=v===''?(k==='speso'?null:0):parseNum(v);if(v!=null&&(isNaN(v)||v<0)){toast('Cifra non valida');return}}
  if(k==='nome'&&!v){toast('Scrivi un nome');return}
  obModifica(L=>{L[n][k]=v});
});
document.addEventListener('click',e=>{const y=e.target.closest('[data-ob-anno]');if(y){UI.obAnno=+y.dataset.obAnno;render();return}
  const md=e.target.closest('[data-ob-modo]');if(md){modifica(()=>{S.impostazioni.obModo=md.dataset.obModo});return}
  const ms=e.target.closest('[data-ob-mese]');if(ms){e.stopPropagation();modifica(()=>{const F=S.impostazioni.obMesi=S.impostazioni.obMesi||{};if(F[ms.dataset.obMese])delete F[ms.dataset.obMese];else F[ms.dataset.obMese]=true});return}
  const sm=e.target.closest('.ob-ar>summary');if(sm){UI.obArch=!UI.obArch}
});
document.addEventListener('click',e=>{const b=e.target.closest('[data-ob-su],[data-ob-giu],[data-ob-via],[data-ob-add],[data-ob-ogni],[data-ob-arch],[data-ob-ripr]');if(!b)return;
  if(b.dataset.obAdd){const T=OB_TIPI.find(t=>t[0]===b.dataset.obAdd);
    obModifica(L=>L.push({id:'ob'+nuovoId(),tipo:T[0],nome:T[0]==='altro'?'Nuovo obiettivo':T[1],target:0,entro:'',dal:obMeseISO(obMeseN(oggiISO())),ogni:T[0]==='annuali'||T[0]==='regali'?true:undefined}));return}
  if(b.dataset.obVia!=null){const n=+b.dataset.obVia;obModifica(L=>L.splice(n,1));toast('Obiettivo tolto',true);return}
  if(b.dataset.obOgni!=null){const n=+b.dataset.obOgni;obModifica(L=>{L[n].ogni=!L[n].ogni;if(L[n].ogni&&!L[n].entro)toast('Scegli anche il mese della scadenza')});return}
  if(b.dataset.obArch!=null){const n=+b.dataset.obArch;UI.obArch=true;obModifica(L=>{const o=L[n];if(o.ogni){ // spesa annuale: si archivia il giro di quest'anno e l'obiettivo riparte
      L.push({...o,id:'ob'+nuovoId(),ogni:false,arch:true,archivio:obMeseISO(obMeseN(oggiISO())),speso:+o.target||0,nome:o.nome+' '+(o.entro||'').slice(0,4)});o.dal=obMeseISO(obMeseN(oggiISO())+1);if(o.entro){o.entro=obMeseISO(obMeseN(o.entro+'-01')+12)}}
    else{o.arch=true;o.archivio=obMeseISO(obMeseN(oggiISO()));o.speso=+o.target||0}});toast('Spostato tra i raggiunti: scrivi quanto hai speso davvero');return}
  if(b.dataset.obRipr!=null){const n=+b.dataset.obRipr;obModifica(L=>{delete L[n].arch;delete L[n].archivio});return}
  // ▲▼ tra gli obiettivi non archiviati
  const n=+(b.dataset.obSu??b.dataset.obGiu);obModifica(L=>{const vis=L.map((o,i)=>i).filter(i=>!L[i].arch), j=vis.indexOf(n), m=vis[b.dataset.obSu!=null?j-1:j+1];if(m==null)return;[L[n],L[m]]=[L[m],L[n]]});
});
window.addEventListener('resize',()=>{if(UI.pagina==='obiettivi')requestAnimationFrame(obFit)});

/* ===== Fatturare e risparmiare (Paolo 18/11/2026) =====
   "Quanto devo fatturare" e "Obiettivi di risparmio" in una schermata sola. I conti sono quelli di prima:
   - il risparmio che ti serve parte da quello che chiedono i tuoi obiettivi (se non scrivi tu una cifra);
   - gli obiettivi si pagano con quello che avanza dallo stipendio, mai col deposito Revolut. */
function pnSelMese(o,O){const y0=Math.floor(O.nOra/12);let h=`<option value="">senza scadenza</option>`;
  for(let y=y0;y<=y0+6;y++){h+=`<optgroup label="${y}">`;for(let m=(y===y0?O.nOra%12:0);m<12;m++){const v=`${y}-${String(m+1).padStart(2,'0')}`;h+=`<option value="${v}" ${o.entro===v?'selected':''}>${MESI3[m]} ${y}</option>`}h+='</optgroup>'}
  if(o.entro&&obMeseN(o.entro+'-01')<O.nOra&&!o.ogni)h+=`<option value="${o.entro}" selected>${obMeseTxt(obMeseN(o.entro+'-01'))}</option>`;
  if(o.ogni&&o.fine!=null&&!(o.entro||'').startsWith(String(Math.floor(o.fine/12))))h=h.replace(`value="${obMeseISO(o.fine)}"`,`value="${obMeseISO(o.fine)}" selected`);
  return `<select data-ob="${o.i}" data-ob-k="entro">${h}</select>`}