// ===== Anno e Previsione in una schermata (regola di Paolo: niente scorrimento)
// Se la tabella è più alta dello schermo, alla prima apertura della pagina si chiudono i gruppi con più righe,
// uno alla volta, finché tutto sta nello schermo. Si fa una sola volta per sessione: se poi riapri un gruppo, resta aperto.
// I totali dei gruppi chiusi restano visibili nella loro riga; "Apri tutti i gruppi" li riapre.
var ADATTA_FATTO={};
function adattaGruppi(pag){
  const chiave=pag==='anno'?'annoChiusi':'prevChiusi', ridisegna=pag==='anno'?renderAnno:renderPrevisione;
  if(ADATTA_FATTO[pag]||document.body.classList.contains('mob'))return;
  ADATTA_FATTO[pag]=true;
  const sfora=()=>document.scrollingElement.scrollHeight>innerHeight;
  if(!sfora())return;
  const righe=g=>S.categorie.filter(c=>c.gruppo===g.id).length;
  const ordine=S.gruppi.slice().sort((x,y)=>righe(y)-righe(x));
  for(const g of ordine){
    if(!sfora())break;
    if((UI[chiave]||{})[g.id]||righe(g)<2)continue;
    UI[chiave]=Object.assign({},UI[chiave],{[g.id]:true});ridisegna();
  }
}
// Paolo 20/12: in Anno e Previsione le tendine (gruppi) sono tutte chiuse ogni volta che entri nella pagina; le apri tu
var PAG_PRIMA=null;
function chiudiGruppiEntrando(){
  const p=UI.pagina;
  if(p!==PAG_PRIMA&&(p==='anno'||p==='previsione')){const k=p==='anno'?'annoChiusi':'prevChiusi',ch={};S.gruppi.forEach(g=>ch[g.id]=true);if(p==='previsione')ch.__coi=true;UI[k]=ch;ADATTA_FATTO[p]=true}
  PAG_PRIMA=p;
}
