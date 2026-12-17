"""Builds public/sky/stars.json from the HYG star catalogue (CC BY-SA 4.0, github.com/astronexus/HYG-Database).
Usage: python3 -I scripts/build-sky.py path/to/hygdata_v41.csv"""
import csv, json, os, sys
# id, name, group, catalogue key (Bayer or Flamsteed + constellation), Western name
W = [(f"n{i+1}", n, "nakshatra", k, w) for i, (n, k, w) in enumerate([
 ("Ashwini","Bet Ari","Sheratan"),("Bharani","41 Ari","41 Arietis"),("Krittika","Eta Tau","Alcyone, in the Pleiades"),
 ("Rohini","Alp Tau","Aldebaran"),("Mrigashira","Lam Ori","Meissa"),("Ardra","Alp Ori","Betelgeuse"),("Punarvasu","Bet Gem","Pollux"),
 ("Pushya","Del Cnc","Asellus Australis"),("Ashlesha","Eps Hya","Epsilon Hydrae"),("Magha","Alp Leo","Regulus"),
 ("Purva Phalguni","Del Leo","Zosma"),("Uttara Phalguni","Bet Leo","Denebola"),("Hasta","Del Crv","Algorab"),("Chitra","Alp Vir","Spica"),
 ("Swati","Alp Boo","Arcturus"),("Vishakha","Alp Lib","Zubenelgenubi"),("Anuradha","Del Sco","Dschubba"),("Jyeshtha","Alp Sco","Antares"),
 ("Mula","Lam Sco","Shaula"),("Purva Ashadha","Del Sgr","Kaus Media"),("Uttara Ashadha","Sig Sgr","Nunki"),("Shravana","Alp Aql","Altair"),
 ("Dhanishta","Bet Del","Rotanev"),("Shatabhisha","Lam Aqr","Lambda Aquarii"),("Purva Bhadrapada","Alp Peg","Markab"),
 ("Uttara Bhadrapada","Gam Peg","Algenib"),("Revati","Zet Psc","Zeta Piscium")])]
W += [(n.lower(), n, "rishi", k, w) for n, k, w in [("Kratu","Alp UMa","Dubhe"),("Pulaha","Bet UMa","Merak"),("Pulastya","Gam UMa","Phecda"),
 ("Atri","Del UMa","Megrez"),("Angiras","Eps UMa","Alioth"),("Vasishtha","Zet UMa","Mizar"),("Marichi","Eta UMa","Alkaid")]]
W += [("arundhati","Arundhati","other","80 UMa","Alcor"),("dhruva","Dhruva","other","Alp UMi","Polaris, the pole star"),("agastya","Agastya","other","Alp Car","Canopus")]
idx, stars = {}, []
for r in csv.DictReader(open(sys.argv[1], newline="")):
    if r["proper"] == "Sol": continue
    mag, d = float(r["mag"] or 99), float(r["dist"])
    xyz = [float(r[c]) for c in "xyz"]
    if d >= 100000: xyz = [v * 1000 / d for v in xyz]; d = 1000  # distance unknown
    s = (mag, [round(v, 2) for v in xyz] + [round(mag, 2), round(float(r["ci"] or 0.6), 2)])
    keys = []
    if r["bayer"]: keys.append(f'{r["bayer"].split("-")[0]} {r["con"]}')
    if r["flam"]: keys.append(f'{r["flam"]} {r["con"]}')
    for k in keys:
        if k not in idx or idx[k][0] > mag: idx[k] = (mag, s, d)
    if mag <= 6.5: stars.append(s)
marks = []
for i, name, group, key, western in W:
    if key not in idx: sys.exit(f"not found: {name} ({key})")
    mag, s, d = idx[key]
    marks.append(dict(id=i, name=name, group=group, western=western, p=s[1][:3], mag=round(mag, 1), ly=round(d * 3.2616)))
    print(f"{name:18} {western:26} mag {mag:5.2f}  {d*3.2616:7.0f} ly")
os.makedirs("public/sky", exist_ok=True)
json.dump(dict(stars=[s[1] for s in stars], marks=marks), open("public/sky/stars.json", "w"), separators=(",", ":"))
print(len(stars), "stars")
