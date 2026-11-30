"""Side-by-side comparison videos (existing | proposed) from the real CARLA run recordings.

Writes into D:/i2wdd-risk-aware-pathway/presentation/videos/. Source videos are only read.
"""
import json
import subprocess
import sys
from pathlib import Path

import imageio_ffmpeg

FF = imageio_ffmpeg.get_ffmpeg_exe()
SR = Path("D:/i2wdd-risk-aware-pathway/simulation_results/CARLA")
OUT = Path("D:/i2wdd-risk-aware-pathway/presentation/videos")
FONT = "C\\:/Windows/Fonts/segoeui.ttf"
FONTB = "C\\:/Windows/Fonts/segoeuib.ttf"
EX, PR = "0xF47230", "0x257DE0"


def stats(cond, sc, seed):
    s = json.loads((SR / f"{cond}_model/{sc}/seed{seed}/summary.json").read_text())
    tt = f"{s['travel_time_s']:.0f} s" if s.get("arrived") else "not arrived in 600 s"
    return [f"Arrived  {'yes' if s.get('arrived') else 'no'}", f"Travel time  {tt}",
            f"Collisions  {s['collisions']}  (ego moving {s['collisions_ego_moving']})",
            f"Near misses (TTC under 1.5 s)  {s['near_misses']}"]


def txt(t, x, y, size=34, color="white", bold=False):
    t = t.replace(":", "\\:").replace("%", "\\%").replace("'", "")
    return f"drawtext=fontfile='{FONTB if bold else FONT}':text='{t}':x={x}:y={y}:fontsize={size}:fontcolor={color}"


def compose(sc, seed, out, start=None, dur=None, width=1920, crf=22):
    a = SR / f"existing_model/{sc}/seed{seed}/simulation.mp4"
    b = SR / f"proposed_model/{sc}/seed{seed}/simulation.mp4"
    se, sp = stats("existing", sc, seed), stats("proposed", sc, seed)
    draws = [txt(f"CARLA co-simulation  |  {sc}  |  seed {seed}  |  same traffic, same seed", 40, 34, 40, bold=True),
             txt("Left  existing model (rule-based)        Right  proposed model (learned risk + riding-style aware)", 40, 86, 26, "0xB8C0CC"),
             txt("EXISTING", 40, 700, 36, EX, True), txt("PROPOSED", 1000, 700, 36, PR, True)]
    for i, (l, r) in enumerate(zip(se, sp)):
        draws += [txt(l, 40, 760 + i * 52, 32), txt(r, 1000, 760 + i * 52, 32)]
    draws.append(txt("Full-run statistics from summary.json. Overlays show predicted rider style, risk rings and the planned path.", 40, 1010, 24, "0x8A94A3"))
    fc = ("[0:v]scale=940:-2,setsar=1[l];[1:v]scale=940:-2,setsar=1[r];"
          "[l][r]hstack=inputs=2:shortest=0[s];"
          "[s]pad=1920:1080:20:140:color=0x0E1116," + ",".join(draws) +
          f"[v0];[v0]drawbox=x=20:y=138:w=940:h=4:color={EX}:t=fill,drawbox=x=960:y=138:w=940:h=4:color={PR}:t=fill[v1];"
          f"[v1]scale={width}:-2[v]")
    cmd = [FF, "-y", "-hide_banner", "-loglevel", "error"]
    trim = (["-ss", str(start)] if start is not None else []) + (["-t", str(dur)] if dur else [])
    cmd += trim + ["-i", str(a)] + trim + ["-i", str(b)]
    cmd += ["-filter_complex", fc, "-map", "[v]", "-c:v", "libx264", "-preset", "veryfast", "-crf", str(crf),
            "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-r", "10", str(out)]
    out.parent.mkdir(parents=True, exist_ok=True)
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode:
        print("FAILED", out.name, r.stderr[-800:], flush=True)
        return False
    print("ok", out.relative_to(OUT), f"{out.stat().st_size / 1e6:.1f} MB", flush=True)
    return True


if __name__ == "__main__":
    only = sys.argv[1] if len(sys.argv) > 1 else "all"
    # highlights first: short, small, used by the slides and the website
    if only in ("all", "highlights"):
        compose("intersection", 31, OUT / "highlights/highlight_intersection_seed31.mp4", 40, 35, 1920, 24)
        compose("urban", 31, OUT / "highlights/highlight_urban_seed31.mp4", 110, 35, 1920, 24)
    if only in ("all", "full"):
        for sc in ("intersection", "urban"):
            for seed in range(31, 36):
                o = OUT / f"full_runs/{sc}/{sc}_seed{seed}_existing_vs_proposed.mp4"
                if not o.exists():
                    compose(sc, seed, o)
    print("DONE", flush=True)
