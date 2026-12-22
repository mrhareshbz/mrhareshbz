/* Small pictures for the key words. path.js puts each one beside its word on the lesson page.
   To add a word: add one line to P, named exactly as the word is written on the page. */
(function () {
  'use strict';
  var B = '#3E6E8E', O = '#B4581A', G = '#5B7B4F', K = '#3A3937', S = '#EFE4D2', T = '#D8B898', R = '#B23A2A';
  function l(x1, y1, x2, y2, c, w, d) { return '<path d="M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2 + '" stroke="' + (c || B) + '" stroke-width="' + (w || 3) + '"' + (d ? ' stroke-dasharray="' + d + '"' : '') + '/>'; }
  function p(d, c, w) { return '<path d="' + d + '" stroke="' + (c || B) + '" stroke-width="' + (w || 3) + '"/>'; }
  function dot(x, y, c, r) { return '<circle cx="' + x + '" cy="' + y + '" r="' + (r || 4.5) + '" fill="' + (c || O) + '"/>'; }
  function t(x, y, s, z, c, a) { return '<text x="' + x + '" y="' + y + '" font-size="' + (z || 14) + '" fill="' + (c || K) + '" text-anchor="' + (a || 'middle') + '">' + s + '</text>'; }
  function halo(x, y, s, z, c) { return t(x, y, s, z, c).replace('<text ', '<text style="stroke:#FFFDF8;stroke-width:3.5px;paint-order:stroke" '); }
  function box(x, y, w, h, f, s) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="6" fill="' + (f || '#fff') + '" stroke="' + (s || T) + '" stroke-width="2"/>'; }
  function arr(x1, y1, x2, y2, c, w) {
    var a = Math.atan2(y2 - y1, x2 - x1), h = 7, f = function (k) { return (x2 - h * Math.cos(a + k)).toFixed(1) + ' ' + (y2 - h * Math.sin(a + k)).toFixed(1); };
    return p('M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2 + 'M' + f(.5) + 'L' + x2 + ' ' + y2 + 'L' + f(-.5), c || K, w || 2.4);
  }
  var AX = l(14, 6, 14, 62, K, 2) + l(14, 62, 92, 62, K, 2), QD = l(48, 5, 48, 67, K, 1.6) + l(8, 36, 88, 36, K, 1.6);
  function map(one) {
    var o = function (x) { return '<ellipse cx="' + x + '" cy="36" rx="14" ry="31" fill="' + S + '" stroke="' + T + '" stroke-width="2"/>'; };
    return o(20) + o(76) + [18, 36, 54].map(function (y) { return dot(20, y, B, 4) + dot(76, y, O, 4) + arr(27, y, 68, y, K, 2); }).join('');
  }
  var linear = AX + l(16, 54, 86, 12), nonlin = AX + p('M16 58C50 56 72 40 84 8');
  var step = AX + l(16, 56, 88, 13) + p('M34 45H60V30', O, 2.6);
  var start = AX + l(14, 46, 88, 12) + dot(14, 46, O, 6);
  var cross = QD + l(16, 60, 78, 12) + l(16, 10, 78, 62, O);
  var par = QD + l(12, 50, 62, 8) + l(34, 64, 84, 22, O);
  var P = {
    'Relation': t(48, 20, '(1, 4)', 15, B) + t(48, 42, '(2, 5)', 15, B) + t(48, 64, '(3, 6)', 15, B),
    'Input': t(14, 42, '3', 20, B) + arr(24, 36, 46, 36, B) + box(50, 14, 38, 44, S),
    'Output': box(8, 14, 38, 44, S) + arr(50, 36, 72, 36, O) + t(83, 42, '9', 20, O),
    'Input / Output': t(9, 42, '3', 18, B) + arr(16, 36, 29, 36, B) + box(32, 18, 32, 36, S) + arr(67, 36, 80, 36, O) + t(88, 42, '9', 18, O),
    'Function': map(),
    'Mapping diagram': map(),
    'Function table': box(18, 6, 60, 60) + '<path d="M19 21V13a6 6 0 0 1 6-6h46a6 6 0 0 1 6 6v8z" fill="' + B + '"/>' + l(48, 7, 48, 65, T, 2) + l(18, 43, 78, 43, T, 2) + t(33, 18.500, 'x', 12, '#fff') + t(63, 18.500, 'y', 12, '#fff') + t(33, 37, '1', 14) + t(63, 37, '5', 14, O) + t(33, 60, '2', 14) + t(63, 60, '7', 14, O),
    'Function rule': box(6, 20, 84, 32, S) + t(48, 42, 'y = 2x + 3', 15, B),
    'Ordered pair': t(48, 38, '(<tspan fill="' + B + '">1</tspan>, <tspan fill="' + O + '">5</tspan>)', 25) + t(35, 61, 'x', 15, B) + t(59, 61, 'y', 15, O),
    'Linear function': linear,
    'Rate of change (m)': step + t(47, 58, '1', 13, O) + t(70, 43, 'm', 14, O),
    'Rate of change': step + t(47, 58, '1', 13, O) + t(71, 43, '+3', 13, O),
    'Slope': step + t(47, 58, 'x', 14, O) + t(69, 42, 'y', 14, O),
    'Slope (m)': step + t(47, 58, '1', 13, O) + t(70, 43, 'm', 14, O),
    'Initial value (b)': start + t(54, 55, 'start: b', 13, O),
    'y-intercept': QD + l(14, 60, 82, 9) + dot(48, 34.500, O, 6) + t(69, 54, '(0, b)', 13, O),
    'y-intercept (b)': QD + l(14, 50, 82, 4) + dot(48, 27, O, 6) + t(58, 48, 'b', 16, O),
    'Slope-intercept form': t(48, 32, 'y = <tspan fill="' + O + '">m</tspan>x + <tspan fill="' + G + '">b</tspan>', 17, B) + t(28, 58, 'slope', 12, O) + t(72, 58, 'start', 12, G),
    'Compare': '<rect x="14" y="30" width="20" height="34" rx="4" fill="' + B + '"/><rect x="62" y="10" width="20" height="54" rx="4" fill="' + O + '"/>' + p('M54 24L42 32L54 40', K, 3),
    'Representation': box(8, 5, 37, 28) + l(26.500, 6, 26.500, 32, T, 2) + l(9, 19, 44, 19, T, 2) + box(51, 5, 37, 28) + l(57, 28, 82, 10, B, 2.6) + box(8, 39, 37, 28) + t(26.500, 57, 'y = 2x', 10.5, B) + box(51, 39, 37, 28) + l(57, 48, 82, 48, K, 2.2) + l(57, 57, 74, 57, K, 2.2),
    'Nonlinear function': nonlin,
    'Constant': [0, 1, 2].map(function (i) { return p('M' + (10 + i * 26) + ' ' + (62 - i * 16) + 'h26v-16', B, 3) + t(23 + i * 26, 56 - i * 16, '+2', 11, O); }).join(''),
    'Curve': p('M16 10C30 82 66 82 80 10', B, 3.6),
    'Qualitative graph': l(20, 4, 20, 56, K, 2) + l(20, 56, 92, 56, K, 2) + p('M21 55L44 28H64L88 9') + t(56, 69, 'Time', 11) + '<g transform="rotate(-90 12 31)">' + t(12, 35, 'Distance', 11) + '</g>',
    'Increase': arr(14, 60, 82, 12, G, 5),
    'Decrease': arr(14, 12, 82, 60, R, 5),
    'Constant rate': linear,
    'Varied rate': nonlin,
    'System of equations': l(9, 10, 9, 62, '#A55F34', 3.6) + t(18, 30, 'y = x + 1', 15, B, 'start') + t(18, 56, 'y = −x + 3', 15, O, 'start'),
    'Solution': l(12, 62, 80, 10) + l(12, 10, 80, 62, O) + dot(46, 36, G, 6.5) + t(76, 41, '(x, y)', 14, G),
    'Point of intersection': cross + dot(46, 36, G, 5) + '<circle cx="46" cy="36" r="11" stroke="' + G + '" stroke-width="2.6"/>',
    'Parallel lines': par,
    'No solution': par + p('M72 48l12 12m0-12l-12 12', R, 3.4),
    'One solution': cross + dot(46, 36, G, 6) + halo(74, 43, '1', 21, G),
    'Infinitely many solutions': QD + l(12, 62, 78, 10, O, 7) + l(12, 62, 78, 10, B, 3) + t(74, 60, '∞', 26, G),
    'Substitution': box(8, 6, 28, 26, '#fff', B) + t(22, 25, 'y', 17, B) + p('M42 19H70V34', K, 2.4) + arr(70, 30, 70, 39, K) + box(48, 42, 44, 26, '#fff', O) + t(70, 60, '2x + 1', 13, O),
    'Expression': t(48, 43, '3x + 8', 21, B),
    'Solve for a variable': t(48, 22, 'x + y = 5', 15, K) + arr(48, 28, 48, 44) + t(48, 64, 'y = 5 − x', 15, B),
    'Distributive Property': t(48, 48, '<tspan fill="' + O + '">4</tspan>(3x + 8)', 18, B) + p('M16 31C20 16 34 16 37 27M16 31C24 4 62 4 69 27', O, 2.2),
    'Like terms': box(6, 8, 38, 26, '#E4EDF3', B) + t(25, 26, '8x', 15, B) + box(52, 8, 38, 26, '#E4EDF3', B) + t(71, 26, '12x', 15, B) + arr(25, 38, 42, 51, K, 2) + arr(71, 38, 54, 51, K, 2) + t(48, 67, '20x', 16, G)
  };
  window.HBZWords = { get: function (w) { return P[w] ? '<svg viewBox="0 0 96 72" fill="none" stroke-linecap="round" stroke-linejoin="round" font-family="\'Josefin Sans\',sans-serif" font-weight="700" aria-hidden="true">' + P[w].replace(/<text /g, '<text stroke="none" ') + '</svg>' : ''; } };
})();
