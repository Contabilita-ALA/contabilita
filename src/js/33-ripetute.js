/* ---- "Si ripete ogni anno" sempre allineato (Paolo 30/12) ----
   Prima le voci ↻ si ricopiavano solo con "Crea il …": se l'anno dopo c'era già (o era nato da un movimento con data futura),
   quelle segnate dopo non arrivavano mai. Ora a ogni salvataggio: una voce ↻ dell'anno Y finisce come prevista nell'anno Y+1,
   se l'anno Y+1 c'è già e non è passato. Vale per movimenti, voci del cointestato e fatture.
   r.ripC = id della copia (o true se la copia c'era già): la copia non si rifà se la elimini a mano.
   Se togli ↻ dall'originale, la copia ancora prevista sparisce. */
const RIP_FISC=['inarcassa','tasse stato'];
const ripNorm=s=>String(s||'').trim().toUpperCase();
const ripSposta=(iso,a)=>{let d=a+iso.slice(4);if(d.slice(5)==='02-29')d=a+'-02-28';return d};
function ripAnniDest(){const oggi=+oggiISO().slice(0,4), A=new Set(anniDisponibili());return y=>A.has(y+1)&&y+1>=oggi}
// Paolo 19/11/2026: dal 2027 tutte le spese per attività si pagano dal Revolut. Le copie ↻ previste di queste spese vanno sul Revolut
// (anche quelle copiate prima di questa regola, una volta sola: se poi ne rimetti una su Unicredit, resta lì).
function attSulRev(c){const rev=S.conti.find(x=>x.tipo==='salvadanaio'), cc=S.conti.find(x=>x.id===c.conto)||{};
  return rev&&!c.giro&&!c.ok&&annoDi(c.data)>=2027&&bollaDi(c.cat)==='fiscali'&&(cc.tipo==='conto'||cc.tipo==='carta')&&c.eur>0?rev.id:null}
function allineaRipetute(){
  if(!S||!S.movimenti)return 0;
  const vale=ripAnniDest();let n=0;
  if(!S.attRev27){for(const m of S.movimenti){if(!m.ripC)continue;const c=S.movimenti.find(x=>x.id===m.ripC), r=c&&attSulRev(c);if(r)c.conto=r}S.attRev27=1}
  // movimenti
  const okMov=m=>!m.fat&&!m.auto&&!RIP_FISC.includes(m.cat)&&m.data;
  for(const m of S.movimenti.slice()){
    if(!okMov(m))continue;const y=annoDi(m.data);
    if(!m.rip){if(m.ripC){const c=S.movimenti.find(x=>x.id===m.ripC);if(c&&!c.ok&&annoDi(c.data)===y+1)S.movimenti.splice(S.movimenti.indexOf(c),1);delete m.ripC}continue}
    if(m.ripC||!vale(y))continue;
    const gia=S.movimenti.find(x=>x!==m&&annoDi(x.data)===y+1&&meseDi(x.data)===meseDi(m.data)&&ripNorm(x.det)===ripNorm(m.det)&&x.conto===m.conto&&!!x.giro===!!m.giro&&(m.giro||x.cat===m.cat));
    if(gia){m.ripC=gia.id;continue}
    const c={...m,id:nuovoId(),data:ripSposta(m.data,y+1),ok:false};delete c.ripC;delete c.rimb;
    if(attSulRev(c))c.conto=attSulRev(c);
    if(c.per&&c.per.a)c.per={...c.per,a:c.per.a+1};
    S.movimenti.push(c);m.ripC=c.id;n++;
  }
  // voci del cointestato
  for(const v of (S.cointestato||[]).slice()){
    if(!v.data)continue;const y=annoDi(v.data);
    if(!v.rip){if(v.ripC){const c=S.cointestato.find(x=>x.id===v.ripC);if(c&&!okCoi(c)&&annoDi(c.data)===y+1)S.cointestato.splice(S.cointestato.indexOf(c),1);delete v.ripC}continue}
    if(v.ripC||!vale(y))continue;
    const gia=S.cointestato.find(x=>x!==v&&annoDi(x.data)===y+1&&meseDi(x.data)===meseDi(v.data)&&ripNorm(x.ogg)===ripNorm(v.ogg)&&ripNorm(x.cat)===ripNorm(v.cat));
    if(gia){v.ripC=gia.id;continue}
    const c={...v,id:nuovoId(),data:ripSposta(v.data,y+1),ok:false};delete c.ripC;
    S.cointestato.push(c);v.ripC=c.id;n++;
  }
  // fatture (con il loro incasso previsto, sullo stesso conto dell'originale)
  for(const f of (S.fatture||[]).slice()){
    if(!f.data)continue;const y=annoDi(f.data);
    if(!f.rip){if(f.ripC){const c=S.fatture.find(x=>x.id===f.ripC), mc=c&&S.movimenti.filter(x=>x.fat===c.id);
      if(c&&annoDi(c.data)===y+1&&!mc.some(x=>x.ok)){S.fatture.splice(S.fatture.indexOf(c),1);S.movimenti=S.movimenti.filter(x=>x.fat!==c.id)}delete f.ripC}continue}
    if(f.ripC||!vale(y))continue;
    const gia=S.fatture.find(x=>x!==f&&annoDi(x.data)===y+1&&meseDi(x.data)===meseDi(f.data)&&x.tipo===f.tipo&&ripNorm(x.rif)===ripNorm(f.rif));
    if(gia){f.ripC=gia.id;continue}
    const mo=S.movimenti.find(x=>x.fat===f.id&&x.fatParte!=='rimborso'), conto=(mo&&mo.conto)||'CONTO';
    const nf={...f,id:nuovoId(),data:ripSposta(f.data,y+1)};delete nf.ripC;S.fatture.push(nf);
    const k=calcFattura(nf), dInc=mo&&mo.data?ripSposta(mo.data,annoDi(mo.data)+1):nf.data;
    S.movimenti.push({id:nuovoId(),data:dInc,det:(nomeTipo(nf.tipo).toUpperCase()+' '+(nf.rif||'')).trim(),ok:false,eur:-k.lordo,cat:catTipo(nf.tipo),conto,nota:'',rip:true,fat:nf.id});
    if(nf.nonImp>0)S.movimenti.push({id:nuovoId(),data:dInc,det:('RIMBORSO SPESE '+nomeTipo(nf.tipo).toUpperCase()+' '+(nf.rif||'')).trim(),ok:false,eur:-nf.nonImp,cat:'spese per attività',conto,nota:'',rip:true,fat:nf.id,fatParte:'rimborso'});
    f.ripC=nf.id;n++;
  }
  return n;
}

// primo avvio: qui in fondo, quando tutte le costanti dei file sono già dichiarate (Paolo 2/1/2027, pagina vuota nel 2027)
carica();salva();render();
