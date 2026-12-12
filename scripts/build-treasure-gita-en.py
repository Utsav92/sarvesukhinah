# Aligns Annie Besant's Bhagavad-Gita (4th ed., 1922; English Wikisource, CC BY-SA 4.0 for the transcription, translation public domain) to the Sanskrit verses.
import json,re,sys,os
sys.path.insert(0,"scripts"); import importlib; ws=importlib.import_module("fetch-ws") if False else None
exec(open("scripts/fetch-ws.py").read())
DD=sys.argv[1]
doc=json.load(open("public/treasure/bhagavad-gita.json")); idx=json.load(open("src/data/treasure-index.json"))
tr_all=[]
for ch in range(1,19):
    ps=paragraphs(f"Bhagavad-Gita (Besant 4th)/Discourse {ch}")
    en={}
    for p in ps:
        if re.search(r"[ऀ-ॿ]",p): continue
        m=re.search(r"\((\d+)(?:\s*[-–,]\s*(\d+))?\)\s*$",p)
        if not m: continue
        a=int(m.group(1)); b=int(m.group(2) or a)
        txt=re.sub(r"\s*\(\d+(?:\s*[-–,]\s*\d+)?\)\s*$","",p); txt=re.sub(r"\[\d+\]","",txt).strip()
        en[a]=(txt,b)
    rows=json.load(open(f"{DD}/SrimadBhagvadGita/bhagavad_gita_chapter_{ch}.json"))["BhagavadGitaChapter"]
    lst=[];covered={}
    for a,(t,b) in en.items():
        for k in range(a+1,b+1): covered[k]=a
    for r in rows:
        v=r["verse"]
        if v in en: lst.append(en[v][0])
        elif v in covered: lst.append(f"(Translated together with verse {covered[v]}.)")
        else: lst.append("")
    tr_all.append((ch,len(rows),sum(1 for x in lst if x and not x.startswith("(")),lst))
    assert len(lst)==len(doc["chapters"][ch-1]["v"]),(ch,len(lst),len(doc["chapters"][ch-1]["v"]))
    doc["chapters"][ch-1]["tr"]={"en":lst}
for ch,n,k,_ in tr_all: print(ch,n,k)
json.dump(doc,open("public/treasure/bhagavad-gita.json","w"),ensure_ascii=False,separators=(",",":"))
for t in idx:
    if t["id"]=="bhagavad-gita":
        t["tr"]=["en"]; t["credit"]={"en":"Annie Besant, The Bhagavad-Gita, 4th ed., 1922 (public domain), as transcribed on English Wikisource (CC BY-SA 4.0). Verses printed together are shown once"}
json.dump(idx,open("src/data/treasure-index.json","w"),ensure_ascii=False,separators=(",",":"))
