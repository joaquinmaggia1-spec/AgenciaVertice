// Copia los builds de GSAP y Lenis desde node_modules a vendor/ para usarlos
// en las landings estáticas sin CDN ni build. Correr: npm install && npm run vendor
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const files = {
  gsap: ['gsap.min.js', 'ScrollTrigger.min.js', 'ScrollToPlugin.min.js', 'SplitText.min.js'],
  lenis: ['lenis.min.js', 'lenis.css'],
};
const versions = {};
for (const [pkg, list] of Object.entries(files)) {
  versions[pkg] = JSON.parse(readFileSync(`node_modules/${pkg}/package.json`, 'utf8')).version;
  mkdirSync(`vendor/${pkg}`, { recursive: true });
  for (const f of list) {
    const src = readFileSync(`node_modules/${pkg}/dist/${f}`, 'utf8');
    // sin sourcemaps: no los subimos, así el navegador no tira 404
    writeFileSync(`vendor/${pkg}/${f}`, src.replace(/\n?\/\/# sourceMappingURL=.*$/m, '\n'));
  }
}
writeFileSync('vendor/VERSIONS.json', JSON.stringify(versions, null, 2) + '\n');
console.log('vendor/ actualizado:', versions);
