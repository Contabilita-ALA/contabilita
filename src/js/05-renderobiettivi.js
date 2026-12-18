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