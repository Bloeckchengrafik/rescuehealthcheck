from rest_framework.decorators import api_view
from rest_framework.response import Response

from .population import population_in_radius, population_rings


@api_view(["GET"])
def population(request):
    try:
        lat = float(request.query_params["lat"])
        lon = float(request.query_params["lon"])
    except (KeyError, ValueError):
        return Response({"error": "lat and lon are required numbers"}, status=400)

    if not (-90 <= lat <= 90 and -180 <= lon <= 180):
        return Response({"error": "coordinates out of range"}, status=400)

    return Response({
        "lat": lat,
        "lon": lon,
        "population_by_radius_km": population_rings(lat, lon),
        "source": "Copernicus GHSL GHS-POP 2025 (EU JRC)",
    })
