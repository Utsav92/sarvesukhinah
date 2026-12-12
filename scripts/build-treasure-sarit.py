# Adds SARIT's Patanjalayogasastra (Yoga Sutras with Vyasa's Bhashya; CC BY-SA 3.0, (c) Philipp Maas 2013-2017) to public/treasure.
import json,re,sys,xml.etree.ElementTree as ET
src=sys.argv[1]; NS="{http://www.tei-c.org/ns/1.0}"
root=ET.parse(src).getroot(); body=root.find(f".//{NS}body")
def txt(e): return re.sub(r"[ \t\r\f\v]+"," ","".join(e.itertext())).strip()
chs=[]
for pada in body.iter(f"{NS}div"):
    if pada.get("type")!="pāda": continue
    head=pada.find(f"{NS}head"); title=re.sub(r"[\[\]]","",txt(head)) if head is not None else "Pada"
    v=[]
    for d in pada.iter(f"{NS}div"):
        if d.get("type")!="sūtra_with_bhāṣya": continue
        parts=[]
        for ch in d:
            t=txt(ch)
            if not t: continue
            if ch.tag==f"{NS}quote": t="« "+re.sub(r"\s*\[YS [^\]]*\]","",t)+" »  "+(re.search(r"\[YS [^\]]*\]",txt(ch)) or [""])[0]
            parts.append(t)
        if parts: v.append("\n\n".join(parts))
    if v: chs.append({"t":title,"v":v})
out="public/treasure/patanjalayogasastra.json"
json.dump({"id":"patanjalayogasastra","chapters":chs},open(out,"w"),ensure_ascii=False,separators=(",",":"))
idx=json.load(open("src/data/treasure-index.json")); idx=[t for t in idx if t["id"]!="patanjalayogasastra"]
idx.append({"id":"patanjalayogasastra","title":"Pātañjalayogaśāstra (Yoga Sutras with Vyāsa's Bhāṣya)","shelf":"Philosophy and yoga","sa":"पातञ्जलयोगशास्त्रम्","unit":"pada","chapters":len(chs),"verses":sum(len(c["v"]) for c in chs),
 "note":"Patanjali's Yoga Sutras, each followed by Vyasa's commentary, in four padas. Roman-script (IAST) edition by Philipp Maas.","source":"SARIT (edition: Philipp Maas, 2013–2017)","licence":"CC BY-SA 3.0","repo":"github.com/sarit/SARIT-corpus","script":"iast"})
json.dump(idx,open("src/data/treasure-index.json","w"),ensure_ascii=False,separators=(",",":"))
print([(c["t"],len(c["v"])) for c in chs]); print(chs[0]["v"][1][:300])
