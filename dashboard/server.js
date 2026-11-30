// Local, dependency-free server for the simulation research dashboard.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const ROOT = path.resolve(__dirname, '..');
const RESULTS = path.join(ROOT, 'simulation_results');
const ANALYSIS = path.join(RESULTS, 'comparative_analysis');

function parseCsv(text) {
  const rows = []; let row = [], cell = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') quoted = false; else cell += c; }
    else if (c === '"') quoted = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += c;
  }
  if (cell.length || row.length) { row.push(cell); rows.push(row); }
  return rows;
}
function records(file) {
  try { const rows = parseCsv(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '')); if (!rows.length) return []; return rows.slice(1).filter(r => r.some(Boolean)).map(r => Object.fromEntries(rows[0].map((key, i) => [key, r[i] ?? '']))); }
  catch { return []; }
}
function csv(name) { return records(path.join(ANALYSIS, name)); }
function multiCsv(name) {
  try {
    const rows = parseCsv(fs.readFileSync(path.join(ANALYSIS, name), 'utf8').replace(/^\uFEFF/, ''));
    if (rows.length < 4) return [];
    return rows.slice(3).filter(r => r.length >= 3).map(row => {
      const item = { simulator: row[0], scenario: row[1], condition: row[2] };
      for (let i = 3; i < Math.min(row.length, rows[0].length, rows[1].length); i += 2) {
        const key = rows[0][i]; if (!key || rows[1][i] !== 'mean') continue;
        const mean = Number(row[i]), std = Number(row[i + 1]);
        item[key] = row[i] !== '' && row[i + 1] !== '' && Number.isFinite(mean) && Number.isFinite(std) ? { mean, std } : null;
      }
      return item;
    });
  } catch { return []; }
}
function trajectory(sim, scenario, condition, seed) {
  const file = path.join(RESULTS, sim, `${condition}_model`, scenario, `seed${seed}`, 'steps.csv');
  const points = records(file).map(r => ({ x: Number(r.world_x), y: Number(r.world_y) })).filter(p => Number.isFinite(p.x) && Number.isFinite(p.y));
  const stride = Math.max(1, Math.ceil(points.length / 500));
  const sampled = points.filter((_, i) => i % stride === 0);
  if (points.length && (sampled.at(-1)?.x !== points.at(-1).x || sampled.at(-1)?.y !== points.at(-1).y)) sampled.push(points.at(-1));
  return { points: sampled, coordinateLabel: 'Simulator world coordinates (m)', note: 'Recorded ego path; plotted from the run steps log. This is not a geographic map.' };
}
function files(dir, exts) { try { return fs.readdirSync(dir).filter(n => exts.includes(path.extname(n).toLowerCase())).sort().map(n => path.relative(ROOT, path.join(dir, n)).split(path.sep).join('/')); } catch { return []; } }
function payload() {
  const runs = csv('per_run_metrics.csv').flatMap(row => {
    const { simulator: sim, condition: cond, scenario, seed } = row;
    // run explorer shows CARLA runs only (they have camera video and screenshots)
    if (sim !== 'CARLA' || !['existing', 'proposed'].includes(cond) || !['urban', 'intersection'].includes(scenario)) return [];
    const seedNum = Number(seed); if (!Number.isInteger(seedNum)) return [];
    const folder = path.join(RESULTS, sim, `${cond}_model`, scenario, `seed${seedNum}`);
    // simulation.mp4 is written with the mp4v codec, which browsers cannot play; serve the H.264 copy
    // made by dashboard/tools/make_web_videos.py, and the side-by-side comparison for the same seed.
    const web = path.join(ROOT, 'media', 'runs', 'CARLA', `${cond}_model`, scenario, `seed${seedNum}.mp4`);
    const cmp = path.join(ROOT, 'presentation', 'videos', 'full_runs', scenario, `${scenario}_seed${seedNum}_existing_vs_proposed.mp4`);
    const rel = (f) => path.relative(ROOT, f).split(path.sep).join('/');
    return [{ ...row, seed: seedNum, screenshots: files(path.join(folder, 'screenshots'), ['.jpg', '.jpeg', '.png']),
      videos: fs.existsSync(web) ? [rel(web)] : [], comparison: fs.existsSync(cmp) ? rel(cmp) : null,
      rawVideo: fs.existsSync(path.join(folder, 'simulation.mp4')) }];
  });
  const confusion = [];
  for (const sim of ['SUMO', 'CARLA']) for (const scenario of ['urban', 'intersection']) for (const condition of ['existing', 'proposed']) {
    const stem = `${sim}_${scenario}_${condition}`, image = path.join(ANALYSIS, 'confusion_matrices', `${stem}.png`);
    if (fs.existsSync(image)) confusion.push({ simulator: sim, scenario, condition, image: path.relative(ROOT, image).split(path.sep).join('/'), csv: path.relative(ROOT, path.join(ANALYSIS, 'confusion_matrices', `${stem}.csv`)).split(path.sep).join('/') });
  }
  return { totalRuns: csv('per_run_metrics.csv').length, comparison: csv('comparison_summary.csv'), planning: multiCsv('path_planning_metrics.csv'), style: multiCsv('riding_style_metrics.csv'), runtime: multiCsv('computational_metrics.csv'), benchmark: multiCsv('computational_metrics_sumo_benchmark.csv'), runs, confusion, report: 'simulation_results/comparative_analysis/report_page/index.html' };
}
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.csv': 'text/csv; charset=utf-8', '.mp4': 'video/mp4', '.webm': 'video/webm' };
const server = http.createServer((req, res) => {
  let url; try { url = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); } catch { res.writeHead(400).end('Bad request'); return; }
  // Paths match the static export (dashboard/tools/export_static.js), so the same app.js works on both.
  const tm = /^\/api\/trajectory\/(\w+)\/(\w+)\/(\w+)\/(\d+)\.json$/.exec(url);
  if (tm) {
    const [, sim, scenario, condition, seed] = tm;
    if (!['SUMO', 'CARLA'].includes(sim) || !['urban', 'intersection'].includes(scenario) || !['existing', 'proposed'].includes(condition) || !/^\d+$/.test(seed || '')) { res.writeHead(400).end('{}'); return; }
    const body = JSON.stringify(trajectory(sim, scenario, condition, seed));
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }).end(body); return;
  }
  if (url === '/api/data.json') { try { const body = JSON.stringify(payload()); res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(body); } catch (err) { res.writeHead(500, { 'Content-Type': 'application/json' }); res.end(JSON.stringify({ error: 'Could not read experiment data', detail: err.message })); } return; }
  const requested = url === '/' ? '/dashboard/index.html' : url.startsWith('/file/') ? url.slice(5) : `/dashboard${url}`;
  const target = path.resolve(ROOT, `.${requested}`);
  if (target !== ROOT && !target.startsWith(ROOT + path.sep)) { res.writeHead(404).end('Not found'); return; }
  const type = types[path.extname(target).toLowerCase()] || 'application/octet-stream';
  fs.stat(target, (err, st) => {
    if (err || !st.isFile()) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('File unavailable'); return; }
    const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
    if (range && (range[1] || range[2])) {
      let start = range[1] ? Number(range[1]) : st.size - Number(range[2]), end = range[1] && range[2] ? Number(range[2]) : st.size - 1;
      start = Math.max(0, start); end = Math.min(end, st.size - 1);
      if (start > end) { res.writeHead(416, { 'Content-Range': `bytes */${st.size}` }).end(); return; }
      res.writeHead(206, { 'Content-Type': type, 'Content-Length': end - start + 1, 'Content-Range': `bytes ${start}-${end}/${st.size}`, 'Accept-Ranges': 'bytes' });
      fs.createReadStream(target, { start, end }).pipe(res); return;
    }
    res.writeHead(200, { 'Content-Type': type, 'Content-Length': st.size, 'Accept-Ranges': 'bytes' });
    fs.createReadStream(target).pipe(res);
  });
});
const PORT = Number(process.env.PORT || 8000);
if (require.main === module) server.listen(PORT, '127.0.0.1', () => console.log(`Simulation dashboard: http://127.0.0.1:${PORT}`));
module.exports = { payload, parseCsv, multiCsv, trajectory };
