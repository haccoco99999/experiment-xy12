/* Lab.homeArt – the eight illustrations on the home page cards, drawn as layered SVG (no image files, sharp at any size).
   Each picture is 200 x 150. Moving parts carry an "a-…" class; the motion itself lives in css/app.css
   (idle loop, livelier when the card is hovered, still when the user asks for reduced motion).
   Gradient ids start with the experiment id, so the eight pictures never share an id on the same page. */
(function (Lab) {
  'use strict';

  /* shared bits */
  function shadow(cx, cy, rx) { return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + (rx * 0.16) + '" fill="#4a3a26" opacity=".18"/>'; }
  function sun(id, x, y) {
    return '<g class="a-glow" style="transform-origin:' + x + 'px ' + y + 'px">' +
      '<circle cx="' + x + '" cy="' + y + '" r="34" fill="url(#' + id + 'sun)"/>' +
      '<g class="a-spin" style="transform-origin:' + x + 'px ' + y + 'px" stroke="#ffe39a" stroke-width="3" stroke-linecap="round" opacity=".75">' +
      [0, 45, 90, 135, 180, 225, 270, 315].map(function (a) {
        var r = a * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
        return '<line x1="' + (x + c * 19).toFixed(1) + '" y1="' + (y + s * 19).toFixed(1) + '" x2="' + (x + c * 27).toFixed(1) + '" y2="' + (y + s * 27).toFixed(1) + '"/>';
      }).join('') + '</g>' +
      '<circle cx="' + x + '" cy="' + y + '" r="13" fill="#ffe47a"/><circle cx="' + (x - 4) + '" cy="' + (y - 4) + '" r="5" fill="#fff6c8"/></g>';
  }
  function sunDef(id) {
    return '<radialGradient id="' + id + 'sun"><stop offset="0" stop-color="#fff3b8" stop-opacity=".95"/><stop offset=".45" stop-color="#ffe7a0" stop-opacity=".45"/><stop offset="1" stop-color="#ffe7a0" stop-opacity="0"/></radialGradient>';
  }
  function drop(x, y, s, cls, delay) {
    return '<g class="' + (cls || '') + '" style="transform-origin:' + x + 'px ' + y + 'px;animation-delay:' + (delay || 0) + 's">' +
      '<path d="M' + x + ' ' + (y - 9 * s) + ' C' + (x + 6 * s) + ' ' + (y - 2 * s) + ' ' + (x + 6 * s) + ' ' + (y + 5 * s) + ' ' + x + ' ' + (y + 5 * s) +
      ' C' + (x - 6 * s) + ' ' + (y + 5 * s) + ' ' + (x - 6 * s) + ' ' + (y - 2 * s) + ' ' + x + ' ' + (y - 9 * s) + 'Z" fill="#7cc8f2" stroke="#4f9fd0" stroke-width=".8"/>' +
      '<ellipse cx="' + (x - 1.8 * s) + '" cy="' + (y - 0.5 * s) + '" rx="' + (1.3 * s) + '" ry="' + (2.4 * s) + '" fill="#fff" opacity=".8"/></g>';
  }
  function leaf(id, x, y, len, w, rot, light) {
    return '<g transform="translate(' + x + ' ' + y + ') rotate(' + rot + ')">' +
      '<path d="M0 0 C' + (w * 0.9) + ' ' + (-len * 0.15) + ' ' + w + ' ' + (-len * 0.7) + ' 0 ' + (-len) + ' C' + (-w) + ' ' + (-len * 0.7) + ' ' + (-w * 0.9) + ' ' + (-len * 0.15) + ' 0 0Z" fill="url(#' + id + (light ? 'leafL' : 'leaf') + ')" stroke="#3c7a2c" stroke-width=".8"/>' +
      '<path d="M0 -2 L0 ' + (-len * 0.9) + '" stroke="#e8f6cf" stroke-width="1.1" opacity=".75"/>' +
      '<path d="M0 ' + (-len * 0.35) + ' L' + (w * 0.45) + ' ' + (-len * 0.55) + ' M0 ' + (-len * 0.35) + ' L' + (-w * 0.45) + ' ' + (-len * 0.55) + ' M0 ' + (-len * 0.6) + ' L' + (w * 0.35) + ' ' + (-len * 0.78) + ' M0 ' + (-len * 0.6) + ' L' + (-w * 0.35) + ' ' + (-len * 0.78) + '" stroke="#e8f6cf" stroke-width=".7" opacity=".55"/></g>';
  }
  function leafDefs(id) {
    return '<linearGradient id="' + id + 'leaf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8fd162"/><stop offset=".6" stop-color="#4fa83c"/><stop offset="1" stop-color="#2f7a2a"/></linearGradient>' +
      '<linearGradient id="' + id + 'leafL" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b6e27e"/><stop offset=".6" stop-color="#72bf4b"/><stop offset="1" stop-color="#46923a"/></linearGradient>';
  }
  function soilDefs(id) {
    return '<linearGradient id="' + id + 'soil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a5236"/><stop offset=".5" stop-color="#5a3a25"/><stop offset="1" stop-color="#3b2516"/></linearGradient>';
  }
  function crumbs(seed, x0, x1, y0, y1, n) {
    var s = seed, out = '';
    function r() { s = (s * 9301 + 49297) % 233280; return s / 233280; }
    for (var i = 0; i < n; i++) {
      var c = ['#2b1a0e', '#8a6644', '#a98962', '#3e2717'][(r() * 4) | 0];
      out += '<circle cx="' + (x0 + r() * (x1 - x0)).toFixed(1) + '" cy="' + (y0 + r() * (y1 - y0)).toFixed(1) + '" r="' + (0.6 + r() * 1.4).toFixed(1) + '" fill="' + c + '" opacity=".8"/>';
    }
    return out;
  }
  function svg(defs, body) {
    return '<svg class="art-svg" viewBox="0 0 200 150" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><defs>' + defs + '</defs>' + body + '</svg>';
  }

  var A = {};

  /* 1. mung bean seedling coming out of the soil, dew drops, morning sun */
  A.exp1 = svg(sunDef('e1') + leafDefs('e1') + soilDefs('e1') +
    '<linearGradient id="e1coty" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f1e7a0"/><stop offset="1" stop-color="#b9c25a"/></linearGradient>' +
    '<linearGradient id="e1stem" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9fd36d"/><stop offset="1" stop-color="#5b9d3d"/></linearGradient>',
    sun('e1', 52, 34) + shadow(100, 136, 70) +
    '<path d="M28 128 C40 104 70 100 100 102 C132 100 160 104 172 128 Z" fill="url(#e1soil)"/>' +
    '<path d="M36 116 C60 106 140 106 164 116" fill="none" stroke="#9b7552" stroke-width="2" opacity=".5"/>' + crumbs(7, 36, 164, 108, 128, 40) +
    '<g class="a-sway" style="transform-origin:100px 106px">' +
      '<path d="M100 107 C98 90 104 76 101 58" fill="none" stroke="url(#e1stem)" stroke-width="6" stroke-linecap="round"/>' +
      '<path d="M101 60 C96 56 92 58 90 63" fill="none" stroke="#6fae48" stroke-width="3" stroke-linecap="round"/>' +
      '<ellipse cx="88" cy="82" rx="11" ry="7" transform="rotate(-25 88 82)" fill="url(#e1coty)" stroke="#9aa046" stroke-width=".8"/>' +
      '<ellipse cx="113" cy="80" rx="11" ry="7" transform="rotate(25 113 80)" fill="url(#e1coty)" stroke="#9aa046" stroke-width=".8"/>' +
      '<g class="a-leafL" style="transform-origin:100px 60px">' + leaf('e1', 100, 60, 34, 15, -58, false) + '</g>' +
      '<g class="a-leafR" style="transform-origin:102px 58px">' + leaf('e1', 102, 58, 36, 16, 52, true) + '</g>' +
    '</g>' +
    drop(130, 52, 1.1, 'a-drip', 0) + drop(66, 70, 0.8, 'a-drip', 1.2) + drop(146, 92, 0.7, 'a-drip', 2.1));

  /* 2. healthy potted plant breathing: oxygen and water vapour drifting up */
  A.exp2 = svg(leafDefs('e2') + soilDefs('e2') +
    '<linearGradient id="e2pot" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b9572f"/><stop offset=".35" stop-color="#e48a58"/><stop offset="1" stop-color="#a24826"/></linearGradient>' +
    '<linearGradient id="e2rim" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#c8653a"/><stop offset=".4" stop-color="#f0a073"/><stop offset="1" stop-color="#b3552e"/></linearGradient>',
    shadow(100, 138, 46) +
    '<g class="a-sway" style="transform-origin:100px 100px">' +
      '<path d="M100 100 C99 80 101 64 100 46" stroke="#4f8f34" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      leaf('e2', 99, 92, 34, 13, -70, false) + leaf('e2', 101, 88, 34, 13, 68, true) + leaf('e2', 100, 74, 32, 13, -42, true) +
      leaf('e2', 100, 70, 32, 13, 40, false) + leaf('e2', 100, 56, 28, 12, -16, false) + leaf('e2', 100, 54, 28, 12, 18, true) +
    '</g>' +
    '<path d="M70 104 L130 104 L122 136 L78 136 Z" fill="url(#e2pot)"/>' +
    '<rect x="64" y="96" width="72" height="12" rx="3" fill="url(#e2rim)"/>' +
    '<ellipse cx="100" cy="97" rx="33" ry="3.5" fill="url(#e2soil)"/>' +
    '<path d="M80 112 C84 124 86 130 86 134" stroke="#fff" stroke-width="2.5" opacity=".18" fill="none"/>' +
    '<g font-family="Quicksand, Segoe UI, sans-serif" font-weight="800">' +
      '<g class="a-rise" style="animation-delay:0s"><circle cx="146" cy="58" r="9" fill="#e9f6ff" stroke="#8cc3e8"/><text x="146" y="61.5" font-size="8.5" text-anchor="middle" fill="#3f86c0">O₂</text></g>' +
      '<g class="a-rise" style="animation-delay:1.4s"><circle cx="158" cy="78" r="6.5" fill="#e9f6ff" stroke="#8cc3e8"/></g>' +
      '<g class="a-rise" style="animation-delay:2.6s"><circle cx="50" cy="70" r="8.5" fill="#f2f2ec" stroke="#b9b6a8"/><text x="50" y="73" font-size="7" text-anchor="middle" fill="#7a7566">CO₂</text></g>' +
    '</g>' +
    '<path class="a-vapor" d="M130 40 C136 34 128 28 134 22" stroke="#9fd2f0" stroke-width="2.5" fill="none" stroke-linecap="round"/>' +
    '<path class="a-vapor" style="animation-delay:1.1s" d="M70 44 C64 38 72 32 66 26" stroke="#9fd2f0" stroke-width="2.5" fill="none" stroke-linecap="round"/>' +
    drop(40, 104, 0.9, 'a-drip', 0.6));

  /* 3. fluffy chick standing in the grass, with sun and a water drop */
  A.exp3 = svg(sunDef('e3') +
    '<radialGradient id="e3body" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#fff6b8"/><stop offset=".55" stop-color="#ffd84a"/><stop offset="1" stop-color="#e9a91c"/></radialGradient>' +
    '<radialGradient id="e3head" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="#fff7c4"/><stop offset=".6" stop-color="#ffda52"/><stop offset="1" stop-color="#eaa920"/></radialGradient>' +
    '<linearGradient id="e3grass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a8d86a"/><stop offset="1" stop-color="#5f9f3c"/></linearGradient>',
    sun('e3', 46, 32) +
    '<ellipse cx="100" cy="128" rx="74" ry="14" fill="url(#e3grass)"/>' + shadow(102, 128, 34) +
    '<g class="a-hop" style="transform-origin:100px 128px">' +
      '<g stroke="#e08a1e" stroke-width="3" stroke-linecap="round" fill="none"><path d="M92 112 L90 126 M90 126 L84 129 M90 126 L93 130"/><path d="M110 112 L111 126 M111 126 L105 129 M111 126 L116 129"/></g>' +
      '<ellipse cx="102" cy="95" rx="32" ry="26" fill="url(#e3body)"/>' +
      '<path d="M78 92 C70 88 72 82 76 84 C74 78 80 78 82 82" fill="#ffd84a"/>' +
      '<g class="a-wing" style="transform-origin:110px 88px"><path d="M108 86 C124 82 134 94 126 106 C118 110 110 102 108 86Z" fill="#f3bf2e" stroke="#e0a21e" stroke-width=".8"/></g>' +
      '<circle cx="86" cy="64" r="21" fill="url(#e3head)"/>' +
      '<path d="M82 44 C80 36 86 36 86 43 C88 36 94 38 90 45" fill="#ffd84a"/>' +
      '<g class="a-blink" style="transform-origin:79px 61px"><circle cx="79" cy="61" r="4.2" fill="#2a2116"/><circle cx="77.6" cy="59.6" r="1.4" fill="#fff"/></g>' +
      '<path d="M64 66 L56 69 L64 72 Z" fill="#f08b1d" stroke="#d26f12" stroke-width=".8"/>' +
      '<ellipse cx="74" cy="71" rx="4" ry="2.4" fill="#ffab7a" opacity=".55"/>' +
    '</g>' +
    '<g fill="#6fae45">' + [32, 44, 150, 162, 172].map(function (x, i) { return '<path class="a-blade" style="transform-origin:' + x + 'px 128px;animation-delay:' + (i * 0.3) + 's" d="M' + x + ' 128 C' + (x - 2) + ' 118 ' + (x + 1) + ' 112 ' + (x + 3) + ' 106 C' + (x + 3) + ' 114 ' + (x + 4) + ' 120 ' + (x + 5) + ' 128Z"/>'; }).join('') + '</g>' +
    '<g fill="#d8b25a">' + crumbs(11, 120, 150, 124, 132, 8).replace(/fill="[^"]+"/g, 'fill="#d9b45c"') + '</g>' +
    drop(150, 60, 1.1, 'a-drip', 0.4) + drop(164, 74, 0.8, 'a-drip', 1.6));

  /* 4. white lab mouse with pink ears and whiskers, by a water bowl and a piece of food */
  A.exp4 = svg(
    '<radialGradient id="e4fur" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".65" stop-color="#eef0f2"/><stop offset="1" stop-color="#c9ccd4"/></radialGradient>' +
    '<radialGradient id="e4ear" cx=".5" cy=".5" r=".6"><stop offset="0" stop-color="#ffc2cf"/><stop offset="1" stop-color="#f08aa2"/></radialGradient>' +
    '<linearGradient id="e4bowl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dfe7ee"/><stop offset="1" stop-color="#9aa8b6"/></linearGradient>' +
    '<linearGradient id="e4food" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe08a"/><stop offset="1" stop-color="#e0a83a"/></linearGradient>',
    shadow(92, 132, 56) +
    '<path class="a-tail" style="transform-origin:128px 118px" d="M128 118 C150 124 168 116 170 102 C172 92 164 88 160 94" fill="none" stroke="#f3a9b8" stroke-width="3.2" stroke-linecap="round"/>' +
    '<g class="a-breathe" style="transform-origin:100px 128px">' +
      '<ellipse cx="102" cy="106" rx="34" ry="24" fill="url(#e4fur)"/>' +
      '<ellipse cx="80" cy="126" rx="6" ry="3" fill="#f3a9b8"/><ellipse cx="116" cy="127" rx="6" ry="3" fill="#f3a9b8"/>' +
      '<g class="a-ear" style="transform-origin:72px 76px"><ellipse cx="66" cy="66" rx="13" ry="14" fill="#e6e8ec"/><ellipse cx="66" cy="67" rx="9" ry="10" fill="url(#e4ear)"/></g>' +
      '<circle cx="62" cy="92" r="21" fill="url(#e4fur)"/>' +
      '<g class="a-ear" style="transform-origin:82px 74px;animation-delay:.4s"><ellipse cx="86" cy="66" rx="12" ry="13" fill="#f0f1f3"/><ellipse cx="86" cy="67" rx="8.5" ry="9.5" fill="url(#e4ear)"/></g>' +
      '<g class="a-blink" style="transform-origin:58px 88px"><circle cx="58" cy="88" r="3.8" fill="#3a1f26"/><circle cx="56.8" cy="86.8" r="1.3" fill="#fff"/></g>' +
      '<circle cx="42" cy="98" r="3.6" fill="#f58fa6"/><circle cx="41" cy="97" r="1" fill="#fff" opacity=".8"/>' +
      '<g class="a-whisk" style="transform-origin:44px 99px" stroke="#9aa0aa" stroke-width=".8" stroke-linecap="round"><path d="M44 99 L24 92 M44 100 L22 100 M44 101 L25 108"/><path d="M46 99 L60 95 M46 101 L61 103" opacity=".6"/></g>' +
    '</g>' +
    '<ellipse cx="156" cy="128" rx="22" ry="6" fill="#7f8c99"/><path d="M134 120 L178 120 L172 130 L140 130 Z" fill="url(#e4bowl)"/><ellipse cx="156" cy="120" rx="22" ry="5" fill="#bfe3f6"/><ellipse class="a-ripple" style="transform-origin:156px 120px" cx="156" cy="120" rx="9" ry="2" fill="none" stroke="#fff" stroke-width="1" opacity=".8"/>' +
    '<path d="M18 132 L40 126 L44 134 L22 138 Z" fill="url(#e4food)" stroke="#c88f2a" stroke-width=".8"/><circle cx="30" cy="131" r="1.6" fill="#c88f2a" opacity=".6"/>' +
    '<g class="a-rise" style="animation-delay:.5s"><circle cx="34" cy="56" r="5" fill="#e9f6ff" stroke="#8cc3e8"/></g>' +
    '<g class="a-rise" style="animation-delay:1.8s"><circle cx="26" cy="72" r="3.5" fill="#e9f6ff" stroke="#8cc3e8"/></g>');

  /* 5. tomato branch: yellow flowers and a shiny red tomato */
  function flower(x, y, r, d) {
    var p = '';
    for (var i = 0; i < 6; i++) { var a = i * 60; p += '<path d="M0 0 C' + (r * 0.3) + ' ' + (-r * 0.35) + ' ' + (r * 0.18) + ' ' + (-r * 0.9) + ' 0 ' + (-r) + ' C' + (-r * 0.18) + ' ' + (-r * 0.9) + ' ' + (-r * 0.3) + ' ' + (-r * 0.35) + ' 0 0Z" transform="rotate(' + a + ')" fill="url(#e5pet)" stroke="#e2b320" stroke-width=".6"/>'; }
    return '<g class="a-bloom" style="transform-origin:' + x + 'px ' + y + 'px;animation-delay:' + d + 's"><g transform="translate(' + x + ' ' + y + ')">' + p +
      '<path d="M0 -4 L2 6 L-2 6 Z" fill="#f6c21c"/><circle r="3.2" fill="#e9a516"/></g></g>';
  }
  A.exp5 = svg(leafDefs('e5') +
    '<radialGradient id="e5tom" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#ff8f73"/><stop offset=".5" stop-color="#e8402c"/><stop offset="1" stop-color="#a8231a"/></radialGradient>' +
    '<linearGradient id="e5pet" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffd23d"/><stop offset="1" stop-color="#fff29a"/></linearGradient>',
    shadow(118, 138, 40) +
    '<g class="a-sway" style="transform-origin:96px 146px">' +
      '<path d="M96 146 C92 118 98 92 90 66 C86 52 78 42 70 34" fill="none" stroke="#5c9a3a" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M94 100 C110 96 122 92 128 84" fill="none" stroke="#5c9a3a" stroke-width="3.5" stroke-linecap="round"/>' +
      '<path d="M88 62 C100 58 108 48 112 40" fill="none" stroke="#5c9a3a" stroke-width="3" stroke-linecap="round"/>' +
      leaf('e5', 94, 118, 30, 11, -64, false) + leaf('e5', 92, 84, 26, 10, -78, true) + leaf('e5', 95, 112, 24, 9, 70, true) + leaf('e5', 76, 40, 20, 8, -30, false) +
      flower(70, 32, 13, 0) + flower(114, 38, 11, 0.8) + flower(56, 52, 9, 1.6) +
      '<path d="M128 84 L128 92" stroke="#4f8a2f" stroke-width="2.5"/>' +
      '<g class="a-swing" style="transform-origin:128px 86px">' +
        '<circle cx="130" cy="112" r="22" fill="url(#e5tom)"/>' +
        '<path d="M118 100 C124 96 136 96 142 100" stroke="#c2301f" stroke-width="1.2" fill="none" opacity=".5"/>' +
        '<ellipse cx="121" cy="104" rx="6" ry="4" fill="#fff" opacity=".55" transform="rotate(-30 121 104)"/>' +
        '<path d="M130 92 L122 88 L128 94 L118 96 L130 96 L126 102 L132 96 L140 100 L134 93 L140 88 Z" fill="#4f9a34" stroke="#2f6e22" stroke-width=".6"/>' +
      '</g>' +
    '</g>');

  /* 6. soil cut open: a bean seedling, a sweet potato, a potato and a leaf, each with new roots */
  A.exp6 = svg(leafDefs('e6') + soilDefs('e6') +
    '<linearGradient id="e6top" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a6242"/><stop offset="1" stop-color="#6b4a30"/></linearGradient>' +
    '<radialGradient id="e6sp" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#f19ab4"/><stop offset="1" stop-color="#a8406a"/></radialGradient>' +
    '<radialGradient id="e6po" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#f3dca0"/><stop offset="1" stop-color="#b98d4c"/></radialGradient>',
    shadow(100, 140, 84) +
    '<path d="M16 76 L184 76 L184 134 C184 138 180 140 176 140 L24 140 C20 140 16 138 16 134 Z" fill="url(#e6soil)"/>' +
    '<path d="M16 76 C40 70 70 72 100 70 C130 72 160 70 184 76 L184 84 L16 84 Z" fill="url(#e6top)"/>' +
    crumbs(23, 20, 180, 86, 136, 70) +
    '<g stroke="#f5ecd6" stroke-linecap="round" fill="none" opacity=".95">' +
      '<path d="M40 84 C38 98 42 110 38 124 M40 96 L32 104 M40 102 L48 112 M39 114 L33 122" stroke-width="1.6"/>' +
      '<path d="M86 104 C84 114 88 122 84 132 M86 112 L78 120 M86 116 L94 126" stroke-width="1.4"/>' +
      '<path d="M128 104 C126 114 130 122 126 132 M128 110 L120 118 M128 116 L136 124" stroke-width="1.4"/>' +
      '<path d="M162 84 L158 96 M168 84 L170 98 M174 84 L178 94" stroke-width="1.2"/>' +
    '</g>' +
    '<ellipse cx="86" cy="96" rx="18" ry="9" transform="rotate(-8 86 96)" fill="url(#e6sp)"/>' +
    '<ellipse cx="128" cy="96" rx="15" ry="11" fill="url(#e6po)"/><circle cx="122" cy="93" r="1.4" fill="#8a6230"/><circle cx="133" cy="99" r="1.2" fill="#8a6230"/>' +
    '<path d="M150 78 C160 70 176 70 186 76 C176 80 160 82 150 78Z" fill="url(#e6leafL)" stroke="#3c7a2c" stroke-width=".8"/>' +
    '<g class="a-sway" style="transform-origin:40px 78px"><path d="M40 78 C40 64 42 54 40 44" stroke="#5c9a3a" stroke-width="3" fill="none"/>' + leaf('e6', 40, 48, 20, 8, -55, false) + leaf('e6', 41, 46, 20, 8, 55, true) + '</g>' +
    '<g class="a-sway" style="transform-origin:86px 88px;animation-delay:.6s"><path d="M86 88 C86 76 88 66 86 56" stroke="#7a3f5c" stroke-width="2.5" fill="none"/>' + leaf('e6', 86, 60, 18, 8, -48, true) + leaf('e6', 87, 66, 16, 7, 52, false) + '</g>' +
    '<g class="a-sway" style="transform-origin:128px 86px;animation-delay:1.2s"><path d="M128 86 C128 74 130 64 128 54" stroke="#5c9a3a" stroke-width="2.5" fill="none"/>' + leaf('e6', 128, 58, 18, 8, -50, false) + leaf('e6', 129, 62, 16, 7, 50, true) + '</g>' +
    '<g class="a-sprout" style="transform-origin:168px 74px">' + leaf('e6', 162, 75, 10, 4, -15, true) + leaf('e6', 170, 74, 9, 4, 12, false) + leaf('e6', 177, 75, 8, 3.5, 20, true) + '</g>');

  /* 7. butterfly with patterned wings, resting on a twig with leaves */
  function wing(d, fill, stroke) { return '<path d="' + d + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2.6" stroke-linejoin="round"/>'; }
  var dots = function (pts) { return pts.map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (p[2] || 1.6) + '" fill="#fff"/>'; }).join(''); };
  A.exp7 = svg(leafDefs('e7') +
    '<linearGradient id="e7w" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffc35a"/><stop offset=".55" stop-color="#f08a1e"/><stop offset="1" stop-color="#c85d12"/></linearGradient>' +
    '<linearGradient id="e7h" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffb347"/><stop offset="1" stop-color="#d9661a"/></linearGradient>',
    shadow(110, 138, 50) +
    '<path d="M40 132 C80 118 120 112 176 96" stroke="#8a5a34" stroke-width="5" fill="none" stroke-linecap="round"/>' +
    '<path d="M150 104 C156 92 168 88 178 90" stroke="#8a5a34" stroke-width="3" fill="none" stroke-linecap="round"/>' +
    leaf('e7', 150, 104, 30, 11, 60, false) + leaf('e7', 70, 124, 26, 10, -110, true) +
    '<ellipse cx="166" cy="99" rx="3" ry="2.4" fill="#e9f1c8"/><ellipse cx="172" cy="97" rx="3" ry="2.4" fill="#e9f1c8"/>' +
    '<g class="a-float" style="transform-origin:100px 80px">' +
      '<g class="a-flapL" style="transform-origin:100px 74px">' +
        wing('M100 72 C84 40 50 30 40 44 C30 60 52 76 98 78 Z', 'url(#e7w)', '#2a1a10') +
        wing('M99 78 C70 80 52 96 62 110 C72 120 92 104 100 84 Z', 'url(#e7h)', '#2a1a10') +
        '<g stroke="#2a1a10" stroke-width="1.6" fill="none"><path d="M98 74 C80 58 62 46 46 44 M96 76 C80 70 62 66 46 60 M98 80 C84 88 72 96 64 106"/></g>' +
        dots([[44, 46, 2.2], [50, 40], [58, 37], [40, 54], [62, 108, 2], [70, 112], [56, 100]]) +
      '</g>' +
      '<g class="a-flapR" style="transform-origin:100px 74px">' +
        wing('M100 72 C116 40 150 30 160 44 C170 60 148 76 102 78 Z', 'url(#e7w)', '#2a1a10') +
        wing('M101 78 C130 80 148 96 138 110 C128 120 108 104 100 84 Z', 'url(#e7h)', '#2a1a10') +
        '<g stroke="#2a1a10" stroke-width="1.6" fill="none"><path d="M102 74 C120 58 138 46 154 44 M104 76 C120 70 138 66 154 60 M102 80 C116 88 128 96 136 106"/></g>' +
        dots([[156, 46, 2.2], [150, 40], [142, 37], [160, 54], [138, 108, 2], [130, 112], [144, 100]]) +
      '</g>' +
      '<ellipse cx="100" cy="82" rx="4" ry="18" fill="#2a1d16"/><circle cx="100" cy="62" r="5" fill="#2a1d16"/>' +
      '<path d="M98 58 C94 48 90 44 86 42 M102 58 C106 48 110 44 114 42" stroke="#2a1d16" stroke-width="1.4" fill="none" stroke-linecap="round"/><circle cx="86" cy="42" r="2" fill="#2a1d16"/><circle cx="114" cy="42" r="2" fill="#2a1d16"/>' +
    '</g>');

  /* 8. round pink piglet with floppy ears and a curly tail */
  A.exp8 = svg(
    '<radialGradient id="e8body" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="#ffe0e6"/><stop offset=".55" stop-color="#f9b3c2"/><stop offset="1" stop-color="#e2879c"/></radialGradient>' +
    '<radialGradient id="e8snout" cx=".45" cy=".35" r=".7"><stop offset="0" stop-color="#ffc9d4"/><stop offset="1" stop-color="#ee95a8"/></radialGradient>' +
    '<linearGradient id="e8grass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9de85"/><stop offset="1" stop-color="#7cb354"/></linearGradient>',
    '<ellipse cx="100" cy="130" rx="76" ry="12" fill="url(#e8grass)"/>' + shadow(104, 130, 44) +
    '<g class="a-breathe" style="transform-origin:104px 130px">' +
      '<path class="a-curl" style="transform-origin:142px 96px" d="M142 96 C152 92 156 84 150 82 C144 80 144 90 152 90" fill="none" stroke="#e8899f" stroke-width="3" stroke-linecap="round"/>' +
      '<rect x="80" y="110" width="11" height="18" rx="4" fill="#ee9fb1"/><rect x="122" y="110" width="11" height="18" rx="4" fill="#ee9fb1"/>' +
      '<ellipse cx="110" cy="98" rx="36" ry="27" fill="url(#e8body)"/>' +
      '<rect x="94" y="112" width="11" height="18" rx="4" fill="#f5aabb"/><rect x="132" y="110" width="10" height="17" rx="4" fill="#f5aabb"/>' +
      '<g class="a-earL" style="transform-origin:64px 58px"><path d="M64 58 C56 42 60 34 70 38 C76 42 76 52 72 58 Z" fill="#f29cb0" stroke="#e2879c" stroke-width="1"/></g>' +
      '<circle cx="74" cy="80" r="25" fill="url(#e8body)"/>' +
      '<g class="a-earR" style="transform-origin:90px 58px"><path d="M84 58 C88 42 98 36 104 44 C106 50 100 58 92 62 Z" fill="#f29cb0" stroke="#e2879c" stroke-width="1"/></g>' +
      '<ellipse cx="60" cy="88" rx="12" ry="9" fill="url(#e8snout)" stroke="#e2879c" stroke-width="1"/>' +
      '<ellipse cx="56" cy="88" rx="2.2" ry="3" fill="#b85b72"/><ellipse cx="64" cy="88" rx="2.2" ry="3" fill="#b85b72"/>' +
      '<g class="a-blink" style="transform-origin:72px 74px"><circle cx="68" cy="74" r="3.4" fill="#2c1a20"/><circle cx="67" cy="73" r="1.1" fill="#fff"/><circle cx="84" cy="74" r="3.4" fill="#2c1a20"/><circle cx="83" cy="73" r="1.1" fill="#fff"/></g>' +
      '<ellipse cx="88" cy="88" rx="5" ry="3" fill="#ff8fa6" opacity=".45"/><path d="M58 98 C62 102 68 102 72 98" stroke="#b85b72" stroke-width="1.4" fill="none" stroke-linecap="round"/>' +
      '<ellipse cx="96" cy="84" rx="12" ry="7" fill="#fff" opacity=".22"/>' +
    '</g>' +
    '<g fill="#fff6c8">' + [[30, 122], [160, 124], [174, 120]].map(function (p, i) { return '<g class="a-bloom" style="transform-origin:' + p[0] + 'px ' + p[1] + 'px;animation-delay:' + i * 0.7 + 's"><circle cx="' + p[0] + '" cy="' + p[1] + '" r="3" /><circle cx="' + p[0] + '" cy="' + p[1] + '" r="1.2" fill="#f2c23a"/></g>'; }).join('') + '</g>');

  Lab.homeArt = A;
})(window.Lab);
