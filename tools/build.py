#!/usr/bin/env python3
"""Ricompone index.html dai sorgenti in src/ (righe <!--@include percorso-->).
Uso: python3 tools/build.py [uscita]   (predefinito: index.html nella radice)"""
import os,re,sys
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
S=os.path.join(R,'src')
t=open(os.path.join(S,'index.html'),encoding='utf-8').read()
t=re.sub(r'^<!--@include (.+?)-->$',lambda m:open(os.path.join(S,m.group(1)),encoding='utf-8').read(),t,flags=re.M)
out=sys.argv[1] if len(sys.argv)>1 else os.path.join(R,'index.html')
open(out,'w',encoding='utf-8').write(t); print(out,len(t.encode()),'byte')
