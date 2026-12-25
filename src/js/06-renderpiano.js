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
  const nf=v=>numIt(Math.round(v)).replace(/,00$/,''), eu=v=>(v<-0.5?'−\u00a0':'')+'€\u00a0'+nf(Math.abs(v));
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
  const avz=(v,stip)=>v==null?`<div class="v">—</div><div class="s">manca lo stipendio del trimestre prima</div>`:`<div class="v"><span class="${v>=0?'pos':'neg'}">${v>=0?'+\u00a0':''}${eu(v)}</span></div><div class="s">stipendio ${eu(stip/3)} al mese</div>`;
  let h='<div></div>'+Q.map(x=>`<div class="t4-h ${x.stato}"><b>${ROMANI[x.q-1]} trimestre</b><small>${MESI3[x.q*3-3]}–${MESI3[x.q*3-1]} · ${x.stato==='chiuso'?'chiuso':x.stato==='corso'?'in corso':'da venire'}</small></div>`).join('')
    +`<div class="t4-h anno"><b>Anno ${a}</b><small>totale</small></div><div class="t4-h fut" title="Stima dalla Previsione ${N}"><b>I trim ${N}</b><small>gen–mar · stima</small></div>`;
  L.forEach(([n,sub],i)=>{const last=i===L.length-1?' last':'';h+=`<div class="t4-l"><b>${n}</b><small>${sub}</small></div>`;
    Q.forEach(x=>{const r=x.r,d=x.d;let c='';
      if(i===0)c=`<div class="v">${eu(r.inc)}</div><div class="s">${x.nF} fattur${x.nF===1?'a':'e'}</div>`;
      if(i===1){const res=d.accant-d.spostato-(d.coperto||0), pass=x.stato!=='fut';
        c=`<div class="v t4-acc-v"><span>${eu(d.accant)}</span>${accBottoni(a,x.q,d)}</div><div class="s">${d.accant<0.5?'niente da accantonare':res<0.5?`<span class="t4-ok si">✓ ${d.coperto>0.5?'coperto':'spostato'}</span>`:pass?`<span class="t4-ok no tb-clic" data-tb-acc="${Math.round(res*100)/100}" data-tb-per="${a}-${x.q}" title="Clicca per registrare il giroconto Unicredit → Revolut">da spostare ${eu(res)}</span>`:`<span class="t4-ok da">a ${MESI3[x.q*3%12]}</span>`}</div>`}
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
    if(i===4){const ok=Q.filter(x=>x.r.avanzo!=null), v=ok.reduce((t,x)=>t+x.r.avanzo,0);c=`<div class="v"><span class="${v>=0?'pos':'neg'}">${v>=0?'+\u00a0':''}${eu(v)}</span></div><div class="s">${ok.filter(x=>x.r.avanzo>=0).length} su ${ok.length} in attivo</div>`}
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
