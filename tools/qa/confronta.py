import json,sys
a=json.load(open(sys.argv[1]));b=json.load(open(sys.argv[2]))
diff=[]
def walk(x,y,p):
    if isinstance(x,dict) and isinstance(y,dict):
        for k in set(x)|set(y): walk(x.get(k),y.get(k),p+'.'+k)
    elif isinstance(x,list) and isinstance(y,list):
        for i in range(max(len(x),len(y))): walk(x[i] if i<len(x) else None,y[i] if i<len(y) else None,p+f'[{i}]')
    elif x!=y:
        if isinstance(x,(int,float)) and isinstance(y,(int,float)) and abs(x-y)<0.005: return
        diff.append((p,x,y))
walk(a,b,'')
n=0
def cnt(x):
    global n
    if isinstance(x,dict): [cnt(v) for v in x.values()]
    elif isinstance(x,list): [cnt(v) for v in x]
    elif isinstance(x,(int,float)) and not isinstance(x,bool): n+=1
cnt(a)
print(f'cifre confrontate: {n} · differenze: {len(diff)}')
for d in diff[:40]: print(d)
