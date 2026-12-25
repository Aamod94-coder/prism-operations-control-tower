import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve('dist');
const base = '/prism-operations-control-tower/';
function requireFile(path) {
  if (!existsSync(path) || !statSync(path).isFile() || !statSync(path).size)
    throw new Error('Missing or empty production file: ' + path);
}
function checkUrl(url) {
  if (!url.startsWith(base)) throw new Error('Unexpected asset base: ' + url);
  const path = resolve(root, url.slice(base.length).split(/[?#]/)[0]);
  if (!path.startsWith(root + (process.platform === 'win32' ? '\\' : '/')))
    throw new Error('Asset outside dist: ' + url);
  requireFile(path);
}
const index = join(root, 'index.html');
requireFile(index);
const html = readFileSync(index, 'utf8');
const urls = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map(m => m[1]);
if (!urls.some(u => u.endsWith('.js')) || !urls.some(u => u.endsWith('.css')))
  throw new Error('Missing production JS or CSS reference');
urls.forEach(checkUrl);
const assets = readdirSync(join(root, 'assets'));
const scripts = assets.filter(n => n.endsWith('.js')).map(n => readFileSync(join(root, 'assets', n), 'utf8')).join('\n');
for (const sample of ['projects', 'workers', 'allocations']) {
  const name = assets.find(n => n.startsWith(sample + '-') && n.endsWith('.csv'));
  if (!name || !scripts.includes(base + 'assets/' + name)) throw new Error('Missing CSV reference: ' + sample);
  checkUrl(base + 'assets/' + name);
}
if (/https?:\/\/(?:localhost|127\.0\.0\.1)(?=[:/])/i.test(scripts))
  throw new Error('Local server URL in production JavaScript');
if (/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|gh[pousr]_[A-Za-z0-9]{30,}/.test(scripts))
  throw new Error('Possible credential in production JavaScript');
console.log('Verified Pages HTML, JS, CSS and three CSV assets.');
