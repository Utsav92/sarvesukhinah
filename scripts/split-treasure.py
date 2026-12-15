# Splits big Treasure texts into one small file per chapter so a reader downloads only the chapter being read.
# The full file moves to data/treasure-full/ (not public); only the search API reads it.
import json,os,sys
LIMIT=600_000
os.makedirs("data/treasure-full",exist_ok=True)
for f in sorted(os.listdir("public/treasure")):
    if not f.endswith(".json"): continue
    p=f"public/treasure/{f}"; id=f[:-5]
    full=f"data/treasure-full/{f}"
    if os.path.exists(full): src=full
    elif os.path.getsize(p)>LIMIT: src=p
    else: continue
    d=json.load(open(src))
    if d.get("split"): continue
    os.makedirs(f"public/treasure/{id}",exist_ok=True)
    for k,c in enumerate(d["chapters"]):
        o={"v":c["v"]}
        if c.get("tr"): o["tr"]=c["tr"]
        json.dump(o,open(f"public/treasure/{id}/{k}.json","w"),ensure_ascii=False,separators=(",",":"))
    if src==p: os.replace(p,full)
    json.dump({"id":id,"split":True,"chapters":[{"t":c["t"],"v":[]} for c in d["chapters"]]},open(p,"w"),ensure_ascii=False,separators=(",",":"))
    print("split",id,len(d["chapters"]),"chapters")
