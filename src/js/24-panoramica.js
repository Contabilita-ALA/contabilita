/* ===== Panoramica (revisione 18/12/2026) =====
   Risponde in un colpo d'occhio a: quanto posso ancora spendere, quanto ho, come va l'anno, cosa devo fare.
   Usa solo funzioni di calcolo già esistenti (h3Dati, budStip, h3Anno, sommeBolle, calEventi, datiFatture):
   nessuna logica contabile nuova. */
function paE(v,d){return (v<-0.005?'−\u00a0':'')+'€\u00a0'+(d?numIt(Math.abs(v)):numIt(Math.abs(Math.round(v))).replace(/,00$/,''))}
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
// la Panoramica è in 26-panoramica-intelly.js (Paolo 18/12)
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
