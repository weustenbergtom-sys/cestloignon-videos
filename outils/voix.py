"""Genere les voix demandees par les fichiers voix*.json qui n'ont pas encore d'audio : un audio existant n'est jamais refait (credits)."""
import os,json,glob,base64,urllib.request,urllib.error,sys
K=os.environ['CLE'].strip()
def appel(c,corps=None):
    q=urllib.request.Request('https://api.elevenlabs.io/'+c,data=None if corps is None else json.dumps(corps).encode(),headers={'xi-api-key':K,'Content-Type':'application/json'})
    with urllib.request.urlopen(q,timeout=300) as x:return json.loads(x.read()),dict(x.headers)
erreurs=[]
for f in sorted(glob.glob('episodes/*/voix*.json')+glob.glob('signature/voix*.json')):
    j=json.load(open(f));d=j['sortie'];n=j.get('nom','narration')
    if os.path.exists(f'{d}/{n}.mp3'):continue
    os.makedirs(d,exist_ok=True)
    try:
        r,h=appel(f"v1/text-to-speech/{j['voix']}/with-timestamps?output_format=mp3_44100_128",{'text':j['texte'],'model_id':j['modele'],'voice_settings':j['reglages']})
        open(f'{d}/{n}.mp3','wb').write(base64.b64decode(r['audio_base64']));suf='alignment' if n=='narration' else n+'_alignment'
        json.dump({'alignment':r['alignment'],'normalized_alignment':r.get('normalized_alignment')},open(f'{d}/{suf}.json','w'),ensure_ascii=False)
        print(f,'ok, credits :',next((v for k,v in h.items() if k.lower()=='character-cost'),'?'));json.dump({'credits':next((v for k,v in h.items() if k.lower()=='character-cost'),None)},open(f'{d}/{n}_credits.json','w'))
    except urllib.error.HTTPError as e: erreurs.append({'fichier':f,'http':e.code,'detail':e.read().decode()[:400]})
try:
    v,_=appel('v1/voices');json.dump([{k:x.get(k) for k in('voice_id','name','category','labels')} for x in v['voices']],open('outils/liste_voix.json','w'),ensure_ascii=False,indent=1)
except Exception as e: erreurs.append({'liste':str(e)[:200]})
json.dump({'erreurs':erreurs},open('outils/resultat_voix.json','w'),ensure_ascii=False,indent=1);print(erreurs)
