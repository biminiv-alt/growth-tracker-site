/* tgp-ho-v1 (Dec 14, 2026): Height Outlook math + chart, shared by /height-outlook/ and its report page.
   Percentile: CDC 2000 boys stature-for-age LMS at mid-year (age + 0.5). Every check on the site uses these same mid-year rows.
   Likely adult range: average of the mid-parental height (dad + mom + 13 cm) / 2 and the adult height at his
   current percentile (CDC adult mean 176.8 cm, SD about 7.2 cm). Range +/- 3 in, wider at puberty ages or without parents.
   Parent education only: an estimate, not a prediction or a diagnosis. */
(function (w) {
  // CDC 2000 statage.csv, boys, every half year from 8 to 20: [L, M, S]
  var CDC = [
    [0.4629, 127.8779, 0.0451], [0.4066, 130.7634, 0.0456], [0.4131, 133.5114, 0.0462], [0.4568, 136.122, 0.0468],
    [0.5026, 138.6188, 0.0476], [0.519, 141.0554, 0.0482], [0.4918, 143.5205, 0.0489], [0.4387, 146.1381, 0.0494],
    [0.4188, 149.0503, 0.0499], [0.5169, 152.3679, 0.0503], [0.7868, 156.087, 0.0503], [1.1956, 160.0212, 0.05],
    [1.6358, 163.8384, 0.049], [1.9929, 167.2085, 0.0476], [2.1955, 169.9399, 0.046], [2.2289, 172.0094, 0.0445],
    [2.1258, 173.5057, 0.0432], [1.9441, 174.5582, 0.0422], [1.7413, 175.2904, 0.0415], [1.5572, 175.8006, 0.041],
    [1.4105, 176.1599, 0.0407], [1.3044, 176.417, 0.0405], [1.2338, 176.6045, 0.0404], [1.1907, 176.7438, 0.0404],
    [1.1673, 176.8492, 0.0404]
  ];
  var ADULT_M = 176.8, ADULT_SD = 7.2;

  function lmsAt(age) {
    var a = (Math.max(8, Math.min(20, age)) - 8) * 2, lo = Math.floor(a), hi = Math.min(CDC.length - 1, lo + 1), f = a - lo;
    var A = CDC[lo], B = CDC[hi];
    return { L: A[0] + (B[0] - A[0]) * f, M: A[1] + (B[1] - A[1]) * f, S: A[2] + (B[2] - A[2]) * f };
  }
  function normCdf(z) {
    var t = 1 / (1 + 0.2316419 * Math.abs(z)), d = 0.3989422804 * Math.exp(-z * z / 2);
    var p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
    return z > 0 ? 1 - p : p;
  }
  function zFor(cm, age) { var q = lmsAt(age); return (Math.pow(cm / q.M, q.L) - 1) / (q.L * q.S); }
  function cmAtZ(z, age) { var q = lmsAt(age); return q.M * Math.pow(1 + q.L * q.S * z, 1 / q.L); }
  function zFromPct(p) { // inverse normal (Acklam), p in (0,1)
    var a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239],
      b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572],
      c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783],
      d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416], q, r;
    if (p < 0.02425) { q = Math.sqrt(-2 * Math.log(p)); return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
    if (p > 1 - 0.02425) { q = Math.sqrt(-2 * Math.log(1 - p)); return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
    q = p - 0.5; r = q * q;
    return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
  }
  function ftIn(cm) {
    var t = Math.round(cm / 2.54), ft = Math.floor(t / 12);
    return ft + "'" + (t - ft * 12) + '"';
  }

  function outlook(inp) { // {age, cm, momCm?, dadCm?}
    var ageMid = inp.age + 0.5, z = zFor(inp.cm, ageMid);
    var pct = Math.max(0.5, Math.min(99.5, normCdf(z) * 100));
    var proj = ADULT_M + z * ADULT_SD;
    var hasFam = !!(inp.momCm && inp.dadCm), mph = hasFam ? (inp.dadCm + inp.momCm + 13) / 2 : null;
    var center = hasFam ? (mph + proj) / 2 : proj;
    var puberty = inp.age >= 11 && inp.age <= 15;
    var half = (hasFam ? 3 : 4) * 2.54 + (puberty ? 0.5 * 2.54 : 0);
    var zMph = hasFam ? (mph - ADULT_M) / ADULT_SD : null, gap = hasFam ? z - zMph : null;
    var band = pct < 3 ? 'under3' : pct < 10 ? '3to9' : pct < 25 ? '10to24' : pct < 75 ? '25to74' : '75plus';
    var verdict;
    if (pct < 3) verdict = 'watch_low';
    else if (hasFam && gap < -1.5) verdict = 'watch_gap';
    else if (pct < 25) verdict = 'short_on_track';
    else verdict = 'on_track';
    return { age: inp.age, cm: inp.cm, z: z, pct: pct, proj: proj, mph: mph, hasFam: hasFam, center: center,
      low: center - half, high: center + half, gap: gap, band: band, verdict: verdict, puberty: puberty };
  }

  var VERDICT = {
    on_track: { label: 'He’s in the normal range', tone: 'good',
      text: function () { return 'If he looks small next to his friends, they may just have hit their growth spurt first.'; } },
    short_on_track: { label: 'Short today, but still in your family’s ballpark', tone: 'good',
      text: function (o) { return o.hasFam ? 'That’s common, and it usually means a normal adult height for your family. What would change that is falling off his line. You’ll only catch it if you’re measuring.' : 'He is on the shorter side for his age. Without both parents’ heights we can’t tell if that fits your family; the trend over the next 6 to 12 months will tell you more.'; } },
    watch_gap: { label: 'Shorter than your family predicts', tone: 'watch',
      text: function () { return 'His height today sits well below what your two heights point to. A late bloomer looks exactly like this. So does a boy who needs a closer look. Don’t guess which one he is. Measure him again in 3 months and put both numbers in front of his doctor.'; } },
    watch_low: { label: 'Book the visit', tone: 'watch',
      text: function () { return 'He’s in the shortest 3% of boys his age. Most short boys are healthy. But this is the line where doctors look closer, and you want that answer from a doctor, not from waiting. When the cause is a growth hormone problem, which is rare, the earlier it’s treated, the better his chance of a near-normal adult height.'; } }
  };

  // Growth chart SVG: CDC 3rd-97th percentile curves, ages 8-20, his point, and the likely adult range at 20.
  function chartSvg(o, opts) {
    opts = opts || {};
    var W = 640, H = 420, L = 54, R = 70, T = 18, B = 40;
    var xmin = 8, xmax = 20, ymin = 115, ymax = 200;
    function X(a) { return L + (a - xmin) / (xmax - xmin) * (W - L - R); }
    function Y(c) { return T + (ymax - c) / (ymax - ymin) * (H - T - B); }
    var lines = [3, 10, 25, 50, 75, 90, 97], s = [];
    s.push('<svg viewBox="0 0 ' + W + ' ' + H + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Growth chart with his height plotted" style="width:100%;height:auto;display:block;font-family:Inter,system-ui,sans-serif">');
    s.push('<rect x="0" y="0" width="' + W + '" height="' + H + '" fill="#fff"/>');
    for (var inch = 48; inch <= 78; inch += 2) {
      var cm = inch * 2.54, y = Y(cm);
      s.push('<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y.toFixed(1) + '" y2="' + y.toFixed(1) + '" stroke="#EEE9DF" stroke-width="1"/>');
      if (inch % 4 === 0) s.push('<text x="' + (L - 8) + '" y="' + (y + 4).toFixed(1) + '" font-size="11" fill="#6B777E" text-anchor="end">' + Math.floor(inch / 12) + "'" + (inch % 12) + '"</text>');
    }
    for (var a = 8; a <= 20; a++) {
      s.push('<line x1="' + X(a).toFixed(1) + '" x2="' + X(a).toFixed(1) + '" y1="' + T + '" y2="' + (H - B) + '" stroke="#EEE9DF" stroke-width="1"/>');
      s.push('<text x="' + X(a).toFixed(1) + '" y="' + (H - B + 16) + '" font-size="11" fill="#6B777E" text-anchor="middle">' + a + '</text>');
    }
    s.push('<text x="' + ((L + W - R) / 2) + '" y="' + (H - 6) + '" font-size="11" fill="#6B777E" text-anchor="middle">Age (years)</text>');
    lines.forEach(function (p) {
      var zz = zFromPct(p / 100), d = '';
      for (var a = 8; a <= 20.001; a += 0.25) d += (d ? 'L' : 'M') + X(a).toFixed(1) + ',' + Y(cmAtZ(zz, a)).toFixed(1);
      var main = p === 50;
      s.push('<path d="' + d + '" fill="none" stroke="' + (main ? '#4a5d55' : '#a5b0a0') + '" stroke-width="' + (main ? 1.8 : 1) + '"/>');
      s.push('<text x="' + (W - R + 6) + '" y="' + (Y(cmAtZ(zz, 20)) + 4).toFixed(1) + '" font-size="10.5" fill="#6B777E">' + p + (p === 3 ? 'rd' : 'th') + '</text>');
    });
    if (o) {
      var px = X(o.age + 0.5), py = Y(o.cm);
      if (o.low && o.high) {
        var bx = X(20) - 26;
        // dashed path follows the shape of the CDC curves, easing from his line today to the middle of his range
        var a0 = o.age + 0.5, a1 = 19.5, z1 = zFor(o.center, a1), dd = 'M' + px.toFixed(1) + ',' + py.toFixed(1);
        for (var g = a0 + 0.25; g < a1; g += 0.25) dd += 'L' + X(g).toFixed(1) + ',' + Y(cmAtZ(o.z + (z1 - o.z) * (g - a0) / (a1 - a0), g)).toFixed(1);
        s.push('<path d="' + dd + 'L' + (bx + 8).toFixed(1) + ',' + Y(o.center).toFixed(1) + '" fill="none" stroke="#8a6b3d" stroke-width="1.6" stroke-dasharray="5 4"/>');
        s.push('<rect x="' + bx.toFixed(1) + '" y="' + Y(o.high).toFixed(1) + '" width="16" height="' + (Y(o.low) - Y(o.high)).toFixed(1) + '" rx="4" fill="#b8935a" fill-opacity="0.45" stroke="#8a6b3d" stroke-width="1"/>');
        s.push('<text x="' + (bx + 16).toFixed(1) + '" y="' + (Y(o.low) + 15).toFixed(1) + '" font-size="11.5" font-weight="700" fill="#8a6b3d" stroke="#fff" stroke-width="3" paint-order="stroke" text-anchor="end">Likely adult range</text>');
      }
      s.push('<circle cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="6.5" fill="#b8935a" stroke="#fff" stroke-width="2"/>');
      if (opts.label !== false) s.push('<text x="' + (px + 10).toFixed(1) + '" y="' + (py + 20).toFixed(1) + '" font-size="12.5" font-weight="700" fill="#1a2e26" stroke="#fff" stroke-width="3" paint-order="stroke">Today: ' + ftIn(o.cm) + '</text>');
    }
    s.push('</svg>');
    return s.join('');
  }

  function ord(n) { var v = n % 100; if (v >= 11 && v <= 13) return n + 'th'; return n + (['th', 'st', 'nd', 'rd'][n % 10] || 'th'); }
  function save(inp) { try { localStorage.setItem('tgp_ho', JSON.stringify({ age: inp.age, cm: inp.cm, momCm: inp.momCm || null, dadCm: inp.dadCm || null, t: Date.now() })); } catch (e) {} }
  function load() { try { var v = JSON.parse(localStorage.getItem('tgp_ho') || 'null'); return v && v.age && v.cm ? v : null; } catch (e) { return null; } }
  function ev(name, p) { try { if (w.gtag) w.gtag('event', name, p || {}); } catch (e) {} }

  w.TGPHO = { outlook: outlook, verdict: VERDICT, chartSvg: chartSvg, ftIn: ftIn, ord: ord, save: save, load: load, ev: ev, cmAtZ: cmAtZ, zFromPct: zFromPct };
})(window);
