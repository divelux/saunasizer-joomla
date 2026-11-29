/**
 * SaunaSizer - sauna heater sizing logic
 *
 * @copyright  (C) 2026 DIVELUX Inc. <https://diveluxsaunahat.com>
 * @license    GNU General Public License version 2 or later; see LICENSE.txt
 *
 * Pure functions, no DOM. Exposed as window.SaunaSizer.
 *
 * WHERE THE NUMBERS COME FROM
 * Every figure is taken from a heater manufacturer's own published sizing
 * guidance (Harvia support articles and L30 manual, HUUM sizing article,
 * DROP manual and "Sizing Your HUUM" sheet):
 *  - 1 kW of heater power for each m3 of calculated volume (Harvia, HUUM)
 *  - each m2 of glass, stone or other uninsulated surface adds 1.2 m3
 *    (Harvia); HUUM uses 1.0, the HUUM North American sheet 1.5
 *  - bare log walls: room volume x 1.5 (Harvia)
 *  - low end of the range: 1 kW per 50 cu ft, which matches Harvia's worked
 *    example of about 8.5 m3 at a minimum of 6 kW
 *  - wood-burning stoves are chosen by room volume, so no kW is returned.
 * Error and note texts are returned as codes; the interface translates them.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SaunaSizer = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var M_PER_FT = 0.3048;
  var CUFT_PER_M3 = 35.3147;
  var SQFT_PER_M2 = 10.7639;

  var KW_PER_M3 = 1;            // Harvia, HUUM: 1 m³ = 1 kW
  var CUFT_PER_KW_LOOSE = 50;   // retail shortcut; equals Harvia's 8.5 m³ -> min 6 kW example
  var LOG_FACTOR = 1.5;         // Harvia: log walls, multiply the volume by 1.5
  var SURFACE_M3_PER_M2 = {     // extra volume per m² of uninsulated surface
    harvia: 1.2,
    huum: 1.0,
    huumNA: 1.5
  };

  /* Accepted input, in meters. Outside this the tool asks you to check the number. */
  var LIMITS = {
    side: { min: 0.9, max: 6 },      // length and width: 3 ft to about 19 ft 8 in
    height: { min: 1.7, max: 3 },    // 5 ft 7 in to 9 ft 10 in
    area: { min: 0, max: 40 }        // m² of glass or masonry
  };
  var DEFAULTS = {
    unit: 'ft', length: 1.8288, width: 1.524, height: 2.1336, // 6 ft x 5 ft x 7 ft
    glass: 1.1148,                                             // 12 sq ft: a 2 ft x 6 ft glass door
    masonry: 0, log: false, heater: 'electric'
  };

  function num(v) {
    var n = typeof v === 'number' ? v : parseFloat(String(v == null ? '' : v).replace(',', '.'));
    return isFinite(n) ? n : NaN;
  }
  function round(v, digits) {
    var p = Math.pow(10, digits || 0);
    return Math.round(v * p) / p;
  }
  function ftInToM(ft, inches) { return (num(ft) || 0) * M_PER_FT + (num(inches) || 0) * M_PER_FT / 12; }
  function mToFtIn(m) {
    var total = Math.round(m / M_PER_FT * 12); // whole inches
    return { ft: Math.floor(total / 12), in: total % 12 };
  }
  function sqftToM2(a) { return num(a) / SQFT_PER_M2; }
  function m2ToSqft(a) { return a * SQFT_PER_M2; }
  function m3ToCuft(v) { return v * CUFT_PER_M3; }

  /*
   * input, all lengths in meters and areas in m²:
   *   { length, width, height, glass, masonry, log: boolean, heater: 'electric' | 'wood' }
   * Returns { ok: false, errors: {field: message} } or the full result.
   */
  function calc(input) {
    input = input || {};
    var errors = {};
    var L = num(input.length), W = num(input.width), H = num(input.height);
    var glass = input.glass === '' || input.glass == null ? 0 : num(input.glass);
    var masonry = input.masonry === '' || input.masonry == null ? 0 : num(input.masonry);
    var log = !!input.log;
    var heater = input.heater === 'wood' ? 'wood' : 'electric';

    function side(v, key, label) {
      if (isNaN(v)) errors[key] = 'missing';
      else if (v < LIMITS.side.min - 1e-9 || v > LIMITS.side.max + 1e-9) errors[key] = 'range';
    }
    side(L, 'length', 'length');
    side(W, 'width', 'width');
    if (isNaN(H)) errors.height = 'missing';
    else if (H < LIMITS.height.min - 1e-9 || H > LIMITS.height.max + 1e-9) errors.height = 'range';
    if (isNaN(glass) || glass < 0 || glass > LIMITS.area.max) errors.glass = 'range';
    if (isNaN(masonry) || masonry < 0 || masonry > LIMITS.area.max) errors.masonry = 'range';

    if (!errors.length && !errors.width && !errors.height && !errors.glass && !errors.masonry) {
      // All six faces of the room: nothing can be more uninsulated than that.
      var faces = 2 * (L * W + L * H + W * H);
      if (glass + masonry > faces + 1e-9) {
        errors.glass = 'faces';
      }
    }
    for (var k in errors) { if (Object.prototype.hasOwnProperty.call(errors, k)) return { ok: false, errors: errors }; }

    var volume = L * W * H;
    var surface = glass + masonry;
    var base = volume * (log ? LOG_FACTOR : 1);
    var calcVolume = base + surface * SURFACE_M3_PER_M2.harvia;

    var byRule = {
      harvia: calcVolume,
      // HUUM counts log walls as uninsulated surface by area, not with a factor,
      // so we do not guess a HUUM figure for a log room.
      huum: log ? null : volume + surface * SURFACE_M3_PER_M2.huum,
      huumNA: log ? null : volume + surface * SURFACE_M3_PER_M2.huumNA
    };

    var kwHigh = calcVolume * KW_PER_M3;
    var kwLow = m3ToCuft(calcVolume) / CUFT_PER_KW_LOOSE;

    var notes = [];
    if (surface > 0 && surface * SURFACE_M3_PER_M2.harvia / calcVolume >= 0.3) {
      notes.push({ code: 'surface', value: Math.round(surface * SURFACE_M3_PER_M2.harvia / calcVolume * 100) });
    }
    if (log) notes.push({ code: 'log', value: LOG_FACTOR });
    if (H > 2.3 + 1e-9) notes.push({ code: 'tall', value: round(m3ToCuft(L * W * M_PER_FT), 0), valueM3: round(L * W * 0.1, 2) });

    return {
      ok: true,
      input: { length: L, width: W, height: H, glass: glass, masonry: masonry, log: log, heater: heater },
      volumeM3: round(volume, 2),
      volumeCuFt: round(m3ToCuft(volume), 0),
      surfaceM2: round(surface, 2),
      surfaceSqFt: round(m2ToSqft(surface), 1),
      logFactor: log ? LOG_FACTOR : 1,
      extraM3: round(surface * SURFACE_M3_PER_M2.harvia, 1),
      extraCuFt: round(m3ToCuft(surface * SURFACE_M3_PER_M2.harvia), 0),
      calcVolumeM3: round(calcVolume, 1),
      calcVolumeCuFt: round(m3ToCuft(calcVolume), 0),
      byRule: {
        harvia: round(byRule.harvia, 1),
        huum: byRule.huum == null ? null : round(byRule.huum, 1),
        huumNA: byRule.huumNA == null ? null : round(byRule.huumNA, 1)
      },
      byRuleCuFt: {
        harvia: round(m3ToCuft(byRule.harvia), 0),
        huum: byRule.huum == null ? null : round(m3ToCuft(byRule.huum), 0),
        huumNA: byRule.huumNA == null ? null : round(m3ToCuft(byRule.huumNA), 0)
      },
      // Power is only meaningful for electric heaters; wood stoves are chosen by volume.
      kw: heater === 'electric' ? { low: round(kwLow, 1), high: round(kwHigh, 1) } : null,
      notes: notes
    };
  }

  /* Shareable address: lengths in meters with 4 decimals so feet and inches survive the round trip. */
  function toQuery(o) {
    var r4 = function (v) { return String(round(num(v) || 0, 4)); };
    return 'u=' + (o.unit === 'm' ? 'm' : 'ft') + '&l=' + r4(o.length) + '&w=' + r4(o.width) + '&h=' + r4(o.height) +
      '&glass=' + r4(o.glass) + '&stone=' + r4(o.masonry) + '&log=' + (o.log ? 1 : 0) +
      '&heater=' + (o.heater === 'wood' ? 'wood' : 'electric');
  }
  function fromQuery(search) {
    var out = {};
    String(search || '').replace(/^[?#]/, '').split('&').forEach(function (pair) {
      var i = pair.indexOf('=');
      if (i < 1) return;
      var k = pair.slice(0, i), v;
      try { v = decodeURIComponent(pair.slice(i + 1)); } catch (e) { return; }
      if (k === 'u') out.unit = v === 'm' ? 'm' : 'ft';
      else if (k === 'l' && isFinite(num(v))) out.length = num(v);
      else if (k === 'w' && isFinite(num(v))) out.width = num(v);
      else if (k === 'h' && isFinite(num(v))) out.height = num(v);
      else if (k === 'glass' && isFinite(num(v))) out.glass = Math.max(0, num(v));
      else if (k === 'stone' && isFinite(num(v))) out.masonry = Math.max(0, num(v));
      else if (k === 'log') out.log = v === '1';
      else if (k === 'heater') out.heater = v === 'wood' ? 'wood' : 'electric';
    });
    return out;
  }

  return {
    M_PER_FT: M_PER_FT, CUFT_PER_M3: CUFT_PER_M3, SQFT_PER_M2: SQFT_PER_M2,
    KW_PER_M3: KW_PER_M3, CUFT_PER_KW_LOOSE: CUFT_PER_KW_LOOSE, LOG_FACTOR: LOG_FACTOR,
    SURFACE_M3_PER_M2: SURFACE_M3_PER_M2, LIMITS: LIMITS, DEFAULTS: DEFAULTS,
    num: num, round: round, ftInToM: ftInToM, mToFtIn: mToFtIn,
    sqftToM2: sqftToM2, m2ToSqft: m2ToSqft, m3ToCuft: m3ToCuft,
    calc: calc, toQuery: toQuery, fromQuery: fromQuery
  };
});
