# Adds Digital Corpus of Sanskrit texts (CC BY 4.0, O. Hellwig; github.com/tokushige-koyasan/dcs-corpus) to public/treasure.
# Text only (IAST). Run after build-treasure.py.
import csv,json,re,sys,unicodedata,os
SRC=sys.argv[1]; OUT="public/treasure"
idx=json.load(open("src/data/treasure-index.json"))
for t in idx:
    t.setdefault("licence","ODbL 1.0"); t.setdefault("repo","github.com/bhavykhatri/DharmicData"); t.setdefault("script","deva")
idx=[t for t in idx if t["source"].startswith("DharmicData")]  # rebuild-safe
for t in idx: t["licence"]="ODbL 1.0"; t["repo"]="github.com/bhavykhatri/DharmicData"; t["script"]="deva"
SKIP={"Ṛgveda","Atharvaveda (Śaunaka)","Vājasaneyisaṃhitā (Mādhyandina)","Mahābhārata","Rāmāyaṇa"}
def slug(s): return re.sub(r"[^a-z0-9]+","-",unicodedata.normalize("NFKD",s).encode("ascii","ignore").decode().lower()).strip("-")
def has(t,*k): return any(x in t for x in k)
def shelf(t):
    if t in("Aṣṭāvakragīta",) or has(t,"Harivaṃśa"): return "Epics and Gitas"
    if has(t,"paniṣa","Upaniṣa") and "Brāhmaṇa" not in t: return "Upanishads"
    if has(t,"purāṇa","Purāṇa","Devīmāhātmya"): return "Puranas"
    if has(t,"Brāhmaṇa","brāhmaṇa","Āraṇyaka","Saṃhitā","saṃhitā") and not has(t,"Caraka","Suśruta","Aṣṭāṅga","Śārṅgadhara","Gheraṇḍa","Parāśara","Mānasollāsa") or has(t,"Ṛgveda","Atharvaveda","Ṛgvidhāna","Atharvaprāyaścittāni","Atharvavedapariśiṣṭa","Kauśikasūtra","Vaitānasūtra","Sāmavidhāna"): 
        if has(t,"Ṛgvedavedāṅgajyotiṣa"): return "Science and arts"
        if has(t,"Kauśikasūtra","Vaitānasūtra"): return "Dharma and rituals"
        return "Vedas"
    if has(t,"sūtra","Sūtra","smṛti","Smṛti","dharmasaṃhitā","Haribhaktivilāsa","Gṛhastharatnākara","Paraśurāmakalpa") and not has(t,"Nyāya","Vaiśeṣika","Yogasūtra","Mīmāṃsā","Śivasūtra","Pāśupata","Vātūlanātha","Saddharma","Laṅkāvatāra","Kāmasūtra","Kāvyālaṃkāra","Śikṣāsamuccaya","Pañcārtha"): return "Dharma and rituals"
    if has(t,"Bhairavastava","Mukundamālā","Sūryaśataka","Bhramarāṣṭaka","Acintyastava","Kṛṣṇāmṛta"): return "Hymns and stotras"
    if has(t,"Nyāya","Vaiśeṣika","Sāṃkhya","Yogasūtra","Mīmāṃsā","Spanda","Śivasūtra","Pāśupata","Haṭhayoga","Gheraṇḍa","Gorakṣa","Sarvadarśana","Saṃvitsiddhi","tantra","Tantra","āgama","Tantrāloka","Tantrasāra","Śāktavijñāna","Amaraughaśāsana","Tarkasaṃgraha","Padārthacandrikā","Vātūlanātha","Mūlamadhyamaka","Bodhicaryāvatāra","Prasannapadā","Abhidharma","Aṣṭasāhasrikā","Saddharma","Laṅkāvatāra","Lalitavistara","Śikṣāsamuccaya","Viṃśatikā","Pañcārtha","Tattvavaiśāradī","Saṅghabheda","Sphuṭārtha","Mṛgendra","Janmamaraṇa","Mātṛkā"): return "Philosophy and yoga"
    if has(t,"Meghadūta","Kumārasaṃbhava","Ṛtusaṃhāra","Kirātārjunīya","Kāvyādarśa","Daśakumāra","Harṣacarita","Hitopadeśa","Kathāsaritsāgara","Śatakatraya","Gītagovinda","Amaruśataka","Caurapañcaśikā","Śukasaptati","Vetāla","Haṃsa","Kokila","Buddhacarita","Saundarānanda","Bṛhatkathā","Tantrākhyāyikā","Bhāratamañjarī","Avadāna","Divyāvadāna","Āryāsaptaśatī","Bhallaṭa","Rasikapriyā","Bhadrabāhucarita","Gokarṇapurāṇasāraḥ"): return "Poetry and story"
    return "Science and arts"
rows=list(csv.DictReader(open(f"{SRC}/catalog.csv"))); used={t["id"] for t in idx}; n=0
for r in rows:
    title=r["title"]
    if title in SKIP: continue
    sid=slug(title) or f"dcs-{r['dcs_text_id']}"
    if sid in used: sid+="-"+r["dcs_text_id"]
    used.add(sid)
    lines=open(f"{SRC}/{r['path']}",encoding="utf-8").read().split("\n")
    ch=[];cur=None
    for ln in lines:
        m=re.fullmatch(r"\[(.+)\]",ln.strip())
        if m: cur={"t":m.group(1),"v":[]};ch.append(cur);continue
        if ln.strip():
            if cur is None: cur={"t":"Text","v":[]};ch.append(cur)
            cur["v"].append(ln.strip())
    ch=[c for c in ch if c["v"]]
    if not ch: continue
    json.dump({"id":sid,"chapters":ch},open(f"{OUT}/{sid}.json","w"),ensure_ascii=False,separators=(",",":"))
    idx.append({"id":sid,"title":title,"shelf":shelf(title),"sa":"","unit":"section","chapters":len(ch),"verses":sum(len(c["v"]) for c in ch),
      "note":"Roman-script (IAST) text as held in the Digital Corpus of Sanskrit. It may cover only part of the work.","source":"Digital Corpus of Sanskrit (O. Hellwig)","licence":"CC BY 4.0","repo":"github.com/tokushige-koyasan/dcs-corpus","script":"iast"}); n+=1
json.dump(idx,open("src/data/treasure-index.json","w"),ensure_ascii=False,separators=(",",":"))
from collections import Counter
print(n,"added",Counter(t["shelf"] for t in idx))
print(sum(t["chapters"] for t in idx),sum(t["verses"] for t in idx))
