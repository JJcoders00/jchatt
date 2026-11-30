const fs = require('fs');
const code = fs.readFileSync('js/crypto-and-assets.js', 'utf8');
const vm = require('vm');
const sandbox = { window: {} };
vm.createContext(sandbox);
vm.runInContext(code, sandbox);

const JCA = sandbox.window.JCA;
const payloads = [
  '<script>alert("XSS")</script>',
  '<img src=x onerror=alert(1)>',
  '" onmouseover="alert(1)"',
  '\' onfocus=\'alert(1)\'',
  '` onclick=`alert(1)`'
];

let allSafe = true;
for (const p of payloads) {
  const escaped = JCA.escHtml(p);
  const dangerous = escaped.includes('<') || escaped.includes('>') || escaped.includes('"') || escaped.includes("'") || escaped.includes('`');
  console.log('Payload: ' + p + ' -> Escaped: ' + escaped + ' | Dangerous: ' + dangerous);
  if (dangerous) allSafe = false;
}
console.log('\nXSS Sanitization Audit: ' + (allSafe ? '100% IMMUNE' : 'FAILED'));
