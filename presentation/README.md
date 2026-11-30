# Presentation pack: existing vs proposed model

Everything here is built from the results in `simulation_results/`. Nothing is typed in by hand.

| Folder | What it holds |
|---|---|
| `slides/Comparative_Results.pptx` | 18-slide deck: 16 main slides and 2 backup slides (likely questions and the full metrics table). Speaker notes are on every slide. Slide 6 has the comparison video embedded. |
| `slides/Comparative_Results_12.pptx` | 12-slide version for a short talk: title, 10 content slides, thank you. Built by `_build/build_deck_12.js`. |
| `website/index.html` | Interactive results site. Double-click it to open it offline in a browser. Fonts load from the internet and fall back to system fonts when offline. |
| `videos/highlights/` | Two 35 s side-by-side clips (existing on the left, proposed on the right), CARLA seed 31: `intersection` and `urban`. |
| `videos/full_runs/` | Full-length side-by-side videos for every CARLA pair: seeds 31–35, intersection and urban. Not committed to git (683 MB); rebuild with `_build/make_videos.py`. |
| `_build/` | Scripts that rebuild everything (see below). |

## What the website shows
- **Live replay** of the logged CARLA runs, seed 31, for both models on the same traffic. The positions are real. Riders are coloured by each model's own style prediction, and a white ring marks a wrong prediction. You can play, scrub, change speed, switch scenario, and switch between predicted and true style.
- **Comparison videos**, the 35 s highlights.
- **Interactive charts**:
  - style recognition, with dots for individual seeds;
  - planning safety as per-seed paired lines, with a metric switcher;
  - collision split;
  - ablation and tuning;
  - detection;
  - computational cost;
  - method and limits.

## Rebuild
```
.venv/Scripts/python.exe presentation/_build/extract_data.py
```
This writes `website/data/data.json` and `data.js`.

`build_deck.js` builds the slides. It needs `pptxgenjs` and the pptx skill's `apply_theme.js`; the usage line is at the top of the file.

`make_videos.py` rebuilds the comparison videos. It uses `imageio-ffmpeg`.

The website page source is `_build/site.html`. `website/index.html` is the same content with the HTML document wrapper added.
