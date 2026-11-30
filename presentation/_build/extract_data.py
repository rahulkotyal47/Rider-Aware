"""Collect every number the slides and the website show, straight from the result files.

    .venv/Scripts/python.exe presentation/_build/extract_data.py

Writes presentation/website/data/data.json and data.js (same content; data.js lets the page work
when opened from disk). Nothing here is estimated: values are copied or aggregated from
simulation_results/ and models/style/training_report.json.
"""
from __future__ import annotations

import json
import math
from pathlib import Path

import numpy as np
import pandas as pd
import sumolib

REPO = Path(__file__).resolve().parents[2]
SR = REPO / "simulation_results"
A = SR / "comparative_analysis"
OUT = REPO / "presentation" / "website" / "data"
OUT.mkdir(parents=True, exist_ok=True)


def clean(v):
    if isinstance(v, (float, np.floating)):
        return None if math.isnan(v) else round(float(v), 4)
    if isinstance(v, (np.integer,)):
        return int(v)
    return v


def records(df):
    return [{k: clean(v) for k, v in r.items()} for r in df.to_dict("records")]


data = {}

# ---- paired comparison summary + per-seed values
cs = pd.read_csv(A / "comparison_summary.csv")
data["summary"] = records(cs[["simulator", "scenario", "metric", "n_pairs", "existing_mean", "existing_std",
                              "proposed_mean", "proposed_std", "wilcoxon_p"]])
pr = pd.read_csv(A / "per_run_metrics.csv")
metrics = sorted(set(cs.metric) & set(pr.columns))
data["per_run"] = records(pr[["simulator", "scenario", "condition", "seed"] + metrics])

# ---- per-class style F1 (pooled over runs per condition)
pc = pd.read_csv(A / "riding_style_per_class.csv")
data["per_class"] = records(pc)

# ---- style model validation (held-out seeds)
tr = json.loads((REPO / "models/style/training_report.json").read_text())
data["style_training"] = tr

# ---- ablation, tuning, benchmark
data["ablation"] = records(pd.read_csv(A / "ablation_summary.csv"))
data["tuning"] = json.loads((SR / "_tuning/tuning_report.json").read_text())
bt = pd.read_csv(A / "computational_metrics_sumo_benchmark.csv", header=[0, 1], index_col=[0, 1, 2])
data["benchmark"] = [{"simulator": s, "scenario": sc, "condition": c,
                      **{k: clean(r.get((k, "mean"), float("nan"))) for k in
                         ("style_ms_per_rider", "risk_ms_per_decision", "planner_ms_per_decision", "loop_fps")}}
                     for (s, sc, c), r in bt.iterrows()]


CLASSES = ["motorcycle", "bicycle", "scooter", "auto_rickshaw", "car", "bus", "truck", "other"]
STYLES = ["normal", "aggressive", "rash", "zigzag", "overspeeding", "sudden_braking", "unsafe_overtaking"]


# ---- replay: real logged positions, CARLA seed 31, both conditions
def replay(scenario, seed, dt, radius):
    net = sumolib.net.readNet(str(REPO / "sumo_comparative/carla/networks/Town05_comp.net.xml"), withInternal=True)
    out = {"scenario": scenario, "seed": seed, "dt": dt, "runs": {}, "classes": CLASSES, "styles": STYLES,
           "fields": ["id", "x", "y", "angle", "class", "predicted_style", "true_style", "confidence_pct"]}
    boxes = []
    for cond in ("existing", "proposed"):
        d = SR / f"CARLA/{cond}_model/{scenario}/seed{seed}"
        st = pd.read_csv(d / "steps.csv")
        tj = pd.read_csv(d / "trajectories.csv.gz")
        rd = pd.read_csv(d / "riders.csv")
        summ = json.loads((d / "summary.json").read_text())
        t0 = float(st.time.min())
        st["k"] = ((st.time - t0) / dt).round().astype(int)
        st = st[np.isclose(st.time - t0, st.k * dt, atol=0.051)].drop_duplicates("k")
        tj["k"] = ((tj.time - t0) / dt).round().astype(int)
        tj = tj[np.isclose(tj.time - t0, tj.k * dt, atol=0.051)]
        rd = rd.sort_values("timestamp")
        tjg = {k: g for k, g in tj.groupby("k")}
        rd["k"] = ((rd.timestamp - t0) / dt).round().astype(int)
        frames = []
        ids = {}
        for _, s in st.iterrows():
            ex, ey = s.world_x, s.world_y
            boxes.append((ex, ey))
            g = tjg.get(s.k, tj.iloc[:0])
            near = g[(g.x - ex) ** 2 + (g.y - ey) ** 2 < radius ** 2]
            win = int(round(1.0 / dt))
            preds = rd[(rd.k <= s.k) & (rd.k > s.k - win)].drop_duplicates("vehicle_id", keep="last")
            pmap = {r.vehicle_id: (r.predicted_style, r.ground_truth_style, r.confidence) for r in preds.itertuples()}
            vs = []
            for r in near.itertuples():
                if str(r.vehicle_id) == "ego":
                    continue
                p = pmap.get(r.vehicle_id)
                vid = ids.setdefault(r.vehicle_id, len(ids))
                cls = CLASSES.index(r._3) if r._3 in CLASSES else len(CLASSES) - 1
                vs.append([vid, round(r.x, 1), round(r.y, 1), round(r.angle), cls,
                           STYLES.index(p[0]) if p else -1, STYLES.index(p[1]) if p and p[1] in STYLES else -1,
                           round(float(p[2]) * 100) if p else -1])
            frames.append({"t": round(float(s.time - t0), 1), "ego": [round(ex, 1), round(ey, 1), round(s.world_angle), round(s.ego_speed * 3.6, 1)],
                           "action": s.action, "risk": clean(s.risk_max), "fb": int(s.fallback), "v": vs})
        out["runs"][cond] = {"frames": frames, "summary": {k: clean(summ.get(k)) for k in
                             ("arrived", "travel_time_s", "collisions", "collisions_ego_moving", "near_misses")}}
    xs, ys = zip(*boxes)
    pad = radius + 10
    x0, x1, y0, y1 = min(xs) - pad, max(xs) + pad, min(ys) - pad, max(ys) + pad
    lanes = []
    for e in net.getEdges(withInternal=True):
        for ln in e.getLanes():
            sh = ln.getShape()
            if any(x0 <= x <= x1 and y0 <= y <= y1 for x, y in sh):
                if not ln.allows("passenger") and not ln.allows("motorcycle"):
                    continue
                lanes.append({"w": round(ln.getWidth(), 2), "i": e.getID().startswith(":"),
                              "p": [[round(x, 1), round(y, 1)] for x, y in sh]})
    out["bbox"] = [round(x0, 1), round(y0, 1), round(x1, 1), round(y1, 1)]
    out["lanes"] = lanes
    return out


data["replay"] = {"intersection": replay("intersection", 31, 0.4, 45.0), "urban": replay("urban", 31, 0.8, 45.0)}

txt = json.dumps(data, separators=(",", ":"))
(OUT / "data.json").write_text(txt, encoding="utf-8")
(OUT / "data.js").write_text("window.STUDY=" + txt + ";", encoding="utf-8")
print("data.json", f"{len(txt) / 1e6:.2f} MB")
for s, r in data["replay"].items():
    print(s, {c: len(v["frames"]) for c, v in r["runs"].items()}, "lanes", len(r["lanes"]))
