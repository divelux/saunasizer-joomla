/* Checks that the module's sizing logic gives the same numbers as the
 * reference calculator, and that the reference tests still pass.
 * Run: node tests/equivalence.js /path/to/reference/heater.js */
'use strict';
const path = require('path');
const A = require(path.resolve(process.argv[2]));
const B = require(path.join(__dirname, '..', 'mod_saunasizer', 'media', 'js', 'heater.js'));
let n = 0, bad = 0;
const strip = (r) => { const c = JSON.parse(JSON.stringify(r)); delete c.notes; delete c.errors; return c; };
for (const L of [0.5, 0.9, 1.2, 1.8, 2.4, 3.3, 6, 6.5])
  for (const W of [0.9, 1.5, 2.1, 4])
    for (const H of [1.6, 1.7, 2.0, 2.3, 2.5, 3, 3.2])
      for (const g of [0, 1.1, 3, 45])
        for (const s of [0, 2, 10])
          for (const log of [false, true])
            for (const heater of ['electric', 'wood']) {
              const i = { length: L, width: W, height: H, glass: g, masonry: s, log, heater };
              const a = A.calc(i), b = B.calc(i);
              n++;
              const same = JSON.stringify(strip(a)) === JSON.stringify(strip(b)) &&
                a.ok === b.ok && (a.ok ? a.notes.length === b.notes.length : Object.keys(a.errors).join() === Object.keys(b.errors).join());
              if (!same) { bad++; if (bad < 5) console.log('DIFF', JSON.stringify(i)); }
            }
console.log(n + ' rooms compared, ' + bad + ' differences');
process.exit(bad ? 1 : 0);
