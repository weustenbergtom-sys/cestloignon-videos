"""Verifie la cle ElevenLabs sans consommer de credits. N'ecrit jamais la cle."""
import os,json,urllib.request,urllib.error
K=os.environ.get('CLE','').strip();V='Qrl71rx6Yg8RvyPYRGCQ';r={'cle_presente':bool(K)}
def appel(chemin,corps=None):
    q=urllib.request.Request('https://api.elevenlabs.io/v1/'+chemin,data=None if corps is None else json.dumps(corps).encode(),headers={'xi-api-key':K,'Content-Type':'application/json'})
    try:
        with urllib.request.urlopen(q,timeout=30) as x: return x.status,json.loads(x.read() or b'{}')
    except urllib.error.HTTPError as e:
        try: return e.code,json.loads(e.read())
        except Exception: return e.code,{}
def motif(d):
    d=d.get('detail',d);d=d[0] if isinstance(d,list) and d else d
    return {k:d.get(k) for k in('status','type','code','msg') if d.get(k)} if isinstance(d,dict) else str(d)[:80]
if K:
    c,d=appel('voices/'+V);r['voix_guillaume']={'http':c,'nom':d.get('name')} if c==200 else {'http':c,'motif':motif(d)}
    # Requete volontairement invalide (sans texte) : refusee avant toute generation, donc sans credit.
    c,d=appel('text-to-speech/'+V,{'model_id':'eleven_multilingual_v2'});r['synthese_vocale']={'http':c,'motif':motif(d)}
    # Cherche la voix creee par Michael : lecture seule, aucun credit.
    c,d=appel('voices');L=d.get('voices',[]) if c==200 else [];r['liste']={'http':c,'nombre':len(L)}
    r['voix_tom']=[{k:x.get(k) for k in('voice_id','name','category','description','labels')} for x in L if 'tom' in (x.get('name') or '').lower()]
    r['voix_du_compte']=[x.get('name') for x in L if x.get('category')!='premade']
    for x in r['voix_tom']:
        c,d=appel('text-to-speech/'+x['voice_id'],{'model_id':'eleven_multilingual_v2'});x['utilisable']={'http':c,'motif':motif(d)}
json.dump(r,open('outils/resultat.json','w'),indent=1,ensure_ascii=False);print(r)
