# Archivio INVENTATO per l'anteprima: nessun dato reale (nomi, importi e date sono di fantasia)
import json,random,datetime as dt
R=random.Random(7)
A=2026;OGGI=dt.date(2026,12,18)
S={"versione":11,"anno":A,"seq":1,"coloriMenta":1,"coloriTipi":1,"fiscale":{},"radames":{}}
S["gruppi"]=[{"id":"generiche","nome":"Spese generiche","colore":"#b8d8c4","tipo":"spesa"},{"id":"varie","nome":"Spese varie","colore":"#c4916b","tipo":"spesa"},
 {"id":"attivita","nome":"Spese per attività","colore":"#f7d58a","tipo":"fiscale"},{"id":"bollette","nome":"Bollette casa","colore":"#b4cccf","tipo":"spesa"},
 {"id":"abbonamenti","nome":"Abbonamenti","colore":"#cbe6c7","tipo":"spesa"},{"id":"entrate","ico":"entrate","nome":"Entrate","colore":"#8fb78f","tipo":"entrata"}]
def cat(i,g,col,b,nome=None):return {"id":i,"nome":nome or i,"gruppo":g,"colore":col,"bolla":b}
S["categorie"]=[cat("auto","generiche","#b8d8c4","fisse"),cat("carburante","generiche","#b8d8c4","fisse"),cat("rata mutuo","generiche","#b8d8c4","fisse","mutuo"),
 cat("prelievi","generiche","#b8d8c4","fisse"),cat("imprevisto","generiche","#b8d8c4","fisse"),cat("salute","generiche","#b8d8c4","fisse"),
 cat("spese variabili","varie","#c4916b","variabili"),cat("rateizzazione acquisti","varie","#c4916b","variabili"),
 cat("spese per attività","attivita","#f7d58a","fiscali"),cat("inarcassa","attivita","#f7d58a","fiscali"),cat("tasse stato","attivita","#f7d58a","fiscali"),
 cat("gas","bollette","#b4cccf","fisse"),cat("luce","bollette","#b4cccf","fisse"),cat("acqua","bollette","#b4cccf","fisse"),cat("rifiuti","bollette","#b4cccf","fisse"),
 cat("parcheggi","abbonamenti","#cbe6c7","fisse"),cat("telepass","abbonamenti","#cbe6c7","fisse"),cat("streaming e cloud","abbonamenti","#cbe6c7","fisse"),
 cat("ape","entrate","#bfe3c8","entrate"),cat("pratiche","entrate","#f7c8a8","entrate"),cat("radames","entrate","#cfc7e8","entrate","Radames"),cat("bonifici a mio favore","entrate","#8fb78f","entrate")]
S["conti"]=[{"id":"CONTO","nome":"Conto corrente","sigla":"CONTO","tipo":"conto","colore":"#b8d8c4"},{"id":"CARTE","nome":"Carta di credito","sigla":"CARTE","tipo":"carta","addebito":"CONTO","colore":"#8fc4a6"},
 {"id":"REVOLUT","nome":"Salvadanaio accantonamenti","sigla":"REVOLUT","tipo":"salvadanaio","colore":"#e6d6bd"},{"id":"DEPOSITO","nome":"Conto deposito","sigla":"DEPOSITO","tipo":"deposito","colore":"#d2bc9c"},
 {"id":"COINTESTATO","nome":"Conto cointestato","sigla":"COINTESTATO","tipo":"cointestato","quota":0.5,"colore":"#f3b2ab"}]
S["note"]=[{"nome":"OBBLIGATORIO","colore":"#e2dccd","evidenzia":False},{"nome":"IPOTESI","colore":"#b8d8c4","evidenzia":False},{"nome":"DA DIVIDERE","colore":"#f9d9e1","evidenzia":True}]
S["impostazioni"]={"accantonamento":{"2026":0.25,"2027":0.35},"aliquote":{"reddito":0.78,"soggettivo":0.145,"integrativo":0.04,"imposta":0.15},"nome":"","bolloSoglia":77.47,"bollo":2,"ultimoBackup":None,
 "saldiIniziali":{"2026":{"CONTO":4200,"CARTE":0,"REVOLUT":2600,"DEPOSITO":8000,"COINTESTATO":1500}},"trimPrec":{},"tetto":{"2026":{"base":650,"m":{}}},
 "obiettivi":[{"id":"ob1","tipo":"vacanza","nome":"Vacanza in Grecia","target":2400,"entro":"2027-07","dal":"2026-12"},{"id":"ob2","tipo":"pc","nome":"Computer nuovo","target":1800,"entro":"2027-03","dal":"2026-12"}]}
M=[];F=[];C=[]
def nid():
  S["seq"]+=1;return S["seq"]
def d(m,g):
  g=min(g,[31,28,31,30,31,30,31,31,30,31,30,31][m-1]);return f"{A}-{m:02d}-{g:02d}"
def mov(data,det,eur,cat,conto="CONTO",nota="",rip=False,**k):
  M.append({"id":nid(),"data":data,"det":det,"ok":data<=OGGI.isoformat(),"eur":round(eur,2),"cat":cat,"conto":conto,"nota":nota,"rip":rip,**k})
NEG=["SUPERMERCATO","FARMACIA","LIBRERIA","BAR CENTRALE","RISTORANTE","PANIFICIO","FERRAMENTA","ABBIGLIAMENTO","CINEMA","FRUTTA E VERDURA","ELETTRONICA","FIORAIO","PIZZERIA","MERCATO"]
CLI=["BIANCHI","FERRI","GALLI","MORETTI","COLOMBO","RICCI","MARINO","GRECO","BRUNO","GATTI","LOMBARDI","BARBIERI","FONTANA","SANTORO","MARIANI","RINALDI","CARUSO","FERRARA","GIORDANO","VITALE","SERRA","FABBRI","DE LUCA","PELLEGRINI","PALUMBO","SALA"]
ci=0
for m in range(1,13):
  mov(d(m,5),"RATA MUTUO",480,"rata mutuo",rip=True,nota="OBBLIGATORIO")
  for g in (3,14,26):mov(d(m,g),"STREAMING E CLOUD",R.choice([4.99,9.99,12.99]),"streaming e cloud","CARTE",rip=True)
  mov(d(m,10),"TELEPASS",R.choice([18,24,31.5,40]),"telepass",rip=True)
  for _ in range(2):mov(d(m,R.randint(1,28)),"CARBURANTE",R.randint(55,95)+R.choice([0,.5,.8]),"carburante","CARTE")
  for _ in range(R.randint(9,14)):mov(d(m,R.randint(1,28)),R.choice(NEG),R.randint(6,85)+R.randint(0,99)/100,"spese variabili","CARTE",nota="DA DIVIDERE" if R.random()<.08 else "")
  if m%2==0:mov(d(m,20),f"BOLLETTA GAS",R.randint(60,190),"gas",rip=True);mov(d(m,22),"BOLLETTA LUCE",R.randint(55,95),"luce",rip=True)
  if m%3==0:mov(d(m,15),"ACQUA",R.randint(40,70),"acqua",rip=True)
  if m in(4,10):mov(d(m,18),"RIFIUTI",R.randint(120,170),"rifiuti",rip=True)
  if R.random()<.5:mov(d(m,R.randint(1,28)),"VISITA / FARMACI",R.randint(30,120),"salute","CARTE")
  if m in(3,9):mov(d(m,12),"TAGLIANDO AUTO",R.randint(180,320),"auto")
  if m<=6:mov(d(m,8),f"TELEVISORE RATA {m} DI 6",54.9,"rateizzazione acquisti","CARTE")
  mov(d(m,R.randint(1,28)),"PRELIEVO",R.choice([50,100,150]),"prelievi")
  mov(d(m,R.randint(2,25)),R.choice(["SOFTWARE CAD","CANCELLERIA","PLOTTER","ABBONAMENTO NORMATIVA"]),R.randint(25,160),"spese per attività","CARTE",nota="OBBLIGATORIO")
  # fatture: APE e pratiche ogni mese, Radames ogni trimestre
  for _ in range(R.choice([1,2,2,3])):
    F.append(("APE",CLI[ci%len(CLI)],R.choice([160,180,200,220,240]),d(m,R.randint(3,27))));ci+=1
  if m%2==1:F.append(("PRATICHE",CLI[ci%len(CLI)],R.randint(8,25)*100,d(m,R.randint(5,25))));ci+=1
  if m%3==0:F.append(("RADAMES","",R.randint(50,60)*100,d(m,28)))
  # cointestato
  C.append({"data":d(m,5),"cat":"RATA MUTUO","ogg":"RATA MUTUO","add":620,"acc":0})
  C.append({"data":d(m,3),"cat":"BONIFICO PAOLO","ogg":"BONIFICO PAOLO","add":0,"acc":400})
  C.append({"data":d(m,3),"cat":"VERSAMENTO","ogg":"VERSAMENTO PARTNER","add":0,"acc":400})
  C.append({"data":d(m,R.randint(8,25)),"cat":"SPESA CASA","ogg":"SPESA CASA","add":R.randint(60,180),"acc":0})
for m,g in((6,30),(11,30)):
  mov(d(m,g),"INARCASSA ACCONTO",R.randint(1400,1900),"inarcassa","REVOLUT",nota="OBBLIGATORIO");mov(d(m,g),"F24 IMPOSTA SOSTITUTIVA",R.randint(900,1300),"tasse stato","REVOLUT",nota="OBBLIGATORIO")
mov(d(12,31),"INARCASSA CONGUAGLIO",1650,"inarcassa","REVOLUT",nota="OBBLIGATORIO")
for m,v in((4,1650),(7,2100),(10,1750)):mov(d(m,6),"ACCANTONAMENTO TRIMESTRE",v,"","CONTO",giro=True,verso="REVOLUT")
mov(d(5,15),"REGALO",-300,"bonifici a mio favore")
for c in C:c["id"]=nid()
S["movimenti"]=M;S["cointestato"]=C
S["fatture_da_creare"]=[{"tipo":t,"rif":r,"prest":p,"data":x} for t,r,p,x in F]
S["fatture"]=[]
import os
# entrate ipotizzate per il 2027 (pagina Previsione), così obiettivi e stime dell'anno dopo hanno qualcosa da calcolare
def imp(v):  # come scrive la finestra della Previsione: totale del mese + riga "IMPORTO DEL MESE"
  return v
def voce(f):
  o={}
  for m in range(1,13):
    v=f(m)
    if v: o[str(m)]=v; o["x"+str(m)]=[{"det":"IMPORTO DEL MESE","eur":v}]
  return o
# dati fiscali inventati (rate minime Inarcassa e aliquote), per vedere Riepilogo fiscale e Annuario
for y in (A-1,A,A+1):
  S["fiscale"][str(y)]={"s1":1290,"s2":1290,"i1":385,"i2":385,"m1":30,"m2":30,"aS":0.145,"aI":0.15,"rate":1,"va":None,"o":{},"autoPag":True}
S["previsione"]={str(A+1):{"pratiche":voce(lambda m:3300 if m not in (8,12) else 1200),"ape":voce(lambda m:650 if m%2 else 0)}}
json.dump(S,open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'base.json'),'w'),ensure_ascii=False)
print(len(M),len(C),len(F))
