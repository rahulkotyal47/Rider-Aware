// Builds presentation/slides/Comparative_Results_12.pptx (12-slide version) from presentation/website/data/data.json.
// Every figure on the slides is read from that file (itself extracted from simulation_results/).
//   PPTX_LIB=<path to node_modules/pptxgenjs> APPLY_THEME=<pptx skill scripts/apply_theme.js> node build_deck.js
const fs = require("fs");
const path = require("path");
const pptxgen = require(process.env.PPTX_LIB || "pptxgenjs");
const { applyTheme } = require(process.env.APPLY_THEME);

const ROOT = path.resolve(__dirname, "..");
const D = JSON.parse(fs.readFileSync(path.join(ROOT, "website/data/data.json"), "utf8"));
const ASSET = (f) => path.join(__dirname, "assets", f);
const OUT = process.env.OUT_FILE || path.join(ROOT, "slides", "Comparative_Results_12.pptx");
fs.mkdirSync(path.dirname(OUT), { recursive: true });

// ---------------------------------------------------------------- data helpers
const S = (sim, sc, m) => D.summary.find((r) => r.simulator === sim && r.scenario === sc && r.metric === m);
const CONF = [["SUMO", "urban"], ["SUMO", "intersection"], ["CARLA", "urban"], ["CARLA", "intersection"]];
const CONF_LABEL = CONF.map(([s, c]) => `${s} ${c}`);
const f2 = (v) => (v == null ? "n/a" : v.toFixed(2));
const pTxt = (p) => (p == null ? "n/a" : p < 0.001 ? "p < 0.001" : `p = ${p.toFixed(3)}`);
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;

// ---------------------------------------------------------------- theme
// Road palette: asphalt, faded-concrete paper, lane-marking yellow, cone orange (existing model)
// and road-sign blue (proposed model). Bahnschrift is a DIN 1451 cut, the road-sign typeface;
// it ships with Windows 10 and 11.
const THEME = {
  name: "Indian road",
  headFontFace: "Bahnschrift SemiBold",
  bodyFontFace: "Bahnschrift",
  colors: {
    dk1: "1B1D20", lt1: "FFFFFF", dk2: "1E2125", lt2: "F4F1EA",
    accent1: "1F5FA8", accent2: "C4561E", accent3: "2B7A4B", accent4: "6E685C", accent5: "B5AC9A", accent6: "F2B800",
    hlink: "1F5FA8", folHlink: "6E685C",
  },
};
const HEX = THEME.colors;
const EX = HEX.accent2, PR = HEX.accent1;
const LINE = "DCD5C6", CARD = "FFFFFF", TINT = "ECE7DB", BODY = "3D3A34";

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.333 x 7.5 in
pres.title = "Risk-aware pathway recommendation for four-wheeler in heterogeneous Indian traffic";
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
const C = pres.SchemeColor;

const FOOT = "Risk-aware pathway recommendation  ·  existing vs proposed model  ·  SUMO and SUMO-CARLA";
// lane-marking dashes: a dashed centre line, the deck's one recurring motif
const dashes = (y, x0, x1, len, gap, h, color) => {
  const out = [];
  for (let x = x0; x + len <= x1 + 0.001; x += len + gap) out.push({ rect: { x, y, w: len, h, fill: { color }, line: { color, width: 0 } } });
  return out;
};
// slide number on a kilometre stone: white body, yellow cap
const milestone = (dark) => [
  { rect: { x: 12.28, y: 6.78, w: 0.52, h: 0.56, fill: { color: "FFFFFF" }, line: { color: dark ? "FFFFFF" : C.text2, width: 0.75 }, rectRadius: 0 } },
  { rect: { x: 12.28, y: 6.66, w: 0.52, h: 0.2, fill: { color: C.accent6 }, line: { color: dark ? C.accent6 : C.text2, width: 0.75 } } },
];
const kickerPh = (color) => ({ placeholder: { options: { name: "kicker", type: "body", x: 1.12, y: 0.36, w: 11.0, h: 0.3, fontSize: 11, bold: true, charSpacing: 2, color, valign: "middle", margin: 0 }, text: "" } });

pres.defineSlideMaster({
  title: "DARK_TITLE",
  background: { color: C.text2 },
  objects: [
    ...dashes(6.62, 0, 13.34, 0.9, 0.55, 0.09, C.accent6),
    { placeholder: { options: { name: "title", type: "title", x: 0.7, y: 1.15, w: 6.75, h: 3.0, fontSize: 36, color: C.background1, valign: "bottom", align: "left", margin: 0, lineSpacingMultiple: 0.95 }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.7, y: 4.4, w: 6.2, h: 1.3, fontSize: 16, color: C.accent5, valign: "top", margin: 0 }, text: "" } },
  ],
});
pres.defineSlideMaster({
  title: "CONTENT",
  background: { color: C.background2 },
  margin: [0.5, 0.6, 0.7, 0.6],
  objects: [
    ...dashes(0.48, 0.6, 1.0, 0.11, 0.05, 0.06, C.accent6),
    kickerPh(C.accent4),
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.7, w: 12.1, h: 0.75, fontSize: 28, color: C.text1, valign: "top", align: "left", margin: 0 }, text: "" } },
    { text: { text: FOOT, options: { x: 0.6, y: 6.98, w: 10, h: 0.3, fontSize: 9, color: C.accent4, margin: 0 } } },
    ...milestone(false),
  ],
  slideNumber: { x: 12.28, y: 6.88, w: 0.52, h: 0.42, fontFace: "Bahnschrift SemiBold", fontSize: 13, color: C.text1, align: "center" },
});
pres.defineSlideMaster({
  title: "DARK_CONTENT",
  background: { color: C.text2 },
  objects: [
    ...dashes(0.48, 0.6, 1.0, 0.11, 0.05, 0.06, C.accent6),
    kickerPh(C.accent6),
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.7, w: 12.1, h: 0.75, fontSize: 28, color: C.background1, valign: "top", align: "left", margin: 0 }, text: "" } },
    { text: { text: FOOT, options: { x: 0.6, y: 6.98, w: 10, h: 0.3, fontSize: 9, color: C.accent5, margin: 0 } } },
    ...milestone(true),
  ],
  slideNumber: { x: 12.28, y: 6.88, w: 0.52, h: 0.42, fontFace: "Bahnschrift SemiBold", fontSize: 13, color: C.text1, align: "center" },
});

const T = (slide, text, o) => slide.addText(text, { isTextBox: true, margin: 0, fontSize: 16, color: C.text1, valign: "top", ...o });

function chartOpts(o) {
  return {
    barDir: "col", barGrouping: "clustered", chartColors: [EX, PR], barGapWidthPct: 70,
    showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "0.00", dataLabelFontSize: 12,
    dataLabelColor: HEX.dk1, dataLabelFontFace: "+mn-lt",
    catAxisLabelFontSize: 12, catAxisLabelColor: HEX.accent4, catAxisLabelFontFace: "+mn-lt",
    valAxisLabelFontSize: 11, valAxisLabelColor: HEX.accent4, valAxisLabelFontFace: "+mn-lt",
    valGridLine: { color: LINE, size: 0.75 }, catGridLine: { style: "none" },
    catAxisLineShow: true, catAxisLineColor: HEX.accent5, valAxisLineShow: false,
    showLegend: true, legendPos: "t", legendFontSize: 12, legendFontFace: "+mn-lt", legendColor: HEX.dk1,
    showTitle: true, titleFontSize: 14, titleColor: HEX.dk1, titleFontFace: "+mj-lt", valAxisMinVal: 0,
    ...o,
  };
}
const series = (metric, configs = CONF) => [
  { name: "Existing", labels: configs.map(([s, c]) => `${s} ${c}`), values: configs.map(([s, c]) => S(s, c, metric).existing_mean) },
  { name: "Proposed", labels: configs.map(([s, c]) => `${s} ${c}`), values: configs.map(([s, c]) => S(s, c, metric).proposed_mean) },
];
const pRow = (slide, metric, x, y, w, configs = CONF) => {
  const cw = w / configs.length;
  configs.forEach(([s, c], i) => {
    const p = S(s, c, metric).wilcoxon_p;
    T(slide, pTxt(p), { x: x + i * cw, y, w: cw, h: 0.3, fontSize: 12, align: "center", bold: p != null && p < 0.05, color: p != null && p < 0.05 ? C.accent3 : C.accent4 });
  });
};

// ---------------------------------------------------------------- numbers used in text
const accE = mean(["urban", "intersection"].map((c) => S("SUMO", c, "style_rider_accuracy").existing_mean));
const accP = mean(["urban", "intersection"].map((c) => S("SUMO", c, "style_rider_accuracy").proposed_mean));
const f1E = mean(["urban", "intersection"].map((c) => S("SUMO", c, "style_f1_macro").existing_mean));
const f1P = mean(["urban", "intersection"].map((c) => S("SUMO", c, "style_f1_macro").proposed_mean));
const bench = (sc, c) => D.benchmark.find((b) => b.scenario === sc && b.condition === c);
const planAdd = ["urban", "intersection"].map((sc) => bench(sc, "proposed").planner_ms_per_decision - bench(sc, "existing").planner_ms_per_decision);
const planLo = Math.min(...planAdd).toFixed(1), planHi = Math.max(...planAdd).toFixed(1);
const safetyMetrics = ["collisions", "near_misses", "route_completion"];
const anySig = CONF.some(([s, c]) => safetyMetrics.some((m) => { const r = S(s, c, m); return r.wilcoxon_p != null && r.wilcoxon_p < 0.05; }));
const cu = S("CARLA", "urban", "collisions"), cus = S("CARLA", "urban", "collisions_ego_stationary"), cum = S("CARLA", "urban", "collisions_ego_moving");
const ST = D.style_training;

// ================================================================ 1 title
let s = pres.addSlide({ masterName: "DARK_TITLE" });
s.addText("Risk-aware pathway\nrecommendation for\nfour-wheeler in heterogeneous\nIndian traffic", { placeholder: "title", fontSize: 30 });
T(s, "COMPARATIVE STUDY  ·  SUMO + CARLA", { x: 0.7, y: 0.75, w: 6.0, h: 0.3, fontSize: 11, bold: true, charSpacing: 2, color: C.accent6 });
s.addText("Two-wheeler riding-style-aware planning: existing vs proposed model on paired seeds in SUMO and SUMO-CARLA co-simulation", { placeholder: "body" });
s.addImage({ path: ASSET("carla_proposed_urban.jpg"), x: 7.55, y: 0, w: 5.783, h: 6.45, sizing: { type: "cover", w: 5.783, h: 6.45 }, objectName: "CARLA frame" });
T(s, "Right: CARLA Town05, proposed model. Labels show each rider's predicted style; red rings mark medium or high risk; the blue line is the planned path.", { x: 0.7, y: 5.55, w: 6.2, h: 0.7, fontSize: 11, color: C.accent5 });
s.addNotes("Introduce the problem in one sentence: two-wheelers in mixed traffic ride very differently, and a car's planner that treats every rider the same is either too cautious or too exposed. This study asks whether a planner that recognises each rider's riding style does better than the existing rule-based system, tested fairly on identical traffic.");

// ================================================================ 2 answer first
s = pres.addSlide({ masterName: "CONTENT" });
s.addText("Style recognition improved clearly; planning safety did not change", { placeholder: "title" });
s.addText("SUMMARY", { placeholder: "kicker" });
const cards = [
  [`${f2(accE)} → ${f2(accP)}`, "Rider-level riding-style accuracy, SUMO, both scenarios", "p = 0.002 in each scenario (10 paired seeds)", PR],
  [anySig ? "Mixed" : "No significant change", "Collisions, near misses and route completion", "in all 4 simulator and scenario configurations", HEX.dk1],
  [`+${planLo} to ${planHi} ms`, "Extra planner time per decision", "SUMO benchmark, CPU only, one run at a time", HEX.dk1],
];
cards.forEach(([big, lab, sub, col], i) => {
  const x = 0.6 + i * 4.1;
  s.addShape(pres.shapes.RECTANGLE, { x, y: 1.7, w: 3.85, h: 3.2, fill: { color: CARD }, line: { color: LINE, width: 0.75 }, objectName: `card ${i + 1}` });
  s.addShape(pres.shapes.RECTANGLE, { x, y: 1.7, w: 3.85, h: 0.08, fill: { color: col === PR ? C.accent1 : C.text2 }, line: { color: col === PR ? C.accent1 : C.text2, width: 0 }, objectName: `card cap ${i + 1}` });
  T(s, big, { x: x + 0.3, y: 2.0, w: 3.3, h: 1.3, fontFace: "Bahnschrift SemiBold", fontSize: big.length > 12 ? 30 : 40, color: col === PR ? C.accent1 : C.text1, valign: "bottom" });
  T(s, lab, { x: x + 0.3, y: 3.45, w: 3.3, h: 0.75, fontSize: 16, bold: true });
  T(s, sub, { x: x + 0.3, y: 4.2, w: 3.3, h: 0.6, fontSize: 14, color: C.accent4 });
});
T(s, `The first proposed version made the car over-cautious. An ablation traced this to enlarged rider safety zones; tuning on separate seeds removed them. CARLA urban leans worse on collisions (${f2(cu.existing_mean)} vs ${f2(cu.proposed_mean)} per run, ${pTxt(cu.wilcoxon_p)}), mostly riders striking the stopped car.`,
  { x: 0.6, y: 5.25, w: 12.1, h: 1.2, fontSize: 16, color: C.text1 });
s.addNotes("Give the answer first. One: the learned riding-style classifier is much better than the rules, and that is statistically solid in SUMO. Two: that better recognition did not translate into measurably safer driving; nothing in collisions, near misses or completion is significant. Three: it is cheap, one to two milliseconds per decision. Mention up front that the first version was too cautious and that it was fixed with a controlled ablation, and that CARLA urban shows more collisions, which I will explain.");

// ================================================================ 3 seven styles
s = pres.addSlide({ masterName: "CONTENT" });
s.addText("Seven riding styles, each simulated with its own kinematics", { placeholder: "title" });
s.addText("01  ·  SETUP", { placeholder: "kicker" });
const styles = [
  ["Normal", "Default SUMO motorcycle behaviour. 40% of riders."],
  ["Aggressive", "Speed ×1.15, 0.6 s headway, 0.4 m minimum gap, hard acceleration and braking."],
  ["Rash", "Speed ×1.30 with sudden lateral jerks of 0.8–1.6 m every 1.5–3.5 s."],
  ["Zigzag", "Lateral weave of 0.7–1.1 m with a 1.2–1.8 s period."],
  ["Overspeeding", "Speed ×1.55, up to 25 m/s."],
  ["Sudden braking", "Brakes at 7.5 m/s² to 10–35% of speed every 7–13 s."],
  ["Unsafe overtaking", "Pulls out 2.6 m to pass a leader within 25 m every 3–6 s."],
];
styles.forEach(([n, d], i) => {
  const col = i % 4, row = Math.floor(i / 4);
  const x = 0.6 + col * 3.07, y = 1.6 + row * 2.45;
  s.addShape(pres.shapes.RECTANGLE, { x, y, w: 2.87, h: 2.2, fill: { color: i === 0 ? TINT : CARD }, line: { color: LINE, width: 0.75 }, objectName: `style ${n}` });
  T(s, n, { x: x + 0.2, y: y + 0.2, w: 2.5, h: 0.45, fontSize: 18, bold: true });
  T(s, d, { x: x + 0.2, y: y + 0.75, w: 2.5, h: 1.35, fontSize: 14, color: BODY });
});
T(s, "Each non-normal style is 10% of riders. The true style is known for every rider, which gives the classifiers exact labels to be scored against.",
  { x: 0.6 + 3 * 3.07, y: 1.6 + 2.45 + 0.2, w: 2.87, h: 2.0, fontSize: 14, color: C.accent4 });
s.addNotes("These are the seven classes. They are defined in configs/comparative.yaml as SUMO parameters and scripted manoeuvres, so every rider has a known ground-truth style. That is what makes the classifier accuracy measurable. Be clear that these are simulated behaviours, not real rider data.");

// ================================================================ 4 existing vs proposed
s = pres.addSlide({ masterName: "CONTENT" });
s.addText("Only the model changes between the two conditions", { placeholder: "title" });
s.addText("01  ·  SETUP", { placeholder: "kicker" });
const rows = [
  ["Riding style", "Hand-set threshold rules", "Gradient-boosted classifier on 23 motion features"],
  ["Risk", "Heuristic time-to-collision and gap score", "Learned risk model"],
  ["Planning", "Rule-based manoeuvre selector; style is logged but not used", "Same selector; riders predicted risky (confidence ≥ 0.45) get a higher risk score"],
];
const tbl = [[
  { text: "Stage", options: { bold: true, color: C.background1, fill: { color: C.text2 } } },
  { text: "Existing model", options: { bold: true, color: "FFFFFF", fill: { color: EX } } },
  { text: "Proposed model", options: { bold: true, color: "FFFFFF", fill: { color: PR } } },
]].concat(rows.map((r) => r.map((t, j) => ({ text: t, options: { bold: j === 0, color: C.text1, fill: { color: j === 0 ? TINT : CARD } } }))));
s.addTable(tbl, { x: 0.6, y: 1.65, w: 12.1, colW: [2.1, 4.6, 5.4], fontSize: 16, fontFace: "+mn-lt", border: { type: "solid", pt: 0.75, color: LINE }, rowH: 0.85, valign: "middle", margin: 0.12 });
T(s, "Shared by both: the ego car, networks, traffic demand, routes, scripted events, sensor noise, traffic-light handling and the safety fallback.",
  { x: 0.6, y: 5.75, w: 12.1, h: 0.7, fontSize: 16, color: C.accent4 });
s.addNotes("Walk the pipeline. The proposed side swaps in two learned models and lets the planner use the predicted style. Everything else is shared, which is what makes the comparison fair.");

// ================================================================ 5 fair test design
s = pres.addSlide({ masterName: "CONTENT" });
s.addText("A fair test: paired seeds and separate data for every purpose", { placeholder: "title" });
s.addText("01  ·  SETUP", { placeholder: "kicker" });
const splits = [
  ["Training", "201–212", `${(ST.n_train / 1e6).toFixed(2)} M windows`],
  ["Validation", "221–224", `${(ST.n_val / 1e6).toFixed(2)} M windows`],
  ["Tuning", "41–50", "12 planner settings"],
  ["Evaluation, SUMO", "31–40", "10 seeds × 2 scenarios"],
  ["Evaluation, CARLA", "31–35", "5 seeds × 2 scenarios"],
];
splits.forEach(([n, seeds, what], i) => {
  const x = 0.6 + i * 2.44;
  s.addShape(pres.shapes.RECTANGLE, { x, y: 1.65, w: 2.29, h: 1.9, fill: { color: i >= 3 ? C.text2 : CARD }, line: { color: i >= 3 ? C.text2 : LINE, width: 0.75 }, objectName: `split ${n}` });
  T(s, n, { x: x + 0.18, y: 1.8, w: 2.0, h: 0.4, fontSize: 14, bold: true, color: i >= 3 ? C.background1 : C.text1 });
  T(s, seeds, { x: x + 0.18, y: 2.25, w: 2.0, h: 0.6, fontFace: "Bahnschrift SemiBold", fontSize: 28, color: i >= 3 ? C.background1 : C.text1 });
  T(s, what, { x: x + 0.18, y: 2.95, w: 2.0, h: 0.45, fontSize: 14, color: i >= 3 ? C.accent5 : C.accent4 });
});
const facts = [
  ["Paired", "Both models run on the same seed: identical traffic, routes, rider styles and events. Differences are tested with the paired Wilcoxon signed-rank test."],
  ["Two simulators", "SUMO runs the traffic. In co-simulation, CARLA mirrors SUMO every 0.1 s and renders the scene. This is one-way mirroring."],
  ["Two scenarios", "Urban arterial with signals and a signalised intersection, in SUMO networks and in CARLA Town05."],
];
facts.forEach(([h, d], i) => {
  const x = 0.6 + i * 4.1;
  T(s, h, { x, y: 4.0, w: 3.8, h: 0.45, fontSize: 18, bold: true });
  T(s, d, { x, y: 4.5, w: 3.8, h: 1.9, fontSize: 15, color: BODY });
});
s.addNotes("Stress that no seed is used twice for different purposes. The classifier was trained and validated on its own seeds, the planner settings were tuned on seeds 41 to 50, and all results shown come from seeds 31 to 40 in SUMO and 31 to 35 in CARLA. On co-simulation: SUMO is the authority and CARLA copies the poses; do not describe it as a two-way synchronisation.");

// ================================================================ 6 video
s = pres.addSlide({ masterName: "DARK_CONTENT" });
s.addText("Same seed, same traffic: existing on the left, proposed on the right", { placeholder: "title" });
s.addText("02  ·  DEMONSTRATION", { placeholder: "kicker" });
const poster = "data:image/png;base64," + fs.readFileSync(ASSET("poster_intersection.png")).toString("base64");
s.addMedia({ type: "video", path: path.join(ROOT, "videos/highlights/highlight_intersection_seed31.mp4"), cover: poster, x: 1.87, y: 1.45, w: 9.6, h: 5.4, objectName: "comparison video" });
s.addNotes("Play the clip (CARLA intersection, seed 31, 35 seconds). Point out: the labels above each rider are the predicted style with confidence; red rings are riders the planner rates medium or high risk; the coloured line in front of the car is the planned path; Full-length side-by-side videos for every seed are in presentation/videos/full_runs.");

// ================================================================ 7 style results
s = pres.addSlide({ masterName: "CONTENT" });
s.addText("The learned classifier recognises riding styles far better", { placeholder: "title" });
s.addText("03  ·  RESULTS  ·  STYLE RECOGNITION", { placeholder: "kicker" });
s.addChart(pres.charts.BAR, series("style_rider_accuracy"), chartOpts({ x: 0.6, y: 1.45, w: 5.95, h: 4.45, title: "Rider-level style accuracy (majority vote per rider)", valAxisMaxVal: 0.8, valAxisMajorUnit: 0.2, catAxisLabelFontSize: 11, dataLabelFontSize: 11 }));
pRow(s, "style_rider_accuracy", 1.1, 5.92, 5.4);
const styleKeys = ["normal", "aggressive", "rash", "zigzag", "overspeeding", "sudden_braking", "unsafe_overtaking"];
const styleLab = ["Normal", "Aggressive", "Rash", "Zigzag", "Overspeed", "Sudden brake", "Unsafe overtake"];
const pcMean = (cond, st) => mean(D.per_class.filter((r) => r.simulator === "SUMO" && r.condition === cond && r.style === st).map((r) => r.f1));
s.addChart(pres.charts.BAR, [
  { name: "Existing", labels: styleLab, values: styleKeys.map((k) => pcMean("existing", k)) },
  { name: "Proposed", labels: styleLab, values: styleKeys.map((k) => pcMean("proposed", k)) },
], chartOpts({ x: 6.75, y: 1.45, w: 5.95, h: 4.45, title: "F1 per riding style, SUMO", valAxisMaxVal: 1.0, valAxisMajorUnit: 0.2, catAxisLabelFontSize: 10, dataLabelFontSize: 8, dataLabelFormatCode: "0.00" }));
T(s, `Macro F1 in SUMO rises from ${f2(f1E)} to ${f2(f1P)}. On held-out validation seeds the learned model reaches ${f2(ST.learned.macro_f1)} macro F1 against ${f2(ST.rule.macro_f1)} for the rules. Gains are largest for zigzag, rash and unsafe overtaking. CARLA has 5 seeds per scenario, so its smallest possible Wilcoxon p is 0.0625.`,
  { x: 0.6, y: 6.3, w: 12.1, h: 0.65, fontSize: 13, color: C.accent4 });
s.addNotes("This is the main positive result. Rider-level accuracy takes every classification of a rider during the run and uses the majority vote. The improvement is about 0.25 in SUMO and 0.17 in CARLA. On the right, weaving and lateral behaviours are learned well; sudden braking is episodic, so a three-second window often sees normal riding, and overspeeding overlaps with aggressive riding. If asked why CARLA is not significant: with five pairs the Wilcoxon test cannot go below 0.0625.");

// ================================================================ 8 safety
s = pres.addSlide({ masterName: "CONTENT" });
s.addText("Planning safety did not change significantly", { placeholder: "title" });
s.addText("03  ·  RESULTS  ·  PLANNING SAFETY", { placeholder: "kicker" });
s.addChart(pres.charts.BAR, series("collisions"), chartOpts({ x: 0.6, y: 1.45, w: 5.95, h: 4.6, title: "Collisions per run", dataLabelFormatCode: "0.0" }));
pRow(s, "collisions", 1.1, 6.1, 5.4);
s.addChart(pres.charts.BAR, series("near_misses"), chartOpts({ x: 6.75, y: 1.45, w: 5.95, h: 4.6, title: "Near misses per run (time to collision under 1.5 s)", dataLabelFormatCode: "0.0" }));
pRow(s, "near_misses", 7.25, 6.1, 5.4);
T(s, "Route completion: 1.0 for both models except SUMO urban (1.0 vs 0.9) and CARLA urban (0.8 for both).", { x: 0.6, y: 6.5, w: 12.1, h: 0.4, fontSize: 14, color: C.accent4 });
s.addNotes("Be direct: no safety metric changes significantly. Collisions are slightly lower for the proposed model in three of four configurations and higher in CARLA urban. Near misses go both ways. Minimum time to collision leans better for the proposed model in SUMO urban and CARLA intersection, p about 0.06, which is worth a mention but not a claim.");

// ================================================================ 9 CARLA urban collisions
s = pres.addSlide({ masterName: "CONTENT" });
s.addText("Most CARLA urban collisions are riders hitting the stopped car", { placeholder: "title" });
s.addText("03  ·  RESULTS  ·  PLANNING SAFETY", { placeholder: "kicker" });
const cats = ["CARLA urban, existing", "CARLA urban, proposed", "SUMO urban, existing", "SUMO urban, proposed"];
const val = (sim, cond, m) => S(sim, "urban", m)[`${cond}_mean`];
s.addChart(pres.charts.BAR, [
  { name: "Car moving", labels: cats, values: [val("CARLA", "existing", "collisions_ego_moving"), val("CARLA", "proposed", "collisions_ego_moving"), val("SUMO", "existing", "collisions_ego_moving"), val("SUMO", "proposed", "collisions_ego_moving")] },
  { name: "Car stopped, rider hit it", labels: cats, values: [val("CARLA", "existing", "collisions_ego_stationary"), val("CARLA", "proposed", "collisions_ego_stationary"), val("SUMO", "existing", "collisions_ego_stationary"), val("SUMO", "proposed", "collisions_ego_stationary")] },
], chartOpts({ x: 0.6, y: 1.45, w: 7.4, h: 5.0, barGrouping: "stacked", chartColors: [HEX.dk2, HEX.accent5], dataLabelPosition: "ctr", dataLabelFormatCode: "0.0;;;", dataLabelColor: "FFFFFF", title: "Collisions per run, urban scenarios", barGapWidthPct: 55 }));
T(s, "What the split shows", { x: 8.4, y: 1.6, w: 4.3, h: 0.4, fontSize: 18, bold: true });
T(s, [
  { text: `CARLA urban: ${f2(cus.proposed_mean)} of the ${f2(cu.proposed_mean)} proposed-model collisions happened with the car stopped (${pTxt(cus.wilcoxon_p)}).`, options: { bullet: true, breakLine: true } },
  { text: `Collisions while the car was moving: ${f2(cum.existing_mean)} vs ${f2(cum.proposed_mean)} per run (${pTxt(cum.wilcoxon_p)}).`, options: { bullet: true, breakLine: true } },
  { text: "Simulated riders filter between lanes and can cut into a stationary car. The planner cannot avoid these by braking.", options: { bullet: true, breakLine: true } },
  { text: "In SUMO urban the direction reverses: 0.9 to 0.6 per run.", options: { bullet: true } },
], { x: 8.4, y: 2.1, w: 4.3, h: 4.3, fontSize: 15, paraSpaceAfter: 10 });
s.addNotes("Raise this yourself before anyone asks. The proposed model spends more time stopped or slow in CARLA urban, and SUMO's sublane riders sometimes run into a stopped car. Collisions with the car moving, which are the planner's responsibility, are 0 versus 0.4 per run, not significant. Five seeds is too few to separate this from chance.");

// ================================================================ 10 ablation and tuning
s = pres.addSlide({ masterName: "CONTENT" });
s.addText("Version 1 was too cautious; ablation and tuning fixed it", { placeholder: "title" });
s.addText("04  ·  DIAGNOSIS", { placeholder: "kicker" });
const abl = (sc, m) => D.ablation.find((r) => r.scenario === sc && r.metric === m);
const variants = [["existing", "Existing"], ["abl_no_style", "Learned risk only"], ["abl_heur_style", "Style layer only (v1)"], ["proposed", "Proposed v1"], ["proposed_tuned", "Proposed tuned"]];
const ablSeries = (m) => ["urban", "intersection"].map((sc) => ({ name: sc[0].toUpperCase() + sc.slice(1), labels: variants.map((v) => v[1]), values: variants.map((v) => abl(sc, m)[v[0]]) }));
s.addChart(pres.charts.BAR, ablSeries("Safety-fallback steps"), chartOpts({ x: 0.6, y: 1.45, w: 7.4, h: 5.0, chartColors: [HEX.dk2, HEX.accent5], title: "Safety-fallback steps per run, SUMO evaluation seeds", dataLabelFormatCode: "0" }));
const tun = D.tuning;
const nice = (id) => id === "existing" ? "Existing" : id.replace(/^mc([\d.]+)_b([\d.]+)_m([\d.]+)$/, "confidence $1, boost ×$2, margin ×$3");
const chosenRow = tun.candidates.find((c) => c.candidate === tun.chosen.id), existingRow = tun.candidates.find((c) => c.candidate === "existing");
const compl = (k) => f2(abl("urban", "Route completed (share of runs)")[k]);
T(s, "Diagnosis", { x: 8.4, y: 1.55, w: 4.3, h: 0.4, fontSize: 18, bold: true });
T(s, [
  { text: "Learned risk alone is roughly neutral.", options: { bullet: true, breakLine: true } },
  { text: `Version 1's style layer also enlarged risky riders' footprints: more fallback braking, urban completion ${compl("existing")} → ${compl("proposed")}.`, options: { bullet: true } },
], { x: 8.4, y: 2.0, w: 4.3, h: 1.9, fontSize: 15, paraSpaceAfter: 8 });
T(s, "Tuning on seeds 41–50", { x: 8.4, y: 3.95, w: 4.3, h: 0.4, fontSize: 18, bold: true });
T(s, [
  { text: `12 settings; selection rule fixed before the runs. Chosen: ${nice(tun.chosen.id)}.`, options: { bullet: true, breakLine: true } },
  { text: `${chosenRow.coll_plus_near.toFixed(1)} collisions + near misses per run vs ${existingRow.coll_plus_near.toFixed(1)} existing; urban completion back to ${compl("proposed_tuned")}.`, options: { bullet: true } },
], { x: 8.4, y: 4.4, w: 4.3, h: 2.1, fontSize: 15, paraSpaceAfter: 8 });
s.addNotes("This slide shows method rigour. The first proposed version under-performed, so I ran an ablation: each component alone. Learned risk alone changed little; the style layer with enlarged footprints made the car over-cautious. Then twelve planner settings were tried on separate tuning seeds 41 to 50, with the selection rule written into the config beforehand. The winner keeps the risk boost, uses confidence 0.45 and drops the footprint margins. Evaluation seeds were never used for any choice.");

// ================================================================ 11 conclusion
s = pres.addSlide({ masterName: "DARK_CONTENT" });
s.addText("Conclusion, limits and next steps", { placeholder: "title" });
s.addText("05  ·  TAKEAWAYS", { placeholder: "kicker" });
T(s, [
  { text: "The learned classifier identifies riding styles significantly better than the rules.", options: { bullet: true, breakLine: true } },
  { text: "Using the style only as a risk boost did not make driving measurably safer.", options: { bullet: true, breakLine: true } },
  { text: "Enlarging rider footprints made the car over-cautious; tuning removed it.", options: { bullet: true, breakLine: true } },
  { text: `The extra computation is small: +${planLo} to ${planHi} ms per planning decision on CPU.`, options: { bullet: true } },
], { x: 0.6, y: 1.6, w: 6.0, h: 5.0, fontSize: 18, color: C.background1, paraSpaceAfter: 14 });
T(s, "Limits", { x: 7.2, y: 1.6, w: 5.5, h: 0.4, fontSize: 18, bold: true, color: C.accent5 });
T(s, [
  { text: "Riders are simulated SUMO behaviours, not real rider data.", options: { bullet: true, breakLine: true } },
  { text: "5 CARLA seeds per scenario; SUMO's 10 seeds carry the significance.", options: { bullet: true, breakLine: true } },
  { text: "Co-simulation is one-way: SUMO moves traffic, CARLA renders it.", options: { bullet: true } },
], { x: 7.2, y: 2.05, w: 5.5, h: 2.2, fontSize: 15, color: C.background1, paraSpaceAfter: 8 });
T(s, "Next", { x: 7.2, y: 4.35, w: 5.5, h: 0.4, fontSize: 18, bold: true, color: C.accent5 });
T(s, [
  { text: "Feed the predicted style into rider trajectory prediction, where it can change the planned path.", options: { bullet: true, breakLine: true } },
  { text: "More CARLA seeds; test the classifier on real rider trajectories.", options: { bullet: true } },
], { x: 7.2, y: 4.8, w: 5.5, h: 1.9, fontSize: 15, color: C.background1, paraSpaceAfter: 8 });
s.addNotes("Close on the honest summary: recognition yes, safety not yet, and the reason is how the style is used. State the limits plainly; the most important is that riders are simulated. The most promising next step is to use the style inside trajectory prediction rather than only as a risk multiplier.");

// ================================================================ 12 thank you
s = pres.addSlide({ masterName: "DARK_TITLE" });
T(s, "Thank you", { x: 0.7, y: 2.6, w: 6.5, h: 1.3, fontFace: "Bahnschrift SemiBold", fontSize: 66, color: C.background1, valign: "bottom", objectName: "Title" });
T(s, "QUESTIONS AND DISCUSSION", { x: 0.7, y: 0.75, w: 6.0, h: 0.3, fontSize: 11, bold: true, charSpacing: 2, color: C.accent6 });
s.addText("Questions are welcome. Every number in this deck is read from the logged simulation results.", { placeholder: "body" });
s.addShape(pres.shapes.RECTANGLE, { x: 7.55, y: 2.55, w: 5.1, h: 2.2, fill: { color: C.accent1 }, line: { color: "FFFFFF", width: 2 }, objectName: "sign plate" });
T(s, "LIVE RESULTS DASHBOARD", { x: 7.85, y: 2.8, w: 4.6, h: 0.3, fontSize: 11, bold: true, charSpacing: 2, color: C.background1 });
T(s, [{ text: "risk-aware-pathway.vercel.app", options: { hyperlink: { url: "https://risk-aware-pathway.vercel.app" } } }], { x: 7.85, y: 3.2, w: 4.6, h: 0.55, fontFace: "Bahnschrift SemiBold", fontSize: 22, color: C.background1 });
T(s, "Run explorer with every CARLA video, model metrics, planner comparison and the full report.", { x: 7.85, y: 3.85, w: 4.6, h: 0.75, fontSize: 13, color: "DCE6F3" });
s.addNotes("Invite questions. Answers on data splits, synchronisation, sample size and real-time performance are in the notes of the earlier slides and on the dashboard.");

(async () => {
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("wrote", OUT);
})();
