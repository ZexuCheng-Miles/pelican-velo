/* ============================================================
   PelicanArt — 手绘 SVG：鹈鹕骑自行车
   一个几何骨架 + 两种场景（海岸 / 纸面），复用于主视觉与车队卡片
   ============================================================ */
(function () {
  'use strict';

  var INK = '#26332F';

  /* 自行车与骑手的骨架尺寸 */
  var GEOM = {
    hip: { x: 438, y: 330 },
    thigh: 92,
    shin: 96,
    bb: { x: 500, y: 470 },
    crank: 40,
    rear: { x: 320, y: 470 },
    front: { x: 720, y: 470 }
  };

  /* 颜色加深 / 提亮 */
  function shade(hex, amt) {
    var n = parseInt(hex.slice(1), 16);
    var r = Math.max(0, Math.min(255, (n >> 16) + amt));
    var g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt));
    var b = Math.max(0, Math.min(255, (n & 255) + amt));
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  /* 两段式 IK：给定髋与脚，求膝盖 */
  function ik(hip, target, l1, l2) {
    var dx = target.x - hip.x, dy = target.y - hip.y;
    var d = Math.sqrt(dx * dx + dy * dy) || 0.001;
    var max = l1 + l2 - 0.5;
    if (d > max) { dx *= max / d; dy *= max / d; d = max; }
    var a = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
    var h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
    var ux = dx / d, uy = dy / d;
    var bx = hip.x + ux * a, by = hip.y + uy * a;
    return {
      knee: { x: bx + uy * h, y: by - ux * h },
      ankle: { x: hip.x + dx, y: hip.y + dy }
    };
  }

  function pedalAt(angle) {
    return {
      x: GEOM.bb.x + Math.cos(angle) * GEOM.crank,
      y: GEOM.bb.y + Math.sin(angle) * GEOM.crank
    };
  }

  /* 轮组 */
  function spokes(cx, cy) {
    var s = '';
    for (var i = 0; i < 18; i++) {
      var a = (i / 18) * Math.PI * 2;
      s += '<line x1="' + (cx + Math.cos(a) * 14).toFixed(1) + '" y1="' + (cy + Math.sin(a) * 14).toFixed(1) +
        '" x2="' + (cx + Math.cos(a) * 79).toFixed(1) + '" y2="' + (cy + Math.sin(a) * 79).toFixed(1) + '"/>';
    }
    return s;
  }

  function wheel(cx, cy, uid, which) {
    return '<g class="wheel">' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="100" fill="none" stroke="#2B3331" stroke-width="13"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="95" fill="none" stroke="#F0E4CE" stroke-width="1.5" opacity=".25"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="89" fill="none" stroke="#C9C0AC" stroke-width="4.5"/>' +
      '<g class="spokes" id="' + uid + '-spokes-' + which + '" stroke="#7B8781" stroke-width="2" opacity=".92">' +
        spokes(cx, cy) +
      '</g>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="9" fill="#D8CFBB" stroke="#2B3331" stroke-width="3"/>' +
    '</g>';
  }

  /* 蹼足 */
  function foot(x, y, color, uid, which) {
    return '<g id="' + uid + '-foot-' + which + '" transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')">' +
      '<path d="M -10 -6 C -4 -12 4 -12 11 -6 L 22 1 C 25 3 24 7 19 8 L 6 10 C -2 11 -9 8 -11 2 Z" ' +
        'fill="' + color + '" stroke="' + INK + '" stroke-opacity=".26" stroke-width="1.6"/>' +
      '<path d="M 1 2 L 13 0 M 3 5 L 15 4" stroke="' + INK + '" stroke-opacity=".22" stroke-width="1.3" stroke-linecap="round"/>' +
    '</g>';
  }

  /* 场景：海岸 */
  function coastScene(uid) {
    var waves = '';
    var rows = [
      [40, 452, 70], [150, 470, 46], [250, 461, 58], [360, 486, 40], [60, 498, 34],
      [470, 472, 52], [540, 504, 64], [640, 466, 38], [720, 490, 56], [810, 512, 44],
      [880, 470, 50], [930, 494, 32], [300, 512, 30], [170, 516, 44]
    ];
    for (var i = 0; i < rows.length; i++) {
      waves += '<line x1="' + rows[i][0] + '" y1="' + rows[i][1] + '" x2="' + (rows[i][0] + rows[i][2]) +
        '" y2="' + rows[i][1] + '" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round"/>';
    }

    return '' +
      '<rect width="1000" height="700" fill="url(#' + uid + '-sky)"/>' +
      '<circle cx="852" cy="158" r="186" fill="url(#' + uid + '-glow)"/>' +
      '<circle cx="852" cy="158" r="53" fill="#F8B863"/>' +
      '<g class="clouds" fill="#FFF6E9" opacity=".92">' +
        '<g class="cloud cloud--a">' +
          '<ellipse cx="150" cy="118" rx="62" ry="20"/><ellipse cx="192" cy="102" rx="45" ry="23"/><ellipse cx="116" cy="106" rx="36" ry="16"/>' +
        '</g>' +
        '<g class="cloud cloud--b" opacity=".8">' +
          '<ellipse cx="438" cy="72" rx="52" ry="17"/><ellipse cx="472" cy="60" rx="36" ry="19"/><ellipse cx="410" cy="62" rx="28" ry="13"/>' +
        '</g>' +
        '<g class="cloud cloud--c" opacity=".65">' +
          '<ellipse cx="826" cy="268" rx="70" ry="16"/><ellipse cx="858" cy="256" rx="44" ry="18"/>' +
        '</g>' +
      '</g>' +
      '<g stroke="#5C6B63" fill="none" stroke-width="2" stroke-linecap="round" opacity=".5">' +
        '<path d="M 268 214 q 8 -9 16 0 q 8 -9 16 0"/>' +
        '<path d="M 318 238 q 6 -7 12 0 q 6 -7 12 0"/>' +
        '<path d="M 604 128 q 6 -7 12 0 q 6 -7 12 0"/>' +
      '</g>' +
      '<path d="M 0 430 C 70 400 132 412 204 400 C 276 388 330 410 404 414 C 486 418 528 392 606 398 C 690 404 748 390 828 402 C 892 412 952 404 1000 412 L 1000 452 L 0 452 Z" fill="#B4C4AE"/>' +
      '<path d="M 0 446 C 84 428 152 438 236 432 C 326 426 384 444 474 440 C 562 436 626 420 706 428 C 792 436 862 424 942 432 C 972 435 990 438 1000 440 L 1000 470 L 0 470 Z" fill="#95AB96"/>' +
      '<rect y="430" width="1000" height="104" fill="url(#' + uid + '-sea)"/>' +
      '<g opacity=".38">' + waves + '</g>' +
      '<g stroke="#F6C27C" stroke-width="4" stroke-linecap="round" opacity=".5">' +
        '<path d="M 812 448 h 84"/><path d="M 828 462 h 52"/><path d="M 838 476 h 30"/>' +
      '</g>' +
      '<g opacity=".9">' +
        '<path d="M 196 470 c 18 -12 34 -6 34 6 c 0 12 -18 16 -30 8" fill="#F2D8B4"/>' +
        '<path d="M 208 474 l -6 -8 l 12 2 Z" fill="#F2D8B4"/>' +
        '<path d="M 700 500 c 14 -9 26 -4 26 5 c 0 9 -14 12 -23 6" fill="#F2D8B4" opacity=".8"/>' +
      '</g>' +
      '<rect y="528" width="1000" height="172" fill="url(#' + uid + '-road)"/>' +
      '<rect y="528" width="1000" height="6" fill="#E9DFCA" opacity=".9"/>' +
      '<path d="M 0 556 H 1000" stroke="#E9DFCA" stroke-width="2" opacity=".18"/>' +
      '<line class="road-dash" x1="-80" y1="624" x2="1080" y2="624" stroke="#E9DFCA" stroke-width="7" ' +
        'stroke-dasharray="64 52" opacity=".75"/>' +
      '<path d="M 0 690 H 1000" stroke="#E9DFCA" stroke-width="3" opacity=".1"/>';
  }

  /* 场景：纸面 */
  function paperScene(uid, cfg) {
    return '' +
      '<rect width="1000" height="700" fill="url(#' + uid + '-bg)"/>' +
      '<circle cx="500" cy="338" r="296" fill="' + cfg.halo + '" opacity="' + (cfg.dark ? '.22' : '.5') + '"/>' +
      '<circle cx="500" cy="338" r="296" fill="none" stroke="' + cfg.halo + '" stroke-width="2" stroke-dasharray="2 11" opacity=".9"/>' +
      '<line x1="104" y1="574" x2="896" y2="574" stroke="' + cfg.line + '" stroke-width="2" stroke-dasharray="18 13"/>';
  }

  /* 围巾：绕颈一圈，两条尾巴飘在身后 */
  function scarf(color) {
    return '<g class="scarf">' +
      '<path d="M 456 166 L 498 190 L 492 203 L 450 179 Z" fill="' + color + '" stroke="' + INK + '" stroke-opacity=".12" stroke-width="1.5" stroke-linejoin="round"/>' +
      '<g class="scarf__tails">' +
        '<path d="M 456 176 C 424 172 396 182 374 200 C 402 202 430 208 452 214 Z" fill="' + color + '"/>' +
        '<path d="M 454 190 C 422 194 398 208 384 230 C 410 222 434 220 454 216 Z" fill="' + color + '" opacity=".85"/>' +
      '</g>' +
    '</g>';
  }

  /* 头盔 */
  function helmet(color) {
    return '<g class="helmet">' +
      '<path d="M 480 114 C 480 86 500 72 522 75 C 546 78 557 96 554 116 C 530 107 502 106 480 114 Z" fill="' + color + '" stroke="' + INK + '" stroke-opacity=".22" stroke-width="2"/>' +
      '<path d="M 476 114 H 558" stroke="' + shade(color, -18) + '" stroke-width="8" stroke-linecap="round"/>' +
      '<path d="M 490 96 C 500 87 520 86 533 94" stroke="#FFFFFF" stroke-width="3" fill="none" opacity=".45" stroke-linecap="round"/>' +
    '</g>';
  }

  /* 主函数 */
  function riderSVG(uid, opts) {
    var o = opts || {};
    var cfg = {
      scene: 'coast',
      body: '#F8F2E5',
      bodyShade: '#E7DAC1',
      wing: '#E7D7B9',
      tip: '#A9B2AB',
      beak: '#EAA444',
      beakDeep: '#C97F2C',
      pouch: '#F8D08A',
      pouchDeep: '#E3B063',
      leg: '#DE8A34',
      frame: '#D2603C',
      frameDeep: '#A9462A',
      scarf: '#D9563F',
      helmet: null,
      bag: false,
      lamp: false,
      pose: -0.35,
      viewBox: '0 0 1000 700',
      halo: '#F6D9B9',
      bgTop: '#FBF3E4',
      bgBottom: '#F2E4CE',
      line: 'rgba(38,51,47,.26)',
      dark: false,
      label: '鹈鹕骑自行车'
    };
    for (var k in o) { if (Object.prototype.hasOwnProperty.call(o, k)) cfg[k] = o[k]; }

    /* 腿的静态姿态 */
    var angle = cfg.pose;
    var pn = pedalAt(angle);
    var pf = pedalAt(angle + Math.PI);
    var near = ik(GEOM.hip, { x: pn.x, y: pn.y - 8 }, GEOM.thigh, GEOM.shin);
    var farHip = { x: GEOM.hip.x - 13, y: GEOM.hip.y + 3 };
    var far = ik(farHip, { x: pf.x, y: pf.y - 8 }, GEOM.thigh, GEOM.shin);
    var legFar = shade(cfg.leg, -26);

    var scene = cfg.scene === 'coast' ? coastScene(uid) : paperScene(uid, cfg);

    var beam = cfg.lamp
      ? '<path d="M 690 338 L 990 236 L 990 468 Z" fill="url(#' + uid + '-beam)" opacity=".55"/>'
      : '';

    var shadow = '<ellipse cx="520" cy="574" rx="278" ry="15" fill="url(#' + uid + '-shadow)"/>' +
      '<ellipse cx="320" cy="571" rx="58" ry="9" fill="url(#' + uid + '-shadow)"/>' +
      '<ellipse cx="720" cy="571" rx="58" ry="9" fill="url(#' + uid + '-shadow)"/>';

    var farLegD = 'M ' + farHip.x + ' ' + farHip.y + ' L ' + far.knee.x.toFixed(1) + ' ' + far.knee.y.toFixed(1) +
      ' L ' + far.ankle.x.toFixed(1) + ' ' + far.ankle.y.toFixed(1);
    var farLeg = '<g class="leg leg--far" opacity=".92">' +
      '<path id="' + uid + '-leg-far-halo" d="' + farLegD + '" fill="none" stroke="' + INK + '" stroke-opacity=".16" stroke-width="23" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path id="' + uid + '-leg-far" d="' + farLegD + '" fill="none" stroke="' + legFar + '" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>' +
      foot(far.ankle.x, far.ankle.y, legFar, uid, 'far') +
    '</g>';

    var farCrank = '<g class="crank crank--far" opacity=".9">' +
      '<line id="' + uid + '-crank-far" x1="' + GEOM.bb.x + '" y1="' + GEOM.bb.y + '" x2="' + pf.x.toFixed(1) + '" y2="' + pf.y.toFixed(1) + '" stroke="#8C8474" stroke-width="7" stroke-linecap="round"/>' +
      '<g id="' + uid + '-pedal-far" transform="translate(' + pf.x.toFixed(1) + ' ' + pf.y.toFixed(1) + ')">' +
        '<rect x="-12" y="-4" width="24" height="8" rx="3" fill="#2F3A38"/>' +
      '</g>' +
    '</g>';

    var bike = '' +
      '<g class="frame" fill="none" stroke="' + cfg.frame + '" stroke-width="11" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M ' + GEOM.rear.x + ' ' + GEOM.rear.y + ' L 434 346"/>' +
        '<path d="M ' + GEOM.rear.x + ' ' + GEOM.rear.y + ' L ' + GEOM.bb.x + ' ' + GEOM.bb.y + '"/>' +
        '<path d="M 434 346 L ' + GEOM.bb.x + ' ' + GEOM.bb.y + '"/>' +
        '<path d="M 434 346 L 634 330"/>' +
        '<path d="M ' + GEOM.bb.x + ' ' + GEOM.bb.y + ' L 646 382"/>' +
      '</g>' +
      '<g fill="none" stroke="' + cfg.frameDeep + '" stroke-linecap="round">' +
        '<path d="M 634 330 L 646 382" stroke-width="14"/>' +
        '<path d="M 646 382 L ' + GEOM.front.x + ' ' + GEOM.front.y + '" stroke-width="9"/>' +
      '</g>' +
      '<circle cx="' + GEOM.bb.x + '" cy="' + GEOM.bb.y + '" r="7" fill="' + cfg.frameDeep + '"/>' +
      '<circle cx="434" cy="346" r="6" fill="' + cfg.frameDeep + '"/>' +
      /* 座杆与车座 */
      '<line x1="434" y1="346" x2="426" y2="330" stroke="#8C8474" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M 386 336 C 398 328 440 326 454 334 C 459 340 451 348 437 348 L 400 346 C 388 344 382 340 386 336 Z" fill="#2E3A37"/>' +
      '<path d="M 396 334 C 410 330 436 330 448 334" stroke="#5C6B63" stroke-width="2" fill="none" opacity=".7"/>' +
      /* 车把 */
      '<path d="M 634 330 L 654 303" stroke="#8C8474" stroke-width="8" stroke-linecap="round"/>' +
      '<path d="M 650 305 C 660 290 678 288 690 300" stroke="#8C8474" stroke-width="8" fill="none" stroke-linecap="round"/>' +
      '<circle cx="690" cy="300" r="6" fill="#2E3A37"/>' +
      /* 链条与牙盘 */
      '<path d="M 500 441 L 320 460 A 11 11 0 0 0 320 481 L 500 500" fill="none" stroke="#4A5450" stroke-width="3" stroke-dasharray="6 3"/>' +
      '<circle cx="500" cy="470" r="28" fill="none" stroke="#BFB49E" stroke-width="5"/>' +
      '<circle cx="500" cy="470" r="33" fill="none" stroke="#BFB49E" stroke-width="3" stroke-dasharray="2 4" opacity=".8"/>' +
      '<g stroke="#BFB49E" stroke-width="3" opacity=".9">' +
        '<line x1="500" y1="470" x2="500" y2="445"/><line x1="500" y1="470" x2="524" y2="484"/>' +
        '<line x1="500" y1="470" x2="476" y2="484"/>' +
      '</g>' +
      /* 水壶 */
      '<g transform="rotate(-34 576 424)">' +
        '<rect x="567" y="404" width="18" height="42" rx="8" fill="#2F6E6A"/>' +
        '<rect x="571" y="396" width="10" height="9" rx="3" fill="#E9DFCA"/>' +
      '</g>' +
      /* 车铃 */
      '<g transform="translate(690 288)"><g class="bell">' +
        '<circle cx="0" cy="0" r="7" fill="#DFA44B" stroke="#8A5F22" stroke-width="1.6"/>' +
        '<path d="M -8 4 H 8" stroke="#8A5F22" stroke-width="2" stroke-linecap="round"/>' +
        '<path d="M 0 7 V 12" stroke="#8A5F22" stroke-width="2" stroke-linecap="round"/>' +
        '<circle cx="-2.5" cy="-2.5" r="2" fill="#FFF3D8" opacity=".7"/>' +
      '</g></g>';

    var pelican = '' +
      '<g class="pelican" id="' + uid + '-pelican">' +
        /* 尾羽 */
        '<path d="M 300 258 C 272 246 246 246 226 254 C 246 260 262 270 272 282 Z" fill="' + shade(cfg.bodyShade, -10) + '" stroke="' + INK + '" stroke-opacity=".16" stroke-width="2"/>' +
        '<path d="M 300 270 C 274 264 250 268 234 278 C 254 282 270 290 280 300 Z" fill="' + shade(cfg.bodyShade, -5) + '" stroke="' + INK + '" stroke-opacity=".16" stroke-width="2"/>' +
        '<path d="M 302 282 C 282 282 264 290 252 302 C 272 302 288 306 298 312 Z" fill="' + shade(cfg.bodyShade, -14) + '" stroke="' + INK + '" stroke-opacity=".16" stroke-width="2"/>' +
        /* 身体 */
        '<path d="M 452 300 C 470 266 472 234 452 212 C 430 188 396 180 366 188 C 322 198 292 230 281 266 C 272 296 286 320 312 330 C 350 344 404 340 440 318 Z" fill="url(#' + uid + '-volume)" stroke="' + INK + '" stroke-opacity=".18" stroke-width="2.8"/>' +
        /* 胸口羽毛分界 */
        '<path d="M 448 286 C 456 272 458 254 452 238" stroke="' + INK + '" stroke-opacity=".1" stroke-width="2.5" fill="none" stroke-linecap="round"/>' +
        /* 折起的翅膀：贴着背脊的一条 */
        '<path d="M 446 214 C 414 196 368 198 336 214 C 312 226 298 244 296 260 C 302 268 316 270 330 264 C 366 250 410 238 446 232 Z" fill="' + cfg.bodyShade + '" opacity=".5" transform="translate(0 7)"/>' +
        '<path d="M 446 214 C 414 196 368 198 336 214 C 312 226 298 244 296 260 C 302 268 316 270 330 264 C 366 250 410 238 446 232 Z" fill="url(#' + uid + '-wing)" stroke="' + INK + '" stroke-opacity=".22" stroke-width="2.6"/>' +
        '<g stroke="' + cfg.tip + '" stroke-width="3.5" fill="none" opacity=".4" stroke-linecap="round">' +
          '<path d="M 434 228 C 400 230 366 240 336 254"/>' +
          '<path d="M 414 224 C 384 226 354 234 326 248"/>' +
        '</g>' +
        /* 颈部 */
        '<path d="M 444 246 C 442 204 464 172 504 152" fill="none" stroke="' + INK + '" stroke-opacity=".13" stroke-width="46" stroke-linecap="round"/>' +
        '<path d="M 444 246 C 442 204 464 172 504 152" fill="none" stroke="url(#' + uid + '-volume)" stroke-width="40" stroke-linecap="round"/>' +
        /* 头 */
        '<ellipse cx="512" cy="128" rx="41" ry="35" fill="url(#' + uid + '-volume)" stroke="' + INK + '" stroke-opacity=".18" stroke-width="2.8" transform="rotate(-8 512 128)"/>' +
        '<path d="M 488 148 C 504 156 522 156 536 148" stroke="' + INK + '" stroke-opacity=".14" stroke-width="2" fill="none" stroke-linecap="round"/>' +
        /* 冠羽 */
        '<path d="M 486 104 C 476 90 458 84 446 88 C 454 96 462 108 466 120 C 473 112 480 107 486 104 Z" fill="' + cfg.bodyShade + '" stroke="' + INK + '" stroke-opacity=".16" stroke-width="2"/>' +
        /* 喉囊 */
        '<path d="M 537 130 C 582 139 636 147 681 147 C 674 170 648 190 616 195 C 583 200 549 182 537 130 Z" fill="url(#' + uid + '-pouch)" stroke="' + INK + '" stroke-opacity=".18" stroke-width="2.6"/>' +
        '<path d="M 543 134 C 588 143 632 150 676 149" stroke="' + cfg.pouchDeep + '" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".85"/>' +
        '<path d="M 566 160 C 588 178 614 186 640 182" stroke="#FFE7BF" stroke-width="3" fill="none" opacity=".55" stroke-linecap="round"/>' +
        /* 上喙 */
        '<path d="M 536 106 C 590 104 646 116 690 132 C 702 136 703 148 690 147 C 646 143 588 136 537 132 Z" fill="url(#' + uid + '-beak)" stroke="' + INK + '" stroke-opacity=".2" stroke-width="2.6"/>' +
        '<path d="M 548 116 C 596 118 644 128 682 140" stroke="#FFF3D8" stroke-width="2.5" fill="none" opacity=".55" stroke-linecap="round"/>' +
        '<path d="M 690 132 C 701 136 703 145 692 147" stroke="#9A5E1F" stroke-width="2" fill="none" opacity=".45" stroke-linecap="round"/>' +
        /* 眼 */
        '<circle cx="518" cy="116" r="7.8" fill="#26332F"/>' +
        '<circle cx="521" cy="113.2" r="2.5" fill="#FFFFFF" opacity=".92"/>' +
        '<path d="M 504 101 C 512 97 523 97 531 101" stroke="#26332F" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".42"/>' +
        /* 前伸的翅膀（握车把） */
        '<path d="M 444 206 C 492 204 546 220 594 244 C 630 262 660 278 678 287 L 690 296 L 677 300 L 685 308 L 667 306 L 671 315 L 653 307 L 637 299 C 591 285 535 265 489 251 C 466 244 446 240 440 238 Z" fill="url(#' + uid + '-volume)" stroke="' + INK + '" stroke-opacity=".18" stroke-width="2.8"/>' +
        '<g stroke="' + cfg.tip + '" stroke-width="2.2" fill="none" opacity=".4" stroke-linecap="round">' +
          '<path d="M 522 244 C 562 260 604 278 644 292"/>' +
          '<path d="M 514 258 C 552 274 592 290 634 301"/>' +
        '</g>' +
        /* 围巾 */
        (cfg.scarf ? scarf(cfg.scarf) : '') +
        /* 头盔 */
        (cfg.helmet ? helmet(cfg.helmet) : '') +
        /* 鞍袋 */
        (cfg.bag ? '<g><rect x="398" y="342" width="34" height="27" rx="7" fill="#8C6A4F"/>' +
          '<path d="M 400 352 H 430" stroke="#5F4632" stroke-width="2.5"/><rect x="412" y="338" width="7" height="7" rx="2" fill="#5F4632"/></g>' : '') +
      '</g>';

    var nearCrank = '<g class="crank crank--near">' +
      '<line id="' + uid + '-crank-near" x1="' + GEOM.bb.x + '" y1="' + GEOM.bb.y + '" x2="' + pn.x.toFixed(1) + '" y2="' + pn.y.toFixed(1) + '" stroke="#8C8474" stroke-width="8" stroke-linecap="round"/>' +
      '<g id="' + uid + '-pedal-near" transform="translate(' + pn.x.toFixed(1) + ' ' + pn.y.toFixed(1) + ')">' +
        '<rect x="-13" y="-4" width="26" height="8" rx="3" fill="#2F3A38"/>' +
      '</g>' +
    '</g>';

    var nearLegD = 'M ' + GEOM.hip.x + ' ' + GEOM.hip.y + ' L ' + near.knee.x.toFixed(1) + ' ' + near.knee.y.toFixed(1) +
      ' L ' + near.ankle.x.toFixed(1) + ' ' + near.ankle.y.toFixed(1);
    var nearLeg = '<g class="leg leg--near">' +
      '<path id="' + uid + '-leg-near-halo" d="' + nearLegD + '" fill="none" stroke="' + INK + '" stroke-opacity=".18" stroke-width="25" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path id="' + uid + '-leg-near" d="' + nearLegD + '" fill="none" stroke="' + cfg.leg + '" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>' +
      foot(near.ankle.x, near.ankle.y, cfg.leg, uid, 'near') +
    '</g>';

    var lamp = cfg.lamp
      ? '<g class="lamp">' +
          '<circle cx="664" cy="352" r="11" fill="#E4A94E" stroke="#7A5A29" stroke-width="2"/>' +
          '<circle cx="668" cy="352" r="5" fill="#FFF3C9"/>' +
        '</g>'
      : '';

    return '<svg class="art-svg" viewBox="' + cfg.viewBox + '" preserveAspectRatio="' + (o.fit || 'xMidYMid meet') + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + cfg.label + '">' +
      '<defs>' +
        '<linearGradient id="' + uid + '-sky" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#FCEBD4"/><stop offset=".55" stop-color="#F8D3B2"/><stop offset="1" stop-color="#F0BE9C"/>' +
        '</linearGradient>' +
        '<radialGradient id="' + uid + '-glow" cx=".5" cy=".5" r=".5">' +
          '<stop offset="0" stop-color="#FFD9A0" stop-opacity=".85"/><stop offset=".55" stop-color="#FFCE93" stop-opacity=".35"/><stop offset="1" stop-color="#FFC98C" stop-opacity="0"/>' +
        '</radialGradient>' +
        '<linearGradient id="' + uid + '-sea" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#9CC3BD"/><stop offset="1" stop-color="#6E9E9E"/>' +
        '</linearGradient>' +
        '<linearGradient id="' + uid + '-road" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#5C6064"/><stop offset="1" stop-color="#484C50"/>' +
        '</linearGradient>' +
        '<radialGradient id="' + uid + '-volume" cx=".34" cy=".26" r=".92">' +
          '<stop offset="0" stop-color="#FFFCF3"/><stop offset=".52" stop-color="' + cfg.body + '"/><stop offset="1" stop-color="' + cfg.bodyShade + '"/>' +
        '</radialGradient>' +
        '<linearGradient id="' + uid + '-wing" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="' + shade(cfg.wing, 8) + '"/><stop offset="1" stop-color="' + shade(cfg.wing, -18) + '"/>' +
        '</linearGradient>' +
        '<linearGradient id="' + uid + '-beak" x1="0" y1="0" x2="1" y2="0">' +
          '<stop offset="0" stop-color="' + cfg.beak + '"/><stop offset="1" stop-color="' + cfg.beakDeep + '"/>' +
        '</linearGradient>' +
        '<linearGradient id="' + uid + '-pouch" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="' + cfg.pouch + '"/><stop offset="1" stop-color="' + cfg.pouchDeep + '"/>' +
        '</linearGradient>' +
        '<linearGradient id="' + uid + '-bg" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="' + cfg.bgTop + '"/><stop offset="1" stop-color="' + cfg.bgBottom + '"/>' +
        '</linearGradient>' +
        '<radialGradient id="' + uid + '-shadow" cx=".5" cy=".5" r=".5">' +
          '<stop offset="0" stop-color="#26332F" stop-opacity=".26"/><stop offset=".7" stop-color="#26332F" stop-opacity=".10"/><stop offset="1" stop-color="#26332F" stop-opacity="0"/>' +
        '</radialGradient>' +
        '<linearGradient id="' + uid + '-beam" x1="0" y1="0" x2="1" y2="0">' +
          '<stop offset="0" stop-color="#FFE6A8" stop-opacity=".85"/><stop offset="1" stop-color="#FFE6A8" stop-opacity="0"/>' +
        '</linearGradient>' +
      '</defs>' +
      scene + beam + shadow + farLeg + farCrank +
      '<g class="wheels">' + wheel(GEOM.rear.x, GEOM.rear.y, uid, 'rear') + wheel(GEOM.front.x, GEOM.front.y, uid, 'front') + '</g>' +
      bike +
      pelican + lamp + nearCrank + nearLeg +
    '</svg>';
  }

  window.PelicanArt = {
    riderSVG: riderSVG,
    ik: ik,
    geom: GEOM
  };
})();
