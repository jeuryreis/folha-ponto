// Copia o app de ponto (index.html da raiz) para www/, que vira o app Android.
// O index.html continua um só: o mesmo do site e do celular.
const fs = require('fs'), path = require('path');
const raiz = path.join(__dirname, '..'), www = path.join(__dirname, 'www');
fs.rmSync(www, { recursive: true, force: true });
fs.mkdirSync(path.join(www, 'fonts'), { recursive: true });
for (const f of ['jspdf.umd.min.js', 'icon.png', 'icon-192.png', 'icon-512.png'])
  fs.copyFileSync(path.join(raiz, f), path.join(www, f));
for (const f of fs.readdirSync(path.join(raiz, 'fonts')))
  fs.copyFileSync(path.join(raiz, 'fonts', f), path.join(www, 'fonts', f));
fs.copyFileSync(require.resolve('@capacitor/core/dist/capacitor.js'), path.join(www, 'capacitor.js'));

let html = fs.readFileSync(path.join(raiz, 'index.html'), 'utf8');
const troca = (de, para) => { if (!html.includes(de)) throw new Error('Não achei no index.html: ' + de); html = html.split(de).join(para); };
// ponte do Android (Filesystem e Share para o PDF e o backup) antes do código do app
troca('<script>\n{', '<script src="capacitor.js"></script>\n<script>\n{');
// no Android o arquivo de backup pode vir do WhatsApp sem o tipo .json: deixa escolher qualquer arquivo
troca(' accept=".json,application/json"', '');
// textos do iPhone
html = html.replace(/neste iPhone/g, 'neste celular').replace(/no app Arquivos/g, 'no Drive');
html = html.replace(/<link rel="manifest"[^>]*>\n?/, '');
fs.writeFileSync(path.join(www, 'index.html'), html);
console.log('www/ pronto');
