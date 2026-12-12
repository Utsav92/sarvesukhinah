# Builds public/treasure/*.json from DharmicData (ODbL 1.0, github.com/bhavykhatri/DharmicData).
# Keeps only the Sanskrit/Hindi verse text. Commentaries and modern translations are NOT copied.
import json,glob,os,re,sys
SRC=sys.argv[1]; OUT="public/treasure"; os.makedirs(OUT,exist_ok=True)
def num(p): return int(re.findall(r"(\d+)",os.path.basename(p))[-1])
def clean(t): return re.sub(r"\n{3,}","\n\n",t.replace("\r","")).strip()
texts=[]
def add(id,title,shelf,sa,chapters,unit,note,source="DharmicData"):
    chapters=[c for c in chapters if c["v"]]
    json.dump({"id":id,"chapters":chapters},open(f"{OUT}/{id}.json","w"),ensure_ascii=False,separators=(",",":"))
    texts.append({"id":id,"title":title,"shelf":shelf,"sa":sa,"unit":unit,"chapters":len(chapters),"verses":sum(len(c["v"]) for c in chapters),"note":note,"source":source})
# Rigveda: one record per sukta
ch=[]
for f in sorted(glob.glob(f"{SRC}/Rigveda/rigveda_mandala_*.json"),key=num):
    for r in json.load(open(f)): ch.append({"t":f"Mandala {r['mandala']}, Sukta {r['sukta']}","v":[clean(r["text"])]})
add("rigveda","Rigveda Samhita","Vedas","ऋग्वेदः",ch,"sukta","The oldest Veda: hymns to Agni, Indra, the Maruts and others, in ten mandalas.")
ch=[]
for f in sorted(glob.glob(f"{SRC}/Atharva*/atharvaveda_kaanda_*.json"),key=num):
    for r in json.load(open(f)): ch.append({"t":f"Kanda {r['kaanda']}, Sukta {r['sukta']}","v":[clean(r["text"])]})
add("atharvaveda","Atharvaveda (Shaunaka)","Vedas","अथर्ववेदः",ch,"sukta","Hymns, charms and prayers for healing, protection and daily life, in twenty kandas.")
ch=[]
for f in glob.glob(f"{SRC}/Yajurveda/vajasneyi_madhyadina_samhita.json"):
    for r in json.load(open(f)): ch.append({"t":f"Adhyaya {r['adhyaya']}","v":[clean(r["text"])]})
add("shukla-yajurveda","Shukla Yajurveda (Madhyandina Samhita)","Vedas","शुक्लयजुर्वेदः",ch,"adhyaya","The White Yajurveda: the mantras spoken by the priest at the sacrifice, in forty adhyayas.")
d=json.load(open(f"{SRC}/Samaveda/Samaveda.json")); by={}
for v in d["verses"]:
    k=f"{v.get('part','')} · {v.get('book','')} · {v.get('chapter','')}".strip(" ·")
    by.setdefault(k,[]).append(clean(v.get("text") or v.get("verse") if isinstance(v.get("verse"),str) else v.get("text","")))
add("samaveda","Samaveda (Griffith's English)","Vedas","सामवेदः",[{"t":k,"v":[x for x in vs if x]} for k,vs in by.items()],"chapter","The Veda of melodies. This copy is the English of Ralph T. H. Griffith (1895), which is in the public domain.","DharmicData / Griffith 1895")
ch=[]
for f in sorted(glob.glob(f"{SRC}/SrimadBhagvadGita/bhagavad_gita_chapter_*.json"),key=num):
    rows=json.load(open(f))["BhagavadGitaChapter"]; n=rows[0]["chapter"]
    ch.append({"t":f"Chapter {n}","v":[clean(r["text"]) for r in rows]})
add("bhagavad-gita","Bhagavad Gita","Epics and Gitas","श्रीमद्भगवद्गीता",ch,"chapter","Krishna's teaching to Arjuna on the field of Kurukshetra, in eighteen chapters.")
ch=[]
for f in sorted(glob.glob(f"{SRC}/ValmikiRamayana/*.json"),key=lambda p:int(os.path.basename(p).split("_")[0])):
    rows=json.load(open(f)); g={}
    for r in rows: g.setdefault(r["sarg"],[]).append(clean(r["text"]))
    kn=rows[0]["kaanda"].replace("kanda","").capitalize()+" Kanda"
    for s,vs in g.items(): ch.append({"t":f"{kn}, Sarga {s}","v":vs})
add("valmiki-ramayana","Valmiki Ramayana","Epics and Gitas","वाल्मीकिरामायणम्",ch,"sarga","The first poem: the story of Rama in seven kandas. Verses only; the modern English is not copied.")
ch=[]
for f in sorted(glob.glob(f"{SRC}/Mahabharata/mahabharata_book_*.json"),key=num):
    g={}
    for r in json.load(open(f)): g.setdefault(r["chapter"],[]).append(clean(r["text"]))
    b=num(f)
    for c,vs in g.items(): ch.append({"t":f"Parva {b}, Adhyaya {c}","v":vs})
add("mahabharata","Mahabharata","Epics and Gitas","महाभारतम्",ch,"adhyaya","The great epic of the Bharatas in eighteen parvas, from the Kumbhakonam-style vulgate text in the dataset.")
ch=[]
for f in sorted(glob.glob(f"{SRC}/Ramcharitmanas/*.json"),key=lambda p:int(os.path.basename(p).split("_")[0])):
    rows=json.load(open(f)); ch.append({"t":rows[0].get("kaand","Kand"),"v":[clean(r["content"]) for r in rows if r.get("content")]})
add("ramcharitmanas","Ramcharitmanas","Epics and Gitas","रामचरितमानस",ch,"kanda","Tulsidas's Awadhi retelling of the Rama story in seven kandas (sixteenth century).")
json.dump(texts,open("src/data/treasure-index.json","w"),ensure_ascii=False,indent=1)
for t in texts: print(t["id"],t["chapters"],t["verses"])
print(sum(t["chapters"] for t in texts),sum(t["verses"] for t in texts))
