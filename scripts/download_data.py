"""
Download the Copernicus GHSL population tile used by the app into data/ghs_pop.tif.

    uv run task data

Source: European Commission, JRC - GHS-POP R2023A, epoch 2025, 3 arcsec, WGS84.
Tile R4_C22 covers 30-40 E, 49.1-59.1 N (Kyiv, Kharkiv, Sumy, Chernihiv).
"""
import io
import sys
import urllib.request
import zipfile
from pathlib import Path

TILE = "R4_C22"
NAME = f"GHS_POP_E2025_GLOBE_R2023A_4326_3ss_V1_0_{TILE}"
URL = (
    "https://jeodpp.jrc.ec.europa.eu/ftp/jrc-opendata/GHSL/GHS_POP_GLOBE_R2023A/"
    f"GHS_POP_E2025_GLOBE_R2023A_4326_3ss/V1-0/tiles/{NAME}.zip"
)
TARGET = Path(__file__).resolve().parent.parent / "data" / "ghs_pop.tif"


def main():
    if TARGET.exists() and "--force" not in sys.argv:
        print(f"{TARGET} already exists (use --force to download again).")
        return

    print(f"Downloading {URL} ...")
    with urllib.request.urlopen(URL, timeout=300) as res:
        total = int(res.headers.get("Content-Length", 0))
        buf, done = io.BytesIO(), 0
        while chunk := res.read(1 << 20):
            buf.write(chunk)
            done += len(chunk)
            if total:
                print(f"\r  {done / 1e6:.0f} / {total / 1e6:.0f} MB", end="", flush=True)
    print()

    with zipfile.ZipFile(buf) as zf:
        tif = next(n for n in zf.namelist() if n.lower().endswith(".tif"))
        TARGET.parent.mkdir(parents=True, exist_ok=True)
        TARGET.write_bytes(zf.read(tif))
    print(f"Saved {TARGET} ({TARGET.stat().st_size / 1e6:.0f} MB)")


if __name__ == "__main__":
    main()
