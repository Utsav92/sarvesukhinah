# Adds the Vedic Scriptures collections (github.com/vedicscriptures/*; Sanskrit from Sanskrit Wikisource contributors, CC BY-SA 4.0)
# to public/treasure, with the public-domain English/Hindi translations they carry. Run after build-treasure.py and build-treasure-dcs.py.
import json,glob,os,sys
SRC=sys.argv[1]; OUT="public/treasure"
idx=json.load(open("src/data/treasure-index.json"))
REPLACE={"rigveda","atharvaveda","shukla-yajurveda","samaveda"}
drop=[t for t in idx if t["id"] in REPLACE or (t["shelf"]=="Upanishads" and t.get("repo","").endswith("dcs-corpus"))]
for t in drop:
    try: os.remove(f"{OUT}/{t['id']}.json")
    except FileNotFoundError: pass
idx=[t for t in idx if t not in drop]
def L(p): return json.load(open(p))
def put(id,title,sa,shelf,unit,note,repo,chs,tr=None,credit=None):
    chs=[c for c in chs if c["v"]]
    json.dump({"id":id,"chapters":chs},open(f"{OUT}/{id}.json","w"),ensure_ascii=False,separators=(",",":"))
    e={"id":id,"title":title,"shelf":shelf,"sa":sa,"unit":unit,"chapters":len(chs),"verses":sum(len(c["v"]) for c in chs),"note":note,
       "source":"Vedic Scriptures (Sanskrit text: Sanskrit Wikisource contributors)","licence":"CC BY-SA 4.0","repo":f"github.com/vedicscriptures/{repo}","script":"deva"}
    if tr: e["tr"]=tr; e["credit"]=credit
    idx.append(e)
def mant(ms,keep=("en","hi")):
    v=[m["text"].strip() for m in ms]
    tr={k:[(m.get("translations") or {}).get(k) or "" for m in ms] for k in keep}
    tr={k:a for k,a in tr.items() if any(a)}
    return v,tr
# Rigveda
chs=[];
for f in sorted(glob.glob(f"{SRC}/vs-rigveda/mandalas/*.json")):
    d=L(f)
    for s in d["suktas"]:
        v,tr=mant(s["mantras"]); chs.append({"t":f"Mandala {d['number']}, Sukta {s['number']}","v":v,"tr":tr})
put("rigveda","Rigveda Samhita","ऋग्वेदः","Vedas","sukta","The oldest Veda: hymns to Agni, Indra, the Maruts and others, in ten mandalas. Accented text, one mantra at a time.","rigveda",chs,["en","hi"],
 {"en":"Ralph T. H. Griffith, The Hymns of the Rigveda, 2nd ed., Benares, 1896–97 (public domain)","hi":"Historical Hindi commentary of Dayananda Saraswati and others as credited in the dataset README; gaps are left blank"})
chs=[]
for f in sorted(glob.glob(f"{SRC}/vs-atharvaveda/editions/shaunaka/kandas/*.json")):
    d=L(f)
    for s in d["suktas"]:
        v,tr=mant(s["mantras"]); chs.append({"t":f"Kanda {d['number']}, Sukta {s['number']}","v":v,"tr":tr})
put("atharvaveda","Atharvaveda (Shaunaka)","अथर्ववेदः","Vedas","sukta","Hymns, charms and prayers for healing, protection and daily life, in twenty kandas.","atharvaveda",chs,["en","hi"],
 {"en":"William Dwight Whitney, Atharva-Veda Samhita, ed. C. R. Lanman, 1905 (kandas 1–19); Ralph T. H. Griffith (kanda 20). Public domain","hi":"Historical Hindi commentary (Kshemkarandas Trivedi and others) as credited in the dataset README"})
chs=[]
for f in sorted(glob.glob(f"{SRC}/vs-yajurveda/editions/madhyandina/chapters/*.json")):
    d=L(f); chs.append({"t":f"Adhyaya {d['number']}","v":[m["text"].strip() for m in d["mantras"]]})
put("shukla-yajurveda","Shukla Yajurveda (Madhyandina Samhita)","शुक्लयजुर्वेदः","Vedas","adhyaya","The White Yajurveda: the mantras spoken by the priest at the sacrifice, in forty adhyayas.","yajurveda",chs)
chs=[]
for f in ["purvarchika","uttararchika"]:
    ms=L(f"{SRC}/vs-samaveda/editions/kauthuma/archikas/{f}.json")
    for i in range(0,len(ms),10):
        part=ms[i:i+10]; chs.append({"t":f"{f.capitalize()}, {part[0]['number']}–{part[-1]['number']}","v":[m["text"].strip() for m in part]})
put("samaveda","Samaveda (Kauthuma)","सामवेदः","Vedas","group of ten","The Veda of melodies, with its musical accent signs. Shown ten verses at a time.","samaveda",chs)
# 108 Upanishads, in Muktika order
order=L(f"{SRC}/vs-upanishads/catalog.json")
for n,uid in enumerate(order,1):
    d=L(f"{SRC}/vs-upanishads/texts/{uid}.json"); groups=[]; cur=None
    if d.get("opening_invocation"): groups.append({"t":"Opening invocation","v":[d["opening_invocation"].strip()]})
    for m in d["mantras"]:
        lab=", ".join(f"{k.capitalize()} {m[k]}" for k in ("adhyaya","prashna","mundaka","khanda","valli","brahmana","anuvaka") if k in m) or "Mantras"
        if not cur or cur["t"]!=lab: cur={"t":lab,"v":[]}; groups.append(cur)
        cur["v"].append(m["text"].strip())
    if d.get("closing_invocation"): groups.append({"t":"Closing invocation","v":[d["closing_invocation"].strip()]})
    put(f"upanishad-{uid}",d["title"],d["name"],"Upanishads","section",f"No. {n} of the 108 in the Muktika list. Attached to the {d['veda']}.","upanishads",groups)
json.dump(idx,open("src/data/treasure-index.json","w"),ensure_ascii=False,separators=(",",":"))
from collections import Counter
print(Counter(t["shelf"] for t in idx)); print(len(idx),sum(t["chapters"] for t in idx),sum(t["verses"] for t in idx))
