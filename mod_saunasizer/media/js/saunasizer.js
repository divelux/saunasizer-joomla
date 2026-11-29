/**
 * SaunaSizer - calculator interface
 *
 * @copyright  (C) 2026 DIVELUX Inc. <https://diveluxsaunahat.com>
 * @license    GNU General Public License version 2 or later; see LICENSE.txt
 *
 * Works with any number of calculators on one page. All visible text comes
 * from the module's language file through the data-strings attribute.
 */
(function () {
  'use strict';

  function init(root) {
    var H = window.SaunaSizer;
    var form = root.querySelector('form');
    if (!H || !form || root.getAttribute('data-ready')) return;
    root.setAttribute('data-ready', '1');

    var S = {};
    try { S = JSON.parse(root.getAttribute('data-strings') || '{}'); } catch (e) { S = {}; }
    var lang = document.documentElement.lang || undefined;

    /* sprintf-lite: %s, %1$s and %% */
    function t(key) {
      var args = Array.prototype.slice.call(arguments, 1), n = 0;
      var s = S[key] != null ? String(S[key]) : key;
      return s.replace(/%(?:(\d+)\$)?s|%%/g, function (m, pos) {
        if (m === '%%') return '%';
        var v = pos ? args[pos - 1] : args[n++];
        return v == null ? '' : String(v);
      });
    }
    function $(name) { return root.querySelector('[data-o="' + name + '"]'); }
    function all(name) { return root.querySelectorAll('[data-o="' + name + '"]'); }
    function inp(name) { return form.querySelector('[data-i="' + name + '"]'); }
    function esc(s) {
      return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
    }
    function fmt(n, digits, loose) {
      try {
        return Number(n).toLocaleString(lang, { minimumFractionDigits: loose ? 0 : digits || 0, maximumFractionDigits: digits || 0 });
      } catch (e) {
        return String(H.round(n, digits || 0));
      }
    }
    function trim(n, digits) { return String(H.round(n, digits)); }
    function radios(kind) {
      return form.querySelectorAll(kind === 'unit' ?
        'input[type="radio"][value="ft"], input[type="radio"][value="m"]' :
        'input[type="radio"][value="electric"], input[type="radio"][value="wood"]');
    }
    function checked(kind) {
      var list = radios(kind);
      for (var i = 0; i < list.length; i++) if (list[i].checked) return list[i].value;
      return null;
    }

    /* State in meters and square meters; the fields show it in the chosen unit. */
    var d = H.DEFAULTS;
    var state = {
      unit: root.getAttribute('data-unit') === 'm' ? 'm' : 'ft',
      length: d.length, width: d.width, height: d.height, glass: d.glass, masonry: d.masonry,
      log: d.log, heater: root.getAttribute('data-heater') === 'wood' ? 'wood' : 'electric'
    };

    function fill() {
      var ft = state.unit === 'ft';
      form.querySelector('[data-g="ft"]').hidden = !ft;
      form.querySelector('[data-g="m"]').hidden = ft;
      [['l', 'length'], ['w', 'width'], ['h', 'height']].forEach(function (p) {
        var v = state[p[1]];
        if (!isFinite(v)) return;
        var fi = H.mToFtIn(v);
        inp(p[0] + '-ft').value = fi.ft;
        inp(p[0] + '-in').value = fi.in;
        inp(p[0] + '-m').value = trim(v, 2);
      });
      inp('glass').value = isFinite(state.glass) ? trim(ft ? H.m2ToSqft(state.glass) : state.glass, ft ? 1 : 2) : '';
      inp('masonry').value = isFinite(state.masonry) ? trim(ft ? H.m2ToSqft(state.masonry) : state.masonry, ft ? 1 : 2) : '';
      inp('log').checked = !!state.log;
      Array.prototype.forEach.call(all('aunit'), function (el) { el.textContent = t(ft ? 'area_ft' : 'area_m'); });
      $('areahint').textContent = t(ft ? 'areahint_ft' : 'areahint_m');
      Array.prototype.forEach.call(radios('unit'), function (r) { r.checked = r.value === state.unit; });
      Array.prototype.forEach.call(radios('heater'), function (r) { r.checked = r.value === state.heater; });
    }

    function read() {
      var ft = state.unit === 'ft';
      [['l', 'length'], ['w', 'width'], ['h', 'height']].forEach(function (p) {
        if (ft) {
          var a = inp(p[0] + '-ft').value, b = inp(p[0] + '-in').value;
          state[p[1]] = a === '' && b === '' ? NaN : H.ftInToM(a, b);
        } else {
          state[p[1]] = H.num(inp(p[0] + '-m').value);
        }
      });
      ['glass', 'masonry'].forEach(function (k) {
        var raw = inp(k).value;
        var v = raw === '' ? 0 : H.num(raw);
        state[k] = ft ? H.sqftToM2(v) : v;
      });
      state.log = inp('log').checked;
      state.heater = checked('heater') || 'electric';
    }

    var liveTimer = null;
    function say(text) {
      clearTimeout(liveTimer);
      liveTimer = setTimeout(function () { $('live').textContent = text; }, 700);
    }

    function errText(field, code) {
      if (code === 'faces') return t('err_faces');
      return t('err_' + (code === 'missing' ? 'missing_' : 'range_') + field);
    }

    function showErrors(errors) {
      ['length', 'width', 'height', 'glass', 'masonry'].forEach(function (k) {
        var el = root.querySelector('[data-e="' + k + '"]');
        var code = errors && errors[k];
        el.hidden = !code;
        el.textContent = code ? errText(k, code) : '';
      });
      var bad = function (names, on) {
        names.forEach(function (n) {
          // Only mark bad fields; some themes style aria-invalid="false" as "valid".
          if (on) inp(n).setAttribute('aria-invalid', 'true');
          else inp(n).removeAttribute('aria-invalid');
        });
      };
      bad(['l-ft', 'l-in', 'l-m'], errors && errors.length);
      bad(['w-ft', 'w-in', 'w-m'], errors && errors.width);
      bad(['h-ft', 'h-in', 'h-m'], errors && errors.height);
      bad(['glass'], errors && errors.glass);
      bad(['masonry'], errors && errors.masonry);
    }

    function vol(m3) { return t('m3', fmt(m3, 1)); }
    function cuft(n) { return t('cuft', fmt(n, 0)); }
    function both(m3, ft3) { return state.unit === 'ft' ? cuft(ft3) + ' (' + vol(m3) + ')' : vol(m3) + ' (' + cuft(ft3) + ')'; }
    function item(strong, rest) { return '<li><strong>' + esc(strong) + '</strong> ' + esc(rest) + '</li>'; }

    function render() {
      var r = H.calc(state);
      var boxes = ['stats', 'notes', 'usebox', 'rulesbox'];
      if (!r.ok) {
        showErrors(r.errors);
        $('headline').textContent = t('check_head');
        $('sub').textContent = t('check_sub');
        boxes.forEach(function (b) { var el = $(b); if (el) el.hidden = true; });
        say(t('live_check') + ' ' + Object.keys(r.errors).map(function (k) { return errText(k, r.errors[k]); }).join(' '));
        return;
      }
      showErrors(null);
      var ft = state.unit === 'ft';
      var electric = r.input.heater === 'electric';
      var hasLog = r.input.log, hasCold = r.surfaceM2 > 0;

      if (electric) {
        $('kicker').textContent = t('kicker_electric');
        $('headline').textContent = t('headline_kw', fmt(r.kw.low, 1), fmt(r.kw.high, 1));
        $('sub').textContent = t('sub_electric_' + (hasLog && hasCold ? 'both' : hasLog ? 'log' : hasCold ? 'cold' : 'plain'),
          both(r.calcVolumeM3, r.calcVolumeCuFt));
      } else {
        $('kicker').textContent = t('kicker_wood');
        $('headline').textContent = t('headline_wood', ft ? cuft(r.calcVolumeCuFt) : vol(r.calcVolumeM3));
        $('sub').textContent = t('sub_wood', both(r.calcVolumeM3, r.calcVolumeCuFt));
      }

      var stats = [
        [t('stat_volume'), ft ? cuft(r.volumeCuFt) : vol(r.volumeM3), ft ? vol(r.volumeM3) : cuft(r.volumeCuFt)],
        [t('stat_surface'), ft ? t('sqft', fmt(r.surfaceSqFt, 1, true)) : t('m2', fmt(r.surfaceM2, 2, true)),
          hasCold ? t('stat_surface_adds', ft ? cuft(r.extraCuFt) : vol(r.extraM3)) : t('stat_surface_none')],
        [t('stat_log'), hasLog ? t('stat_log_yes') : t('stat_log_no'), hasLog ? t('stat_log_yes_sub') : t('stat_log_no_sub')],
        [t('stat_calc'), ft ? cuft(r.calcVolumeCuFt) : vol(r.calcVolumeM3), ft ? vol(r.calcVolumeM3) : cuft(r.calcVolumeCuFt)]
      ];
      $('stats').innerHTML = stats.map(function (s) {
        return '<div class="ssz-stat"><dt>' + esc(s[0]) + '</dt><dd>' + esc(s[1]) + '<small>' + esc(s[2]) + '</small></dd></div>';
      }).join('');
      $('stats').hidden = false;

      $('notes').innerHTML = r.notes.map(function (n) {
        var text = n.code === 'surface' ? t('note_surface', n.value) :
          n.code === 'log' ? t('note_log') :
            ft ? t('note_tall_ft', fmt(n.value, 0)) : t('note_tall_m', fmt(n.valueM3, 2));
        return '<li>' + esc(text) + '</li>';
      }).join('');
      $('notes').hidden = !r.notes.length;

      $('use').innerHTML = electric ?
        item(t('use_e1_strong', fmt(r.kw.high, 1)), t('use_e1')) +
        item(t('use_e2_strong', fmt(r.kw.low, 1)), t('use_e2')) +
        item(t('use_e3_strong'), t('use_e3')) +
        item(t('use_e4_strong'), t('use_e4')) +
        item(t('use_e5_strong'), t('use_e5')) :
        item(t('use_w1_strong'), t('use_w1')) +
        item(t('use_w2_strong'), t('use_w2')) +
        item(t('use_w3_strong'), t('use_w3'));
      $('usebox').hidden = false;

      if ($('rulesbox')) {
        var per = function (k) { return ft ? t('per_ft', fmt(k * H.CUFT_PER_M3 / H.SQFT_PER_M2, 2)) : t('per_m', fmt(k, 1)); };
        var shown = function (k) {
          var v = r.byRule[k];
          if (v == null) return t('rule_ask');
          var base = ft ? cuft(r.byRuleCuFt[k]) : vol(v);
          return electric ? t('rule_kw', base, fmt(v, 1)) : base;
        };
        var rows = [
          [t('rule_harvia'), hasLog ? t('rule_log_suffix', per(H.SURFACE_M3_PER_M2.harvia)) : per(H.SURFACE_M3_PER_M2.harvia), shown('harvia')],
          [t('rule_huum'), per(H.SURFACE_M3_PER_M2.huum), shown('huum')],
          [t('rule_huumna'), per(H.SURFACE_M3_PER_M2.huumNA), shown('huumNA')]
        ];
        $('rules').innerHTML = rows.map(function (row) {
          return '<tr><th scope="row">' + esc(row[0]) + '</th><td>' + esc(row[1]) + '</td><td>' + esc(row[2]) + '</td></tr>';
        }).join('');
        $('rulesnote').textContent = t(hasLog ? 'rulesnote_log' : hasCold ? 'rulesnote_cold' : 'rulesnote_none');
        $('rulesbox').hidden = false;
      }

      say(electric ?
        t('live_electric', fmt(r.kw.low, 1), fmt(r.kw.high, 1), fmt(r.calcVolumeM3, 1), fmt(r.calcVolumeCuFt, 0)) :
        t('live_wood', fmt(r.calcVolumeM3, 1), fmt(r.calcVolumeCuFt, 0)));
    }

    form.addEventListener('input', function (e) {
      if (e.target.type === 'radio' && (e.target.value === 'ft' || e.target.value === 'm')) {
        var next = e.target.value;
        read();
        state.unit = next;
        fill();
      } else {
        read();
      }
      render();
    });
    form.addEventListener('change', function (e) {
      // Older browsers fire only "change" for radios and checkboxes.
      if (e.target.type === 'radio' || e.target.type === 'checkbox') {
        if (e.target.type === 'radio' && (e.target.value === 'ft' || e.target.value === 'm') && state.unit !== e.target.value) {
          read();
          state.unit = e.target.value;
          fill();
        } else {
          read();
        }
        render();
      }
    });
    form.addEventListener('submit', function (e) { e.preventDefault(); });

    fill();
    render();
  }

  function start() {
    Array.prototype.forEach.call(document.querySelectorAll('.saunasizer'), init);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
