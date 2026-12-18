/* ===== Panoramica (revisione 18/12/2026) =====
   Risponde in un colpo d'occhio a: quanto posso ancora spendere, quanto ho, come va l'anno, cosa devo fare.
   Usa solo funzioni di calcolo già esistenti (h3Dati, budStip, h3Anno, sommeBolle, calEventi, datiFatture):
   nessuna logica contabile nuova. */
function paE(v,d){return (v<-0.005?'− ':'')+'€ '+(d?numIt(Math.abs(v)):numIt(Math.abs(Math.round(v))).replace(/,00$/,''))}
function paMesi(a){ // entrate e spese (fisse + variabili) mese per mese, pagate e previste: le stesse bolle della Home
  return MESI.map((n,i)=>{const B=sommeBolle(a,i+1);return {m:i+1,eP:B.entrate.pag,eV:B.entrate.prv,sP:B.fisse.pag+B.variabili.pag,sV:B.fisse.prv+B.variabili.prv}});
}
function paGruppi(a,m){ // spese del mese per gruppo, con la media dei mesi conclusi
  const o=new Date(), conclusi=a<o.getFullYear()?12:a===o.getFullYear()?o.getMonth():0;
  const G=S.gruppi.filter(g=>g.tipo==='spesa');
  const som=(g,mm,ok)=>S.movimenti.filter(x=>!x.giro&&annoDi(x.data)===a&&meseDi(x.data)===mm&&(gruppoDi(x.cat)||{}).id===g.id&&x.eur>0&&(ok==null||!!x.ok===ok)).reduce((s,x)=>s+x.eur,0);
  return G.map(g=>{let t=0;for(let k=1;k<=conclusi;k++)t+=som(g,k);return {g,pag:som(g,m,true),prv:som(g,m,false),media:conclusi?t/conclusi:null}});
}
function paSegnali(a,m){ // voci del mese molto sopra la loro media (almeno +30% e +30 €), al massimo 2
  const o=new Date(), conclusi=a===o.getFullYear()?o.getMonth():a<o.getFullYear()?12:0;if(conclusi<3)return [];
  const per={};S.movimenti.filter(x=>!x.giro&&x.eur>0&&annoDi(x.data)===a&&meseDi(x.data)<=m).forEach(x=>{const k=x.cat;per[k]=per[k]||Array(13).fill(0);per[k][meseDi(x.data)]+=x.eur});
  const out=[];for(const [k,v] of Object.entries(per)){const g=(gruppoDi(k)||{}).id;if(g==="attivita"||g==="entrate")continue;
    const mesiUsati=v.slice(1,conclusi+1).filter(x=>x>0);if(mesiUsati.length<3)continue;
    const med=mesiUsati.reduce((s,x)=>s+x,0)/mesiUsati.length, ora=v[m];
    if(ora>med*1.3&&ora-med>30)out.push({k,ora,med,p:Math.round((ora/med-1)*100)})}
  return out.sort((x,y)=>(y.ora-y.med)-(x.ora-x.med)).slice(0,2);
}
function renderPanoramica(){
  const X=h3Dati(), {a,m}=X, d=new Date(), nm=MESI[m-1], Nm=nm[0].toUpperCase()+nm.slice(1);
  const GS=['domenica','lunedì','martedì','mercoledì','giovedì','venerdì','sabato'];
  // 1 · quanto posso ancora spendere
  const P=budStip(a,m), conT=P.T!=null&&P.completo, resta=conT?P.rim:P.restaStip, tot=conT?(P.T0+P.agg):P.stip;
  const fis=Math.min(P.fisse,tot), vari=Math.max(0,Math.min(P.sp,tot-fis)), pace=X.gOggi?(X.gOggi-0.5)/X.giorniMese:null;
  const gg=X.gRest&&resta>0.5?resta/X.gRest:null;
  const h1=`<div class="pa-h ${resta<-0.5?'no':''}" data-tb-tet="${a}-${Math.ceil(m/3)}" title="${conT?'Budget del mese: clicca per cambiarlo':'Non hai fissato un budget: questo è stipendio − spese fisse − variabili. Clicca per fissarlo'}">
    <small>Puoi ancora spendere a ${nm}</small><b class="pa-hv">${paE(resta)}</b>
    <i class="pa-bar">${tot>0?`<i class="f" style="width:${fis/tot*100}%"></i><i class="v" style="width:${vari/tot*100}%"></i>`:''}${pace!=null?`<em style="left:${pace*100}%" title="Oggi: ${Math.round(pace*100)}% del mese"></em>`:''}</i>
    <span class="pa-hs"><span>${gg!=null?`${paE(gg)} al giorno fino al ${X.giorniMese}`:resta<-0.5?'oltre il budget':'—'}</span><span>${conT?`budget ${paE(P.T0)}${P.agg>0.5?' + '+paE(P.agg):''}`:`stipendio ${paE(P.stip)}`} − fisse ${paE(P.fisse)} − variabili ${paE(P.sp)}</span></span></div>`;
  // 2 · liquidità
  const pos=X.conti.filter(r=>r.cifra>0.5), sPos=pos.reduce((s,r)=>s+r.cifra,0);
  const h2=`<div class="pa-h" data-sez="conti" title="Apri Conti e risparmi"><small>Liquidità oggi</small><b class="pa-hv m">${X.corr?paE(X.tuoi,1):'—'}</b>
    <i class="pa-bar pa-comp">${pos.map(r=>`<i style="width:${r.cifra/sPos*100}%;--c:${r.c.colore}" title="${esc(r.tit.replace(/<[^>]+>/g,''))}: ${euro(r.cifra)}"></i>`).join('')}</i>
    <span class="pa-hs"><span>${X.conti.length} conti, cointestato per la tua quota</span></span></div>`;
  // 3 · incassato
  const LF=datiFatture(a), inc=LF.filter(x=>x.inc).reduce((s,x)=>s+x.c.conBollo,0), tutto=LF.reduce((s,x)=>s+x.c.conBollo,0);
  const h3=`<div class="pa-h" data-pag="fatture" title="Apri Fatture"><small>Incassato ${a}</small><b class="pa-hv m">${paE(inc)}</b>
    <i class="pa-bar"><i class="e" style="width:${tutto?inc/tutto*100:0}%"></i><i class="e rt" style="width:${tutto?(tutto-inc)/tutto*100:0}%"></i></i>
    <span class="pa-hs"><span>${tutto?Math.round(inc/tutto*100):0}% del previsto · ${LF.filter(x=>x.inc).length} di ${LF.length} fatture</span><span>${paE(tutto)}</span></span></div>`;
  // 4 · accantonato
  const Y=h3Anno(X), accF=X.fare.find(f=>/^data-tb-acc/.test(f.att||'')&&!f.st);
  const h4=`<div class="pa-h" data-pag="trimestre" title="Apri Trimestri"><small>Accantonato per tasse e Inarcassa</small><b class="pa-hv m">${paE(Y.spo)}</b>
    <i class="pa-bar"><i class="a" style="width:${Y.acc?Math.min(100,Y.spo/Y.acc*100):0}%"></i></i>
    <span class="pa-hs"><span>${Y.acc?Math.round(Y.spo/Y.acc*100):100}% di ${paE(Y.acc)}</span>${accF?`<button class="pa-link" ${accF.att}>sposta ${accF.cifra} →</button>`:''}</span></div>`;
  // conti
  const conti=`<section class="pa-b pa-conti"><header><span class="pa-t">Conti oggi</span><button class="pa-link" data-sez="conti">Conti e risparmi →</button></header>
    ${X.conti.map(r=>`<div class="pa-r" ${r.c.tipo==='cointestato'?'data-sez="cointestato"':`data-pa-conto="${esc(r.c.id)}"`}><i class="sw" style="--c:${r.c.colore}"></i><span class="pa-rt">${esc(r.tit.replace(/<[^>]+>/g,''))}</span><b class="num ${r.cifra<-0.005?'neg':Math.abs(r.cifra)<0.005?'zero':''}">${numIt(r.cifra)}</b></div>`).join('')}
    <div class="pa-r tot"><i></i><span class="pa-rt">Totale</span><b class="num">${numIt(X.tuoi)}</b></div></section>`;
  // gruppi
  const GR=paGruppi(a,m), FA=S.gruppi.filter(g=>g.tipo==='fiscale').map(g=>{const t=S.movimenti.filter(x=>!x.giro&&x.eur>0&&annoDi(x.data)===a&&meseDi(x.data)===m&&(gruppoDi(x.cat)||{}).id===g.id).reduce((s,x)=>s+x.eur,0);return {g,t}}), gmax=Math.max(1,...GR.map(r=>Math.max(r.pag+r.prv,r.media||0)));
  const gruppi=`<section class="pa-b pa-gr"><header><span class="pa-t">Spese di ${nm} per gruppo</span><span class="pa-leg"><i class="tk"></i>media mensile</span></header>
    ${GR.map(r=>`<div class="pa-r g" data-an-vai="g:${esc(r.g.id)}" data-m="${m}" title="${esc(r.g.nome)}: pagate ${euro(r.pag)}${r.prv>0.5?', previste '+euro(r.prv):''}${r.media!=null?' · media '+euro(r.media):''}"><span class="pa-rt"><i class="sw" style="--c:${r.g.colore}"></i>${esc(r.g.nome)}</span>
      <span class="pa-gb">${r.pag>0.5?`<i class="p" style="width:${r.pag/gmax*100}%;--c:${r.g.colore}"></i>`:''}${r.prv>0.5?`<i class="r" style="width:${r.prv/gmax*100}%;--c:${r.g.colore}"></i>`:''}${r.media!=null?`<em style="left:${r.media/gmax*100}%"></em>`:''}</span>
      <b class="num">${numIt(Math.round(r.pag+r.prv)).replace(/,00$/,'')}</b></div>`).join('')}${FA.filter(f=>f.t>0.5).map(f=>`<div class="pa-r g nota" data-an-vai="g:${esc(f.g.id)}" data-m="${m}"><span class="pa-rt"><i class="sw" style="--c:${f.g.colore}"></i>${esc(f.g.nome)}</span><span class="pa-nt">dal Revolut, fuori dal budget</span><b class="num">${numIt(Math.round(f.t)).replace(/,00$/,'')}</b></div>`).join('')}</section>`;
  // prossimi 30 giorni
  const ag=X.ag(30).filter(x=>x.data>=X.oggi), dd=iso=>`${iso.slice(8,10)}/${iso.slice(5,7)}`;
  const pros=`<section class="pa-b pa-pr"><header><span class="pa-t">Prossimi 30 giorni</span><button class="pa-link" data-pag="calendario">Calendario →</button></header>
    <div class="pa-lista">${ag.map(x=>{const att=x.tipo==='acc'?`data-act="dafare"`:`data-vedi-mov="${x.m.id}"`;return `<div class="pa-r ag ${x.ok?'':'prv'}" ${att}><span class="d">${dd(x.data)}</span><span class="pa-rt">${esc(x.det)}<small>${esc(x.sub)}</small></span><b class="num ${x.tipo==='ent'?'pos':''}">${x.tipo==='ent'?'+ ':''}${numIt(x.eur)}</b></div>`}).join('')||'<p class="pa-vuoto">Niente in programma nei prossimi 30 giorni.</p>'}</div></section>`;
  // da fare e segnali
  const AR=X.corr?h3AllarmeRev():null, SG=paSegnali(a,m);
  const fare=[...(AR?[{st:'no',tit:`Il Revolut non basta per il ${+AR.primo.d.slice(8)} ${MESI3[+AR.primo.d.slice(5,7)-1]}`,sub:`${(AR.primo.m.det||nomeCat(AR.primo.m.cat)).toLowerCase()}: sposta ${paE(Math.ceil(AR.min))} da Unicredit`,att:`data-rev-sposta="${Math.ceil(AR.min)}"`,az:'Registra'}]:[]),
    ...X.fare.filter(f=>f.st!=='fatto').map(f=>({...f,az:f.az?f.az.replace(' →','').replace(/^./,c=>c.toUpperCase()):''})),
    ...SG.map(s=>({st:'seg',tit:`${nomeCat(s.k)[0].toUpperCase()+nomeCat(s.k).slice(1)}: ${paE(s.ora)} a ${nm}`,sub:`+${s.p}% rispetto alla media di ${paE(s.med)}`,att:`data-an-vai="${esc(s.k)}" data-m="${m}"`,az:'Vedi'}))];
  const daf=`<section class="pa-b pa-df"><header><span class="pa-t">Da fare${fare.length?` · ${fare.length}`:''}</span></header>
    <div class="pa-lista">${fare.map(f=>`<div class="pa-f ${f.st}"><i class="pa-fi">${f.st==='no'?'!':f.st==='seg'?'↗':'→'}</i><span class="pa-rt"><b>${f.tit}</b><small>${f.sub}</small></span>${f.att?`<button class="pa-btn" ${f.att}>${f.az||'Apri'}</button>`:''}</div>`).join('')||'<p class="pa-vuoto">Niente da fare: è tutto in ordine.</p>'}</div></section>`;
  const grafico=`<section class="pa-b pa-gf"><header><span class="pa-t">Entrate e spese ${a}</span><span class="pa-leg"><span><i class="sq e"></i>Entrate</span><span><i class="sq s"></i>Spese fisse e variabili</span><span><i class="sq r"></i>Previsto</span></span></header><div class="pa-gfc" id="pa-gfc"></div><div class="pa-tip" id="pa-tip" hidden></div></section>`;
  $('#main').innerHTML=`<div class="pa" data-no-adatta>
    <div class="pa-testa"><h1>${X.corr?Nm:a}</h1><span>${X.corr?`${GS[d.getDay()]} ${d.getDate()} · ${X.gRest>1?`mancano ${X.gRest-1} giorni alla fine del mese`:'ultimo giorno del mese'}`:`stai guardando il ${a}`}</span></div>
    <div class="pa-hero">${h1}${h2}${h3}${h4}</div>
    <div class="pa-g">${grafico}${conti}${gruppi}${pros}${daf}</div></div>`;
  requestAnimationFrame(()=>{paGrafico(a,m);paAdatta()});
}
function paGrafico(a,mOra){
  const el=$('#pa-gfc');if(!el||document.body.classList.contains('mob'))return;const W=el.clientWidth,H=el.clientHeight;if(W<300||H<80)return;
  const D=paMesi(a), max0=Math.max(1,...D.map(x=>Math.max(x.eP+x.eV,x.sP+x.sV)));
  const passo=max0>20000?5000:max0>8000?3000:max0>4000?1000:500, max=Math.ceil(max0/passo)*passo;
  const l=40,b=22,t=6, y=v=>t+(H-t-b)*(1-v/max), cw=(W-l)/12, bw=Math.min(22,(cw-12)/2);
  let s=`<svg width="${W}" height="${H}"><defs><pattern id="pa-ret" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="5" stroke="currentColor" stroke-width="1.6"/></pattern></defs>`;
  for(let v=0;v<=max;v+=passo)s+=`<line x1="${l}" x2="${W}" y1="${y(v)}" y2="${y(v)}" class="${v?'gl':'ax'}"/><text x="${l-8}" y="${y(v)+4}" text-anchor="end">${v?(v>=1000?v/1000+'k':v):'0'}</text>`;
  D.forEach((x,i)=>{const X0=l+i*cw+(cw-2*bw-3)/2, oggi=i+1===mOra&&a===new Date().getFullYear();
    const bar=(xx,p,r,cls)=>(p>0.5?`<rect class="${cls}" x="${xx}" y="${y(p)}" width="${bw}" height="${y(0)-y(p)}" rx="2"/>`:'')+(r>0.5?`<rect class="${cls} rt" x="${xx}" y="${y(p+r)}" width="${bw}" height="${Math.max(0,y(p)-y(p+r)-(p>0.5?1.5:0))}" rx="2"/>`:'');
    if(oggi)s+=`<rect class="oggi" x="${l+i*cw+2}" y="${t}" width="${cw-4}" height="${H-t-b}"/>`;
    s+=bar(X0,x.eP,x.eV,'e')+bar(X0+bw+3,x.sP,x.sV,'s');
    s+=`<text x="${l+i*cw+cw/2}" y="${H-5}" text-anchor="middle" class="${oggi?'on':''}">${MESI3[i]}</text>`;
    s+=`<rect class="hit" data-pa-m="${i}" x="${l+i*cw}" y="0" width="${cw}" height="${H}"/>`});
  el.innerHTML=s+'</svg>';
  el.onmousemove=e=>{const h=e.target.closest('[data-pa-m]'),tip=$('#pa-tip');if(!h){tip.hidden=true;return}const x=D[+h.dataset.paM];
    tip.innerHTML=`<div class="pa-tt">${MESI[x.m-1]} ${a}</div><div class="pa-tr"><i class="sq e"></i>Entrate<b>${numIt(x.eP)}${x.eV>0.5?` <small>+ ${numIt(x.eV)}</small>`:''}</b></div><div class="pa-tr"><i class="sq s"></i>Spese<b>${numIt(x.sP)}${x.sV>0.5?` <small>+ ${numIt(x.sV)}</small>`:''}</b></div><div class="pa-tr tot"><i></i>Differenza<b class="${x.eP+x.eV-x.sP-x.sV<0?'neg':'pos'}">${numIt(x.eP+x.eV-x.sP-x.sV)}</b></div>`;
    tip.hidden=false;const r=el.getBoundingClientRect(),hr=h.getBoundingClientRect();let L=hr.right-r.left+8;if(L+210>r.width)L=hr.left-r.left-218;tip.style.left=L+'px';tip.style.top='28px'};
  el.onmouseleave=()=>{$('#pa-tip').hidden=true};
}
addEventListener('resize',()=>{if(UI.pagina==='home'&&$('#pa-gfc'))paGrafico(S.anno,new Date().getMonth()+1)});
document.addEventListener('click',e=>{const c=e.target.closest('[data-pa-conto]');if(!c)return;Object.assign(UI,{pagina:'movimenti',mese:String(new Date().getMonth()+1),cat:'',stato:'',nota:'',q:'',conto:c.dataset.paConto});salvaUI();render();window.scrollTo(0,0)});
function paAdatta(){document.querySelectorAll('.pa-lista').forEach(L=>{const r=[...L.children];r.forEach(x=>x.hidden=false);const lim=L.getBoundingClientRect().bottom+1;let n=0;for(let i=r.length-1;i>=0&&r[i].getBoundingClientRect().bottom>lim;i--){r[i].hidden=true;n++}
  let p=L.parentNode.querySelector('.pa-piu');if(n){if(!p){p=document.createElement('div');p.className='pa-piu';L.after(p)}p.textContent=`+ altre ${n}`}else if(p)p.remove();
  if(n&&r.length-n>0&&L.getBoundingClientRect().bottom+1<p.getBoundingClientRect().bottom){const v=r.filter(x=>!x.hidden);v[v.length-1].hidden=true;p.textContent=`+ altre ${n+1}`}})}
addEventListener('resize',()=>{if(UI.pagina==='home')paAdatta()});
