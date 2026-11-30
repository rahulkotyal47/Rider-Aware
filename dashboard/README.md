# Simulation research dashboard

A local, read only dashboard for exploring the comparative SUMO and SUMO driven CARLA experiments in `../simulation_results/`. It uses Node.js built in modules and has no package dependencies, backend service, database, authentication, external API, or build step. System fonts keep the interface offline friendly.

## Launch

From the workspace root (`D:\simulation_results`), run:

```powershell
node dashboard/server.js
```

Then open [http://127.0.0.1:8000](http://127.0.0.1:8000). Stop the server with `Ctrl+C`. The dashboard reads the result files when the page loads; the original simulation outputs and report artifacts remain unchanged.

## What is included

- `index.html`, `styles.css`, and `app.js`: responsive single page dashboard and interactive filters.
- `server.js`: standard library local server, CSV parsing, resilient optional-file handling, run coordinate sampling, and safe local file serving.
- `../simulation_results/comparative_analysis/`: aggregate comparison, per-run metrics, style metrics, detector metrics, confusion matrices, and existing HTML report.
- `../simulation_results/{SUMO,CARLA}/{existing_model,proposed_model}/{scenario}/seed*/`: selected run summaries and optional screenshot/video media.
- `../simulation_results/_benchmark/` summary: dedicated SUMO runtime benchmark, shown separately from comparative experiment timing.

The dashboard does not modify result data. Missing or malformed aggregate files produce empty sections; missing media or trajectory coordinates are explained in the run explorer. Where `steps.csv` has valid `world_x` and `world_y` values, it plots the recorded ego path in simulator world coordinates (metres), not as a geographic map. The full existing report is linked in the header and footer.

## Interpretation

The main experiment reports SUMO rider-level style accuracy around 0.39 → 0.64 and macro F1 around 0.20–0.22 → 0.46–0.47. Planning outcomes vary by simulator and scenario; the results do not establish that the proposed planner is safer. There are 10 SUMO seeds and 5 CARLA seeds per configuration. Style ground truth is simulator-injected, not real rider data. CARLA is SUMO-driven co-simulation; the detector is evaluated separately and its detections are not planner inputs. The proposed approach also adds runtime cost. These simulation results require real-world validation before conclusions about actual riders or road safety.
