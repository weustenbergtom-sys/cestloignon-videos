import json,numpy as np,mido,subprocess
from scipy.signal import butter,sosfilt,fftconvolve
D=json.load(open('data.json'));SR=44100;N=int(D['end']*SR);sh=D['shots'];rng=np.random.default_rng(5)
ev=[] # (t,canal,note,vel,durée)
prog={0:45,1:0,2:48,3:11,4:32,5:73,6:42}
ch=[(50,62,66,69),(45,61,64,69),(47,62,66,71),(42,61,66,69),(43,59,62,67),(38,57,62,66),(43,59,62,67),(45,61,64,69)]
hi=[78,76,74,73,71,69,71,73];lo=[74,73,71,69,67,66,67,64]
q1=[(74,78,81,79),(78,74,78,76),(74,71,74,81),(79,83,81,79),(78,74,76,85),(86,90,93,81),(83,79,81,78),(74,86,86,85)]
run=[(81,78,79,81),(78,79,81,69),(71,73,74,76),(78,79,78,74),(76,78,66,67),(69,71,69,67),(69,66,67,69),(67,71,69,67)]
def n(t,c,p,v,d): ev.append((t+rng.uniform(0,.008),c,p,int(v+rng.integers(-4,5)),d))
def cycle(a,b,style,k=8):
    h=(b-a)/k
    for i in range(k):
        t=a+i*h;c=ch[i]
        if style=='pizz':
            n(t,0,c[0],78,.3);n(t+h/2,0,c[2],56,.2)
            for j in(1,3): n(t+h*j/4,0,c[1+j//2],50,.2)
        if style=='pizzmel':
            n(t,0,c[0],78,.3);n(t+h/2,0,c[1],54,.2)
            for j,p in enumerate(q1[i]): n(t+h*j/4,0,p,70 if j%2==0 else 58,.25)
        if style=='glock':
            n(t,0,c[0],74,.3);n(t+h/2,0,c[2],52,.2);n(t,3,hi[i],50,h);n(t+h/2,3,lo[i],40,h/2)
        if style=='malin':
            n(t,4,c[0],84,.25);n(t+h/2,4,c[0]+(7 if i%2 else 12),62,.2);n(t+h*.25,0,c[2],44,.15);n(t+h*.75,0,c[3],44,.15)
        if style=='course':
            for j in range(8): n(t+h*j/8,0,c[1+j%3]+(12 if j%4==3 else 0),52+i*4,.12);
            n(t,4,c[0],80,.3);n(t+h/2,4,c[0],66,.2);n(t,2,c[1],34+i*7,h*.98);n(t,2,c[2],34+i*7,h*.98)
        if style in('piano','plein','cordes'):
            v={'piano':50,'plein':58,'cordes':54}[style]
            n(t,1,c[0],v,h);
            for j in range(1,4): n(t+h*j/4,1,c[j],v-12,h*.6)
            if style=='piano': n(t,1,hi[i],v+12,h)
            if style!='piano':
                for p in c[1:]: n(t,2,p,44 if style=='cordes' else 54,h*1.02)
                n(t,6,c[0],52,h*1.0)
            if style=='cordes': n(t,1,hi[i],v+10,h);n(t+h/2,1,lo[i]+12 if i<6 else lo[i]+12,v-4,h/2)
            if style=='plein':
                n(t,2,hi[i]+0,66,h*1.02)
                for j,p in enumerate(q1[i]): n(t+h*j/4,1,p,56,h*.4)
A=sh[15];c=A/4
cycle(0,c,'pizz');cycle(c,2*c,'pizzmel');cycle(2*c,3*c,'glock');cycle(3*c,A,'pizzmel')
B=sh[29];c=(B-A)/3
for i in range(3): cycle(A+i*c,A+(i+1)*c,'malin')
cycle(B,sh[33]-.1,'course')
a=sh[35]+2.35;cycle(a,sh[39],'cordes')
cycle(sh[39]+.25,sh[43],'piano');cycle(sh[43],sh[48],'cordes');cycle(sh[48],sh[51]+.1,'plein')
for p in(50,62,66,69,74,78): n(sh[51]+.1,1,p,56,1.6)
o=sh[51]+1.0;h=.5
for i,(b,m) in enumerate([(50,74),(57,78),(55,79),(57,81),(50,86),(57,81),(55,79),(57,76)]): n(o+i*h*1.5/1.5*.85,0,b,70,.2);n(o+i*.425*1.0+.21,0,m,54,.2)
n(D['end']-1.5,0,50,86,.4);n(D['end']-1.5,0,74,70,.4);n(D['end']-1.5,3,86,50,1)
mf=mido.MidiFile(ticks_per_beat=960);tr=mido.MidiTrack();mf.tracks.append(tr);tr.append(mido.MetaMessage('set_tempo',tempo=1000000))
M=[(0,mido.Message('program_change',channel=c,program=p)) for c,p in prog.items()]
for t,c,p,v,d in ev: M+= [(t,mido.Message('note_on',channel=c,note=p,velocity=max(1,min(127,v)))),(t+d,mido.Message('note_off',channel=c,note=p))]
M.sort(key=lambda z:(z[0],z[1].type=='note_on'));T=0
for t,m in M: k=int(t*960);m.time=max(0,k-T);T=max(T,k);tr.append(m)
mf.save('m.mid');subprocess.run('fluidsynth -ni -g 0.7 -r 44100 -F m.wav /usr/share/sounds/sf2/FluidR3_GM.sf2 m.mid >/dev/null 2>&1; ffmpeg -v error -y -i m.wav -f f32le -ac 2 m.f32',shell=True,check=True)
mu=np.fromfile('m.f32',np.float32).reshape(-1,2)[:N];mu=np.vstack([mu,np.zeros((N-len(mu),2),np.float32)]) if len(mu)<N else mu
# coupe la musique net pour le silence
def gate(a,b):
    f=int(.12*SR);i,j=int(a*SR),int(b*SR);mu[i:i+f]*=np.linspace(1,0,f)[:,None];mu[i+f:j]=0
gate(sh[33]+.05,sh[35]+2.3)
v=np.fromfile('voix.f32',np.float32)
fx=np.zeros(N,np.float32)
def put(t,s,g):
    i=int(t*SR);s=s[:max(0,N-i)];fx[i:i+len(s)]+=s*g
tt=lambda d:np.arange(int(d*SR))/SR
bp=lambda x,a,b:sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),x)
nz=lambda d:rng.standard_normal(int(d*SR))
def coup(): t=tt(.3);return np.sin(2*np.pi*(95*t+18*(1-np.exp(-t*30))/3))*np.exp(-t*16)+.5*bp(nz(.3),300,1500)*np.exp(-t*40)
def piece(): t=tt(.7);return sum(np.sin(2*np.pi*f*t)*a*np.exp(-t*d) for f,a,d in((2630,.6,9),(4170,.45,12),(6240,.3,16),(8400,.15,22)))
def pas(): t=tt(.09);return bp(nz(.09),180,1100)*np.exp(-t*55)
def souffle(d,a,b): t=tt(d);return bp(nz(d),a,b)*np.sin(np.pi*t/d)**1.5
def porte(): t=tt(.7);return bp(nz(.7),1500,6000)*np.exp(-t*6)*.7+.6*np.sin(2*np.pi*70*t)*np.exp(-t*20)
def tic(): t=tt(.05);return bp(nz(.05),1800,5000)*np.exp(-t*120)
put(.42,coup(),.5);put(sh[3]+1.35,coup(),.5);put(sh[35]+1.75,coup(),.55)
for i in(8,9,10,30):
    k=1.12 if i==30 else 1;t=sh[i]
    while t<sh[i+1]: put(t,pas(),.32);t+=np.pi/13.5/k
t=sh[29]+1.3
while t<sh[30]: put(t,pas(),.18);t+=np.pi/13.5
for i in range(4): put(sh[6]+.35+i*.45,tic(),.35)
put(sh[7]+1.5,souffle(.9,300,2200),.35)
for c in D['coins']: put(c+.08,piece(),.16)
for d in(-.9,-.35): put(D['coins'][0]+d,piece(),.1)
put(sh[32]+.35,souffle(.7,900,4500),.16);put(sh[36]-.05,porte(),.16);put(sh[18]+1.0,tic(),.6)
def ronron(a,b,g):
    d=b-a;t=tt(d);s=sum(np.sin(2*np.pi*f*t+p)*w for f,p,w in((46,0,1),(92,1,.6),(138,2,.35),(184,.5,.18)))*(1+.25*np.sin(2*np.pi*11.5*t));e=np.minimum(1,np.minimum(t/.25,(d-t)/.25));put(a,s*e,g)
ronron(sh[0],sh[8],.028);ronron(sh[15],sh[29],.022);ronron(sh[34],sh[36],.03);ronron(sh[36],sh[40],.035)
a,b=sh[41]-.2,sh[51];t=tt(b-a);r=bp(nz(b-a),900,7000)*.05+bp(nz(b-a),200,900)*.03;r=r[:len(t)]*np.minimum(1,np.minimum(t/.6,(b-a-t)/.5));put(a,r,.75)
t=sh[41]+.3
while t<sh[43]: put(t,tic(),.4);t+=.92
put(sh[51]-.05,souffle(.35,500,3500),.3)
# mixage
e=np.sqrt(np.convolve(v**2,np.ones(4410)/4410,'same'));k=int(.18*SR);e=np.convolve(e,np.ones(k)/k,'same')
rv=np.sqrt((v[np.abs(v)>.01]**2).mean());duck=1-.42*np.clip(e/(rv*.5),0,1)
rm=np.sqrt((mu[np.abs(mu).max(1)>.003]**2).mean());mu=mu*(rv*.36/rm)*duck[:,None]
lv=np.ones(N);s=int(sh[48]*SR);lv[s:int(sh[51]*SR)]=.72;lv[int(sh[29]*SR):int(sh[33]*SR)]=.6;lv[int(sh[39]*SR):int(sh[43]*SR)]=1.5;w=int(.4*SR);lv=np.convolve(np.pad(lv,w,'edge'),np.ones(w)/w,'same')[w:-w];mu*=lv[:,None]
out=mu+(v+fx*rv*6)[:,None];f=int(.5*SR);out[-f:]*=np.linspace(1,0,f)[:,None]
out/=np.abs(out).max()*1.05;out.astype(np.float32).tofile('mix.f32')
subprocess.run('ffmpeg -v error -y -f f32le -ar 44100 -ac 2 -i mix.f32 -af "loudnorm=I=-14:TP=-1.5:LRA=9,aresample=48000" -c:a aac -b:a 192k son.m4a',shell=True,check=True)
db=lambda x:round(20*np.log10(np.sqrt((x**2).mean())+1e-9),1)
talk=e>rv*.35
for i in range(0,51,3):
    a,b=int(sh[i]*SR),int(sh[i+3 if i<49 else 51]*SR);k=talk[a:b];print(i,'voix',db(v[a:b][k]),'mus sous voix',db(mu[a:b][k]),'bruit',db(fx[a:b]*rv*6))
