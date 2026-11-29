#!/usr/bin/env python3
"""Prepare browser GeoJSON from the EMSR773 AOI01 delineation archive."""

import argparse
import json
from pathlib import Path
from zipfile import ZipFile


PRODUCT = "EMSR773_AOI01_DEL_PRODUCT"
TOLERANCE = 0.0001  # Approximately 9–11 m in the Valencia AOI.


def simplify_line(points):
    keep = {0, len(points) - 1}
    stack = [(0, len(points) - 1)]
    while stack:
        start, end = stack.pop()
        ax, ay = points[start]
        bx, by = points[end]
        dx, dy = bx - ax, by - ay
        segment_sq = dx * dx + dy * dy
        farthest, threshold = None, TOLERANCE * TOLERANCE
        for index in range(start + 1, end):
            x, y = points[index]
            t = max(0, min(1, ((x - ax) * dx + (y - ay) * dy) / segment_sq)) if segment_sq else 0
            distance_sq = (x - ax - t * dx) ** 2 + (y - ay - t * dy) ** 2
            if distance_sq > threshold:
                farthest, threshold = index, distance_sq
        if farthest is not None:
            keep.add(farthest)
            stack.extend(((start, farthest), (farthest, end)))
    return [points[index] for index in sorted(keep)]


def simplify_ring(ring):
    if len(ring) <= 5:
        return ring
    simplified = simplify_line(ring)
    if len(simplified) < 4:
        simplified = ring
    rounded = [[round(x, 5), round(y, 5)] for x, y in simplified]
    return rounded if len({tuple(point) for point in rounded}) >= 3 else ring


def export_layer(archive, prefix, layer, destination):
    document = json.loads(archive.read(f"{prefix}_{layer}_v1.json"))
    for feature in document["features"]:
        geometry = feature["geometry"]
        if geometry["type"] != "Polygon":
            raise ValueError(f"Unexpected geometry in {layer}: {geometry['type']}")
        geometry["coordinates"] = [simplify_ring(ring) for ring in geometry["coordinates"]]
        notation = feature["properties"].get("notation")
        feature["properties"] = {"notation": notation} if notation else {}
    destination.write_text(json.dumps(
        {"type": "FeatureCollection", "features": document["features"]}, separators=(",", ":"),
    ) + "\n", encoding="utf-8")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive_directory", type=Path)
    parser.add_argument(
        "--output", type=Path,
        default=Path(__file__).resolve().parents[1] / "public/flood-data/valencia",
    )
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    with ZipFile(args.archive_directory / f"{PRODUCT}_v1.zip") as archive:
        export_layer(archive, PRODUCT, "observedEventA", args.output / "oct31-observed.geojson")
        export_layer(archive, PRODUCT, "areaOfInterestA", args.output / "area-of-interest.geojson")



if __name__ == "__main__":
    main()
