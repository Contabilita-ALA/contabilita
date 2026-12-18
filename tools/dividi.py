#!/usr/bin/env python3
"""Una tantum (18/12/2026): divide index.html in sorgenti ordinati sotto src/.
tools/build.py li ricompone in index.html identico byte per byte."""
import re,os,sys
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
L=open(os.path.join(R,'index.html'),encoding='utf-8').read().split('\n')
def slug(s):
    s=re.sub(r'\(.*?\)','',s.lower()); s=re.sub(r'[^a-z0-9àèéìòù]+','-',s).strip('-')
    return (s.replace('à','a').replace('è','e').replace('é','e').replace('ì','i').replace('ò','o').replace('ù','u'))[:40] or 'parte'
def dividi(lines,regola,minimo):
    parti=[];cur=[];nome='inizio'
    for l in lines:
        m=regola(l)
        if m and len(cur)>=minimo: parti.append((nome,cur));cur=[];nome=m
        elif m and not cur: nome=m
        cur.append(l)
    parti.append((nome,cur));return parti
def css_regola(l):
    m=re.match(r'^/\* *(?:={3,}|-{3,}) *(.+?) *(?:={3,}|-{3,})? *(?:\*/)?$',l)
    return slug(m.group(1)) if m else None
def js_regola(l):
    m=re.match(r'^/\* *={3,} *(.+?)(?: *={3,}.*)?$',l)
    if m: return slug(m.group(1))
    m=re.match(r'^function (render[A-Z]\w*)\(',l)
    return slug(m.group(1)) if m else None
blocchi=[]  # (inizio, fine, cartella, regola, minimo, estensione)
def trova(apertura,chiusura='</style>'):
    i=next(k for k,l in enumerate(L) if l==apertura); j=next(k for k in range(i+1,len(L)) if L[k]==chiusura); return i,j
s1=trova('<style>'); s2=trova('<style id="tema-intelly">'); j1=trova('<script>','</script>')
blocchi=[(s1,'css',css_regola,40),(s2,'css',css_regola,40),(j1,'js',js_regola,120)]
out=[];prec=0;n={'css':0,'js':0}
for (i,j),cart,reg,mn in blocchi:
    out+=L[prec:i+1]
    for nome,righe in dividi(L[i+1:j],reg,mn):
        n[cart]+=1; f=f'{cart}/{n[cart]:02d}-{nome}.{cart}'
        os.makedirs(os.path.join(R,'src',cart),exist_ok=True)
        open(os.path.join(R,'src',f),'w',encoding='utf-8').write('\n'.join(righe))
        out.append(f'<!--@include {f}-->')
    prec=j
out+=L[prec:]
open(os.path.join(R,'src','index.html'),'w',encoding='utf-8').write('\n'.join(out))
print(n)
