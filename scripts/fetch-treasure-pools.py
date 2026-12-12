# Larger pools of openly licensed Wikimedia Commons pictures per shelf, so chapters do not all show the same few images.
import json,re,time,urllib.parse,urllib.request,html
UA={"User-Agent":"SarveSukhinahLibrary/1.0 (picture lookup)"}
Q={"Vedas":["Vedic manuscript","Sanskrit palm leaf manuscript","Vedic yajna fire ritual painting","Rigveda manuscript","Samaveda manuscript"],
"Upanishads":["Upanishad manuscript","Upanishad illustration","Sanskrit philosophical manuscript","rishi ashram painting","Vedanta manuscript"],
"Epics and Gitas":["Ramayana painting","Mahabharata painting","Ramayana illustrated folio","Kurukshetra painting","Krishna Arjuna chariot painting","Hanuman painting"],
"Puranas":["Purana manuscript folio","Vishnu avatar painting","Shiva Pahari painting","Devi painting Pahari","Bhagavata Purana painting","Narasimha painting"],
"Hymns and stotras":["Ganesha painting","Durga Indian miniature painting","Surya sun god painting","Lakshmi painting","Saraswati painting","Hindu devotional manuscript"],
"Saints and regional classics":["Bhakti saint painting","Kabir painting","Tulsidas painting","Mirabai painting","Tamil palm leaf manuscript"],
"Philosophy and yoga":["Yoga manuscript","yoga asana painting","Sankhya manuscript","Advaita Vedanta manuscript","Nyaya manuscript","Shaivism manuscript"],
"Dharma and rituals":["Dharmashastra manuscript","Hindu ritual painting","Sanskrit legal manuscript","Hindu wedding painting","Grihya sutra manuscript"],
"Science and arts":["Ayurveda manuscript","Sanskrit astronomy manuscript","Sanskrit mathematics manuscript","Natya Shastra illustration","Sanskrit grammar manuscript","Indian medicine manuscript"],
"Poetry and story":["Sanskrit poetry manuscript","Kalidasa painting","Panchatantra illustration","Gita Govinda painting","Shakuntala painting","Sanskrit kavya manuscript"]}
OK=re.compile(r"^(public domain|pd[- ]|cc0|cc by(-sa)? \d|cc[- ]by(-sa)?[- ]\d)",re.I)
BAD=re.compile(r"\b(stamp|coin|map of|logo|flag|currency|banknote|sculpture photo|temple photo|statue)\b",re.I)
def api(p):
    p["format"]="json"
    for k in range(6):
        try: return json.load(urllib.request.urlopen(urllib.request.Request("https://commons.wikimedia.org/w/api.php?"+urllib.parse.urlencode(p),headers=UA),timeout=30))
        except Exception: time.sleep(5*(k+1))
    return {}
def strip(s): return html.unescape(re.sub(r"<[^>]+>","",s or "")).strip()
out={}
for shelf,qs in Q.items():
    seen=set(); items=[]
    for q in qs:
        r=api({"action":"query","generator":"search","gsrsearch":q+" filetype:bitmap","gsrnamespace":6,"gsrlimit":20,"prop":"imageinfo","iiprop":"url|extmetadata|mime","iiurlwidth":480})
        time.sleep(1.6)
        for pg in (r.get("query",{}).get("pages",{}) or {}).values():
            ii=(pg.get("imageinfo") or [None])[0]
            if not ii or ii.get("mime") not in("image/jpeg","image/png"): continue
            m=ii.get("extmetadata",{}); lic=strip(m.get("LicenseShortName",{}).get("value")); title=re.sub(r"\s*title\s+QS:.*$","",strip(m.get("ObjectName",{}).get("value")) or pg["title"][5:])
            if not OK.match(lic) or m.get("NonFree",{}).get("value")=="true" or BAD.search(title): continue
            key=re.sub(r"\W+","",title.lower())[:40]
            if key in seen or ii["thumburl"] in seen: continue
            seen.add(key); seen.add(ii["thumburl"])
            cr=strip(m.get("Artist",{}).get("value"))[:100]
            items.append({"title":title[:110],"thumb":ii["thumburl"],"page":ii["descriptionurl"],"creator":"" if re.search(r"QS:|P\d{3,4}\b",cr) else cr,"credit":"","licence":lic,"date":""})
    out[shelf]=items[:60]; print(shelf,len(out[shelf]),flush=True)
json.dump(out,open("src/data/treasure-pools.json","w"),ensure_ascii=False)
