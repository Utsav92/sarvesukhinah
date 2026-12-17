"""Second batch of Gaia Sky datasets for /library/astrology.
Usage: python3 -I scripts/build-gaia-more.py <dir with the extracted packs, one folder per pack as <name>/x/...>"""
import os, sys
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "build-gaia.py")).read()
exec(src[:src.index("# ---- Gaia DR4 star catalogues")])  # shared helpers: squeezed, save_points, vot, num, put
import gzip, tempfile
GS = 3.0856775814913705e7


def one(pattern): return sorted(glob.glob(f"{D}/{pattern}", recursive=True))[0]
def colour(c): return 2 if c is None else 0 if c < 0.3 else 1 if c < 0.8 else 2 if c < 1.3 else 3 if c < 2 else 4
def at(ra, dec, d, k=26, s=3): return squeezed(*(v * d for v in unit(ra, dec)), k=k, s=s)


rows = []
for r in vot(one("cns5/x/**/cns5.vot")):
    plx, ra, dec = num(r["parallax"]), num(r["ra"]), num(r["dec"])
    if plx and plx > 0 and ra is not None: rows.append((*at(ra, dec, 1000 / plx), 2))
save_points("cns5", rows)

rows = []
for r in vot(one("gd1/x/**/*.vot")):
    d, ra, dec = num(r["distance"]), num(r["ra"]), num(r["dec"])
    if d and ra is not None: rows.append((*at(ra, dec, d, s=30), colour(num(r["bp_rp"]))))
save_points("gd1", rows)

for name, pat, key in (("mwsc", "mwsc/x/**/*.vot", "distance"), ("ocdr2", "ocdr2/x/**/*.vot", "dist")):
    rows = []
    for r in vot(one(pat)):
        d, ra, dec = num(r[key]), num(r["ra"]), num(r["dec"])
        if d and d > 0 and ra is not None: rows.append((*at(ra, dec, d, s=30), 3))
    save_points(name, rows)

holes = []
for r in vot(one("blackholes-dr4/x/**/*.vot")):
    d, ra, dec = num(r["distance"]), num(r["ra"]), num(r["dec"])
    if d and ra is not None: holes.append(dict(name=r["name"], ra=round(ra, 3), dec=round(dec, 3), pc=round(d)))
put("dr4-black-holes.json", holes); print("dr4 black holes", len(holes))

with tempfile.NamedTemporaryFile(suffix=".vot") as t:
    t.write(gzip.open(one("quasars/x/**/*.vot.gz")).read()); t.flush()
    rows, n = [], 0
    for r in vot(t.name):
        d, ra, dec = num(r["distance"]), num(r["ra"]), num(r["dec"])
        if not d or d <= 0 or ra is None: continue
        n += 1
        if random.random() < 0.2: rows.append((*at(ra, dec, d, k=34, s=120000), 0))
    print("quasars with distances", n)
    save_points("quasars", rows)

# Hipparcos: Gaia Sky binary particles, version 2.
b = open(one("hipparcos/x/**/hipparcos.bin"), "rb").read()
marker, version, count = struct.unpack_from(">iii", b, 0)
assert marker == -1 and version == 2
for fixed in range(56, 140, 4):  # find the record layout: the name length that walks the file exactly to its end
    p, ok = 12, True
    for _ in range(count):
        if p + fixed + 4 > len(b): ok = False; break
        n = struct.unpack_from(">i", b, p + fixed)[0]
        if not 0 <= n < 400: ok = False; break
        p += fixed + 4 + 2 * n
    if ok and p == len(b): break
else: sys.exit("hipparcos: layout not recognised")
print("hipparcos record layout", fixed)
rows, p = [], 12
for _ in range(count):
    gx, gy, gz = struct.unpack_from(">3d", b, p)
    n = struct.unpack_from(">i", b, p + fixed)[0]
    x, y, z = gz / GS, gx / GS, gy / GS
    if b"\0S\0i\0r\0i\0u\0s" in b[p + fixed + 4:p + fixed + 4 + 2 * n]:
        d = math.hypot(x, y, z); print("check Sirius: ra %.2f dec %.2f dist %.2f pc" % (math.degrees(math.atan2(y, x)) % 360, math.degrees(math.asin(z / d)), d))
    if 0 < math.hypot(x, y, z) < 1e5: rows.append((*squeezed(x, y, z), 1))
    p += fixed + 4 + 2 * n
save_points("hipparcos", rows)

# Gaia DR4 2M: version 3, same reader as the 1M catalogue.
rows = []
for path in sorted(glob.glob(f"{D}/dr4-2m/**/particles_*.bin", recursive=True)):
    b = open(path, "rb").read()
    marker, version, count = struct.unpack_from(">iii", b, 0)
    assert marker == -1 and version == 3
    p = 12
    for _ in range(count):
        gx, gy, gz = struct.unpack_from(">3d", b, p)
        if random.random() < 0.55:
            a_, bl, g_, r_ = b[p + 56:p + 60]; t_ = (r_ - bl) / 255
            rows.append((*squeezed(gz / GS, gx / GS, gy / GS), 0 if t_ < -0.12 else 1 if t_ < 0.04 else 2 if t_ < 0.2 else 3 if t_ < 0.42 else 4))
        p += 80 + 2 * struct.unpack_from(">i", b, p + 76)[0]
save_points("dr4-2m", rows)


# Samples, from ESA's Gaia archive (DR3), of the catalogues that are too big to ship.
def esa(name, query):
    if os.path.exists(f"{OUT}/{name}.bin"): return print(name, "already there")
    url = "https://gea.esac.esa.int/tap-server/tap/sync?" + urllib.parse.urlencode(dict(REQUEST="doQuery", LANG="ADQL", FORMAT="csv", QUERY=query))
    try: text = urllib.request.urlopen(url, timeout=240).read().decode()
    except Exception as e: return print(name, "FAILED", e)
    rows = []
    for r in csv.DictReader(io.StringIO(text)):
        plx = num(r["parallax"])
        if plx and plx > 0: rows.append((*squeezed(*(v * 1000 / plx for v in unit(float(r["ra"]), float(r["dec"])))), colour(num(r["bp_rp"]))))
    save_points(name, rows)


S_ = "SELECT TOP 60000 ra, dec, parallax, bp_rp FROM gaiadr3.gaia_source WHERE "
esa("gcns", S_ + "parallax > 10 AND parallax_over_error > 10 AND random_index < 400000000")
esa("bright-11m", S_ + "phot_g_mean_mag < 13.1 AND parallax_over_error > 5 AND random_index < 9000000")
esa("whitedwarfs", S_ + "parallax > 4 AND parallax_over_error > 8 AND bp_rp < 1.5 AND phot_g_mean_mag + 5*log10(parallax) - 10 > 10 + 2.6*bp_rp AND random_index < 900000000")
esa("variables", "SELECT TOP 20000 g.ra, g.dec, g.parallax, g.bp_rp FROM gaiadr3.gaia_source AS g JOIN gaiadr3.vari_rrlyrae AS v ON g.source_id = v.source_id WHERE g.parallax > 0 AND g.parallax_over_error > 3")
