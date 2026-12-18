"""Costruisce l'anteprima con dati INVENTATI: index.html dell'app senza sincronizzazione Firebase,
che all'apertura (senza dati salvati) carica l'archivio di fantasia di base.json.
Uso: python3 tools/demo/anteprima.py <cartella di uscita>"""
import sys,os,json,shutil
qui=os.path.dirname(os.path.abspath(__file__));radice=os.path.dirname(os.path.dirname(qui))
out=sys.argv[1];os.makedirs(os.path.join(out,'fonts'),exist_ok=True)
t=open(os.path.join(radice,'index.html')).read()
base=open(os.path.join(qui,'base.json')).read()
def via(a,b=''):
  global t
  assert a in t,a[:60];t=t.replace(a,b,1)
via('<script type="module" src="sync.js"></script>')
i=t.index('<script>window.FIREBASE_CONFIG=');j=t.index('</script>',i)+9;t=t[:i]+t[j:]
via('<title>Contabilità</title>','<title>Contabilità · anteprima</title>\n<meta name="claude:search" content="Anteprima di una web app di contabilità personale in italiano, con dati inventati: panoramica con cifre principali e grafico di entrate e spese, movimenti con inserimento rapido, fatture, calendario, analisi annuali e fiscali. Stile menta e crema con barra laterale verde scuro.">')
via('if(!S) daFoglio();','if(!S) S=demoS();')
demo='''<script>
// ANTEPRIMA: archivio inventato (nessun dato reale). Le fatture creano i loro incassi con le stesse regole dell'app.
const DEMO_BASE=%s;
function demoS(){const D=JSON.parse(JSON.stringify(DEMO_BASE));S=D;D.impostazioni.ultimoBackup=new Date().toISOString();
  const oggi=oggiISO();for(const x of D.fatture_da_creare){const f={id:nuovoId(),n:0,data:x.data,tipo:x.tipo,rif:x.rif,prest:x.prest,nonImp:0,rip:false};D.fatture.push(f);
    D.movimenti.push({id:nuovoId(),fat:f.id,det:(nomeTipo(f.tipo).toUpperCase()+' '+f.rif).trim(),data:f.data,ok:f.data<=oggi,eur:-calcFattura(f).lordo,cat:catTipo(f.tipo),conto:'CONTO',nota:'',rip:false})}
  delete D.fatture_da_creare;return D}
</script>
'''%base
k=t.index('<script>');k=t.index('<script>',t.index('</style>'))
t=t[:k]+demo+t[k:]
via('carica();salva();render();','carica();salva();render();setTimeout(()=>toast("Anteprima con dati inventati: puoi provare tutto, niente arriva ai tuoi dati"),600);')
open(os.path.join(out,'index.html'),'w').write(t)
for f in os.listdir(os.path.join(radice,'fonts')):shutil.copy(os.path.join(radice,'fonts',f),os.path.join(out,'fonts',f))
print(out,len(t))
