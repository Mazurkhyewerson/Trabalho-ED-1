// Gera o config.js a partir de variáveis de ambiente (GitHub Actions) ou do arquivo .env (local).
// Uso local:  node build-config.js   e depois abra o index.html
const fs = require('fs');
const env = {};
if (fs.existsSync('.env')) {
  for (const l of fs.readFileSync('.env', 'utf8').split(/\r?\n/)) {
    const m = l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}
const keys = ['YT_API_KEY', 'YT_PLAYLIST_ID', 'YT_VIDEOS', 'VOLUME', 'CODE_URL', 'GODBOLT_COMPILER'];
const out = {};
for (const k of keys) out[k] = process.env[k] || env[k] || '';
fs.writeFileSync('config.js', 'window.CONFIG=' + JSON.stringify(out) + ';\n');
console.log('config.js gerado com:', keys.filter(k => out[k]).join(', ') || '(nada)');
