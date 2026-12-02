import json
import os
import re
import urllib.parse
import urllib.request

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(BASE_DIR, "data")
FALLBACK_PATH = os.path.join(DATA_DIR, "fallback.json")
OUT_PATH = os.path.join(DATA_DIR, "trails.geojson")

OVERPASS_URLS = [
    "https://overpass.private.coffee/api/interpreter",
    "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
    "https://overpass.osm.jp/api/interpreter",
    "https://lz4.overpass-api.de/api/interpreter",
    "https://overpass-api.de/api/interpreter",
]

QUERY = """
[out:json][timeout:25];
(
  way["piste:type"="downhill"](50.05,-123.01,50.13,-122.86);
  way["aerialway"~"chair_lift|gondola|t-bar|platter|cable_car"](50.05,-123.01,50.13,-122.86);
);
out body geom;
"""


def norm(name: str) -> str:
    s = name.lower().strip()
    s = re.sub(r"\([^)]*\)", "", s)
    s = s.replace("&", "and").replace("'", "").replace("’", "")
    s = re.sub(r"[^a-z0-9]+", " ", s).strip()
    return s


def fetch_overpass():
    payload = ("data=" + urllib.parse.quote(QUERY)).encode("utf-8")
    last_err = None
    for url in OVERPASS_URLS:
        try:
            print(f"Fetching from {url} ...")
            req = urllib.request.Request(
                url,
                data=payload,
                headers={"User-Agent": "WhistlerGroomingApp/1.0"},
            )
            with urllib.request.urlopen(req, timeout=25) as resp:
                return json.loads(resp.read().decode("utf-8"))
        except Exception as e:
            print(f"Failed {url}: {e}")
            last_err = e
    raise last_err


def main():
    os.makedirs(DATA_DIR, exist_ok=True)
    raw = fetch_overpass()
    elements = raw.get("elements", [])

    features = []
    piste_count = 0
    lift_count = 0

    for el in elements:
        geom = el.get("geometry")
        tags = el.get("tags", {})
        if not geom or len(geom) < 2:
            continue

        coords = [[round(pt["lon"], 5), round(pt["lat"], 5)] for pt in geom]

        if "piste:type" in tags:
            name = tags.get("name") or tags.get("piste:name") or ""
            if not name:
                continue
            piste_count += 1
            features.append(
                {
                    "type": "Feature",
                    "properties": {
                        "kind": "piste",
                        "osmId": el["id"],
                        "name": name,
                        "normName": norm(name),
                        "osmDifficulty": tags.get("piste:difficulty", ""),
                    },
                    "geometry": {
                        "type": "LineString",
                        "coordinates": coords,
                    },
                }
            )
        elif "aerialway" in tags:
            name = tags.get("name") or ""
            lift_count += 1
            features.append(
                {
                    "type": "Feature",
                    "properties": {
                        "kind": "lift",
                        "osmId": el["id"],
                        "name": name,
                        "aerialway": tags.get("aerialway", ""),
                    },
                    "geometry": {
                        "type": "LineString",
                        "coordinates": coords,
                    },
                }
            )

    geojson = {"type": "FeatureCollection", "features": features}
    with open(OUT_PATH, "w", encoding="utf-8") as f:
        json.dump(geojson, f, ensure_ascii=False, separators=(",", ":"))

    print(
        f"Saved {OUT_PATH}: {piste_count} pistes, {lift_count} lifts, {os.path.getsize(OUT_PATH)} bytes"
    )

    # Check match rate against live grooming runs in fallback.json
    if os.path.exists(FALLBACK_PATH):
        fb = json.load(open(FALLBACK_PATH, encoding="utf-8"))
        osm_norms = {
            ft["properties"]["normName"]
            for ft in features
            if ft["properties"]["kind"] == "piste"
        }
        groomed_runs = []
        for mtn, bands in fb["sections"].items():
            for band, zones in bands.items():
                for z in zones:
                    for r in z["runs"]:
                        if r["isGroomedToday"]:
                            groomed_runs.append((mtn, r["name"]))
        matched = [r for r in groomed_runs if norm(r[1]) in osm_norms]
        unmatched = [r for r in groomed_runs if norm(r[1]) not in osm_norms]
        print(f"Groomed runs exact-norm matched: {len(matched)}/{len(groomed_runs)}")
        if unmatched:
            print("Unmatched groomed runs:", unmatched)


if __name__ == "__main__":
    main()
