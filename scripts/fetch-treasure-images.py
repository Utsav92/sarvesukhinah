# Looks up manuscript/illustration files on Wikimedia Commons and keeps only openly licensed ones, with their credit lines.
import json,re,time,urllib.parse,urllib.request,html,sys
UA={"User-Agent":"SarveSukhinahLibrary/1.0 (manuscript image lookup)"}
Q={ "rigveda":["Rigveda manuscript","Rigveda Sanskrit manuscript folio"],
 "atharvaveda":["Atharvaveda manuscript"],"shukla-yajurveda":["Yajurveda manuscript"],"samaveda":["Samaveda manuscript"],
 "bhagavad-gita":["Bhagavad Gita manuscript","Bhagavad Gita illustrated folio"],
 "valmiki-ramayana":["Ramayana manuscript folio","Ramayana illustrated manuscript"],
 "mahabharata":["Mahabharata manuscript folio","Mahabharata illustrated manuscript"],
 "ramcharitmanas":["Ramcharitmanas manuscript"],
 "patanjalayogasastra":["Yoga Sutras of Patanjali manuscript"],
 "upanishad-isha":["Upanishad manuscript"],
 "bhagavatapurana":["Bhagavata Purana manuscript folio"],"devimahatmya":["Devi Mahatmya manuscript"],
 "gitagovinda":["Gita Govinda manuscript","Gita Govinda illustrated"],
 "manusmrti":["Manusmriti manuscript"],"carakasamhita":["Charaka Samhita manuscript"],"susrutasamhita":["Sushruta Samhita manuscript"],
 "suryasiddhanta":["Surya Siddhanta manuscript"],"natyasastra":["Natya Shastra manuscript"],"arthasastra":["Arthashastra manuscript"],
 "hitopadesa":["Hitopadesha manuscript"],"meghaduta":["Meghaduta manuscript","Meghaduta illustration"],"kumarasambhava":["Kumarasambhava manuscript"]}
OK=re.compile(r"^(public domain|pd[- ]|cc0|cc by(-sa)? \d|cc[- ]by(-sa)?[- ]\d)",re.I)
def api(p):
    p["format"]="json"
    for k in range(6):
        try: return json.load(urllib.request.urlopen(urllib.request.Request("https://commons.wikimedia.org/w/api.php?"+urllib.parse.urlencode(p),headers=UA),timeout=30))
        except Exception as e: time.sleep(5*(k+1))
    return {}
def strip(s): return html.unescape(re.sub(r"<[^>]+>","",s or "")).strip()
out={}
for tid,qs in Q.items():
    seen=set(); items=[]
    for q in qs:
        r=api({"action":"query","generator":"search","gsrsearch":q+" filetype:bitmap","gsrnamespace":6,"gsrlimit":12,"prop":"imageinfo","iiprop":"url|extmetadata|mime","iiurlwidth":640})
        time.sleep(1.5)
        for pg in (r.get("query",{}).get("pages",{}) or {}).values():
            ii=(pg.get("imageinfo") or [None])[0]
            if not ii or pg["title"] in seen or ii.get("mime") not in("image/jpeg","image/png"): continue
            m=ii.get("extmetadata",{}); lic=strip(m.get("LicenseShortName",{}).get("value"))
            if not OK.match(lic) or m.get("NonFree",{}).get("value")=="true": continue
            seen.add(pg["title"])
            items.append({"title":strip(m.get("ObjectName",{}).get("value")) or pg["title"][5:],"thumb":ii["thumburl"],"page":ii["descriptionurl"],
              "creator":strip(m.get("Artist",{}).get("value"))[:140],"credit":strip(m.get("Credit",{}).get("value"))[:140],"licence":lic,"date":strip(m.get("DateTimeOriginal",{}).get("value"))[:60]})
    out[tid]=items[:8]; print(tid,len(out[tid]),flush=True)
json.dump(out,open("src/data/treasure-images.json","w"),ensure_ascii=False,indent=1)
