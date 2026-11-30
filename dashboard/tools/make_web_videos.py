"""Make browser-playable copies of the CARLA run videos.

The simulator writes simulation.mp4 with the MPEG-4 Part 2 codec (mp4v), which browsers
cannot decode. This writes H.264 copies to media/runs/ (gitignored); the originals are
only read.

    pip install imageio-ffmpeg
    python dashboard/tools/make_web_videos.py
"""
import subprocess
import sys
from pathlib import Path

import imageio_ffmpeg

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / "simulation_results" / "CARLA"
OUT = ROOT / "media" / "runs" / "CARLA"
FF = imageio_ffmpeg.get_ffmpeg_exe()

videos = sorted(SRC.glob("*_model/*/seed*/simulation.mp4"))
if not videos:
    sys.exit(f"no CARLA videos under {SRC}")
for i, src in enumerate(videos, 1):
    rel = src.parent.relative_to(SRC)  # existing_model/urban/seed31
    dst = OUT / rel.parent / f"{rel.name}.mp4"
    if dst.exists() and dst.stat().st_mtime >= src.stat().st_mtime:
        print(f"[{i}/{len(videos)}] skip {rel}", flush=True)
        continue
    dst.parent.mkdir(parents=True, exist_ok=True)
    tmp = dst.with_suffix(".part.mp4")
    r = subprocess.run([FF, "-y", "-hide_banner", "-loglevel", "error", "-i", str(src), "-c:v", "libx264",
                        "-preset", "veryfast", "-crf", "26", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
                        "-an", str(tmp)], capture_output=True, text=True)
    if r.returncode:
        print(f"[{i}/{len(videos)}] FAILED {rel}: {r.stderr[-400:]}", flush=True)
        tmp.unlink(missing_ok=True)
        continue
    tmp.replace(dst)
    print(f"[{i}/{len(videos)}] ok {rel} {dst.stat().st_size / 1e6:.0f} MB", flush=True)
print("DONE", flush=True)
