from __future__ import annotations

import random


def _severity_color(severity: str) -> int:
    return {"safe": 0, "medium": 1, "dangerous": 2}.get(severity, 1)


def build_mock_safety_points(route_geometry: dict, seed: int) -> list[dict]:
    rnd = random.Random(seed)
    coords: list[list[float]] = route_geometry.get("coordinates", [])
    if len(coords) < 2:
        return []

    layers = ["lighting", "crime", "police", "accident"]
    points: list[dict] = []

    for idx in range(20):
        layer = rnd.choice(layers)
        severity = rnd.choices(
            ["safe", "medium", "dangerous"], weights=[4, 3, 2], k=1
        )[0]

        anchor = coords[rnd.randrange(0, len(coords))]
        lng = anchor[0] + rnd.uniform(-0.008, 0.008)
        lat = anchor[1] + rnd.uniform(-0.008, 0.008)

        points.append(
            {
                "id": f"{layer}-{idx}",
                "layer": layer,
                "severity": severity,
                "location": {"lng": lng, "lat": lat},
                "label": f"{layer.title()} • {severity.title()}",
            }
        )

    points.sort(key=lambda p: (_severity_color(p["severity"]), p["layer"]))
    return points


def compute_safety_score(safety_points: list[dict], seed: int) -> int:
    rnd = random.Random(seed + 12345)
    base = 78 + rnd.randint(-6, 6)
    penalty = sum(8 for p in safety_points if p["severity"] == "dangerous") + sum(
        4 for p in safety_points if p["severity"] == "medium"
    )
    return max(0, min(100, base - penalty))

