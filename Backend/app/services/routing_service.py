from __future__ import annotations

import math
import random


def _seed_from_text(*parts: str) -> int:
    s = "|".join(parts).strip().lower()
    return abs(hash(s)) % (2**31 - 1)


def _mock_geocode(text: str, seed: int) -> tuple[float, float]:
    rnd = random.Random(seed + _seed_from_text(text))
    lng = -122.4194 + rnd.uniform(-0.03, 0.03)
    lat = 37.7749 + rnd.uniform(-0.03, 0.03)
    return lng, lat


def build_mock_route(start: str, destination: str) -> dict:
    base_seed = _seed_from_text(start, destination)
    s_lng, s_lat = _mock_geocode(start, base_seed)
    d_lng, d_lat = _mock_geocode(destination, base_seed + 999)

    mid_lng = (s_lng + d_lng) / 2 + math.sin(base_seed % 97) * 0.01
    mid_lat = (s_lat + d_lat) / 2 + math.cos(base_seed % 89) * 0.01

    return {
        "type": "LineString",
        "coordinates": [
            [s_lng, s_lat],
            [mid_lng, mid_lat],
            [d_lng, d_lat],
        ],
    }

