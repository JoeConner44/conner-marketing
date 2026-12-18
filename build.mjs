// Build for connermarketing.com (GitHub Pages serves the repo root as-is).
//   npm run build   regenerate the deployed files from src/
//   npm run check   exit 1 if the committed files are out of date
// 1. Minifies src/{style.css,nav.js,forms.js,audit.js} to the repo root.
// 2. Writes the shared nav and footer (src/partials/) into every page between the
//    build:nav and build:footer markers, so the links exist without JavaScript.
// 3. Syncs the business JSON-LD node (src/business.json) into every page that uses it.
import { transform } from 'esbuild';
import { readFile, writeFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';

const check = process.argv.includes('--check');
const stale = [];
const read = (f) => readFile(f, 'utf8');
async function emit(file, content) {
  const old = await read(file).catch(() => null);
  if (old === content) return;
  if (check) stale.push(file);
  else { await writeFile(file, content); console.log('wrote', file); }
}

// Older browsers stay supported: no syntax newer than the sources already use.
const JS_TARGET = 'es2017';
const CSS_TARGET = ['chrome80', 'firefox78', 'safari13', 'edge80'];
for (const f of ['style.css', 'nav.js', 'forms.js', 'audit.js']) {
  const css = f.endsWith('.css');
  const { code } = await transform(await read(join('src', f)), {
    loader: css ? 'css' : 'js',
    minify: true,
    charset: 'utf8',
    target: css ? CSS_TARGET : JS_TARGET,
    banner: `/* Built from src/${f}. Do not edit; run npm run build. */`,
  });
  await emit(f, code);
}

async function htmlFiles(dir = '.') {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    if (['node_modules', '.git', 'src'].includes(e.name)) continue;
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...await htmlFiles(p));
    else if (e.name.endsWith('.html')) out.push(p);
  }
  return out.sort();
}

const business = JSON.parse(await read('src/business.json'));
const LD = /(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/g;
// Replace every full copy of the business node (same @id, more than a bare reference).
function syncBusiness(node) {
  if (Array.isArray(node)) return node.map(syncBusiness);
  if (!node || typeof node !== 'object') return node;
  if (node['@id'] === business['@id'] && Object.keys(node).length > 1) {
    return node['@context'] ? { '@context': node['@context'], ...business } : business;
  }
  return Object.fromEntries(Object.entries(node).map(([k, v]) => [k, syncBusiness(v)]));
}
const ldString = (o) => JSON.stringify(o).replace(/</g, '\\u003c');

const partials = {};
for (const name of ['nav', 'footer']) partials[name] = (await read(`src/partials/${name}.html`)).trim();
const MARK = /<!-- build:(nav|footer) -->[\s\S]*?<!-- \/build:\1 -->/g;

for (const file of await htmlFiles()) {
  const src = await read(file);
  const out = src.replace(MARK, (m, name) => `<!-- build:${name} -->\n${partials[name]}\n<!-- /build:${name} -->`).replace(LD, (m, open, body, close) => open + ldString(syncBusiness(JSON.parse(body))) + close);
  await emit(file, out);
}

if (check && stale.length) {
  console.error('Out of date, run npm run build:\n  ' + stale.join('\n  '));
  process.exit(1);
}
console.log(check ? 'Build output is up to date.' : 'Build done.');
