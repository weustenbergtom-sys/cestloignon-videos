import json,re,numpy as np,subprocess
V='/home/claude/vid/';SR=44100
def load(p):
    return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout,np.float32)
a=json.load(open(V+'episodes/05-le-bus/voice/tom_alignment.json'))['alignment']
C,S,E=a['characters'],a['character_start_times_seconds'],a['character_end_times_seconds']
t=''.join(C);x=load(V+'episodes/05-le-bus/voice/tom.mp3')
LEAD=.12
# pauses ajoutées avant chaque phrase repère
P=[(q,.3) for q in ["Derrière, ça","Elle l'avait dans","Le monsieur en cravate avait","Au fond, un"]]+[("Georges, le chauffeur",.25),("Et chaque matin",.35),("Inès déposait",.55),("Un lundi",1.0),("À l'arrêt, personne",.45),("Alors, Madame",.6),("Il n'avait pas de chat",.35),("Le jeune chauffeur n'y",.5),("Une petite fille, qui",.2),("Tout le bus la",.4),("« Ouf ! Encore en panne ? »\n",.9),("Il y avait eu",.8),("Et le jeune chauffeur avait",1.1),("Le moteur n'avait",.7),("Sauf Inès",.35),("Les mois",1.3),("Trop lentement",.25),("Mais au bout",.8),("Et devant",.5),("« Désolée",.3),("Ses lacets étaient",.7),("Parfois, on croit",1.3),("En vrai, c'est",.45)]
cuts=[]
for q,g in P:
    assert t.count(q)==1,(q,t.count(q)); i=t.index(q); j=i-1
    while t[j].isspace(): j-=1
    lo,hi=E[j],S[i]
    # point le plus calme de la pause
    A,B=int(max(lo-.05,0)*SR),int((hi+.02)*SR); w=int(.02*SR)
    e=[np.sqrt((x[k:k+w]**2).mean()) for k in range(A,max(B-w,A+1),w//4)]
    c=(A+int(np.argmin(e))*(w//4)+w//2); cuts.append((c,g,i,min(e)))
cuts.sort()
out=[np.zeros(int(LEAD*SR),np.float32)];last=0;f=int(.008*SR)
def fade(s):
    s=s.copy(); s[:f]*=np.linspace(0,1,f); s[-f:]*=np.linspace(1,0,f); return s
for c,g,i,e in cuts:
    out+= [fade(x[last:c]),np.zeros(int(g*SR),np.float32)]; last=c
out.append(fade(x[last:])); y=np.concatenate(out)
sh=lambda i:LEAD+sum(g for c,g,k,e in cuts if k<=i)
S2=[S[i]+sh(i) for i in range(len(t))];E2=[E[i]+sh(i) for i in range(len(t))]
print('max bruit de coupe',max(c[3] for c in cuts),'durée',len(y)/SR)
nar=len(y)/SR
on=load(V+'episodes/05-le-bus/voice/oignon.mp3');sg=load(V+'signature/voice/oignon.mp3')
tO=nar+3.4;tG=tO+len(on)/SR+.5;END=tG+len(sg)/SR+.9
END=round(END*24)/24
tot=np.zeros(int(END*SR),np.float32)
def rms(z): 
    z=z[np.abs(z)>.01];return np.sqrt((z**2).mean())
tot[:len(y)]+=y
for s,q in((on,tO),(sg,tG)):
    k=int(q*SR);s=s*rms(y)/rms(s);tot[k:k+len(s)]+=s
tot.tofile('voix.f32')
env=[float(np.sqrt((tot[int(n/24*SR):int((n+1)/24*SR)]**2).mean())) for n in range(int(END*24))]
m=np.percentile(env,95);env=[round(min(1,v/m),2) for v in env]
# paroles
who=['georges','ines','colette','costaud','ines','jeune','ines'];say=[]
for k,mm in enumerate(re.finditer('«[^»]*»',t)): say.append([who[k],round(S2[mm.start()],2),round(E2[mm.end()-1],2)])
def subs(t,S,E,force=False):
    W=[];dlg=False
    for m in re.finditer(r'(?:« )?\S+(?: [»!?:]+)*',t):
        w=m.group();op='«' in w
        if op: dlg=True
        W.append([S[m.start()],E[m.end()-1],w,dlg or force,op,bool(re.search(r'[.!?,:»…]$',w))])
        if '»' in w: dlg=False
    cl=[];cur=[]
    for w in W:
        if w[4] and cur: cl.append(cur);cur=[]
        cur.append(w)
        if w[5]: cl.append(cur);cur=[]
    if cur: cl.append(cur)
    # regroupe les bouts très courts qui se suivent vite
    m2=[]
    ln=lambda c:len(' '.join(w[2] for w in c))
    for c in cl:
        p=m2[-1] if m2 else None
        if p and p[-1][2][-1]==',' and p[0][3]==c[0][3] and ln(p)+1+ln(c)<=22 and c[0][0]-p[-1][1]<.35: p.extend(c)
        else: m2.append(list(c))
    r=[]
    import itertools
    for c in m2:
        n=len(c)
        for k in range(1,n+1):
            best=None
            for cut in itertools.combinations(range(1,n),k-1):
                b=(0,)+cut+(n,);parts=[c[b[i]:b[i+1]] for i in range(k)];M=max(ln(p) for p in parts)
                M2=M-min(ln(p) for p in parts)*.3+sum(1.5 for p in parts[:-1] if len(p[-1][2])<=3)
                if best is None or M2<best[0]: best=(M2,M,parts)
            if best[1]<=21 or k==n: break
        for p in best[2]: r.append(dict(s=p[0][0],e=p[-1][1],x=' '.join(w[2] for w in p),d=p[0][3]))
    for i,c in enumerate(r):
        n=r[i+1]['s'] if i+1<len(r) else c['e']+.5
        c['e']=round(min(n,c['e']+.45),2);c['s']=round(c['s'],2)
        c['x']=re.sub(r' ([»!?:])','\u00a0\\1',c['x']).replace('« ','«\u00a0')
    return r
sub=subs(t,S2,E2)
for p,q in(('episodes/05-le-bus/voice/oignon',tO),('signature/voice/oignon',tG)):
    b=json.load(open(V+p+'_alignment.json'))['alignment']
    sub+=subs(''.join(b['characters']),[v+q for v in b['character_start_times_seconds']],[v+q for v in b['character_end_times_seconds']],True)
SH=["Tous les matins","Toujours deux","Toujours au même","Georges, le","« Ah, ce","Derrière","Madame Colette regardait","Un monsieur en","Et chaque matin","Inès, neuf","Le cartable","« Ouf ! Encore en panne ? J'ai","Inès déposait","Sa maman","Et le bus suivant","Un lundi","Très sérieux","À l'arrêt, personne","Il avait mis","Alors, Madame","« Attendez","Elle l'avait","Le monsieur en cravate avait","En pièces","Une. Par","Au fond","« Mon chat","Il n'avait pas de","Le jeune chauffeur n'y","Et puis, dans","Une petite fille, qui","Tout le bus la","Tout le bus retenait","« Ouf ! Encore en panne ? »\n","Il y avait eu","Et le jeune chauffeur avait","Le moteur n'avait","Et tout le monde","Sauf Inès","Les mois","Georges avait pris","Un matin de pluie","Trop lentement","Mais au bout","Portes ouvertes","Et devant","Très, très","« Désolée","Ses lacets étaient","Parfois, on","En vrai, c'est"]
shots=[]
for k,q in enumerate(SH):
    assert t.count(q)==1,q
    s=S2[t.index(q)]-.1
    # après une pause ajoutée, on coupe un peu plus tôt
    for c,g,i,e in cuts:
        if i==t.index(q): s-=min(.35,g*.4)
    shots.append(round(max(0,s)*24)/24)
shots.append(round((tO-.7)*24)/24)
w3=[round(S2[t.index("Une. Par")+d],2) for d in(0,5,10)]
json.dump(dict(end=END,nar=nar,tO=tO,tG=tG,shots=shots,sub=sub,say=say,env=env,coins=w3),open('data.json','w'),ensure_ascii=False)
for i,s in enumerate(shots): print(i,s and round(s,2),round((shots+[END])[i+1]-s,2),(SH+['OIGNON'])[i])
print('fin',END,'pièces',w3); print(' | '.join(c['x'] for c in sub))
