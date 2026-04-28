import kagglehub
import pandas as pd
import json, re, os

# ── Download ───────────────────────────────────────────
path = kagglehub.dataset_download("rohsanyadav/smartphones-dataset")
csv_path = os.path.join(path, "smartphones_data.csv.csv")
df = pd.read_csv(csv_path, encoding='utf-8')
print(f"Loaded {len(df)} rows")

# ── Helpers ────────────────────────────────────────────
def slugify(s):
    return re.sub(r'[^a-z0-9]+', '-', str(s).lower()).strip('-')

def clean(val, fallback=''):
    if pd.isna(val): return fallback
    return str(val).strip()

def to_int(val, fallback=0):
    try: return int(float(val))
    except: return fallback

def to_float(val, fallback=0.0):
    try: return float(val)
    except: return fallback

# ── Build Features String ──────────────────────────────
def build_features(row):
    feats = []
    if clean(row.get('has_5g', '')) == 'Yes':    feats.append('5G')
    if clean(row.get('has_nfc', '')) == 'Yes':   feats.append('NFC')
    if clean(row.get('has_fast_charging', '')) == 'Yes': feats.append('Fast Charging')
    if clean(row.get('has_fingerprints', '')) == 'Yes':  feats.append('Fingerprint')
    return ', '.join(feats) if feats else 'Standard'

def build_display(row):
    size  = to_float(row.get('display_size(inch)'), 0)
    rr    = to_int(row.get('refresh_rate(hz)'), 60)
    dtype = clean(row.get('display_types', ''))
    parts = []
    if size:   parts.append(f'{size}"')
    if dtype:  parts.append(dtype.title())
    if rr:     parts.append(f'{rr}Hz')
    return ' '.join(parts) if parts else '—'

def build_camera(row):
    rear_mp  = to_int(row.get('primery_rear_camera'), 0)
    front_mp = to_int(row.get('primery_front_camera'), 0)
    num_rear = to_int(row.get('Num_Rear_Cameras'), 1)
    parts = []
    if rear_mp:  parts.append(f'{rear_mp}MP')
    if num_rear > 1: parts[-1] += f' ({num_rear} cameras)'
    if front_mp: parts.append(f'{front_mp}MP front')
    return ' + '.join(parts) if parts else '—'

def build_processor(row):
    brand = clean(row.get('processor_brand', ''))
    cores = to_int(row.get('num_core'), 0)
    parts = []
    if brand: parts.append(brand.title())
    if cores: parts.append(f'{cores}-core')
    return ' '.join(parts) if parts else '—'

# ── Auto Tags ─────────────────────────────────────────
def auto_tags(row, brand, price):
    tags = []
    proc  = clean(row.get('processor_brand', '')).lower()
    bat   = to_int(row.get('Battery_cap'), 0)
    rear  = to_int(row.get('primery_rear_camera'), 0)
    has5g = clean(row.get('has_5g', '')) == 'Yes'
    rr    = to_int(row.get('refresh_rate(hz)'), 60)
    fc    = clean(row.get('has_fast_charging', '')) == 'Yes'

    # Price tier
    if price < 15000:   tags.append('budget')
    elif price < 35000: tags.append('midrange')
    elif price < 80000: tags.append('flagship')
    else:               tags.append('premium')

    # Performance
    if proc in ['snapdragon', 'dimensity', 'apple', 'bionic']:
        tags += ['performance']
    if rr >= 120: tags.append('gaming')

    # Camera
    if rear >= 50: tags.append('photography')

    # Battery
    if bat >= 5000: tags.append('battery')

    # Fast charging
    if fc: tags.append('fast-charging')

    # 5G
    if has5g: tags.append('5g')

    # Student / everyday
    if price < 30000: tags += ['student', 'everyday']

    # iOS
    if brand.lower() in ['apple', 'iphone']: tags.append('ios')

    return list(set(tags)) or ['everyday']

# ── Value Score ────────────────────────────────────────
def value_score(row, price, tags):
    score = 65
    proc  = clean(row.get('processor_brand', '')).lower()
    bat   = to_int(row.get('Battery_cap'), 0)
    rear  = to_int(row.get('primery_rear_camera'), 0)
    has5g = clean(row.get('has_5g', '')) == 'Yes'
    rr    = to_int(row.get('refresh_rate(hz)'), 60)
    fc    = clean(row.get('has_fast_charging', '')) == 'Yes'

    if proc in ['snapdragon', 'dimensity']:   score += 8
    if rear >= 50:  score += 5
    if bat >= 5000: score += 5
    if rr >= 120:   score += 4
    if has5g:       score += 3
    if fc:          score += 3
    if price > 80000 and proc not in ['snapdragon', 'dimensity']: score -= 10
    if price < 15000: score += 5
    return min(max(score, 42), 96)

# ── Auto Pros / Cons ───────────────────────────────────
def auto_pros(row, price):
    pros = []
    bat   = to_int(row.get('Battery_cap'), 0)
    rear  = to_int(row.get('primery_rear_camera'), 0)
    rr    = to_int(row.get('refresh_rate(hz)'), 60)
    has5g = clean(row.get('has_5g', '')) == 'Yes'
    fc    = clean(row.get('has_fast_charging', '')) == 'Yes'
    dtype = clean(row.get('display_types', '')).lower()
    proc  = clean(row.get('processor_brand', '')).lower()

    if rear >= 50:   pros.append(f'High-resolution {rear}MP main camera')
    if bat >= 5000:  pros.append(f'Large {bat}mAh battery')
    if rr >= 120:    pros.append(f'Smooth {rr}Hz display')
    if has5g:        pros.append('5G connectivity')
    if fc:           pros.append('Fast charging support')
    if 'amoled' in dtype or 'oled' in dtype: pros.append('Vibrant AMOLED display')
    if price < 15000: pros.append('Excellent budget value')
    if proc in ['snapdragon', 'dimensity']: pros.append('Reliable processor performance')
    return pros[:4] if pros else ['Solid everyday performer']

def auto_cons(row, price):
    cons = []
    bat   = to_int(row.get('Battery_cap'), 0)
    has5g = clean(row.get('has_5g', '')) == 'Yes'
    fc    = clean(row.get('has_fast_charging', '')) == 'Yes'
    proc  = clean(row.get('processor_brand', '')).lower()

    if price > 60000: cons.append('Premium price point')
    if bat < 4000:    cons.append('Smaller battery capacity')
    if not has5g and price > 20000: cons.append('No 5G support')
    if not fc:        cons.append('No fast charging')
    if proc not in ['snapdragon', 'dimensity', 'apple', 'bionic']:
        cons.append('Budget-tier processor')
    return cons[:3] if cons else ['Check reviews before buying']

# ── Process Rows ───────────────────────────────────────
devices = []
seen_ids = set()

for _, row in df.iterrows():
    brand = clean(row.get('brand_name', '')).title()
    model = clean(row.get('Name', ''))
    price = to_int(row.get('Price'), 0)
    ram   = to_int(row.get('RAM'), 0)
    stor  = to_int(row.get('storage'), 0)
    bat   = to_int(row.get('Battery_cap'), 0)
    os_   = clean(row.get('OS', 'android')).title()

    if not brand or not model or price < 1000: continue

    variant = f'{ram}GB/{stor}GB' if ram and stor else (f'{ram}GB RAM' if ram else 'Standard')

    # Image URL — strip storage/ram from model for GSMArena slug
    img_model = re.sub(r'\b\d+\s*GB\b|\b\d+\s*TB\b', '', model, flags=re.I).strip()
    img_slug  = slugify(f'{brand}-{img_model}')
    image_url = f'https://fdn2.gsmarena.com/vv/bigpic/{img_slug}.jpg'

    # Unique ID
    raw_id = img_slug
    uid = raw_id; ctr = 2
    while uid in seen_ids: uid = f'{raw_id}-{ctr}'; ctr += 1
    seen_ids.add(uid)

    tags   = auto_tags(row, brand, price)
    vscore = value_score(row, price, tags)

    device = {
        "id":        uid,
        "name":      f'{brand} {model}',
        "brand":     brand,
        "category":  "mobile",
        "variant":   variant,
        "launchDate": "2024-01",
        "price":     price,
        "image":     image_url,
        "specs": {
            "display":   build_display(row),
            "processor": build_processor(row),
            "ram":       f'{ram}GB' if ram else '—',
            "storage":   f'{stor}GB' if stor else '—',
            "camera":    build_camera(row),
            "battery":   f'{bat}mAh' if bat else '—',
            "os":        os_,
            "features":  build_features(row),
        },
        "pros": auto_pros(row, price),
        "cons": auto_cons(row, price),
        "buyLinks": {
            "amazon":   f'https://www.amazon.in/s?k={brand.replace(" ","+")}+{model.replace(" ","+")}',
            "flipkart": f'https://www.flipkart.com/search?q={brand.replace(" ","+")}+{model.replace(" ","+")}',
        },
        "valueScore": vscore,
        "tags": tags,
    }
    devices.append(device)

# ── Write JS ──────────────────────────────────────────
out_path = os.path.join(os.path.dirname(__file__), 'public', 'data', 'mobiles.js')
js_lines = ['const MOBILES = [']
for i, d in enumerate(devices):
    comma = ',' if i < len(devices) - 1 else ''
    js_lines.append('  ' + json.dumps(d, ensure_ascii=False) + comma)
js_lines.append('];')
with open(out_path, 'w', encoding='utf-8') as f:
    f.write('\n'.join(js_lines))

print(f"\nDone! {len(devices)} devices written to mobiles.js")

# Stats
brands = {}
for d in devices:
    brands[d['brand']] = brands.get(d['brand'], 0) + 1
print(f"\nTop brands:")
for b, cnt in sorted(brands.items(), key=lambda x: -x[1])[:15]:
    print(f"  {b}: {cnt}")

# Show a sample with all new fields
print("\nSample device (first):")
print(json.dumps(devices[0], indent=2, ensure_ascii=False))
