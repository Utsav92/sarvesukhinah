"""Converts Gaia Sky datasets (https://gaiasky.space/resources/datasets/) into small files for /library/astrology.
Usage: python3 -I scripts/build-gaia.py <dir with the extracted packs>
The dir holds one folder per pack (nebulae, clusters, exocand, systems, pulsars, sso, dust, hii, nbg, oort, iss, jwst,
voyagers, gaia, tex, vt as <name>/x/..., and dr4, 4m, 14m for the star catalogues).
The nebula shaders in those packs are CC-BY-NC-SA and are deliberately not used."""
import array, base64, csv, glob, io, json, math, os, random, re, shutil, struct, subprocess, sys, urllib.parse, urllib.request
import xml.etree.ElementTree as ET
D = sys.argv[1]
OUT = "public/sky/gaia"
os.makedirs(OUT, exist_ok=True)
random.seed(108)


def put(name, obj):
    json.dump(obj, open(f"{OUT}/{name}", "w"), separators=(",", ":"), ensure_ascii=False)


def unit(ra, dec):
    a, b = math.radians(ra), math.radians(dec)
    return math.cos(b) * math.cos(a), math.cos(b) * math.sin(a), math.sin(b)


def squeezed(x, y, z, k=26, s=3):
    d = math.hypot(x, y, z) or 1
    f = k * math.log10(1 + d / s) / d
    return x * f, y * f, z * f


def save_points(name, rows):
    """rows: (x, y, z in scene units, colour bin 0-4) -> int16 x4"""
    a = array.array("h")
    for x, y, z, c in rows:
        a.extend((max(-32767, min(32767, int(v * 150))) for v in (x, y, z)))
        a.append(c)
    if sys.byteorder != "little": a.byteswap()
    open(f"{OUT}/{name}.bin", "wb").write(a.tobytes())
    print(name, len(rows))


def vot(path):
    """Rows of a VOTable as dicts (TABLEDATA, BINARY or BINARY2)."""
    root = ET.parse(path).getroot()
    tag = lambda e: e.tag.split("}")[-1]
    table = next(e for e in root.iter() if tag(e) == "TABLE" and any(tag(c) == "DATA" for c in e))
    fields = [e for e in table if tag(e) == "FIELD"]
    names = [f.get("name") for f in fields]
    data = next(e for e in table if tag(e) == "DATA")
    kind = tag(data[0])
    if kind == "TABLEDATA":
        for tr in data[0]:
            yield dict(zip(names, [(td.text or "").strip() for td in tr]))
        return
    b = base64.b64decode(next(e for e in data.iter() if tag(e) == "STREAM").text)
    fmt = {"boolean": "c", "unsignedByte": "B", "short": "h", "int": "i", "long": "q", "float": "f", "double": "d"}
    p = 0
    while p < len(b):
        if kind == "BINARY2": p += (len(fields) + 7) // 8
        row = {}
        for f in fields:
            t, size = f.get("datatype"), f.get("arraysize")
            if t in ("char", "unicodeChar"):
                w = 2 if t == "unicodeChar" else 1
                if size and "*" in size:
                    n = struct.unpack_from(">i", b, p)[0]; p += 4
                else: n = int(size or 1)
                v = b[p:p + n * w].decode("utf-16-be" if w == 2 else "latin-1").strip("\0 "); p += n * w
            else:
                if size and "*" in size:
                    n = struct.unpack_from(">i", b, p)[0]; p += 4
                else: n = int(size or 1)
                vals = struct.unpack_from(f">{n}{fmt[t]}", b, p); p += n * struct.calcsize(fmt[t])
                v = vals[0] if n == 1 else list(vals)
            row[f.get("name")] = v
        yield row


def num(v):
    try:
        x = float(v); return x if math.isfinite(x) else None
    except (TypeError, ValueError): return None


# ---- Gaia DR4 star catalogues (Gaia Sky binary particle format, version 3)
def dr4_stars(folder):
    for path in sorted(glob.glob(f"{D}/{folder}/**/particles_*.bin", recursive=True)):
        b = open(path, "rb").read()
        marker, version, count = struct.unpack_from(">iii", b, 0)
        assert marker == -1 and version == 3, (path, marker, version)
        p = 12
        for _ in range(count):
            gx, gy, gz = struct.unpack_from(">3d", b, p)
            colour = b[p + 56:p + 60]
            n = struct.unpack_from(">i", b, p + 76)[0]
            yield gz / 3.0856775814913705e7, gx / 3.0856775814913705e7, gy / 3.0856775814913705e7, colour, b, p + 80, n
            p += 80 + 2 * n


def bin_of(rgba):
    a, bl, g, r = rgba
    t = (r - bl) / 255
    return 0 if t < -0.12 else 1 if t < 0.04 else 2 if t < 0.2 else 3 if t < 0.42 else 4


for folder, out, keep, total in (("dr4", "dr4-1m", 1.0, 1319402), ("4m", "dr4-4m", 0.28, 4317434), ("14m", "dr4-14m", 0.085, 14693932)):
    if not glob.glob(f"{D}/{folder}/**/particles_*.bin", recursive=True):
        print("skip", out); continue
    rows, seen = [], 0
    for x, y, z, colour, b, off, n in dr4_stars(folder):
        seen += 1
        if folder == "dr4" and b"\0S\0i\0r\0i\0u\0s" in b[off:off + 2 * n] and seen < 500000:
            d = math.hypot(x, y, z)
            print("check Sirius: ra %.2f dec %.2f dist %.2f pc (expect 101.29, -16.72, 2.64)" % (math.degrees(math.atan2(y, x)) % 360, math.degrees(math.asin(z / d)), d))
        if keep == 1.0 or random.random() < keep:
            rows.append((*squeezed(x, y, z), bin_of(colour)))
    print(folder, "stars read:", seen, "published:", total)
    save_points(out, rows)


# ---- Random samples of the catalogues that are too big to ship, from ESA's Gaia archive (DR3)
def esa(name, where, dist):
    if os.path.exists(f"{OUT}/{name}.bin"): return
    q = f"SELECT ra, dec, {dist} AS d, bp_rp FROM gaiadr3.gaia_source WHERE random_index < 700000 AND {where}"
    url = "https://gea.esac.esa.int/tap-server/tap/sync?" + urllib.parse.urlencode(dict(REQUEST="doQuery", LANG="ADQL", FORMAT="csv", QUERY=q))
    text = urllib.request.urlopen(url, timeout=240).read().decode()
    rows = []
    for r in csv.DictReader(io.StringIO(text)):
        d, c = num(r["d"]), num(r["bp_rp"])
        if not d or d <= 0 or d > 60000: continue
        u = unit(float(r["ra"]), float(r["dec"]))
        rows.append((*squeezed(*(v * d for v in u)), 2 if c is None else 0 if c < 0.3 else 1 if c < 0.8 else 2 if c < 1.3 else 3 if c < 2 else 4))
    save_points(name, rows)


esa("dr4-856m", "parallax > 0 AND parallax_over_error > 1.05", "1000.0/parallax")
esa("photdist", "distance_gspphot IS NOT NULL", "distance_gspphot")
esa("ruwe", "parallax > 0 AND ruwe < 1.4", "1000.0/parallax")

def name_by_position(found, famous):
    named = []
    for label, (ra0, dec0) in famous.items():
        u0 = unit(ra0, dec0)
        near = [f for f in found if sum(x * y for x, y in zip(u0, unit(f[0], f[1]))) > math.cos(math.radians(0.9))]
        if near:
            # f[3] is a rank (lower wins): absolute magnitude for galaxies, angular distance for clusters.
            best = min(near, key=lambda f: f[3] if f[3] is not None else -sum(x * y for x, y in zip(u0, unit(f[0], f[1]))))
            named.append(dict(name=label, p=[round(v, 2) for v in best[2]], ly=round(best[4] * 3.2616)))
    return named


# ---- Clusters
rows, found = [], []
for r in vot(glob.glob(f"{D}/clusters/x/*/data/*.vot")[0]):
    d, ra, dec = num(r["dist50"]), num(r["ra"]), num(r["dec"])
    if not d or ra is None: continue
    p = squeezed(*(v * d for v in unit(ra, dec)), k=26, s=30)
    rows.append((*p, 3 if str(r["Type"]).startswith("g") else 1))
    if (num(r["n_stars"]) or 0) > 100: found.append((ra, dec, p, None, d))
save_points("clusters", rows)
put("clusters.json", name_by_position(found, {"Krittika (Pleiades)": (56.75, 24.12), "Hyades": (66.75, 15.87), "Beehive (M44)": (130.1, 19.67), "Double Cluster": (34.75, 57.13), "Butterfly Cluster (M6)": (265.07, -32.25), "Ptolemy's Cluster (M7)": (268.45, -34.79), "M67": (132.85, 11.81), "Caroline's Rose": (359.33, 56.72)}))

# ---- Pulsars
rows, named = [], []
for r in vot(glob.glob(f"{D}/pulsars/x/*/data/*.vot")[0]):
    d, ra, dec = num(r["dist"]), num(r["alpha"]), num(r["delta"])
    if not d or ra is None: continue
    p = squeezed(*(v * d for v in unit(ra, dec)), k=26, s=30)
    rows.append((*p, 0))
    nm = r["name"].split("|")[0]
    if nm in ("B0531+21", "B0833-45", "B1919+21", "B1257+12", "J0437-4715", "B1913+16", "J0633+1746", "B1937+21"):
        named.append(dict(name="PSR " + nm, p=[round(v, 2) for v in p], ly=round(d * 3.2616)))
save_points("pulsars", rows); put("pulsars.json", named)

# ---- Gaia DR4 exoplanet candidate hosts
rows = []
for r in vot(glob.glob(f"{D}/exocand/x/*/data/dr4-exoplanets-hosts.vot")[0]):
    d, ra, dec = num(r["dist"]), num(r["ra"]), num(r["dec"])
    if not d or ra is None or d <= 0: continue
    rows.append((*squeezed(*(v * d for v in unit(ra, dec))), 1))
save_points("candidates", rows)

# ---- Nearby galaxies
rows, found = [], []
for r in vot(glob.glob(f"{D}/nbg/x/*/nbg/nbg.vot")[0]):
    d, ra, dec = num(r["distance"]), num(r["ra"]), num(r["dec"])
    if not d or ra is None or d <= 0: continue
    p = squeezed(*(v * d for v in unit(ra, dec)), k=34, s=120000)
    rows.append((*p, 0))
    found.append((ra, dec, p, num(r["absmag"]) or 0, d))
save_points("nearby-galaxies", rows)
put("nearby-galaxies.json", name_by_position(found, {"Andromeda (M31)": (10.68, 41.27), "Triangulum (M33)": (23.46, 30.66), "Large Magellanic Cloud": (80.89, -69.76), "Small Magellanic Cloud": (13.19, -72.83), "Bode's Galaxy (M81)": (148.89, 69.07), "Centaurus A": (201.37, -43.02), "Pinwheel (M101)": (210.80, 54.35), "Sculptor Galaxy": (11.89, -25.29), "Sombrero (M104)": (190.0, -11.62), "Whirlpool (M51)": (202.47, 47.2)}))

# ---- Oort cloud (simulated; AU, squeezed)
rows = []
for line in open(glob.glob(f"{D}/oort/x/*/oortcloud/*.dat")[0]):
    if line.startswith("#"): continue
    v = [float(t) for t in line.split()[:3]]
    rows.append((*squeezed(*v, k=30, s=4000), 0))
save_points("oort", rows)

# ---- Gaia DR4 asteroids: orbital elements
a = array.array("f"); n = 0
for r in vot(f"{D}/sso/x/catalog-asteroids-dr4/sso-dr4rc3.vot"):
    v = [num(r[k]) for k in ("semimajoraxis", "eccentricity", "inclination", "ascendingnode", "argofpericenter", "meananomaly")]
    if None in v or not 0 < v[0] < 120 or not 0 <= v[1] < 0.99: continue
    a.extend(v); n += 1
if sys.byteorder != "little": a.byteswap()
open(f"{OUT}/sso.bin", "wb").write(a.tobytes()); print("asteroids", n)
os.makedirs(f"{OUT}/shapes", exist_ok=True)
models = sorted(glob.glob(f"{D}/sso/x/*/models/*.obj"), key=lambda p: int(re.findall(r"(\d+)\.obj", p)[0]))[:10]
for m in models: shutil.copy(m, f"{OUT}/shapes/")
put("shapes.json", [os.path.basename(m) for m in models])

# ---- Extra-solar systems
systems = []
for path in glob.glob(f"{D}/systems/x/*/data/descriptors/*.json"):
    try: objs = json.loads(re.sub(r",(\s*[}\]])", r"\1", open(path).read()))["objects"]
    except ValueError: continue
    star = next((o for o in objs if o.get("archetype") == "Star"), None)
    if not star: continue
    orbits = {o["name"]: o["orbit"] for o in objs if o.get("archetype") == "Orbit" and "orbit" in o}
    planets = []
    for o in objs:
        if o.get("archetype") != "Planet": continue
        orb = orbits.get(o["name"] + " orbit")
        if not orb or not orb.get("semimajoraxis"): continue
        planets.append(dict(name=o["name"], au=round(orb["semimajoraxis"] / 149597870.7, 4), days=round(orb.get("period") or 0, 2), size=round(o.get("radius_Rearth") or 1.5, 2)))
    if planets:
        systems.append(dict(name=star["names"][0], color=star.get("color", [1, .8, .5])[:3], ly=round(star["coordinates"].get("positionEquatorial", [0, 0, 0])[2] * 3.2616, 1), ra=round(star["coordinates"].get("positionEquatorial", [0, 0, 0])[0], 3), dec=round(star["coordinates"].get("positionEquatorial", [0, 0, 0])[1], 3), planets=sorted(planets, key=lambda x: x["au"])))
famous = ["TRAPPIST-1", "Kepler-90", "55 Cnc", "Proxima Cen", "HD 10180", "Kepler-11", "tau Cet", "51 Peg", "HR 8799", "Kepler-62", "Kepler-186", "K2-18", "GJ 876", "Kepler-452"]
systems.sort(key=lambda s: (s["name"] not in famous, -len(s["planets"]), s["name"]))
put("systems.json", systems[:36]); print("systems", len(systems), "kept", len(systems[:36]))


# ---- Iso-density meshes (galactic frame in Gaia Sky axes, parsecs) -> squeezed equatorial int16 + uint32 faces
G2E = ((-0.0548755604, 0.4941094279, -0.8676661490), (-0.8734370902, -0.4448296300, -0.1980763734), (-0.4838350155, 0.7469822445, 0.4559837762))
for name, path, step in (("dust", "dust/x/*/meshes/dr3/dust/*.obj", 1), ("hii", "hii/x/*/meshes/dr3/hii/*.obj", 1)):
    V = array.array("h"); F = array.array("I"); nv = 0
    for line in open(glob.glob(f"{D}/{path}")[0]):
        if line.startswith("v "):
            x, y, z = map(float, line.split()[1:4])
            g = (z, x, y)
            e = [G2E[i][0] * g[0] + G2E[i][1] * g[1] + G2E[i][2] * g[2] for i in range(3)]
            V.extend(max(-32767, min(32767, int(c * 600))) for c in squeezed(*e, k=40, s=300)); nv += 1
        elif line.startswith("f "):
            idx = [int(t.split("/")[0]) for t in line.split()[1:]]
            idx = [i - 1 if i > 0 else nv + i for i in idx]
            for k in range(1, len(idx) - 1): F.extend((idx[0], idx[k], idx[k + 1]))
    if sys.byteorder != "little": V.byteswap(); F.byteswap()
    pad = b"\0\0" if len(V) % 2 else b""
    open(f"{OUT}/mesh-{name}.bin", "wb").write(struct.pack("<II", nv, len(F)) + V.tobytes() + pad + F.tobytes())
    print("mesh", name, nv, "vertices", len(F) // 3, "faces")

# ---- Nebula photographs (CC0 according to the pack's readme) at their catalogue positions
os.makedirs(f"{OUT}/nebulae", exist_ok=True)
txt = re.sub(r",(\s*[}\]])", r"\1", open(f"{D}/nebulae/x/catalog-nebulae/particles-nebulae.json").read())
try: objs = json.loads(txt)["objects"]
except ValueError as e:
    objs = json.loads(txt[:e.pos])["objects"]
neb = []
for o in objs:
    img = ((o.get("model") or {}).get("material") or {}).get("base", "")
    c = (o.get("coordinates") or {}).get("equatorial")
    if not img or not c or o.get("focusable") is False: continue
    f = os.path.basename(img)
    if f == "generic.jpg" or any(x["img"] == f for x in neb): continue
    src = f"{D}/nebulae/x/catalog-nebulae/tex/nebulae/{f}"
    if not os.path.exists(src): continue
    subprocess.run(["sips", "-Z", "768", "-s", "formatOptions", "78", src, "--out", f"{OUT}/nebulae/{f}"], check=True, capture_output=True)
    p = squeezed(*(v * c[2] for v in unit(c[0], c[1])), k=60, s=300)
    neb.append(dict(name=o["names"][0], img=f, p=[round(v, 2) for v in p], ly=round(c[2] * 3.2616)))
put("nebulae.json", neb); print("nebulae", len(neb))

# ---- High resolution planet and moon maps
os.makedirs(f"{OUT}/tex", exist_ok=True)
base = f"{D}/tex/x/default-data/tex/base"
for n in ["mercury", "venus", "moon", "mars", "jupiter", "saturn", "pluto", "io", "europa", "ganymede", "titan", "rhea", "dione", "tethys", "ceres", "phobos", "deimos"]:
    src = next((f"{base}/{n}-{q}.jpg" for q in ("ultra", "high") if os.path.exists(f"{base}/{n}-{q}.jpg")), None)
    if src:
        subprocess.run(["sips", "-Z", "4096", "-s", "formatOptions", "72", src, "--out", f"{OUT}/tex/{n}.jpg"], check=True, capture_output=True)
for n in ["moon", "mars", "earth"]:
    src = f"{base}/{n}-height-high.jpg"
    if os.path.exists(src):
        subprocess.run(["sips", "-Z", "2048", "-s", "formatOptions", "75", src, "--out", f"{OUT}/tex/{n}-height.jpg"], check=True, capture_output=True)

# ---- Virtual texture tiles (Moon topography, LRO)
os.makedirs(f"{OUT}/vt-moon", exist_ok=True)
levels = sorted(glob.glob(f"{D}/vt/x/*/tex/level*"))
for f in glob.glob(f"{D}/vt/x/*/tex/level2/*.jpg"):
    subprocess.run(["sips", "-Z", "512", "-s", "formatOptions", "75", f, "--out", f"{OUT}/vt-moon/{os.path.basename(f)}"], check=True, capture_output=True)
print("vt tiles", len(os.listdir(f"{OUT}/vt-moon")), "levels:", [os.path.basename(l) for l in levels])

# ---- Spacecraft models
os.makedirs(f"{OUT}/craft", exist_ok=True)
shutil.copy(glob.glob(f"{D}/iss/x/*/models/iss.glb")[0], f"{OUT}/craft/")
shutil.copy(glob.glob(f"{D}/voyagers/x/*/models/voyager/voyager.glb")[0], f"{OUT}/craft/")
for k, pat in (("jwst", "jwst/x/*/models/jwst"), ("gaia", "gaia/x/*/models/gaia")):
    shutil.copytree(glob.glob(f"{D}/{pat}")[0], f"{OUT}/craft/{k}", dirs_exist_ok=True)
