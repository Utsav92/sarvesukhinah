# Polite English Wikisource fetcher with an on-disk cache. Usage: from fetch_ws import page_paragraphs
import json,os,re,time,html,urllib.parse,urllib.request,hashlib
CACHE=os.environ.get("WS_CACHE","/private/tmp/claude-501/s/920667149411/scratchpad/wscache"); os.makedirs(CACHE,exist_ok=True)
UA={"User-Agent":"SarveSukhinahLibrary/1.0 (public-domain text import; contact via site)"}
def api(params,host="en.wikisource.org"):
    key=hashlib.md5((host+json.dumps(params,sort_keys=True)).encode()).hexdigest(); f=f"{CACHE}/{key}.json"
    if os.path.exists(f): return json.load(open(f))
    params={**params,"format":"json","formatversion":"2"}
    for k in range(8):
        try:
            r=json.load(urllib.request.urlopen(urllib.request.Request(f"https://{host}/w/api.php?"+urllib.parse.urlencode(params),headers=UA),timeout=40))
            json.dump(r,open(f,"w")); time.sleep(2.2); return r
        except Exception as e: time.sleep(8*(k+1))
    raise RuntimeError("failed "+str(params))
def paragraphs(title):
    t=api({"action":"parse","page":title,"prop":"text"})["parse"]["text"]
    t=re.sub(r"<style.*?</style>","",t,flags=re.S); t=re.sub(r"<sup[^>]*class=\"reference\".*?</sup>","",t,flags=re.S)
    out=[]
    for p in re.findall(r"<p[^>]*>(.*?)</p>",t,re.S):
        s=html.unescape(re.sub(r"<[^>]+>","",re.sub(r"<br\s*/?>","\n",p))).strip()
        if s: out.append(s)
    return out
def subpages(prefix):
    out=[];cont=None
    while True:
        p={"action":"query","list":"allpages","apprefix":prefix,"aplimit":"500","apfilterredir":"nonredirects"}
        if cont: p["apcontinue"]=cont
        r=api(p); out+=[x["title"] for x in r["query"]["allpages"]]
        cont=r.get("continue",{}).get("apcontinue")
        if not cont: return out
