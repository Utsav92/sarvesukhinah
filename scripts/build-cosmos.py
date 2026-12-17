"""Builds public/sky/cosmos/* for the Astrology page.
Usage: python3 -I scripts/build-cosmos.py <dir with downloads> <hygdata_v41.csv>
Downloads expected: exo.csv (NASA Exoplanet Archive pscomppars), ast.json (JPL SBDB query), sats.txt (CelesTrak active TLEs),
sdss.csv (SDSS DR18 SpecObj ra,dec,z), lines.json + cons.json (d3-celestial, BSD-3)."""
import array, csv, json, math, os, shutil, sys
d, hyg = sys.argv[1], sys.argv[2]
out = "public/sky/cosmos"; os.makedirs(out, exist_ok=True)
def put(name, obj):
    json.dump(obj, open(f"{out}/{name}", "w"), separators=(",", ":"), ensure_ascii=False)
def binary(name, vals):
    a = array.array("f", vals)
    if sys.byteorder != "little": a.byteswap()
    open(f"{out}/{name}", "wb").write(a.tobytes())
def unit(ra, dec):
    a, b = math.radians(ra), math.radians(dec)
    return math.cos(b)*math.cos(a), math.cos(b)*math.sin(a), math.sin(b)
v, n = [], 0
for r in csv.DictReader(open(hyg, newline="")):
    if r["proper"] == "Sol": continue
    dist = float(r["dist"]); xyz = [float(r[c]) for c in "xyz"]
    if dist >= 100000: xyz = [x*1000/dist for x in xyz]
    v += xyz + [float(r["ci"] or 0.6)]; n += 1
binary("stars.bin", v); print(n, "stars")
ex = []
for r in csv.DictReader(open(f"{d}/exo.csv", newline="")):
    ly = float(r["sy_dist"]) * 3.2616
    ex.append([r["pl_name"], *[round(x, 4) for x in unit(float(r["ra"]), float(r["dec"]))], round(ly, 1), int(r["disc_year"] or 0), round(float(r["pl_rade"]), 2) if r["pl_rade"] else 0])
put("exoplanets.json", ex); print(len(ex), "exoplanets")
ast = []
for row in json.load(open(f"{d}/ast.json"))["data"]:
    try: ast.append([" ".join(row[0].split("(")[0].split())] + [float(x) for x in row[1:8]])
    except (TypeError, ValueError): pass
put("asteroids.json", ast); print(len(ast), "asteroids")
shutil.copy(f"{d}/sats.txt", f"{out}/satellites.txt")
v, n = [], 0
for line in open(f"{d}/sdss.csv"):
    p = line.strip().split(",")
    try: ra, dec, z = map(float, p)
    except ValueError: continue
    ly = z * 299792.458 / 70 * 3.2616  # millions of light years, H0 = 70
    v += [c*ly for c in unit(ra, dec)]; n += 1
binary("galaxies.bin", v); print(n, "galaxies")
names = {f["id"]: f["properties"]["name"] for f in json.load(open(f"{d}/cons.json"))["features"]}
cons = {}
for f in json.load(open(f"{d}/lines.json"))["features"]:
    c = cons.setdefault(f["id"], dict(name=names.get(f["id"], f["id"]), lines=[]))
    c["lines"] += [[[round(x, 4) for x in unit(*pt)] for pt in l] for l in f["geometry"]["coordinates"]]
put("constellations.json", list(cons.values())); print(len(cons), "constellations")
