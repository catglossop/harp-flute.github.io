/*
 * Animated driving-score bar charts, rebuilt from
 * results/figures/v3/bc_vs_finetune_b2d_v3.pdf (Bench2Drive subset).
 * Uses the engine in figure_anim.js. Two variants:
 *   <div class="fig-anim fig-anim-chart" data-figure="results-bc"></div>    BC vs. HARP + FLUTE
 *   <div class="fig-anim fig-anim-chart" data-figure="results-auto"></div>  Auto. improv. vs. HARP + FLUTE
 *
 * Values and error bars were read off the PDF render; bar names come from the legend of
 * the matching F2D v3 figure (same colours). `delta` is the change vs. the
 * base policy (68.5); `bold` marks the values set in bold in the paper figure.
 */
(function () {
  'use strict';
  var F = window.FigureAnim;
  var text = F.text, g = F.g;

  var GROUPS = {
    bc: {
      title: 'BC',
      bars: [
        { name: 'ORION', v: 57.6, fill: '#d0ebf3', line: '#4f7a87' },
        { name: 'DriveMoE', v: 66.1, fill: '#98c8e6', line: '#2f5d78' },
        { name: 'SimLingo', v: 64.2, fill: '#6192c7', line: '#1d4a73' },
        { name: 'BLUE', v: 73.8, err: 3.0, fill: '#304f84', line: '#142a4f' },
        { name: 'SteerVLA', v: 62.9, err: 4.85, fill: '#dbe6f2', line: '#5a6a7e' },
      ],
    },
    auto: {
      title: 'Auto. Improv.',
      bars: [
        { name: 'YAY Robot', v: 62.9, err: 1.75, delta: -5.6, fill: '#c3c7e1', line: '#4d5170' },
        { name: 'Residual RL', v: 74.7, err: 8.3, delta: 6.2, fill: '#9577c4', line: '#3d2a6a' },
      ],
    },
    harp: {
      title: 'HARP + FLUTE',
      baseline: 68.5,
      bars: [
        { name: 'Base', v: 68.5, err: 9.5, fill: '#e3e0ef', line: '#5b5070' },
        { name: 'FLUTE (Ours)', ours: true, v: 72.0, err: 1.6, delta: 3.5, fill: '#d9a5d9', line: '#66296a' },
        { name: 'HARP (Ours)', ours: true, v: 71.0, err: 2.3, delta: 2.5, bold: true, fill: '#a77eab', line: '#2e1238' },
        { name: 'HARP + FLUTE (Ours)', ours: true, v: 74.4, err: 2.5, delta: 5.9, bold: true, fill: '#631563', line: '#2e0b2e' },
      ],
    },
  };

  // Layout (viewBox units).
  var Y0 = 520, PX = 4.75;                  // y of DS=0, pixels per DS point
  var X_AXIS = 96, STEP = 74, BAR_W = 54, GROUP_GAP = 46;
  var INK = '#333', MUTED = '#4a4f57', UP = '#1b7a45', DOWN = '#b3261e';
  function y(v) { return Y0 - v * PX; }

  function build(groupKeys, label) {
    return function () {
      var groups = groupKeys.map(function (k) { return GROUPS[k]; });
      var nBars = groups.reduce(function (n, gr) { return n + gr.bars.length; }, 0);
      var PLOT_R = X_AXIS + 30 + nBars * STEP + (groups.length - 1) * GROUP_GAP + 10;
      var LEG_X = PLOT_R + 24, W = LEG_X + 270;
      var legendRow = 0, LEG_Y0 = 92, LEG_DY = Math.min(40, 420 / nBars);
      var s = [];
      // Same scale for every chart: cap the rendered width in proportion to the viewBox.
      s.push('<svg class="ht-svg" style="max-width:' + Math.round(W * 0.78) + 'px" viewBox="0 0 ' + W + ' 560" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + label + '">');

      // axes, ticks, y title
      var axis = '<line x1="' + X_AXIS + '" y1="' + y(80) + '" x2="' + X_AXIS + '" y2="' + Y0 + '" stroke="#bdbdbd" stroke-width="2"/>' +
        '<line x1="' + (X_AXIS - 8) + '" y1="' + Y0 + '" x2="' + (PLOT_R - 6) + '" y2="' + Y0 + '" stroke="#bdbdbd" stroke-width="2"/>';
      [0, 20, 40, 60, 80].forEach(function (v) {
        axis += '<line x1="' + (X_AXIS - 8) + '" y1="' + y(v) + '" x2="' + X_AXIS + '" y2="' + y(v) + '" stroke="#bdbdbd" stroke-width="2"/>' +
          text(X_AXIS - 14, y(v) + 8, 22, String(v), { anchor: 'end', weight: 700, fill: INK });
      });
      axis += '<text transform="translate(30 ' + y(40) + ') rotate(-90)" font-size="22" font-weight="700" fill="' + INK +
        '" text-anchor="middle">Driving score (DS) ↑</text>';
      s.push(g(0.1, axis, 'ht-fade'));

      var x = X_AXIS + 30, t = 0.4;
      groups.forEach(function (gr, gi) {
        var gx0 = x, gx1 = x + gr.bars.length * STEP;
        if (gi > 0) {
          var dx = gx0 - GROUP_GAP / 2 - 6;
          s.push(g(t, '<line x1="' + dx + '" y1="' + y(86) + '" x2="' + dx + '" y2="' + Y0 + '" stroke="#d0d0d0" stroke-width="2"/>', 'ht-fade'));
        }
        s.push(g(t, text((gx0 + gx1) / 2 - 10, 46, 27, gr.title, { weight: 700, fill: INK }), 'ht-rise'));
        t += 0.25;
        var barTimes = [];
        gr.bars.forEach(function (bar, bi) {
          var cx = x + STEP / 2 - 10, bx = cx - BAR_W / 2;
          var top = bar.v + (bar.err || 0);
          barTimes.push(t);
          // the bar grows from the axis
          s.push(g(t, '<rect class="ht-bar" x="' + bx + '" y="' + y(bar.v) + '" width="' + BAR_W + '" height="' + (bar.v * PX) +
            '" fill="' + bar.fill + '" stroke="' + bar.line + '" stroke-width="4"/>', ''));
          // error bar + value once it has grown
          var info = '';
          if (bar.err) {
            info += '<g stroke="#4a4f57" stroke-width="2.2">' +
              '<line x1="' + cx + '" y1="' + y(bar.v + bar.err) + '" x2="' + cx + '" y2="' + y(bar.v - bar.err) + '"/>' +
              '<line x1="' + (cx - 7) + '" y1="' + y(bar.v + bar.err) + '" x2="' + (cx + 7) + '" y2="' + y(bar.v + bar.err) + '"/>' +
              '<line x1="' + (cx - 7) + '" y1="' + y(bar.v - bar.err) + '" x2="' + (cx + 7) + '" y2="' + y(bar.v - bar.err) + '"/></g>';
          }
          info += text(cx, y(top) - 12, 21, bar.v.toFixed(1), { weight: bar.bold ? 700 : 400, fill: bar.bold ? INK : MUTED });
          s.push(g(t + 0.6, info, 'ht-fade'));
          if (bar.delta) {
            var up = bar.delta > 0;
            s.push(g(t + 0.9, text(cx, y(top) - 40, 21, (up ? '▲+' : '▼') + bar.delta.toFixed(1).replace('-', '−'),
              { weight: 700, fill: up ? UP : DOWN }), 'ht-pop'));
          }
          // legend entry, revealed with its bar
          var ly = LEG_Y0 + legendRow * LEG_DY;
          s.push(g(t, '<rect x="' + LEG_X + '" y="' + (ly - 15) + '" width="26" height="26" fill="' + bar.fill + '" stroke="' + bar.line +
            '" stroke-width="4"/>' + text(LEG_X + 40, ly + 8, 22, bar.name, { anchor: 'start', weight: bar.ours ? 700 : 400, fill: INK }), 'ht-slide'));
          legendRow++;
          x += STEP;
          t += 0.16;
        });
        if (gr.baseline) {
          var lx0 = gx0 + STEP / 2 - 10 + BAR_W / 2, lx1 = gx1 - 6;
          s.push(g(barTimes[0] + 0.7, '<line x1="' + lx0 + '" y1="' + y(gr.baseline) + '" x2="' + lx1 +
            '" y2="' + y(gr.baseline) + '" stroke="#4a4f57" stroke-width="2" stroke-dasharray="5 5"/>', 'ht-fade'));
        }
        x += GROUP_GAP;
        t += 0.35;
      });

      s.push('</svg>');
      build.lastEnd = t + 1.2;
      return s.join('');
    };
  }

  // Run each build once up front to learn its timeline length.
  function define(name, keys, label) {
    var b = build(keys, label);
    b();
    var end = build.lastEnd;
    F.define(name, { end: end, build: b });
  }

  define('results-bc', ['bc', 'harp'],
    'Bar chart of driving score on the Bench2Drive subset. Behavior cloning baselines: ORION 57.6, DriveMoE 66.1, SimLingo 64.2, BLUE 73.8, SteerVLA 62.9. ' +
    'HARP + FLUTE: base policy 68.5, FLUTE 72.0 (+3.5), HARP 71.0 (+2.5), HARP + FLUTE 74.4 (+5.9).');
  define('results-auto', ['auto', 'harp'],
    'Bar chart of driving score on the Bench2Drive subset. Autonomous improvement baselines: YAY Robot 62.9 (−5.6), Residual RL 74.7 (+6.2). ' +
    'HARP + FLUTE: base policy 68.5, FLUTE 72.0 (+3.5), HARP 71.0 (+2.5), HARP + FLUTE 74.4 (+5.9).');
})();
