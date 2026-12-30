"""Parse the church's Mahila Sabha representative register into clean seed data."""
import csv, json, re
from datetime import datetime
from pathlib import Path

CSV_PATH = Path(__file__).parent / "data" / "REPRESENTATIVE.csv"
CHURCH = "Christian Community Church, Sector-6, Bhilai"
VISIT_LOCATIONS = ["Jamul", "Borsi", "Khurs-ipara", "N. Ngr.", "Charoda"]


def parse():
    rows = list(csv.reader(CSV_PATH.open(encoding="utf-8-sig", newline="")))
    people, areas = [], []
    for r in rows[4:]:
        if len(r) < 5 or not r[0].strip().isdigit():
            continue
        name = " ".join(r[1].split())
        area = " ".join(r[2].split()).title()
        phone = re.sub(r"\D", "", r[4])[-10:]
        dob = ""
        try:
            dob = datetime.strptime(r[3].strip(), "%d/%m/%Y").date().isoformat()
        except ValueError:
            pass
        if area not in areas:
            areas.append(area)
        people.append({"sno": int(r[0]), "name": name, "area": area,
                       "dob": dob, "phone": phone})
    return {"church": CHURCH, "areas": areas, "visit_locations": VISIT_LOCATIONS,
            "representatives": people}


if __name__ == "__main__":
    d = parse()
    print(json.dumps(d, indent=2, ensure_ascii=False))
