# Simulation research dashboard

A local, read only dashboard for exploring the comparative SUMO and SUMO driven CARLA experiments in `../simulation_results/`. It uses Node.js built in modules and has no package dependencies, backend service, database, authentication, external API, or build step. System fonts keep the interface offline friendly.

## Launch

The dashboard reads `simulation_results/` in the repository root. That folder is several GB and is not committed, so link it once to wherever the results live (Windows, no admin rights needed):

```powershell
cmd /c mklink /J simulation_results D:\i2wdd-risk-aware-pathway\simulation_results
```

Then, from the repository root, run:

```powershell
node dashboard/server.js
```

Then open [http://127.0.0.1:8000](http://127.0.0.1:8000). Stop the server with `Ctrl+C`. The dashboard reads the result files when the page loads; the original simulation outputs and report artifacts remain unchanged.

## What is included

- `index.html`, `styles.css`, and `app.js`: responsive single page dashboard and interactive filters.
- `server.js`: standard library local server, CSV parsing, resilient optional-file handling, run coordinate sampling, and safe local file serving.
- `../simulation_results/comparative_analysis/`: aggregate comparison, per-run metrics, style metrics, confusion matrices, and existing HTML report.
- `../simulation_results/CARLA/{existing_model,proposed_model}/{scenario}/seed*/`: run summaries, screenshots and trajectories for the run explorer (CARLA runs only).
- Videos: the simulator writes `simulation.mp4` with the mp4v codec, which browsers cannot play. `python dashboard/tools/make_web_videos.py` (needs `imageio-ffmpeg`) writes H.264 copies to `media/runs/` (gitignored). The explorer also plays the side-by-side comparison from `presentation/videos/full_runs/` (link it like `simulation_results`).
- `../simulation_results/_benchmark/` summary: dedicated SUMO runtime benchmark, shown separately from comparative experiment timing. SUMO timings in the main comparative runs were recorded with 6 episodes in parallel and are load-confounded; the dashboard flags this and defaults the latency panel to CARLA.
- `../presentation/website/`: live replay of the logged CARLA runs and the side-by-side comparison videos, linked from the header.

The dashboard does not modify result data. Missing or malformed aggregate files produce empty sections; missing media or trajectory coordinates are explained in the run explorer. Where `steps.csv` has valid `world_x` and `world_y` values, it plots the recorded ego path in simulator world coordinates (metres), not as a geographic map. The full existing report is linked in the header and footer.

## Interpretation

The main experiment reports SUMO rider-level style accuracy around 0.39 → 0.64 and macro F1 around 0.20–0.22 → 0.46–0.47. Planning outcomes vary by simulator and scenario; the results do not establish that the proposed planner is safer. There are 10 SUMO seeds and 5 CARLA seeds per configuration. Style ground truth is simulator-injected, not real rider data. CARLA is SUMO-driven co-simulation. The proposed approach also adds runtime cost. These simulation results require real-world validation before conclusions about actual riders or road safety.
