// Export the dashboard as static files for hosting without the Node server
// (for example an Azure Storage static website).
//
//   node dashboard/tools/export_static.js      -> writes dist/ (gitignored)
//   VIDEO_BASE=https://<video host> node ...   -> also writes dist/vercel.json redirecting videos there
//
// dist/ holds the page, the API responses as JSON and the small result files.
// The large videos are not copied: upload media/runs/ and
// presentation/videos/full_runs/ separately under file/ (see dashboard/README.md).
const fs = require('node:fs');
const path = require('node:path');
const { payload, trajectory } = require('../server.js');

const ROOT = path.resolve(__dirname, '..', '..');
const DIST = path.join(ROOT, 'dist');
fs.rmSync(DIST, { recursive: true, force: true });
const write = (rel, body) => { const f = path.join(DIST, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, body); };
const copy = (relSrc) => { const src = path.join(ROOT, relSrc); fs.cpSync(src, path.join(DIST, 'file', relSrc), { recursive: true }); };

for (const f of ['index.html', 'app.js', 'styles.css']) fs.copyFileSync(path.join(ROOT, 'dashboard', f), path.join(fs.mkdirSync(DIST, { recursive: true }) ?? DIST, f));
const data = payload();
write('api/data.json', JSON.stringify(data));
for (const r of data.runs) write(`api/trajectory/${r.simulator}/${r.scenario}/${r.condition}/${r.seed}.json`, JSON.stringify(trajectory(r.simulator, r.scenario, r.condition, r.seed)));
for (const c of data.confusion) { copy(c.image); copy(c.csv); }
copy(path.dirname(data.report));
copy('presentation/website');
write('404.html', '<!doctype html><meta charset="utf-8"><title>Not found</title><p>Not found. <a href="/">Back to the dashboard</a></p>');
// Vercel: the large videos stay on another host (VIDEO_BASE, e.g. the Azure static site);
// requests for them are redirected there, so the deployment itself stays small.
if (process.env.VIDEO_BASE) {
  const base = process.env.VIDEO_BASE.replace(/\/$/, '');
  write('vercel.json', JSON.stringify({ redirects: ['media', 'presentation/videos'].map(p => ({
    source: `/file/${p}/:path*`, destination: `${base}/file/${p}/:path*`, permanent: false })) }, null, 2));
}
console.log(`dist written: ${data.runs.length} runs, ${data.confusion.length} confusion matrices`);
