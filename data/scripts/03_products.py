"""S1-DA-03: Product catalog seed of ~100 SKUs.

Writes data/seed/products.csv (100 rows) and data/seed/categories.csv.
Deterministic: no network, no randomness. Generic product names only.

Gujarati/Hindi names are best-effort and must be checked by a native speaker
(AC3) - the Ahmedabad team can verify in review.

Run:  .venv/Scripts/python data/scripts/03_products.py
"""
from __future__ import annotations

import csv
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SEED = ROOT / "data" / "seed"

CATEGORIES = [
    ("cat_medicines", "Medicines", "દવાઓ", "दवाइयाँ", "pill", 1),
    ("cat_baby", "Baby care", "બાળ સંભાળ", "शिशु देखभाल", "baby", 2),
    ("cat_firstaid", "First aid", "પ્રાથમિક સારવાર", "प्राथमिक चिकित्सा", "bandage", 3),
    ("cat_grocery", "Groceries & essentials", "કરિયાણું", "किराना", "basket", 4),
]

# (name_en, name_gu, name_hi, pack_size, weight_g, price_paise, needs_rx, seasonality)
MEDICINES = [
    ("Paracetamol 500mg", "પેરાસિટામોલ ૫૦૦mg", "पैरासिटामोल 500mg", "15 tablets", 20, 2500, False, "none"),
    ("Paracetamol 650mg", "પેરાસિટામોલ ૬૫૦mg", "पैरासिटामोल 650mg", "10 tablets", 18, 3000, False, "monsoon"),
    ("Ibuprofen 400mg", "આઇબુપ્રોફેન ૪૦૦mg", "इबुप्रोफेन 400mg", "10 tablets", 16, 3500, False, "none"),
    ("Aspirin 75mg", "એસ્પિરિન ૭૫mg", "एस्पिरिन 75mg", "14 tablets", 12, 2000, False, "none"),
    ("Cetirizine 10mg", "સેટિરિઝિન ૧૦mg", "सेटिरिज़िन 10mg", "10 tablets", 10, 2800, False, "winter"),
    ("Antacid suspension", "એન્ટાસિડ સસ્પેન્શન", "एंटासिड सस्पेंशन", "170 ml", 220, 9500, False, "none"),
    ("ORS powder lemon", "ORS પાવડર લીંબુ", "ORS पाउडर नींबू", "21.8 g sachet", 25, 2200, False, "summer"),
    ("Cough syrup", "કફ સિરપ", "खांसी सिरप", "100 ml", 140, 8500, False, "monsoon"),
    ("Multivitamin tablets", "મલ્ટિવિટામિન ટેબ્લેટ", "मल्टीविटामिन टैबलेट", "30 tablets", 40, 15000, False, "none"),
    ("Vitamin C 500mg", "વિટામિન C ૫૦૦mg", "विटामिन C 500mg", "15 tablets", 22, 6000, False, "winter"),
    ("Calcium + D3", "કેલ્શિયમ + D3", "कैल्शियम + D3", "15 tablets", 30, 11000, False, "none"),
    ("Iron + folic acid", "આયર્ન + ફોલિક એસિડ", "आयरन + फोलिक एसिड", "30 tablets", 35, 9000, False, "none"),
    ("Antifungal cream", "એન્ટિફંગલ ક્રીમ", "एंटिफंगल क्रीम", "15 g", 30, 7500, False, "monsoon"),
    ("Pain relief gel", "પેઇન રિલીફ જેલ", "दर्द निवारक जेल", "30 g", 55, 12500, False, "none"),
    ("Antiseptic throat lozenges", "ગળાની ગોળીઓ", "गले की गोलियाँ", "10 lozenges", 25, 4000, False, "winter"),
    ("Electral energy drink powder", "ઇલેક્ટ્રાલ પાવડર", "इलेक्ट्रल पाउडर", "200 g", 210, 13500, False, "summer"),
    ("Nasal decongestant drops", "નાકના ટીપાં", "नाक की बूँदें", "10 ml", 30, 5500, False, "winter"),
    ("Eye drops lubricant", "આંખના ટીપાં", "आँख की बूँदें", "10 ml", 25, 7000, False, "summer"),
    ("Digestive enzyme syrup", "પાચક સિરપ", "पाचक सिरप", "200 ml", 260, 11000, False, "none"),
    ("Glucose powder", "ગ્લુકોઝ પાવડર", "ग्लूकोज पाउडर", "500 g", 520, 9000, False, "summer"),
    ("Hand sanitizer gel", "હેન્ડ સેનિટાઇઝર", "हैंड सैनिटाइज़र", "100 ml", 120, 6000, False, "none"),
    ("Thermometer digital", "ડિજિટલ થર્મોમીટર", "डिजिटल थर्मामीटर", "1 unit", 60, 18000, False, "none"),
    ("Antacid tablets", "એન્ટાસિડ ટેબ્લેટ", "एंटासिड टैबलेट", "16 tablets", 24, 3500, False, "none"),
    ("Loperamide 2mg", "લોપેરામાઇડ ૨mg", "लोपेरामाइड 2mg", "10 tablets", 10, 3000, False, "monsoon"),
    ("Domperidone 10mg", "ડોમ્પેરિડોન ૧૦mg", "डोमपेरिडोन 10mg", "10 tablets", 12, 3800, False, "none"),
    ("Povidone iodine gargle", "પોવિડોન આયોડિન ગાર્ગલ", "पोविडोन आयोडीन गरारा", "100 ml", 130, 8000, False, "winter"),
    ("Zinc tablets", "ઝિંક ટેબ્લેટ", "ज़िंक टैबलेट", "15 tablets", 18, 5000, False, "none"),
    ("Probiotic sachets", "પ્રોબાયોટિક સેચેટ", "प्रोबायोटिक सैशे", "10 sachets", 40, 12000, False, "none"),
    ("Saline nasal spray", "સલાઇન નેઝલ સ્પ્રે", "सलाइन नेज़ल स्प्रे", "30 ml", 55, 9000, False, "winter"),
    ("Cold balm", "શરદી બામ", "सर्दी बाम", "25 g", 45, 6500, False, "winter"),
    ("Antacid gas relief", "ગેસ રાહત", "गैस राहत", "15 tablets", 20, 3200, False, "none"),
    ("Dextromethorphan syrup", "ડેક્સ્ટ્રોમેથોર્ફન સિરપ", "डेक्सट्रोमेथॉर्फन सिरप", "100 ml", 140, 9500, False, "monsoon"),
    ("Clotrimazole dusting powder", "ક્લોટ્રિમાઝોલ પાવડર", "क्लोट्रिमाज़ोल पाउडर", "100 g", 110, 8500, False, "monsoon"),
    ("Oral rehydration tablets", "ઓઆરએસ ટેબ્લેટ", "ओआरएस टैबलेट", "20 tablets", 20, 4500, False, "summer"),
    ("Antiseptic liquid", "એન્ટિસેપ્ટિક લિક્વિડ", "एंटीसेप्टिक लिक्विड", "100 ml", 125, 7000, False, "none"),
    # 10 prescription-only (needs_rx=True)
    ("Amoxicillin 500mg", "એમોક્સિસિલિન ૫૦૦mg", "एमोक्सिसिलिन 500mg", "10 capsules", 18, 7000, True, "none"),
    ("Azithromycin 500mg", "એઝિથ્રોમાઇસિન ૫૦૦mg", "एज़िथ्रोमाइसिन 500mg", "3 tablets", 10, 8500, True, "none"),
    ("Metformin 500mg", "મેટફોર્મિન ૫૦૦mg", "मेटफॉर्मिन 500mg", "15 tablets", 20, 4000, True, "none"),
    ("Amlodipine 5mg", "એમ્લોડિપિન ૫mg", "एम्लोडिपिन 5mg", "15 tablets", 12, 3500, True, "none"),
    ("Atorvastatin 10mg", "એટોર્વાસ્ટેટિન ૧૦mg", "एटोरवास्टेटिन 10mg", "15 tablets", 14, 6500, True, "none"),
    ("Telmisartan 40mg", "ટેલ્મિસાર્ટન ૪૦mg", "टेल्मिसार्टन 40mg", "15 tablets", 14, 7500, True, "none"),
    ("Pantoprazole 40mg", "પેન્ટોપ્રાઝોલ ૪૦mg", "पैंटोप्राज़ोल 40mg", "15 tablets", 16, 8000, True, "none"),
    ("Levothyroxine 50mcg", "લેવોથાયરોક્સિન ૫૦mcg", "लेवोथायरोक्सिन 50mcg", "100 tablets", 30, 12000, True, "none"),
    ("Montelukast 10mg", "મોન્ટેલુકાસ્ટ ૧૦mg", "मोंटेलुकास्ट 10mg", "10 tablets", 12, 9000, True, "winter"),
    ("Insulin pen refill", "ઇન્સ્યુલિન પેન રિફિલ", "इंसुलिन पेन रिफिल", "3 ml", 60, 35000, True, "none"),
]

BABY = [
    ("Baby diapers medium", "બેબી ડાયપર મીડિયમ", "बेबी डायपर मीडियम", "pack of 20", 900, 49900, False, "none"),
    ("Baby diapers large", "બેબી ડાયપર લાર્જ", "बेबी डायपर लार्ज", "pack of 18", 950, 54900, False, "none"),
    ("Baby wipes", "બેબી વાઇપ્સ", "बेबी वाइप्स", "72 wipes", 350, 18000, False, "none"),
    ("Infant formula stage 1", "ઇન્ફન્ટ ફોર્મ્યુલા સ્ટેજ ૧", "इन्फेंट फॉर्मूला स्टेज 1", "400 g", 480, 55000, False, "none"),
    ("Baby lotion", "બેબી લોશન", "बेबी लोशन", "200 ml", 240, 22000, False, "winter"),
    ("Baby soap", "બેબી સાબુ", "बेबी साबुन", "75 g", 85, 6000, False, "none"),
    ("Baby shampoo", "બેબી શેમ્પૂ", "बेबी शैम्पू", "100 ml", 130, 15000, False, "none"),
    ("Baby powder", "બેબી પાવડર", "बेबी पाउडर", "200 g", 230, 18000, False, "summer"),
    ("Diaper rash cream", "ડાયપર રેશ ક્રીમ", "डायपर रैश क्रीम", "50 g", 70, 20000, False, "monsoon"),
    ("Baby massage oil", "બેબી માલિશ તેલ", "बेबी मालिश तेल", "200 ml", 240, 24000, False, "winter"),
    ("Baby feeding bottle", "ફીડિંગ બોટલ", "फीडिंग बोतल", "250 ml", 120, 25000, False, "none"),
    ("Baby cereal", "બેબી સેરેલ", "बेबी सेरेल", "300 g", 360, 28000, False, "none"),
    ("Baby teether", "બેબી ટીધર", "बेबी टीदर", "1 unit", 40, 15000, False, "none"),
    ("Baby nasal aspirator", "નેઝલ એસ્પિરેટર", "नेज़ल एस्पिरेटर", "1 unit", 35, 12000, False, "winter"),
    ("Baby cotton buds", "કોટન બડ્સ", "कॉटन बड्स", "100 buds", 30, 5000, False, "none"),
]

FIRSTAID = [
    ("Adhesive bandages", "એડહેસિવ બેન્ડેજ", "चिपकने वाली पट्टी", "pack of 20", 25, 5000, False, "none"),
    ("Gauze roll", "ગોઝ રોલ", "गॉज़ रोल", "1 unit", 35, 4000, False, "none"),
    ("Cotton roll", "કોટન રોલ", "कॉटन रोल", "100 g", 100, 6000, False, "none"),
    ("Medical tape", "મેડિકલ ટેપ", "मेडिकल टेप", "1 unit", 30, 3500, False, "none"),
    ("Antiseptic wipes", "એન્ટિસેપ્ટિક વાઇપ્સ", "एंटीसेप्टिक वाइप्स", "20 wipes", 60, 7000, False, "none"),
    ("Burn relief gel", "બર્ન રિલીફ જેલ", "बर्न रिलीफ जेल", "20 g", 45, 11000, False, "summer"),
    ("Crepe bandage", "ક્રેપ બેન્ડેજ", "क्रेप पट्टी", "10 cm x 4 m", 90, 9000, False, "none"),
    ("Antiseptic cream", "એન્ટિસેપ્ટિક ક્રીમ", "एंटीसेप्टिक क्रीम", "20 g", 40, 6500, False, "none"),
    ("Hot water bag", "હોટ વોટર બેગ", "गर्म पानी की थैली", "1 unit", 300, 22000, False, "winter"),
    ("Ice pack reusable", "આઇસ પેક", "आइस पैक", "1 unit", 250, 18000, False, "summer"),
    ("Scissors medical", "મેડિકલ કાતર", "मेडिकल कैंची", "1 unit", 60, 9000, False, "none"),
    ("Tweezers", "ટ્વીઝર", "चिमटी", "1 unit", 20, 6000, False, "none"),
    ("Disposable gloves", "ડિસ્પોઝેબલ ગ્લવ્સ", "डिस्पोज़ेबल दस्ताने", "pack of 10", 80, 7000, False, "none"),
    ("Face masks 3-ply", "ફેસ માસ્ક", "फेस मास्क", "pack of 10", 50, 5000, False, "monsoon"),
    ("First aid box empty", "ફર્સ્ટ એઇડ બોક્સ", "फर्स्ट एड बॉक्स", "1 unit", 400, 30000, False, "none"),
]

GROCERY = [
    ("Drinking water 1 L", "પીવાનું પાણી ૧L", "पीने का पानी 1L", "1 litre", 1020, 2000, False, "summer"),
    ("Toned milk 500 ml", "ટોન્ડ દૂધ ૫૦૦ml", "टोंड दूध 500ml", "500 ml", 530, 2700, False, "none"),
    ("Bread loaf", "બ્રેડ", "ब्रेड", "400 g", 400, 4500, False, "none"),
    ("Sanitary pads regular", "સેનિટરી પેડ્સ", "सैनिटरी पैड", "pack of 8", 120, 5000, False, "none"),
    ("Sanitary pads XL", "સેનિટરી પેડ્સ XL", "सैनिटरी पैड XL", "pack of 7", 140, 6500, False, "none"),
    ("Toilet soap", "નહાવાનો સાબુ", "नहाने का साबुन", "100 g", 105, 4000, False, "none"),
    ("Toothpaste", "ટૂથપેસ્ટ", "टूथपेस्ट", "150 g", 175, 9000, False, "none"),
    ("Toothbrush", "ટૂથબ્રશ", "टूथब्रश", "1 unit", 30, 3500, False, "none"),
    ("Shampoo sachet", "શેમ્પૂ સેચેટ", "शैम्पू सैशे", "6 ml x 8", 60, 4800, False, "none"),
    ("Hand wash refill", "હેન્ડ વોશ રિફિલ", "हैंड वॉश रिफिल", "750 ml", 780, 12000, False, "monsoon"),
    ("Dish wash gel", "ડિશ વોશ જેલ", "डिश वॉश जेल", "500 ml", 540, 11000, False, "none"),
    ("Tea powder", "ચા પાવડર", "चाय पाउडर", "250 g", 260, 15000, False, "winter"),
    ("Sugar", "ખાંડ", "चीनी", "1 kg", 1010, 5500, False, "none"),
    ("Salt iodized", "મીઠું", "नमक", "1 kg", 1010, 3000, False, "none"),
    ("Biscuits glucose", "ગ્લુકોઝ બિસ્કિટ", "ग्लूकोज़ बिस्कुट", "200 g", 210, 3500, False, "none"),
    ("Honey", "મધ", "शहद", "250 g", 330, 18000, False, "winter"),
    ("Cooking oil pouch", "રસોઈ તેલ", "खाना पकाने का तेल", "500 ml", 480, 8500, False, "none"),
    ("Rice", "ચોખા", "चावल", "1 kg", 1010, 9000, False, "none"),
    ("Wheat flour", "ઘઉંનો લોટ", "गेहूं का आटा", "1 kg", 1010, 5000, False, "none"),
    ("Mosquito repellent liquid", "મચ્છર ભગાડનાર", "मच्छर भगाने वाला", "45 ml", 120, 8000, False, "monsoon"),
    ("Agarbatti incense", "અગરબત્તી", "अगरबत्ती", "pack", 90, 4000, False, "none"),
    ("Detergent powder", "ડિટર્જન્ટ પાવડર", "डिटर्जेंट पाउडर", "1 kg", 1010, 11000, False, "none"),
    ("Facial tissue box", "ફેશિયલ ટિશ્યૂ", "फेशियल टिश्यू", "100 pulls", 180, 6000, False, "none"),
    ("Cotton socks pair", "કોટન મોજાં", "कॉटन मोज़े", "1 pair", 60, 7000, False, "winter"),
    ("Lip balm", "લિપ બામ", "लिप बाम", "4 g", 15, 9000, False, "winter"),
]

SECTIONS = [
    ("cat_medicines", MEDICINES),
    ("cat_baby", BABY),
    ("cat_firstaid", FIRSTAID),
    ("cat_grocery", GROCERY),
]

FIELDS = [
    "sku", "name_en", "name_gu", "name_hi", "category_id", "pack_size", "weight_g",
    "length_mm", "width_mm", "height_mm", "price_paise", "mrp_paise",
    "needs_prescription", "max_qty_per_order", "image_url", "base_daily_demand", "seasonality",
]


def _box_mm(weight_g: int) -> tuple[int, int, int]:
    # Rough package box from weight (denser items stay compact); all <= 300 mm.
    side = max(40, min(300, int((weight_g ** (1 / 3)) * 18)))
    return side, side, max(20, side // 2)


def main() -> None:
    SEED.mkdir(parents=True, exist_ok=True)

    with (SEED / "categories.csv").open("w", newline="", encoding="utf-8") as fh:
        w = csv.writer(fh)
        w.writerow(["id", "name_en", "name_gu", "name_hi", "icon", "sort"])
        w.writerows(CATEGORIES)

    rows = []
    n = 0
    demand_base = {"cat_medicines": 40, "cat_baby": 15, "cat_firstaid": 12, "cat_grocery": 60}
    for cat_id, items in SECTIONS:
        for i, (en, gu, hi, pack, wt, price, rx, season) in enumerate(items):
            n += 1
            sku = f"SKD{n:04d}"
            length, width, height = _box_mm(wt)
            mrp = int(round(price * 1.15 / 100.0)) * 100  # MRP ~15% above price
            mrp = max(mrp, price + 100)
            demand = max(1, round(demand_base[cat_id] / (i + 2)))
            rows.append({
                "sku": sku, "name_en": en, "name_gu": gu, "name_hi": hi,
                "category_id": cat_id, "pack_size": pack, "weight_g": wt,
                "length_mm": length, "width_mm": width, "height_mm": height,
                "price_paise": price, "mrp_paise": mrp,
                "needs_prescription": str(rx).lower(),
                "max_qty_per_order": 5 if rx else 10,
                "image_url": f"/images/catalog/{cat_id}.png",
                "base_daily_demand": demand, "seasonality": season,
            })

    with (SEED / "products.csv").open("w", newline="", encoding="utf-8") as fh:
        w = csv.DictWriter(fh, fieldnames=FIELDS)
        w.writeheader()
        w.writerows(rows)

    rx_count = sum(1 for r in rows if r["needs_prescription"] == "true")
    weights = [r["weight_g"] for r in rows]
    assert len(rows) == 100, f"expected 100 products, got {len(rows)}"
    assert rx_count >= 10, f"expected >=10 prescription products, got {rx_count}"
    assert all(5 <= wt <= 2000 for wt in weights), "weights must be 5..2000 g"
    assert all(all(str(v).strip() for v in r.values()) for r in rows), "no empty fields"
    print(f"Wrote {len(rows)} products ({rx_count} prescription), "
          f"weights {min(weights)}-{max(weights)} g, {len(CATEGORIES)} categories.")


if __name__ == "__main__":
    main()
