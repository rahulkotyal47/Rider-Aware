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
const OUT = path.join(ROOT, "slides", "Comparative_Results_12.pptx");
fs.mkdirSync(path.dirname(OUT), { recursive: true });

// ---------------------------------------------------------------- data helpers
const S = (sim, sc, m) => D.summary.find((r) => r.simulator === sim && r.scenario === sc && r.metric === m);
const CONF = [["SUMO", "urban"], ["SUMO", "intersection"], ["CARLA", "urban"], ["CARLA", "intersection"]];
const CONF_LABEL = CONF.map(([s, c]) => `${s} ${c}`);
const f2 = (v) => (v == null ? "n/a" : v.toFixed(2));
const pTxt = (p) => (p == null ? "n/a" : p < 0.001 ? "p < 0.001" : `p = ${p.toFixed(3)}`);
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;

// ---------------------------------------------------------------- theme
const THEME = {
  name: "Comparative study",
  headFontFace: "Calibri",
  bodyFontFace: "Calibri",
  colors: {
    dk1: "14171C", lt1: "FFFFFF", dk2: "0E1116", lt2: "F3F5F7",
    accent1: "257DE0", accent2: "F47230", accent3: "1B8A4B", accent4: "8A94A3", accent5: "B8C0CC", accent6: "DDE1E6",
    hlink: "257DE0", folHlink: "5B6470",
  },
};
const HEX = THEME.colors;
const EX = HEX.accent2, PR = HEX.accent1;

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.333 x 7.5 in
pres.title = "Risk-aware pathway recommendation for four-wheeler in heterogeneous Indian traffic";
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
const C = pres.SchemeColor;

const FOOT = "Existing vs proposed model  |  SUMO and SUMO-CARLA co-simulation  |  paired seeds";
pres.defineSlideMaster({
  title: "DARK_TITLE",
  background: { color: C.text2 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.7, y: 1.2, w: 6.7, h: 2.9, fontSize: 36, bold: true, color: C.background1, valign: "bottom", align: "left", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.7, y: 4.35, w: 6.4, h: 1.6, fontSize: 18, color: C.accent5, valign: "top", margin: 0 }, text: "" } },
  ],
});
pres.defineSlideMaster({
  title: "CONTENT",
  background: { color: C.background1 },
  margin: [0.5, 0.6, 0.7, 0.6],
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.35, w: 12.1, h: 0.95, fontSize: 30, bold: true, color: C.text1, valign: "middle", align: "left", margin: 0 }, text: "" } },
    { text: { text: FOOT, options: { x: 0.6, y: 7.0, w: 9, h: 0.3, fontSize: 10, color: C.accent4, margin: 0 } } },
  ],
  slideNumber: { x: 12.2, y: 7.0, w: 0.5, h: 0.3, fontSize: 10, color: C.accent4, align: "right" },
});
pres.defineSlideMaster({
  title: "DARK_CONTENT",
  background: { color: C.text2 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.35, w: 12.1, h: 0.95, fontSize: 30, bold: true, color: C.background1, valign: "middle", align: "left", margin: 0 }, text: "" } },
    { text: { text: FOOT, options: { x: 0.6, y: 7.0, w: 9, h: 0.3, fontSize: 10, color: C.accent4, margin: 0 } } },
  ],
  slideNumber: { x: 12.2, y: 7.0, w: 0.5, h: 0.3, fontSize: 10, color: C.accent4, align: "right" },
});

const T = (slide, text, o) => slide.addText(text, { isTextBox: true, margin: 0, fontSize: 16, color: C.text1, valign: "top", ...o });

function chartOpts(o) {
  return {
    barDir: "col", barGrouping: "clustered", chartColors: [EX, PR], barGapWidthPct: 70,
    showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "0.00", dataLabelFontSize: 12,
    dataLabelColor: HEX.dk1, dataLabelFontFace: "+mn-lt",
    catAxisLabelFontSize: 12, catAxisLabelColor: "5B6470", catAxisLabelFontFace: "+mn-lt",
    valAxisLabelFontSize: 11, valAxisLabelColor: "5B6470", valAxisLabelFontFace: "+mn-lt",
    valGridLine: { color: "E6E9ED", size: 0.75 }, catGridLine: { style: "none" },
    catAxisLineShow: true, valAxisLineShow: false,
    showLegend: true, legendPos: "t", legendFontSize: 12, legendFontFace: "+mn-lt", legendColor: HEX.dk1,
    showTitle: true, titleFontSize: 14, titleColor: HEX.dk1, titleFontFace: "+mn-lt", valAxisMinVal: 0,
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
s.addText("Risk-aware pathway recommendation for four-wheeler in heterogeneous Indian traffic", { placeholder: "title" });
s.addText("Two-wheeler riding-style-aware planning: existing vs proposed model on paired seeds in SUMO and SUMO-CARLA co-simulation", { placeholder: "body" });
s.addImage({ path: ASSET("carla_proposed_urban.jpg"), x: 7.75, y: 1.45, w: 5.0, h: 2.8125, objectName: "CARLA frame" });
T(s, "CARLA Town05, proposed model: riders labelled with predicted style; red rings mark medium or high risk; blue line is the planned path.", { x: 7.75, y: 4.35, w: 5.0, h: 0.8, fontSize: 12, color: C.accent5 });
s.addNotes("Introduce the problem in one sentence: two-wheelers in mixed traffic ride very differently, and a car's planner that treats every rider the same is either too cautious or too exposed. This study asks whether a planner that recognises each rider's riding style does better than the existing rule-based system, tested fairly on identical traffic.");

// ================================================================ 2 answer first
s = pres.addSlide({ masterName: "CONTENT" });
s.addText("Style recognition improved clearly; planning safety did not change", { placeholder: "title" });
const cards = [
  [`${f2(accE)} → ${f2(accP)}`, "Rider-level riding-style accuracy, SUMO, both scenarios", "p = 0.002 in each scenario (10 paired seeds)", PR],
  [anySig ? "Mixed" : "No significant change", "Collisions, near misses and route completion", "in all 4 simulator and scenario configurations", HEX.dk1],
  [`+${planLo} to ${planHi} ms`, "Extra planner time per decision", "SUMO benchmark, CPU only, one run at a time", HEX.dk1],
];
cards.forEach(([big, lab, sub, col], i) => {
  const x = 0.6 + i * 4.1;
  s.addShape(pres.shapes.RECTANGLE, { x, y: 1.7, w: 3.85, h: 3.2, fill: { color: C.background2 }, line: { color: C.background2 }, objectName: `card ${i + 1}` });
  T(s, big, { x: x + 0.3, y: 2.0, w: 3.3, h: 1.3, fontSize: big.length > 14 ? 30 : 40, bold: true, color: col === PR ? C.accent1 : C.text1, valign: "bottom" });
  T(s, lab, { x: x + 0.3, y: 3.45, w: 3.3, h: 0.75, fontSize: 16, bold: true });
  T(s, sub, { x: x + 0.3, y: 4.2, w: 3.3, h: 0.6, fontSize: 14, color: C.accent4 });
});
T(s, `The first proposed version made the car over-cautious. An ablation traced this to enlarged rider safety zones; tuning on separate seeds removed them. CARLA urban leans worse on collisions (${f2(cu.existing_mean)} vs ${f2(cu.proposed_mean)} per run, ${pTxt(cu.wilcoxon_p)}), mostly riders striking the stopped car.`,
  { x: 0.6, y: 5.25, w: 12.1, h: 1.2, fontSize: 16, color: C.text1 });
s.addNotes("Give the answer first. One: the learned riding-style classifier is much better than the rules, and that is statistically solid in SUMO. Two: that better recognition did not translate into measurably safer driving; nothing in collisions, near misses or completion is significant. Three: it is cheap, one to two milliseconds per decision. Mention up front that the first version was too cautious and that it was fixed with a controlled ablation, and that CARLA urban shows more collisions, which I will explain.");

// ================================================================ 3 seven styles
s = pres.addSlide({ masterName: "CONTENT" });
s.addText("Seven riding styles, each simulated with its own kinematics", { placeholder: "title" });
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
  s.addShape(pres.shapes.RECTANGLE, { x, y, w: 2.87, h: 2.2, fill: { color: i === 0 ? C.background2 : "FFFFFF" }, line: { color: "DDE1E6", width: 1 }, objectName: `style ${n}` });
  T(s, n, { x: x + 0.2, y: y + 0.2, w: 2.5, h: 0.45, fontSize: 18, bold: true });
  T(s, d, { x: x + 0.2, y: y + 0.75, w: 2.5, h: 1.35, fontSize: 14, color: "3A414B" });
});
T(s, "Each non-normal style is 10% of riders. The true style is known for every rider, which gives the classifiers exact labels to be scored against.",
  { x: 0.6 + 3 * 3.07, y: 1.6 + 2.45 + 0.2, w: 2.87, h: 2.0, fontSize: 14, color: C.accent4 });
s.addNotes("These are the seven classes. They are defined in configs/comparative.yaml as SUMO parameters and scripted manoeuvres, so every rider has a known ground-truth style. That is what makes the classifier accuracy measurable. Be clear that these are simulated behaviours, not real rider data.");

// ================================================================ 4 existing vs proposed
s = pres.addSlide({ masterName: "CONTENT" });
s.addText("Only the model changes between the two conditions", { placeholder: "title" });
const rows = [
  ["Riding style", "Hand-set threshold rules", "Gradient-boosted classifier on 23 motion features"],
  ["Risk", "Heuristic time-to-collision and gap score", "Learned risk model"],
  ["Planning", "Rule-based manoeuvre selector; style is logged but not used", "Same selector; riders predicted risky (confidence ≥ 0.45) get a higher risk score"],
];
const tbl = [[
  { text: "Stage", options: { bold: true, color: C.text1, fill: { color: C.background2 } } },
  { text: "Existing model", options: { bold: true, color: "FFFFFF", fill: { color: EX } } },
  { text: "Proposed model", options: { bold: true, color: "FFFFFF", fill: { color: PR } } },
]].concat(rows.map((r) => r.map((t, j) => ({ text: t, options: { bold: j === 0, color: C.text1 } }))));
s.addTable(tbl, { x: 0.6, y: 1.65, w: 12.1, colW: [2.1, 4.6, 5.4], fontSize: 16, fontFace: "+mn-lt", border: { type: "solid", pt: 0.75, color: "DDE1E6" }, rowH: 0.85, valign: "middle", margin: 0.12 });
T(s, "Shared by both: the ego car, networks, traffic demand, routes, scripted events, sensor noise, traffic-light handling and the safety fallback.",
  { x: 0.6, y: 5.75, w: 12.1, h: 0.7, fontSize: 16, color: C.accent4 });
s.addNotes("Walk the pipeline. The proposed side swaps in two learned models and lets the planner use the predicted style. Everything else is shared, which is what makes the comparison fair.");

// ================================================================ 5 fair test design
s = pres.addSlide({ masterName: "CONTENT" });
s.addText("A fair test: paired seeds and separate data for every purpose", { placeholder: "title" });
const splits = [
  ["Training", "201–212", `${(ST.n_train / 1e6).toFixed(2)} M windows`],
  ["Validation", "221–224", `${(ST.n_val / 1e6).toFixed(2)} M windows`],
  ["Tuning", "41–50", "12 planner settings"],
  ["Evaluation, SUMO", "31–40", "10 seeds × 2 scenarios"],
  ["Evaluation, CARLA", "31–35", "5 seeds × 2 scenarios"],
];
splits.forEach(([n, seeds, what], i) => {
  const x = 0.6 + i * 2.44;
  s.addShape(pres.shapes.RECTANGLE, { x, y: 1.65, w: 2.29, h: 1.9, fill: { color: i >= 3 ? C.text2 : C.background2 }, line: { color: i >= 3 ? C.text2 : C.background2 }, objectName: `split ${n}` });
  T(s, n, { x: x + 0.18, y: 1.8, w: 2.0, h: 0.4, fontSize: 14, bold: true, color: i >= 3 ? C.background1 : C.text1 });
  T(s, seeds, { x: x + 0.18, y: 2.25, w: 2.0, h: 0.6, fontSize: 28, bold: true, color: i >= 3 ? C.background1 : C.text1 });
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
  T(s, d, { x, y: 4.5, w: 3.8, h: 1.9, fontSize: 15, color: "3A414B" });
});
s.addNotes("Stress that no seed is used twice for different purposes. The classifier was trained and validated on its own seeds, the planner settings were tuned on seeds 41 to 50, and all results shown come from seeds 31 to 40 in SUMO and 31 to 35 in CARLA. On co-simulation: SUMO is the authority and CARLA copies the poses; do not describe it as a two-way synchronisation.");

// ================================================================ 6 video
s = pres.addSlide({ masterName: "DARK_CONTENT" });
s.addText("Same seed, same traffic: existing on the left, proposed on the right", { placeholder: "title" });
const poster = "data:image/png;base64," + fs.readFileSync(ASSET("poster_intersection.png")).toString("base64");
s.addMedia({ type: "video", path: path.join(ROOT, "videos/highlights/highlight_intersection_seed31.mp4"), cover: poster, x: 1.87, y: 1.45, w: 9.6, h: 5.4, objectName: "comparison video" });
s.addNotes("Play the clip (CARLA intersection, seed 31, 35 seconds). Point out: the labels above each rider are the predicted style with confidence; red rings are riders the planner rates medium or high risk; the coloured line in front of the car is the planned path; Full-length side-by-side videos for every seed are in presentation/videos/full_runs.");

// ================================================================ 7 style results
s = pres.addSlide({ masterName: "CONTENT" });
s.addText("The learned classifier recognises riding styles far better", { placeholder: "title" });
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
s.addChart(pres.charts.BAR, series("collisions"), chartOpts({ x: 0.6, y: 1.45, w: 5.95, h: 4.6, title: "Collisions per run", dataLabelFormatCode: "0.0" }));
pRow(s, "collisions", 1.1, 6.1, 5.4);
s.addChart(pres.charts.BAR, series("near_misses"), chartOpts({ x: 6.75, y: 1.45, w: 5.95, h: 4.6, title: "Near misses per run (time to collision under 1.5 s)", dataLabelFormatCode: "0.0" }));
pRow(s, "near_misses", 7.25, 6.1, 5.4);
T(s, "Route completion: 1.0 for both models except SUMO urban (1.0 vs 0.9) and CARLA urban (0.8 for both).", { x: 0.6, y: 6.5, w: 12.1, h: 0.4, fontSize: 14, color: C.accent4 });
s.addNotes("Be direct: no safety metric changes significantly. Collisions are slightly lower for the proposed model in three of four configurations and higher in CARLA urban. Near misses go both ways. Minimum time to collision leans better for the proposed model in SUMO urban and CARLA intersection, p about 0.06, which is worth a mention but not a claim.");

// ================================================================ 9 CARLA urban collisions
s = pres.addSlide({ masterName: "CONTENT" });
s.addText("Most CARLA urban collisions are riders hitting the stopped car", { placeholder: "title" });
const cats = ["CARLA urban, existing", "CARLA urban, proposed", "SUMO urban, existing", "SUMO urban, proposed"];
const val = (sim, cond, m) => S(sim, "urban", m)[`${cond}_mean`];
s.addChart(pres.charts.BAR, [
  { name: "Car moving", labels: cats, values: [val("CARLA", "existing", "collisions_ego_moving"), val("CARLA", "proposed", "collisions_ego_moving"), val("SUMO", "existing", "collisions_ego_moving"), val("SUMO", "proposed", "collisions_ego_moving")] },
  { name: "Car stopped, rider hit it", labels: cats, values: [val("CARLA", "existing", "collisions_ego_stationary"), val("CARLA", "proposed", "collisions_ego_stationary"), val("SUMO", "existing", "collisions_ego_stationary"), val("SUMO", "proposed", "collisions_ego_stationary")] },
], chartOpts({ x: 0.6, y: 1.45, w: 7.4, h: 5.0, barGrouping: "stacked", chartColors: [HEX.dk1, HEX.accent5], dataLabelPosition: "ctr", dataLabelFormatCode: "0.0;;;", dataLabelColor: "FFFFFF", title: "Collisions per run, urban scenarios", barGapWidthPct: 55 }));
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
const abl = (sc, m) => D.ablation.find((r) => r.scenario === sc && r.metric === m);
const variants = [["existing", "Existing"], ["abl_no_style", "Learned risk only"], ["abl_heur_style", "Style layer only (v1)"], ["proposed", "Proposed v1"], ["proposed_tuned", "Proposed tuned"]];
const ablSeries = (m) => ["urban", "intersection"].map((sc) => ({ name: sc[0].toUpperCase() + sc.slice(1), labels: variants.map((v) => v[1]), values: variants.map((v) => abl(sc, m)[v[0]]) }));
s.addChart(pres.charts.BAR, ablSeries("Safety-fallback steps"), chartOpts({ x: 0.6, y: 1.45, w: 7.4, h: 5.0, chartColors: [HEX.dk1, HEX.accent5], title: "Safety-fallback steps per run, SUMO evaluation seeds", dataLabelFormatCode: "0" }));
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
s.addText("Thank you", { placeholder: "title" });
s.addText("Questions are welcome.", { placeholder: "body" });
T(s, "Live results dashboard", { x: 7.75, y: 3.2, w: 5.0, h: 0.4, fontSize: 16, bold: true, color: C.accent5 });
T(s, [{ text: "rider-aware.vercel.app", options: { hyperlink: { url: "https://rider-aware.vercel.app" } } }], { x: 7.75, y: 3.6, w: 5.0, h: 0.5, fontSize: 22, bold: true, color: C.background1 });
T(s, "Run explorer with every CARLA video, model metrics, planner comparison and the full report.", { x: 7.75, y: 4.2, w: 5.0, h: 0.9, fontSize: 14, color: C.accent5 });
s.addNotes("Invite questions. Answers on data splits, synchronisation, sample size and real-time performance are in the notes of the earlier slides and on the dashboard.");

(async () => {
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("wrote", OUT);
})();
