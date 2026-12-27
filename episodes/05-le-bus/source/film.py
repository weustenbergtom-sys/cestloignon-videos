import sys,json,time,base64,subprocess,os
from playwright.sync_api import sync_playwright
D=json.load(open('data.json'));mode=sys.argv[1]
def ouvrir(pw):
    b=pw.chromium.launch(args=['--ignore-gpu-blocklist'])
    p=b.new_page();p.on('console',lambda m:print('JS',m.text[:300]) if m.type=='error' else None);p.on('pageerror',lambda e:print('ERR',str(e)[:600]))
    p.goto('file://'+os.path.abspath('index.html'));p.wait_for_function('window.pret',timeout=15000);return b,p
with sync_playwright() as pw:
    b,p=ouvrir(pw)
    if mode=='stills':
        os.makedirs('st',exist_ok=True)
        for a in sys.argv[2:]:
            k,_,f=a.partition(':');k=int(k);f=float(f or .5);s=D['shots']+[D['end']];t=s[k]+(s[k+1]-s[k])*f;t0=time.time()
            u=p.evaluate(f'shot({t})');open(f'st/{k:02d}_{int(f*100):02d}.jpg','wb').write(base64.b64decode(u.split(',')[1]));print(k,round(time.time()-t0,2),end=' ',flush=True)
    else:
        os.makedirs('v',exist_ok=True);B=[round(s*24) for s in D['shots']]+[round(D['end']*24)]
        for k in map(int,sys.argv[2:]):
            o=f'v/{k:02d}.mp4'
            if os.path.exists(o): continue
            t0=time.time()
            ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate','24','-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-crf','20','-preset','veryfast','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-threads','1',f'v/tmp{k}.mp4'],stdin=subprocess.PIPE)
            for n in range(B[k],B[k+1]): ff.stdin.write(base64.b64decode(p.evaluate(f'shot({n/24}+.001)').split(',')[1]))
            ff.stdin.close();assert ff.wait()==0;os.rename(f'v/tmp{k}.mp4',o);print(k,B[k+1]-B[k],round(time.time()-t0,1),flush=True)
    b.close()
