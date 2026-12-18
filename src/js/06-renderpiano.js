function renderPiano(){
  const X=qdfDati(), O=obDati(), e0=v=>(v<-0.5?'− ':'')+'€ '+numIt(Math.abs(Math.round(v))).replace(/,00$/,''), n0=v=>numIt(Math.round(v)).replace(/,00$/,'');
  const nmO=MESI[O.nOra%12], qT=`${O.a}-${Math.ceil(((O.nOra%12)+1)/3)}`;
  const ora=X.Q.find(q=>q.stato==='in corso'), manca=ora?X.lordoQ-ora.inc-ora.attese:null;
  const barK=(pc,cl)=>`<span class="pn-kb ${cl||''}"><i style="width:${Math.max(0,Math.min(100,pc))}%"></i></span>`;
  const kpi=(cls,ic,tit,val,sub,extra,att)=>`<div class="pn-k ${cls}" ${att||''}><div class="pn-k-t"><span class="pn-k-i">${ico(ic)}</span>${tit}</div><div class="pn-k-v">${val}</div><div class="pn-k-s">${sub}</div>${extra||''}</div>`;
  const gap=O.servono<0.5?0:O.servono-O.A, ok=gap<=0.5, mett=O.quota>0.5||O.fattoOra;
  const kpis=kpi('c-menta','fattura','Da fatturare a trimestre',e0(X.prestQ),`cioè ${e0(X.prestQ/3)} al mese di prestazioni`)
    +kpi(manca!=null&&manca>0.5?'c-rosso':'c-salvia','calendario',ora?`${ROMANI[ora.q-1]} trimestre: ${manca>0.5?'mancano':'ci sei'}`:'Trimestre in corso',manca==null?'—':e0(Math.abs(manca)),ora?`incassati ${e0(ora.inc)}${ora.attese>0.5?' + '+e0(ora.attese)+' attesi':''} su ${e0(X.lordoQ)}`:'nessun trimestre in corso',ora?barK((ora.inc+ora.attese)/X.lordoQ*100):'',ora?`data-trim-home="${ora.q}" title="Clicca per il trimestre"`:'')
    +kpi(O.A<-0.5?'c-rosso':'c-beige','netto','Ti avanza in media',e0(O.A)+'<small> al mese</small>','nei prossimi 12 mesi: stipendio − fisse − variabili')
    +kpi(O.fattoOra?'c-salvia':'c-giallo','salvadanaio',`Da mettere da parte a ${nmO}`,e0(O.quota),!mett?'nessun obiettivo da riempire':O.fattoOra?'<b>fatto ✓</b> · clicca per annullare':'per gli obiettivi · clicca quando è fatto',mett?barK(O.fattoOra?100:0,'w'):'',mett?`data-ob-mese="${O.meseOra}" title="Segna se li hai messi da parte questo mese"`:'');
  // 1 · quanto ti serve
  const nRif=X.rif.length===12?'tutto l\'anno':`media ${MESI[X.rif[0]-1].slice(0,3)}–${MESI[X.rif[X.rif.length-1]-1].slice(0,3)}`;
  const campo=(k,tit,sub,col,ic)=>{const man=X.I[k]!=null&&X.I[k]!=='', val=k==='fis'?X.F:k==='var'?X.V:k==='att'?X.A:X.R;
    return `<div class="pn-r"><span class="pn-ico" style="--b:${col}">${ico(ic)}</span><span class="pn-r-t"><b>${tit}</b><small>${sub}${man?` · <button class="qf-rip" data-qdf-rip="${k}">↺ ${e0(X.auto[k])}</button>`:''}</small></span><span class="dp-eur pn-in ${man?'man':''}">€<input data-qdf="${k}" inputmode="decimal" value="${n0(val)}"></span></div>`};
  const pct=Math.round(X.perc*100)+'%';
  const seg=[[X.nettoQ,'var(--giallo)','stipendio × 3'],[X.A*3,'var(--cappuccino)','attività'],[X.lordoQ*X.perc,'var(--lavanda-ch)','accant. '+pct]];
  const sVar=X.tetto!=null&&(X.I.var==null||X.I.var==='')?(X.cop>0.5?'tetto + spese di coppia':'il tuo tetto del mese'):'da Unicredit, '+nRif;
  const c1=`<section class="tq-p pn-p pn-serve"><h3>${ico('variabili')} Quanto ti serve al mese<small>scrivi le cifre, il resto si aggiorna</small></h3>
    ${campo('fis','Spese fisse','da Unicredit, '+nRif,'var(--azzurro)','fisse')}
    ${campo('var','Spese variabili',sVar,'var(--lavanda-ch)','variabili')}
    ${campo('ris','Risparmio',O.servono>0.5?'quello che chiedono i tuoi obiettivi':'scegli tu: deve avanzare ogni mese','var(--cappuccino)','salvadanaio')}
    <div class="pn-stip"><span>Stipendio che ti serve</span><b>${e0(X.stip)}<small> al mese</small></b></div>
    ${campo('att','Spese per l\'attività','pagate da Unicredit, '+nRif,'var(--rosa-ch)','fiscali')}
    <div class="pn-casc"><div class="pn-casc-t"><span>Da incassare ogni trimestre<small>lordo, con il 4% e il bollo</small></span><b>${e0(X.lordoQ)}</b></div>
      <div class="pn-stack">${seg.map(s=>`<i style="flex:${Math.max(0.0001,s[0])};background:${s[1]}" title="${s[2]}: ${e0(s[0])}"></i>`).join('')}</div>
      <div class="pn-leg">${seg.map(s=>`<span><i style="background:${s[1]}"></i>${s[2]} <b>${n0(s[0])}</b></span>`).join('')}</div></div>
    <div class="pn-fat"><span>Da fatturare ogni trimestre<small>prestazione: ${e0(X.prestQ/3)} al mese</small></span><b>${e0(X.prestQ)}</b></div></section>`;
  // 2 · trimestri (colonne a pillola) e mesi (avanzo, sopra/sotto lo zero)
  const mx=Math.max(X.lordoQ,...X.Q.map(q=>q.inc+q.attese),1)*1.06, tg=X.lordoQ/mx*100;
  const qv=X.Q.map(q=>{const t=q.inc+q.attese,d=t-X.lordoQ;return `<div class="pn-qv ${q.stato==='in corso'?'ora':''}"><b>${q.stato==='da venire'&&t<0.5?'—':e0(q.inc)}</b>${q.attese>0.5?`<small>+ ${n0(q.attese)} attesi</small>`:`<small>${q.nFat} fatture</small>`}</div>`}).join('');
  const qb=X.Q.map(q=>`<div class="pn-qb ${q.stato==='in corso'?'ora':q.stato==='da venire'?'fut':''} ${q.inc+q.attese>=X.lordoQ-0.5?'pieno':''}" data-trim-home="${q.q}" title="${ROMANI[q.q-1]} trimestre (${q.stato}): incassati ${e0(q.inc)}${q.attese>0.5?', attesi '+e0(q.attese):''}. Clicca per il trimestre"><i class="inc" style="height:${q.inc/mx*100}%"></i><i class="att" style="height:${q.attese/mx*100}%;bottom:${q.inc/mx*100}%"></i></div>`).join('');
  const ql=X.Q.map(q=>{const t=q.inc+q.attese,d=t-X.lordoQ;return `<div class="pn-ql ${q.stato==='in corso'?'ora':''}"><b>${ROMANI[q.q-1]} trim</b>${q.stato==='da venire'&&t<0.5?`<small>da venire</small>`:`<span class="tq-d ${d>=-0.5?'ok':'no'}">${d>=-0.5?'+ '+n0(d):'− '+n0(-d)}</span>`}</div>`}).join('');
  const MM=O.M.concat(O.MN.slice(0,3)), mP=Math.max(1,...MM.map(x=>x.r||0)), mN=Math.max(0,...MM.map(x=>-(x.r||0))), z=mP/(mP+mN)*100;
  const tip=x=>`${MESI[x.m-1]} ${x.a}${x.fut?' (previsto)':''}: stipendio ${x.st==null?'—':e0(x.st)} − fisse ${e0(x.F)} − variabili ${e0(x.V)} = ${x.r==null?'—':e0(x.r)}`;
  const anno=MM.filter(x=>x.r!=null&&x.a===O.a).reduce((s,x)=>s+x.r,0);
  const mesi=`<div class="pn-m" style="--z:${z}%">${MM.map(x=>{const h=x.r==null?0:Math.abs(x.r)/(mP+mN)*100;return `<div class="pn-mc ${x.cor?'ora':''} ${x.fut?'fut':''} ${x.a!==O.a?'dopo':''}" title="${tip(x)}"><span class="pn-mt">${x.r==null?'<i class="vuoto"></i>':`<i class="${x.r<-0.5?'no':'ok'}" style="height:${h}%;${x.r<-0.5?'top:var(--z)':'bottom:calc(100% - var(--z))'}"></i>`}</span><small>${MESI3[x.m-1].slice(0,1)}</small></div>`}).join('')}</div>`;
  const c2=`<section class="tq-p pn-p pn-trim"><h3>${ico('anno')} Come stai andando nel ${X.a}<small><i class="pn-lg inc"></i>incassato <i class="pn-lg att"></i>atteso <i class="pn-lg tg"></i>ti serve</small></h3>
    <div class="pn-qs"><div class="pn-q4">${qv}</div><div class="pn-q4 pn-qg" style="--tg:${tg}%">${qb}<em class="pn-tg"><span>${e0(X.lordoQ)}</span></em></div><div class="pn-q4">${ql}</div></div>
    ${X.stipMedio!=null?`<p class="pn-nota">Con quanto incassi di solito ${X.stipMedio>=X.stip-0.5?`<b class="ok">ci stai dentro</b>: avanzano ${e0(X.stipMedio-X.stip)} al mese.`:`<b class="no">mancano ${e0(X.stip-X.stipMedio)} al mese</b> di stipendio.`}</p>`:''}
    <div class="pn-mh"><span>${ico('calendario')} Ti avanza ogni mese</span><small>gen ${O.a} – mar ${O.a+1} · nel ${O.a} <b class="${anno<-0.5?'no':'ok'}">${anno<-0.5?'− ':'+ '}${n0(Math.abs(anno))}</b></small></div>${mesi}</section>`;
  // 3 · obiettivi a schede colorate
  const card=(o,j)=>{const pc=o.target>0.5?Math.min(100,o.hai/o.target*100):0;
    const st=o.fatto?['ok','raggiunto ✓']:o.target<0.5?['neutro','scrivi la cifra']:o.fine==null?['neutro',o.pronto!=null?'pronto a '+obMeseTxt(o.pronto):'non ci arrivi']:o.inTempo?['ok','in tempo']:['no',o.pronto!=null?'in ritardo di '+(o.pronto-o.fine)+(o.pronto-o.fine===1?' mese':' mesi'):'non ci arrivi'];
    return `<div class="pn-ob ${o.fatto?'fatto':''}" style="--oc:${o.col}">
      <div class="pn-ob-h"><span class="pn-ico">${ico(o.ic)}</span><input class="ob-nome" data-ob="${o.i}" data-ob-k="nome" value="${esc(o.nome)}">${O.perc?`<span class="ob-pc"><input data-ob="${o.i}" data-ob-k="perc" inputmode="numeric" value="${o.pc||''}" placeholder="—">%</span>`:''}
        <span class="ob-az"><button data-ob-su="${o.i}" title="Più importante" ${j?'':'disabled'}>▲</button><button data-ob-giu="${o.i}" title="Meno importante" ${j<O.L.length-1?'':'disabled'}>▼</button><button data-ob-via="${o.i}" title="Togli l'obiettivo">✕</button></span></div>
      <div class="pn-ob-v"><b>${e0(o.hai)}</b><span>di</span><span class="dp-eur pn-in">€<input data-ob="${o.i}" data-ob-k="target" inputmode="decimal" value="${o.target?n0(o.target):''}" placeholder="quanto"></span><em>${Math.round(pc)}%</em></div>
      <div class="pn-ob-bar"><i style="width:${pc}%"></i></div>
      <div class="pn-ob-f"><span class="ob-en">entro ${pnSelMese(o,O)}<button class="ob-ogni ${o.ogni?'on':''}" data-ob-ogni="${o.i}" title="${o.ogni?'Si ripete ogni anno: clicca per toglierlo':'Spesa che torna ogni anno (bollo, assicurazione, regali): clicca per ripeterla'}">↻</button></span>
        ${o.fatto?`<button class="ob-arch" data-ob-arch="${o.i}" title="Segna quanto hai speso e spostalo tra i raggiunti">archivia ✓</button>`:o.alMese!=null?`<span class="pn-ob-m"><b>${e0(o.alMese)}</b> al mese</span>`:''}<span class="tq-d ${st[0]}">${st[1]}</span></div></div>`};
  const arch=O.arch.length?`<details class="ob-ar" ${UI.obArch?'open':''}><summary>Raggiunti e archiviati <b>${O.arch.length}</b></summary>${O.arch.map(o=>`<div class="ob-ar-r"><i style="background:${o.col}"></i><span>${esc(o.nome)}<small>${o.archivio?obMeseTxt(obMeseN(o.archivio+'-01')):''} · obiettivo ${e0(o.target)}</small></span>
      <label>speso <span class="dp-eur ob-in">€<input data-ob="${o.i}" data-ob-k="speso" inputmode="decimal" value="${o.speso!=null?n0(o.speso):''}"></span></label><button class="ob-ripr" data-ob-ripr="${o.i}" title="Rimettilo tra gli obiettivi">↺</button></div>`).join('')}</details>`:'';
  const add=`<div class="pn-add">${OB_TIPI.map(t=>`<button data-ob-add="${t[0]}" title="Aggiungi un obiettivo: ${t[1]}"><i style="background:${t[3]}"></i>${t[1]}</button>`).join('')}</div>`;
  const modo=`<span class="ob-pil ob-modo"><button data-ob-modo="ordine" class="${O.perc?'':'on'}">uno dopo l'altro</button><button data-ob-modo="perc" class="${O.perc?'on':''}">in %</button></span>`;
  const piede=O.L.some(o=>!o.fatto&&o.target>0.5)?`<div class="pn-piede ${ok?'ok':'no'}" data-tb-tet="${qT}" title="Clicca per cambiare il tetto delle variabili"><span>${ok?(O.servono>0.5?`Per le scadenze servono ${e0(O.servono)} al mese: <b>bastano gli avanzi</b>`:'Nessuna scadenza da rispettare'):`Per le scadenze togli <b>${e0(gap)} al mese</b> alle variabili${O.tm!=null?` (tetto da ${n0(O.tm)} a ${n0(Math.max(0,O.tm-gap))})`:''}`}</span><em>tetto →</em></div>`:'';
  const c3=`<section class="tq-p pn-p pn-obs"><h3>${ico('salvadanaio')} I tuoi obiettivi ${modo}<small>${O.perc?'l\'avanzo si divide in %':'l\'avanzo va prima al 1°'}</small></h3>
    <div class="pn-obl">${O.L.length?O.L.map(card).join(''):`<p class="pn-vuoto">Non hai ancora obiettivi. Scegline uno qui sotto, scrivi quanto ti serve ed entro quando: ti dico quanto mettere da parte ogni mese.</p>`}${arch}</div>
    ${piede}<div class="pn-addt">Aggiungi un obiettivo</div>${add}</section>`;
  $('#main').innerHTML=`<div class="tq pn"><div class="tq-testa"><h1>Fatturare e risparmiare</h1><span class="tq-mesi">${X.a}</span><span class="tb-scen">le cifre che scrivi restano salvate per il ${X.a} · gli obiettivi si pagano con quello che avanza dallo stipendio</span></div>
    <div class="pn-kpi">${kpis}</div><div class="pn-g">${c1}${c2}${c3}</div></div>`;
  pnFit();requestAnimationFrame(pnFit);if(document.fonts&&document.fonts.status!=='loaded')document.fonts.ready.then(pnFit);
}
// una schermata sola: la griglia prende l'altezza che resta, l'elenco degli obiettivi scorre al suo interno
function pnFit(){const g=document.querySelector('.tq.pn .pn-g');if(!g)return;g.style.height='';
  const se=document.scrollingElement, z=parseFloat(getComputedStyle(g.closest('[data-zoom]')||g).zoom)||1;
  const h=(innerHeight/z)-(g.getBoundingClientRect().top/z)-14;g.style.height=Math.max(430,h)+'px';
  if(se.scrollHeight>se.clientHeight+1)g.style.height=Math.max(430,g.offsetHeight-(se.scrollHeight-se.clientHeight)-2)+'px'}
window.addEventListener('resize',()=>{if(UI.pagina==='fatturare')requestAnimationFrame(pnFit)});

// Paolo 1/12/2026: al posto delle 4 pagine Trimestre una sola pagina con una colonna per trimestre,
// la colonna dell'anno e il I trimestre dell'anno dopo (stima dalla Previsione).
function renderTrimestri(){conScen(()=>{ // segue il tasto incassato/previsto (Paolo 6/12): con 'incassato' le fatture non ancora incassate non contano; le spese restano sempre intere (pagate + previste), come deciso il 19/11
  const a=S.anno, N=a+1, o=new Date(), oQ=o.getFullYear()===a?Math.ceil((o.getMonth()+1)/3):(o.getFullYear()>a?5:0);
  const nf=v=>numIt(Math.round(v)).replace(/,00$/,''), eu=v=>(v<-0.5?'− ':'')+'€ '+nf(Math.abs(v));
  const fis=['inarcassa','tasse stato'];
  const Q=[1,2,3,4].map(q=>{const r=trimB(a,q), d=datiTrim(a,q), mesi=[q*3-2,q*3-1,q*3];
    const fisc=S.movimenti.filter(x=>annoDi(x.data)===a&&mesi.includes(meseDi(x.data))&&fis.includes(x.cat));
    return {q,r:r||{inc:0,att:0,netto:0,stip:null,fis:0,vari:0,avanzo:null},d:d||{accant:0,spostato:0},fisc,nF:(pvBase()==='prev'?S.fatture:datiFatture(a).filter(x=>x.inc).map(x=>x.f)).filter(f=>annoDi(f.data)===a&&Math.ceil(meseDi(f.data)/3)===q).length,stato:q<oQ?'chiuso':q===oQ?'corso':'fut'}});
  // I trimestre dell'anno dopo: dalla Previsione (entrate scritte lì, altrimenti come il I trim di quest'anno)
  const D=datiPrevisione(a,pvVaX(N)), s3=v=>(v[1]||0)+(v[2]||0)+(v[3]||0), perc=S.impostazioni.accantonamento[N]??S.impostazioni.accantonamento[a]??0.25;
  const incP=s3(D.totE), ipotesi=incP<0.5, inc=ipotesi?Q[0].r.inc:incP, acc=inc*perc, stip=Q[3].r.netto, fN=s3(D.fisse), vN=s3(D.vari);
  const pagN=D.pag.filter(x=>meseDi(x.data)<=3);
  const P={inc,acc,netto:inc-acc,stip,fis:fN,vari:vN,avanzo:stip==null?null:stip-fN-vN,tFis:s3(D.fis),mesiFis:[...new Set(pagN.map(x=>meseDi(x.data)))]};
  const L=[['Incassato','fatture incassate nel trimestre'],['Accantonamento','da spostare sul Revolut'],['Netto','= stipendio del trimestre dopo'],['Spese','fisse + variabili, da Unicredit'],['Avanza / manca','stipendio − spese'],['Tasse e Inarcassa','pagamenti del trimestre']];
  const mesiTxt=ms=>ms.map(m=>MESI3[m-1]).join(', ');
  const spese=(f,v)=>{const t=Math.max(f+v,1);return `<div class="v">${eu(f+v)}</div><div class="t4-bar"><i style="width:${f/t*100}%;background:var(--azzurro)"></i><i style="width:${v/t*100}%;background:var(--lavanda)"></i></div><div class="s">fisse ${eu(f)} · variabili ${eu(v)}</div>`};
  const avz=(v,stip)=>v==null?`<div class="v">—</div><div class="s">manca lo stipendio del trimestre prima</div>`:`<div class="v"><span class="${v>=0?'pos':'neg'}">${v>=0?'+ ':''}${eu(v)}</span></div><div class="s">stipendio ${eu(stip/3)} al mese</div>`;
  let h='<div></div>'+Q.map(x=>`<div class="t4-h ${x.stato}"><b>${ROMANI[x.q-1]} trimestre</b><small>${MESI3[x.q*3-3]}–${MESI3[x.q*3-1]} · ${x.stato==='chiuso'?'chiuso':x.stato==='corso'?'in corso':'da venire'}</small></div>`).join('')
    +`<div class="t4-h anno"><b>Anno ${a}</b><small>totale</small></div><div class="t4-h fut" title="Stima dalla Previsione ${N}"><b>I trim ${N}</b><small>gen–mar · stima</small></div>`;
  L.forEach(([n,sub],i)=>{const last=i===L.length-1?' last':'';h+=`<div class="t4-l"><b>${n}</b><small>${sub}</small></div>`;
    Q.forEach(x=>{const r=x.r,d=x.d;let c='';
      if(i===0)c=`<div class="v">${eu(r.inc)}</div><div class="s">${x.nF} fattur${x.nF===1?'a':'e'}</div>`;
      if(i===1){const res=d.accant-d.spostato-(d.coperto||0), pass=x.stato!=='fut';
        c=`<div class="v">${eu(d.accant)}</div><div class="s">${d.accant<0.5?'niente da accantonare':res<0.5?`<span class="t4-ok si">✓ ${d.coperto>0.5?'coperto':'spostato'}</span>`:pass?`<span class="t4-ok no tb-clic" data-act="dafare" title="Si registra da Da fare, in alto">da spostare ${eu(res)}</span>`:`<span class="t4-ok da">a ${MESI3[x.q*3%12]}</span>`}</div>`}
      if(i===2)c=`<div class="v">${eu(r.netto)}</div><div class="s">${eu(r.netto/3)} al mese da ${MESI3[x.q*3%12]}</div>`;
      if(i===3)c=spese(r.fis,r.vari);
      if(i===4)c=avz(r.avanzo,r.stip);
      if(i===5){const t=x.fisc.reduce((s,m)=>s+m.eur,0);c=`<div class="v">${t>0.5?eu(t):'—'}</div><div class="s">${x.fisc.length?x.fisc.length+(x.fisc.length>1?' pagamenti':' pagamento')+': '+mesiTxt([...new Set(x.fisc.map(m=>meseDi(m.data)))]):'nessun pagamento'}</div>`}
      h+=`<div class="t4-c${last}">${c}</div>`});
    // colonna anno
    const sm=k=>Q.reduce((t,x)=>t+(k(x)||0),0);let c='';
    if(i===0)c=`<div class="v">${eu(sm(x=>x.r.inc))}</div><div class="s">${sm(x=>x.nF)} fatture</div>`;
    if(i===1)c=`<div class="v">${eu(sm(x=>x.d.accant))}</div><div class="s">spostati ${eu(sm(x=>x.d.spostato))}</div>`;
    if(i===2)c=`<div class="v">${eu(sm(x=>x.r.netto))}</div><div class="s">${eu(sm(x=>x.r.netto)/12)} al mese</div>`;
    if(i===3)c=`<div class="v">${eu(sm(x=>x.r.fis+x.r.vari))}</div><div class="s">${eu(sm(x=>x.r.fis+x.r.vari)/12)} al mese</div>`;
    if(i===4){const ok=Q.filter(x=>x.r.avanzo!=null), v=ok.reduce((t,x)=>t+x.r.avanzo,0);c=`<div class="v"><span class="${v>=0?'pos':'neg'}">${v>=0?'+ ':''}${eu(v)}</span></div><div class="s">${ok.filter(x=>x.r.avanzo>=0).length} su ${ok.length} in attivo</div>`}
    if(i===5)c=`<div class="v">${eu(sm(x=>x.fisc.reduce((t,m)=>t+m.eur,0)))}</div><div class="s">${sm(x=>x.fisc.length)} pagamenti</div>`;
    h+=`<div class="t4-c anno${last}">${c}</div>`;
    // I trimestre dell'anno dopo
    c='';
    if(i===0)c=`<div class="v">${eu(P.inc)}</div><div class="s">${ipotesi?`come il I trim ${a}`:`entrate della Previsione ${N}`}</div>`;
    if(i===1)c=`<div class="v">${eu(P.acc)}</div><div class="s"><span class="t4-ok da">${Math.round(perc*100)}% · ad apr</span></div>`;
    if(i===2)c=`<div class="v">${eu(P.netto)}</div><div class="s">${eu(P.netto/3)} al mese da apr</div>`;
    if(i===3)c=spese(P.fis,P.vari);
    if(i===4)c=avz(P.avanzo,P.stip);
    if(i===5)c=`<div class="v">${P.tFis>0.5?eu(P.tFis):'—'}</div><div class="s">${P.mesiFis.length?'dal Revolut: '+mesiTxt(P.mesiFis):'nessun pagamento'}</div>`;
    h+=`<div class="t4-c fut${last}">${c}</div>`;
  });
  $('#main').innerHTML=`<div class="t4"><div class="tq-testa"><h1>Trimestri ${a}</h1><span class="tq-mesi">i numeri di ogni trimestre</span><span class="tb-scen" title="Si cambia con il tasto in alto">${pvBase()==='prev'?'fatture previste comprese':'solo fatture incassate'}</span><span class="tb-scen" title="La colonna in grigio è una stima: spese dalla Previsione ${N}, stipendio = netto del IV trim ${a}">in grigio: stima</span></div><div class="t4-g">${h}</div></div>`;
})}
