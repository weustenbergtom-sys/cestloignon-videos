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
    # Solde de credits : chiffre, car ce depot est public. Lecture seule, aucun credit utilise.
    import subprocess,base64
    c,d=appel('user/subscription');q={'http':c,**({k:d.get(k) for k in('tier','character_count','character_limit','next_character_count_reset_unix','billing_period','status')} if c==200 else {'motif':motif(d)})}
    open('/tmp/p.pem','w').write('-----BEGIN PUBLIC KEY-----\nMIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAvxM6be/G/Kv3xexqWr9O\ntWZQGuAYUdd9BWMJkEbGNgoTp4dfO2XpJzPTeOtKE0DK7dsm2uUWmLpx5+ETeJak\nvaDqXAhMh6m0hxXRvzQyQcmNpEC56avGzbYF4vRdhRjOJunJrDJfSQmyjJsAoxQw\njOXTTGhUquxTlkj/phSDpGUZwum9RHN2aX2t5EPPvWNUafgSjDNI2+3FOJt4in7k\nwtHGEC0Do5c7uozeOy41uPxz0jsSBeAV6jWwbXXvt4u3p4A/7fefF2W1hA3YWz05\nWF3ELdl1MWwpuSZA7orC4DbgJ/ACFFAU7hJR5VnDUlEld6SryiVWAK5caSnKlFog\nUQIDAQAB\n-----END PUBLIC KEY-----\n')
    r['solde_chiffre']=base64.b64encode(subprocess.run(['openssl','pkeyutl','-encrypt','-pubin','-inkey','/tmp/p.pem','-pkeyopt','rsa_padding_mode:oaep'],input=json.dumps(q)[:210].encode(),capture_output=True,check=True).stdout).decode()
json.dump(r,open('outils/resultat.json','w'),indent=1,ensure_ascii=False);print(r)
