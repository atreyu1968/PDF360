// PDF360 branding overlay for the pinned upstream revision.
// Modified files remain under the upstream licence; original notices are retained.
import fs from 'node:fs';
import path from 'node:path';
const root = process.argv[2];
if (!root) throw new Error('Usage: node brand.mjs <upstream> <site-url>');
const site = new URL(process.argv[3] || 'https://pdf360.redfp360.net');
if (site.protocol !== 'https:' || site.username || site.password || site.pathname !== '/' || site.search || site.hash) throw new Error('SITE_URL must be an HTTPS origin');
const edit = (name, fn) => {
  const file = path.join(root, name);
  const old = fs.readFileSync(file, 'utf8');
  const next = fn(old);
  if (next === old) throw new Error('Patch did not apply: ' + name);
  fs.writeFileSync(file, next);
};
const replace = (s, from, to) => {
  if (!s.includes(from)) throw new Error('Expected upstream text missing: ' + from);
  return s.replaceAll(from, to);
};
edit('src/lib/i18n/config.ts', s => replace(s, "defaultLocale: Locale = 'en'", "defaultLocale: Locale = 'es'"));
edit('src/app/page.tsx', s => replace(s, 'const primaryLang = browserLang.split(\'-\')[0];', "const primaryLang = 'es';"));
edit('src/config/site.ts', s => replace(replace(replace(s, "name: 'PDFCraft'", "name: 'PDF360'"), 'https://pdfcraft.devtoolcafe.com', site.origin), "titleTemplate: '%s | PDFCraft'", "titleTemplate: '%s | PDF360'").replace("defaultTitle: 'PDFCraft - Professional PDF Tools'", "defaultTitle: 'PDF360 - Herramientas PDF'"));
for (const file of fs.readdirSync(path.join(root, 'messages')).filter(f => f.endsWith('.json'))) {
  edit('messages/' + file, s => {
    const data = JSON.parse(s);
    if (!data.common || data.common.brand !== 'PDFCraft') throw new Error('Unexpected brand: ' + file);
    data.common.brand = 'PDF360';
    if (file === 'es.json') {
      data.common.tagline = 'Todo lo que necesitas para tus documentos PDF';
      data.metadata.home.title = 'PDF360 - Herramientas PDF profesionales';
      data.common.buttons.upload = 'Seleccionar archivos';
      data.common.footer.footer = 'PDF360, basado en PDFCraft. AGPL-3.0.';
      data.common.footer.copyright = 'PDF360, basado en PDFCraft. AGPL-3.0.';
      data.common.footer.privacyBadge = 'Procesamiento local; privacidad pendiente de auditoría';
      data.common.guidedTour.welcomeTitle = '¡Bienvenido a PDF360!';
    }
    return JSON.stringify(data, null, 2) + '\n';
  });
}
edit('src/app/globals.css', s => s + '\n/* PDF360 visual identity */\n:root { --color-primary: 211 58% 21%; --color-primary-hover: 211 58% 16%; --color-accent: 0 70% 48%; --color-ring: 211 58% 21%; }\n.dark { --color-primary: 211 85% 72%; --color-primary-hover: 211 85% 80%; --color-accent: 0 70% 60%; --color-ring: 211 85% 72%; }\n');
edit('src/components/layout/Footer.tsx', s => {
  s = replace(s, 'GDPR Compliant', 'Privacy by design');
  s = replace(s, '100% private & secure', 'Local processing');
  s = replace(s, 'Files never leave your device', 'Designed for local processing');
  s = replace(s, 'https://x.com/PDFCraftTool', 'https://github.com/atreyu1968/PDF360');
  s = replace(s, '{/* Copyright */}', '{/* Source offer: upstream and PDF360 changes */}\n        <p className="text-sm py-4"><a className="underline" href="/pdf360-source.tar.gz">Código fuente / Corresponding source (AGPL-3.0)</a> · <a className="underline" href="/LICENSE.txt">Licencia</a> · <a className="underline" href="https://github.com/PDFCraftTool/pdfcraft">Proyecto original PDFCraft</a></p>\n        {/* Copyright */}');
  return s;
});
fs.writeFileSync(path.join(root,'public/favicon.svg'), '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#163453"/><path d="M20 12h16l10 10v30H20zM36 12v10h10M26 30h14M26 37h14" fill="none" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><path d="M10 33a22 22 0 0 1 43-7M54 31a22 22 0 0 1-43 7" fill="none" stroke="#ed5252" stroke-width="4" stroke-linecap="round"/></svg>\n');
console.log('PDF360 branding applied');
