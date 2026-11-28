import math

import numpy as np
import rasterio
from rasterio.windows import from_bounds
from django.conf import settings

KM_PER_DEG = 111.32
RINGS_KM = [1, 3, 5, 10]


def population_in_radius(lat: float, lon: float, radius_km: float) -> float:
    """Estimated number of people living within radius_km of (lat, lon)."""
    dlat = radius_km / KM_PER_DEG
    dlon = radius_km / (KM_PER_DEG * math.cos(math.radians(lat)))

    with rasterio.open(settings.GHSL_POP_PATH) as ds:
        window = from_bounds(lon - dlon, lat - dlat, lon + dlon, lat + dlat, ds.transform)
        window = window.round_offsets().round_lengths()
        data = ds.read(1, window=window, boundless=True, fill_value=0).astype("float64")
        if ds.nodata is not None:
            data[data == ds.nodata] = 0
        data[data < 0] = 0
        t = ds.window_transform(window)

    rows, cols = np.indices(data.shape)
    xs = t.c + (cols + 0.5) * t.a
    ys = t.f + (rows + 0.5) * t.e
    dx = (xs - lon) * KM_PER_DEG * math.cos(math.radians(lat))
    dy = (ys - lat) * KM_PER_DEG
    return float(data[dx**2 + dy**2 <= radius_km**2].sum())


def population_rings(lat: float, lon: float) -> dict:
    return {str(r): round(population_in_radius(lat, lon, r)) for r in RINGS_KM}
