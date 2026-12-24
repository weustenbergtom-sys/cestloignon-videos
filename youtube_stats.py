"""Lit les chiffres publics des chaînes de chaines.json (identifiant UC... ou @nom) et écrit youtube.json."""
import json, os, re, sys, time, urllib.error, urllib.parse, urllib.request

KEY = os.environ.get("YOUTUBE_API_KEY", "").strip()
if not KEY:
    sys.exit("Le secret YOUTUBE_API_KEY est vide ou absent.")


def api(path, soft=False, **q):
    url = f"https://www.googleapis.com/youtube/v3/{path}?{urllib.parse.urlencode(q)}"
    req = urllib.request.Request(url, headers={"X-Goog-Api-Key": KEY})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        try:
            err = json.load(e)["error"]
            why = err.get("errors", [{}])[0].get("reason", "") + " " + err.get("status", "")
        except Exception:
            why = ""
        if soft:  # ex. commentaires désactivés sur une vidéo
            print(f"Ignoré : {path} {e.code} {why}")
            return None
        sys.exit(f"YouTube refuse {path} : {e.code} {why}")


def num(x):
    return int(x) if x is not None else None


def seconds(iso):
    m = re.fullmatch(r"P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?", iso or "")
    d, h, mi, s = (int(x or 0) for x in m.groups()) if m else (0, 0, 0, 0)
    return d * 86400 + h * 3600 + mi * 60 + s


out = []
for ref in json.load(open("chaines.json")):
    by = {"forHandle": ref} if ref.startswith("@") else {"id": ref}
    items = api("channels", part="snippet,statistics,contentDetails", **by).get("items")
    if not items:
        sys.exit(f"Chaîne introuvable : {ref}")
    c, ids, page = items[0], [], None
    uploads = c["contentDetails"]["relatedPlaylists"]["uploads"]
    while int(c["statistics"].get("videoCount", 0)) and len(ids) < 200:
        r = api("playlistItems", part="contentDetails", playlistId=uploads, maxResults=50, **({"pageToken": page} if page else {}))
        ids += [i["contentDetails"]["videoId"] for i in r["items"]]
        page = r.get("nextPageToken")
        if not page:
            break
    vids = []
    for i in range(0, len(ids), 50):
        for v in api("videos", part="snippet,statistics,contentDetails", id=",".join(ids[i:i + 50]))["items"]:
            s = v["statistics"]
            vids.append({"id": v["id"], "titre": v["snippet"]["title"], "date": v["snippet"]["publishedAt"], "duree": seconds(v["contentDetails"].get("duration")),
                         "vues": num(s.get("viewCount")), "likes": num(s.get("likeCount")), "com": num(s.get("commentCount"))})
    st = c["statistics"]
    out.append({"id": c["id"], "nom": c["snippet"]["title"], "abonnes": None if st.get("hiddenSubscriberCount") else num(st.get("subscriberCount")), "videos": vids})


# --- Commentaires : compte ceux qui parlent de l'oignon. Aucun nom d'auteur n'est gardé. ---
OIGNON = re.compile(r"o(i|)gnon|onion|\U0001F9C5", re.I)
recents = []
for c in out:
    for v in sorted(c["videos"], key=lambda v: v["date"], reverse=True)[:20]:
        v["oignons"], v["lus"], page = 0, 0, None
        if not v["com"]:
            continue
        for _ in range(5):
            r = api("commentThreads", soft=True, part="snippet", videoId=v["id"], maxResults=100, order="time", textFormat="plainText", **({"pageToken": page} if page else {}))
            if not r:
                break
            for i in r["items"]:
                q = i["snippet"]["topLevelComment"]["snippet"]
                if q.get("authorChannelId", {}).get("value") == c["id"]:
                    continue
                o = bool(OIGNON.search(q["textDisplay"]))
                v["lus"] += 1
                v["oignons"] += o
                recents.append({"c": c["id"], "v": v["id"], "date": q["publishedAt"], "texte": q["textDisplay"][:220], "oignon": o})
            page = r.get("nextPageToken")
            if not page:
                break
recents.sort(key=lambda x: x["date"], reverse=True)

# --- Historique des vues : un point par heure sur 72 h, puis un toutes les 6 h sur 30 jours. ---
now, H = int(time.time() * 1000), 3600000
try:
    old = json.load(open("youtube.json"))
except Exception:
    old = {}
hist = old.get("hist", {})
for c in old.get("chaines", []):  # premier passage : reprend la dernière lecture
    for v in c["videos"]:
        if v["id"] not in hist and v["vues"] is not None:
            hist[v["id"]] = [[old["t"], v["vues"]]]
alertes = [a for a in old.get("alertes", []) if now - a["t"] < 7 * 24 * H]


def vues_a(p, t):
    """Vues au moment t, entre deux points ; None si t est hors de l'historique."""
    for (t0, v0), (t1, v1) in zip(p, p[1:]):
        if t0 <= t <= t1:
            return v0 + (v1 - v0) * (t - t0) / max(1, t1 - t0)


neuf = {}
for c in out:
    for v in c["videos"]:
        if v["vues"] is None:
            continue
        p = hist.get(v["id"], [])
        avant = p[-1][1] if p else None
        p = p + [[now, v["vues"]]]
        keep, seen = [], set()
        for t, n in p:
            if now - t > 30 * 24 * H:
                continue
            k = t // (6 * H)
            if now - t < 72 * H or k not in seen:
                keep.append([t, n])
            seen.add(k)
        neuf[v["id"]] = keep
        if any(a["v"] == v["id"] and now - a["t"] < 24 * H for a in alertes):
            continue
        a3, a12 = vues_a(p, now - 3 * H), vues_a(p, now - 12 * H)
        palier = next((n for n in (1000000, 500000, 100000, 50000, 10000, 5000) if avant is not None and avant < n <= v["vues"]), None)
        texte = None
        if a3 is not None and a12 is not None:
            vite, normal = (v["vues"] - a3) / 3, max(0, (a3 - a12) / 9)
            if vite >= 50 and vite >= 2 * normal:
                texte = f"décolle : {round(vite)} vues par heure, contre {round(normal)} avant"
        if palier and not texte:
            texte = f"passe {palier:,} vues".replace(",", " ")
        if texte:
            alertes.append({"t": now, "v": v["id"], "c": c["id"], "titre": v["titre"], "texte": texte})

json.dump({"t": now, "chaines": out, "commentaires": recents[:15], "hist": neuf, "alertes": alertes}, open("youtube.json", "w"), ensure_ascii=False, separators=(",", ":"))
for c in out:
    print(c["nom"], ":", c["abonnes"], "abonnés,", len(c["videos"]), "vidéos,", sum(v["vues"] or 0 for v in c["videos"]), "vues,", sum(v.get("oignons", 0) for v in c["videos"]), "oignons")
print(len(alertes), "alerte(s) sur 7 jours")
