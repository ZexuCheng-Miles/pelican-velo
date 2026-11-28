/* ============================================================
   Pelican Vélo — 站点装配、数据渲染、报名 API
   ============================================================ */
(function () {
  'use strict';

  var art = window.PelicanArt;
  var D = window.PCV;
  if (!art || !D) return;

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var LEVELS = D.levels;
  var PAGE = document.body.getAttribute('data-page') || 'home';

  function levelOf(key) { return LEVELS[key] || LEVELS.rookie; }
  function pad(n) { return String(n).padStart(2, '0'); }
  function timeShort(t) {
    return t.replace(' 小时 ', 'h').replace(' 分钟', '′').replace(' 分', '′').replace(' 小时', 'h');
  }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function maskEmail(email) {
    var at = email.indexOf('@');
    if (at < 1) return '***';
    var name = email.slice(0, at);
    return (name.length <= 2 ? name[0] + '***' : name.slice(0, 2) + '***') + email.slice(at);
  }

  /* ------------------------------------------------------------
     0. 全站导航 / 页脚
     ------------------------------------------------------------ */
  var NAV = [
    { id: 'routes', href: '/routes', label: '路线' },
    { id: 'teams', href: '/teams', label: '车队' },
    { id: 'calendar', href: '/calendar', label: '赛历' }
  ];

  function renderChrome() {
    var header = document.getElementById('site-header');
    if (header) {
      header.className = 'nav';
      header.id = 'nav';
      header.innerHTML =
        '<div class="nav__inner">' +
          '<a class="brand" href="/" aria-label="Pelican Vélo 首页">' +
            '<svg class="brand__mark" viewBox="0 0 40 40" aria-hidden="true">' +
              '<circle cx="20" cy="20" r="15" fill="none" stroke="currentColor" stroke-width="2.4"/>' +
              '<g stroke="currentColor" stroke-width="1.4">' +
                '<path d="M20 6v28M6 20h28M10 10l20 20M30 10 10 30"/>' +
              '</g>' +
              '<circle cx="20" cy="20" r="3.4" fill="currentColor"/>' +
            '</svg>' +
            '<span class="brand__text">Pelican&nbsp;Vélo<em>鹈鹕骑行俱乐部</em></span>' +
          '</a>' +
          '<nav class="nav__links" aria-label="主导航">' +
            NAV.map(function (n) {
              return '<a href="' + n.href + '" data-nav="' + n.id + '">' + n.label + '</a>';
            }).join('') +
          '</nav>' +
          '<a class="btn btn--small" href="' + (PAGE === 'home' ? '#join' : '/#join') + '">加入车队</a>' +
        '</div>';
    }

    var footer = document.getElementById('site-footer');
    if (footer) {
      footer.className = 'footer';
      footer.innerHTML =
        '<div class="wrap footer__inner">' +
          '<div class="footer__brand">' +
            '<span class="footer__logo">Pelican Vélo</span>' +
            '<p>一个虚构的海岸骑行俱乐部。<br>千礁海岸 · 盐田镇 · 2026 赛季。</p>' +
          '</div>' +
          '<nav class="footer__links" aria-label="页脚导航">' +
            '<a href="/routes">路线手册</a><a href="/teams">车队积分</a><a href="/calendar">赛历</a><a href="/#join">加入</a>' +
          '</nav>' +
          '<p class="footer__note">画面中的鹈鹕均为手绘 SVG。<br>没有一只鹈鹕在制作过程中被要求骑车——它们都是自愿的。</p>' +
        '</div>' +
        '<div class="wrap footer__base">' +
          '<span>© <span id="year">2026</span> Pelican Vélo</span>' +
          '<span>Made with sun, salt &amp; vector paths.</span>' +
        '</div>';
    }

    var year = document.getElementById('year');
    if (year) year.textContent = String(new Date().getFullYear());
  }

  renderChrome();

  /* ------------------------------------------------------------
     1. 主视觉（仅首页）
     ------------------------------------------------------------ */
  var host = document.getElementById('hero-art');
  if (host) {
    host.innerHTML = art.riderSVG('hero', {
      scene: 'coast',
      label: '一只鹈鹕骑着珊瑚色自行车，沿着海岸公路向东前进'
    });

    var G = art.geom;
    var el = {
      pelican: document.getElementById('hero-pelican'),
      legN: document.getElementById('hero-leg-near'),
      legNHalo: document.getElementById('hero-leg-near-halo'),
      footN: document.getElementById('hero-foot-near'),
      legF: document.getElementById('hero-leg-far'),
      legFHalo: document.getElementById('hero-leg-far-halo'),
      footF: document.getElementById('hero-foot-far'),
      crankN: document.getElementById('hero-crank-near'),
      crankF: document.getElementById('hero-crank-far'),
      pedalN: document.getElementById('hero-pedal-near'),
      pedalF: document.getElementById('hero-pedal-far'),
      spokesR: document.getElementById('hero-spokes-rear'),
      spokesF: document.getElementById('hero-spokes-front'),
      dash: host.querySelector('.road-dash')
    };
    var state = { speed: 1, angle: -0.35, wheel: 0, road: 0, last: 0, raf: 0 };

    var pedalPos = function (a) {
      return { x: G.bb.x + Math.cos(a) * G.crank, y: G.bb.y + Math.sin(a) * G.crank };
    };
    var placeLeg = function (hip, pedal, legEl, footEl, haloEl) {
      if (!legEl) return;
      var sol = art.ik(hip, { x: pedal.x, y: pedal.y - 8 }, G.thigh, G.shin);
      var d = 'M ' + hip.x + ' ' + hip.y.toFixed(1) +
        ' L ' + sol.knee.x.toFixed(1) + ' ' + sol.knee.y.toFixed(1) +
        ' L ' + sol.ankle.x.toFixed(1) + ' ' + sol.ankle.y.toFixed(1);
      legEl.setAttribute('d', d);
      if (haloEl) haloEl.setAttribute('d', d);
      if (footEl) footEl.setAttribute('transform', 'translate(' + sol.ankle.x.toFixed(1) + ' ' + sol.ankle.y.toFixed(1) + ')');
    };
    var placeCrank = function (pedal, crankEl, pedalEl) {
      if (crankEl) {
        crankEl.setAttribute('x2', pedal.x.toFixed(1));
        crankEl.setAttribute('y2', pedal.y.toFixed(1));
      }
      if (pedalEl) pedalEl.setAttribute('transform', 'translate(' + pedal.x.toFixed(1) + ' ' + pedal.y.toFixed(1) + ')');
    };
    var pose = function (angle, bob) {
      var hipY = G.hip.y + bob;
      var pn = pedalPos(angle);
      var pf = pedalPos(angle + Math.PI);
      if (el.pelican) el.pelican.setAttribute('transform', 'translate(0 ' + bob.toFixed(2) + ')');
      placeCrank(pn, el.crankN, el.pedalN);
      placeCrank(pf, el.crankF, el.pedalF);
      placeLeg({ x: G.hip.x, y: hipY }, pn, el.legN, el.footN, el.legNHalo);
      placeLeg({ x: G.hip.x - 13, y: hipY + 3 }, pf, el.legF, el.footF, el.legFHalo);
    };
    var drawWheels = function (deg) {
      if (el.spokesR) el.spokesR.setAttribute('transform', 'rotate(' + deg.toFixed(1) + ' ' + G.rear.x + ' ' + G.rear.y + ')');
      if (el.spokesF) el.spokesF.setAttribute('transform', 'rotate(' + deg.toFixed(1) + ' ' + G.front.x + ' ' + G.front.y + ')');
    };
    var tick = function (now) {
      if (!state.last) state.last = now;
      var dt = Math.min(48, now - state.last);
      state.last = now;
      state.angle += dt * 0.0019 * state.speed;
      state.wheel += dt * 0.36 * state.speed;
      state.road += dt * 0.16 * state.speed;
      pose(state.angle, Math.sin(state.angle * 2) * 2.2);
      drawWheels(state.wheel);
      if (el.dash) el.dash.setAttribute('stroke-dashoffset', (state.road % 116).toFixed(1));
      state.raf = window.requestAnimationFrame(tick);
    };
    var start = function () {
      if (state.raf) return;
      state.last = 0;
      state.raf = window.requestAnimationFrame(tick);
    };
    var stop = function () {
      if (state.raf) window.cancelAnimationFrame(state.raf);
      state.raf = 0;
    };

    pose(state.angle, 0);
    drawWheels(0);
    if (!reduceMotion) {
      start();
      document.addEventListener('visibilitychange', function () {
        if (document.hidden) stop(); else start();
      });
    }

    var segButtons = Array.prototype.slice.call(document.querySelectorAll('.seg__btn'));
    segButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.speed = parseFloat(btn.getAttribute('data-speed')) || 1;
        segButtons.forEach(function (b) {
          var on = b === btn;
          b.classList.toggle('is-on', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        if (!reduceMotion && !state.raf) start();
      });
    });

    var audioCtx = null;
    var ding = function () {
      try {
        var Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        if (!audioCtx) audioCtx = new Ctx();
        if (audioCtx.state === 'suspended') audioCtx.resume();
        var t = audioCtx.currentTime;
        [1568, 2093, 2637, 3136].forEach(function (f, i) {
          var osc = audioCtx.createOscillator();
          var gain = audioCtx.createGain();
          osc.type = 'sine';
          osc.frequency.value = f;
          gain.gain.setValueAtTime(0.0001, t);
          gain.gain.exponentialRampToValueAtTime(0.16 / (i * 1.7 + 1), t + 0.006);
          gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start(t);
          osc.stop(t + 0.95);
        });
      } catch (e) { /* 静音也没关系 */ }
    };
    var bellBtn = document.getElementById('bell');
    var heroSvg = host.querySelector('svg');
    if (bellBtn && heroSvg) {
      bellBtn.addEventListener('click', function () {
        ding();
        heroSvg.classList.remove('is-ringing');
        void heroSvg.getBoundingClientRect();
        heroSvg.classList.add('is-ringing');
        window.setTimeout(function () { heroSvg.classList.remove('is-ringing'); }, 720);
      });
    }
  }

  /* ------------------------------------------------------------
     2. 路线
     ------------------------------------------------------------ */
  function profileSVG(points) {
    var w = 300, h = 62, p = 5;
    var max = Math.max.apply(null, points);
    var step = w / (points.length - 1);
    var coords = points.map(function (v, i) {
      return [i * step, h - p - (v / max) * (h - p * 2)];
    });
    var line = coords.map(function (q, i) {
      return (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1);
    }).join(' ');
    var area = line + ' L ' + w + ' ' + h + ' L 0 ' + h + ' Z';
    return '<div class="route__profile"><svg viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none" aria-hidden="true">' +
      '<path d="' + area + '" fill="currentColor" opacity=".12"/>' +
      '<path d="' + line + '" fill="none" stroke="currentColor" stroke-width="1.8" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"/>' +
      '<line x1="0" y1="' + (h - 0.5) + '" x2="' + w + '" y2="' + (h - 0.5) + '" stroke="currentColor" stroke-width="1" opacity=".18" vector-effect="non-scaling-stroke"/>' +
    '</svg></div>';
  }

  function routeCard(r) {
    var lv = levelOf(r.level);
    var card = document.createElement('article');
    card.className = 'route-card lvl-' + r.level;
    card.setAttribute('data-level', r.level);
    card.setAttribute('data-id', r.id);
    card.innerHTML =
      '<div class="route-card__top">' +
        '<span class="lvl">' + lv.label + ' · ' + lv.en + '</span>' +
        '<span class="route-card__no">' + r.no + '</span>' +
      '</div>' +
      '<h2>' + esc(r.name) + '</h2>' +
      '<p class="route-card__en">' + esc(r.en) + '</p>' +
      '<p class="route-card__blurb">' + esc(r.blurb) + '</p>' +
      profileSVG(r.profile) +
      '<dl class="route__stats">' +
        '<div><dt>距离</dt><dd>' + r.distance + '<small>km</small></dd></div>' +
        '<div><dt>爬升</dt><dd>' + r.climb + '<small>m</small></dd></div>' +
        '<div><dt>用时</dt><dd>' + timeShort(r.time) + '</dd></div>' +
        '<div><dt>均速</dt><dd>' + r.pace + '<small>km/h</small></dd></div>' +
      '</dl>' +
      '<div class="route__foot">' +
        '<div class="route__tags"><span class="tag">' + esc(r.surface) + '</span><span class="tag">' + esc(r.season) + '</span></div>' +
        '<button type="button" class="route__toggle" aria-expanded="false" aria-controls="more-' + r.id + '">' +
          '<span>详情</span><i>+</i>' +
        '</button>' +
      '</div>' +
      '<div class="route__more" id="more-' + r.id + '"><div><div class="route__more-inner">' +
        '<h3>途经点</h3>' +
        '<ul class="wp">' + r.waypoints.map(function (w) {
          return '<li><b>' + w.km + ' km</b><span>' + esc(w.name) + '</span></li>';
        }).join('') + '</ul>' +
        '<dl class="route__specs">' +
          '<div><dt>集合</dt><dd>' + esc(r.start) + ' · ' + esc(r.season) + '</dd></div>' +
          '<div><dt>补给</dt><dd>' + esc(r.support) + '</dd></div>' +
          '<div><dt>关门</dt><dd>' + esc(r.cutoff) + '</dd></div>' +
          '<div><dt>装备</dt><dd>' + esc(r.gear) + '</dd></div>' +
          '<div><dt>适合</dt><dd>' + esc(r.fit) + '</dd></div>' +
        '</dl>' +
        '<a class="route__cta" href="/?route=' + encodeURIComponent(r.id) + '">报名这条路线 <span>→</span></a>' +
      '</div></div></div>';
    return card;
  }

  var routeGrid = document.getElementById('route-grid');
  var routeCards = [];
  if (routeGrid) {
    D.routes.forEach(function (r) {
      var card = routeCard(r);
      routeGrid.appendChild(card);
      routeCards.push(card);
    });
    routeCards.forEach(function (card) {
      var btn = card.querySelector('.route__toggle');
      btn.addEventListener('click', function () {
        var open = card.classList.toggle('is-open');
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        btn.querySelector('span').textContent = open ? '收起' : '详情';
      });
    });

    var counts = { all: D.routes.length, rookie: 0, sport: 0, elite: 0 };
    D.routes.forEach(function (r) { counts[r.level] = (counts[r.level] || 0) + 1; });

    var filters = Array.prototype.slice.call(document.querySelectorAll('.filter'));
    var hint = document.querySelector('.routes__hint');
    filters.forEach(function (b) {
      var s = b.querySelector('span');
      var key = b.getAttribute('data-level');
      if (s && counts[key] !== undefined) s.textContent = counts[key];
    });
    filters.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var level = btn.getAttribute('data-level');
        filters.forEach(function (b) {
          var on = b === btn;
          b.classList.toggle('is-on', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        var shown = 0;
        routeCards.forEach(function (card) {
          var show = level === 'all' || card.getAttribute('data-level') === level;
          card.classList.toggle('is-hidden', !show);
          if (show) {
            shown++;
            card.classList.remove('is-entering');
            void card.offsetWidth;
            card.classList.add('is-entering');
          }
        });
        if (hint) {
          hint.textContent = level === 'all'
            ? '点开卡片，查看途经点与关门时间'
            : '正在显示 ' + shown + ' 条' + levelOf(level).label + '路线';
        }
      });
    });
  }

  /* ------------------------------------------------------------
     3. 车队与积分
     ------------------------------------------------------------ */
  function teamById(id) {
    return D.teams.filter(function (t) { return t.id === id; })[0];
  }

  var panel = document.getElementById('standings-panel');
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tab'));

  function boardTeams() {
    var list = D.teams.slice().sort(function (a, b) { return b.points - a.points; });
    var max = list[0].points;
    return '<table class="board"><thead><tr><th>#</th><th>车队</th><th class="bike">车架</th><th class="num">胜场</th><th class="num col-podium">领奖台</th><th>积分</th></tr></thead><tbody>' +
      list.map(function (t, i) {
        var w = Math.round((t.points / max) * 100);
        return '<tr style="--c:' + t.color + ';--w:' + w + '%">' +
          '<td class="pos">' + (i + 1) + '</td>' +
          '<td><div class="who"><i class="swatch"></i><div><b>' + esc(t.name) + '</b><em>' + esc(t.en) + '</em></div></div></td>' +
          '<td class="bike">' + esc(t.bike) + '</td>' +
          '<td class="num">' + t.wins + '</td>' +
          '<td class="num col-podium">' + t.podiums + '</td>' +
          '<td class="pts-cell"><div class="pts"><span class="pts__bar"><i></i></span><b>' + t.points + '</b></div></td>' +
        '</tr>';
      }).join('') + '</tbody></table>';
  }

  function boardRiders() {
    var list = D.riders.slice().sort(function (a, b) { return b.points - a.points; });
    var max = list[0].points;
    return '<table class="board"><thead><tr><th>#</th><th>车手</th><th class="bike">车队</th><th class="num col-podium">胜场</th><th>积分</th></tr></thead><tbody>' +
      list.map(function (r, i) {
        var t = teamById(r.team);
        var w = Math.round((r.points / max) * 100);
        return '<tr class="is-clickable" data-rider="' + esc(r.name) + '" title="查看 ' + esc(r.name) + ' 的档案" style="--c:' + t.color + ';--w:' + w + '%">' +
          '<td class="pos">' + (i + 1) + '</td>' +
          '<td><div class="who"><i class="swatch"></i><div><b>' + esc(r.name) + '</b><em>' + esc(r.role) + '</em></div></div></td>' +
          '<td class="bike">' + esc(t.name) + '</td>' +
          '<td class="num col-podium">' + r.wins + '</td>' +
          '<td class="pts-cell"><div class="pts"><span class="pts__bar"><i></i></span><b>' + r.points + '</b></div></td>' +
        '</tr>';
      }).join('') + '</tbody></table>';
  }

  function renderBoard(kind) {
    if (!panel) return;
    panel.innerHTML = kind === 'riders' ? boardRiders() : boardTeams();
  }

  if (panel) {
    renderBoard('teams');
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        tabs.forEach(function (t) {
          var on = t === tab;
          t.classList.toggle('is-on', on);
          t.setAttribute('aria-selected', on ? 'true' : 'false');
        });
        renderBoard(tab.getAttribute('data-board'));
      });
    });
  }

  var teamGrid = document.getElementById('team-grid');
  if (teamGrid) {
    D.teams.forEach(function (t) {
      var card = document.createElement('article');
      card.className = 'team-card';
      card.style.setProperty('--c', t.color);
      var opts = Object.assign({
        scene: 'paper',
        viewBox: '160 40 700 560',
        label: t.name + '车队，' + t.captain + '骑着队车'
      }, t.art);
      var roster = t.roster.map(function (name, i) {
        return '<button type="button" class="roster-chip' + (i === 0 ? ' roster-chip--lead' : '') +
          '" data-rider="' + esc(name) + '" title="查看 ' + esc(name) + ' 的档案">' + esc(name) + '</button>';
      }).join('');
      card.innerHTML =
        '<div class="team-card__bar"></div>' +
        '<div class="team-card__art">' + art.riderSVG('team-' + t.id, opts) + '</div>' +
        '<div class="team-card__body">' +
          '<div class="team-card__head">' +
            '<div><h2>' + esc(t.name) + '</h2><p class="team-card__en">' + esc(t.en) + '</p></div>' +
            '<div class="team-card__pts">' + t.points + '<span>赛季积分</span></div>' +
          '</div>' +
          '<p class="team-card__meta"><span>' + esc(t.base) + '</span><span>创立 ' + t.founded + '</span><span>' + esc(t.bike) + '</span></p>' +
          '<p class="team-card__blurb">' + esc(t.blurb) + '</p>' +
          '<div class="team-card__roster"><span>阵容 · 点击查看</span>' + roster + '</div>' +
        '</div>';
      teamGrid.appendChild(card);
    });
  }

  /* ------------------------------------------------------------
     4. 车手弹层（快速预览，含完整档案链接）
     ------------------------------------------------------------ */
  var modal = document.createElement('div');
  modal.className = 'modal';
  modal.id = 'rider-modal';
  modal.hidden = true;
  modal.innerHTML =
    '<div class="modal__backdrop" data-close></div>' +
    '<div class="modal__dialog" role="dialog" aria-modal="true" aria-labelledby="rider-modal-name">' +
      '<button type="button" class="modal__close" data-close aria-label="关闭车手档案">' +
        '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>' +
      '</button>' +
      '<div id="rider-modal-body"></div>' +
    '</div>';
  document.body.appendChild(modal);

  var modalBody = document.getElementById('rider-modal-body');
  var lastFocus = null;

  function openRider(name) {
    var r = D.riders.filter(function (x) { return x.name === name; })[0];
    if (!r) return;
    var t = teamById(r.team);
    var avatar = art.riderSVG('rider-' + r.number, Object.assign({
      scene: 'paper',
      viewBox: '440 52 320 320',
      label: r.name + ' 的头像'
    }, t.art));
    modalBody.innerHTML =
      '<div class="rider-sheet" style="--c:' + t.color + '">' +
        '<div class="rider-sheet__art" style="background:linear-gradient(180deg,' + t.art.bgTop + ',' + t.art.bgBottom + ')">' + avatar + '</div>' +
        '<div class="rider-sheet__main">' +
          '<p class="rider-sheet__team"><i class="swatch"></i>' + esc(t.name) + ' · ' + esc(t.en) + '</p>' +
          '<h2 id="rider-modal-name">' + esc(r.name) + '</h2>' +
          '<p class="rider-sheet__role">' + esc(r.role) + ' · #' + esc(r.number) + '</p>' +
          '<div class="rider-sheet__stats">' +
            '<div><b>' + r.points + '</b><span>积分</span></div>' +
            '<div><b>' + r.wins + '</b><span>胜场</span></div>' +
            '<div><b>' + r.podiums + '</b><span>领奖台</span></div>' +
          '</div>' +
          '<p class="rider-sheet__bio">' + esc(r.bio) + '</p>' +
          '<dl class="rider-sheet__meta">' +
            '<div><dt>高光</dt><dd>' + esc(r.best) + '</dd></div>' +
            '<div><dt>来自</dt><dd>' + esc(r.hometown) + '</dd></div>' +
            '<div><dt>习惯</dt><dd>' + esc(r.habit) + '</dd></div>' +
            '<div><dt>坐骑</dt><dd>' + esc(t.bike) + '</dd></div>' +
          '</dl>' +
          '<a class="rider-sheet__more" href="/rider?name=' + encodeURIComponent(r.name) + '">打开完整档案 →</a>' +
        '</div>' +
      '</div>';
    lastFocus = document.activeElement;
    var sbw = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.paddingRight = sbw + 'px';
    document.body.classList.add('is-locked');
    modal.hidden = false;
    window.requestAnimationFrame(function () { modal.classList.add('is-open'); });
    var closeBtn = modal.querySelector('.modal__close');
    if (closeBtn) closeBtn.focus();
  }

  function closeRider() {
    if (modal.hidden) return;
    modal.classList.remove('is-open');
    document.body.classList.remove('is-locked');
    document.body.style.paddingRight = '';
    window.setTimeout(function () { modal.hidden = true; }, 260);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  modal.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('[data-close]')) closeRider();
  });
  modal.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab') return;
    e.preventDefault();
    var c = modal.querySelector('.modal__close');
    if (c) c.focus();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeRider();
  });
  document.addEventListener('click', function (e) {
    var trigger = e.target.closest ? e.target.closest('[data-rider]') : null;
    if (trigger) {
      e.preventDefault();
      openRider(trigger.getAttribute('data-rider'));
    }
  });

  /* ------------------------------------------------------------
     5. 赛历与倒计时
     ------------------------------------------------------------ */
  var CAL = D.calendar;
  var nextRaceEl = document.getElementById('next-race');
  var roundsEl = document.getElementById('rounds');

  function roundDate(r) {
    return new Date(r.date + 'T' + r.time + ':00+08:00');
  }
  function roundLabel(d) {
    return pad(d.getMonth() + 1) + '.' + pad(d.getDate());
  }

  function nextRaceMarkup(next) {
    if (!next) {
      return '<p class="next-race__tag"><i></i>2026 赛季</p>' +
        '<h2>赛季已收官</h2>' +
        '<p class="next-race__meta">感谢每一位到场的人。2027 赛历正在画。</p>' +
        '<a class="btn btn--light btn--small" href="/#join">关注 2027 赛季</a>';
    }
    var route = D.routes.filter(function (r) { return r.id === next.route; })[0];
    var lv = levelOf(route.level);
    var d = roundDate(next);
    return '<p class="next-race__tag"><i></i>下一站 · R' + next.round + '</p>' +
      '<h2>' + esc(next.name) + '</h2>' +
      '<p class="next-race__meta">' + (d.getMonth() + 1) + ' 月 ' + d.getDate() + ' 日 ' + next.time + ' · ' +
        esc(route.start) + ' · ' + route.distance + ' km</p>' +
      '<div class="countdown" data-target="' + d.getTime() + '">' +
        '<div><b data-cd="d">--</b><span>天</span></div>' +
        '<div><b data-cd="h">--</b><span>时</span></div>' +
        '<div><b data-cd="m">--</b><span>分</span></div>' +
        '<div><b data-cd="s">--</b><span>秒</span></div>' +
      '</div>' +
      '<p class="next-race__note">' + lv.label + ' · ' + esc(route.support) + ' · 关门 ' + esc(route.cutoff) + '</p>' +
      '<a class="btn btn--light btn--small" href="/?race=' + encodeURIComponent(next.route) + '">报名收官战</a>' +
      '<svg class="next-race__deco" viewBox="0 0 200 200" aria-hidden="true">' +
        '<circle cx="100" cy="100" r="88" fill="none" stroke="currentColor" stroke-width="4"/>' +
        '<g stroke="currentColor" stroke-width="2">' +
          '<path d="M100 12v176M12 100h176M38 38l124 124M162 38 38 162"/>' +
        '</g>' +
      '</svg>';
  }

  function roundMarkup(r, now) {
    var route = D.routes.filter(function (x) { return x.id === r.route; })[0];
    var lv = levelOf(route.level);
    var d = roundDate(r);
    var isNext = d.getTime() > now && !CAL.some(function (x) {
      var dx = roundDate(x).getTime();
      return dx > now && dx < d.getTime();
    });
    var done = d.getTime() <= now;
    var status = done ? '已结束' : (isNext ? '下一站' : '未开始');
    return '<li class="round ' + (done ? 'is-done' : '') + (isNext ? ' is-next' : '') + '">' +
      '<span class="round__r">R' + r.round + '</span>' +
      '<span class="round__date">' + roundLabel(d) + '<small>2026</small></span>' +
      '<div>' +
        '<h3>' + esc(r.name) + ' <span class="lvl lvl-' + route.level + '">' + lv.label + '</span></h3>' +
        '<p class="round__route">' + esc(route.name) + ' · ' + route.distance + ' km</p>' +
      '</div>' +
      '<div class="round__side">' +
        (r.winner ? '<p class="round__winner">冠军 <b>' + esc(r.winner) + '</b></p>' : '') +
        '<span class="round__status">' + status + '</span>' +
      '</div>' +
    '</li>';
  }

  var cdTimer = null;
  function startCountdown() {
    var box = document.querySelector('.countdown');
    if (!box) return;
    var target = Number(box.getAttribute('data-target'));
    if (!target) return;
    var dEl = box.querySelector('[data-cd="d"]');
    var hEl = box.querySelector('[data-cd="h"]');
    var mEl = box.querySelector('[data-cd="m"]');
    var sEl = box.querySelector('[data-cd="s"]');

    function paint() {
      var diff = target - Date.now();
      if (diff <= 0) {
        dEl.textContent = '00'; hEl.textContent = '00'; mEl.textContent = '00'; sEl.textContent = '00';
        if (cdTimer) { window.clearInterval(cdTimer); cdTimer = null; }
        return;
      }
      var sec = Math.floor(diff / 1000);
      dEl.textContent = pad(Math.floor(sec / 86400));
      hEl.textContent = pad(Math.floor((sec % 86400) / 3600));
      mEl.textContent = pad(Math.floor((sec % 3600) / 60));
      sEl.textContent = pad(sec % 60);
    }
    paint();
    if (cdTimer) window.clearInterval(cdTimer);
    cdTimer = window.setInterval(paint, 1000);
  }

  if (nextRaceEl || roundsEl) {
    var now = Date.now();
    var next = CAL.filter(function (r) { return roundDate(r).getTime() > now; })[0] || null;
    if (nextRaceEl) nextRaceEl.innerHTML = nextRaceMarkup(next);
    if (roundsEl) roundsEl.innerHTML = CAL.map(function (r) { return roundMarkup(r, now); }).join('');
    startCountdown();
  }

  /* ------------------------------------------------------------
     6. 车手独立页 /rider?name=
     ------------------------------------------------------------ */
  var riderHost = document.getElementById('rider-page');
  if (riderHost) {
    var queryName = new URLSearchParams(window.location.search).get('name');
    var rider = D.riders.filter(function (x) { return x.name === queryName; })[0];

    if (!rider) {
      riderHost.innerHTML = '<div class="rider-page__empty"><h1>没有找到这位车手</h1>' +
        '<p>可能名字写错了。<a href="/teams">回到车队页</a>，从阵容里点一位。</p></div>';
    } else {
      var team = teamById(rider.team);
      var teammates = team.roster.filter(function (n) { return n !== rider.name; });
      var artOpts = Object.assign({
        scene: 'paper',
        viewBox: '160 40 700 560',
        label: rider.name + '骑着' + team.name + '队车'
      }, team.art);
      document.title = rider.name + ' · 车手档案 · Pelican Vélo';
      riderHost.style.setProperty('--c', team.color);
      riderHost.innerHTML =
        '<div class="rider-page__grid">' +
          '<div class="rider-page__art">' + art.riderSVG('rider-page-' + rider.number, artOpts) + '</div>' +
          '<div class="rider-page__body">' +
            '<p class="rider-page__team"><i class="swatch"></i>' + esc(team.name) + ' · ' + esc(team.en) + '</p>' +
            '<h1>' + esc(rider.name) + '</h1>' +
            '<p class="rider-page__role">' + esc(rider.role) + ' · #' + esc(rider.number) + '</p>' +
            '<div class="rider-page__stats">' +
              '<div><b>' + rider.points + '</b><span>赛季积分</span></div>' +
              '<div><b>' + rider.wins + '</b><span>胜场</span></div>' +
              '<div><b>' + rider.podiums + '</b><span>领奖台</span></div>' +
            '</div>' +
            '<p class="rider-page__bio">' + esc(rider.bio) + '</p>' +
            '<dl class="rider-page__meta">' +
              '<div><dt>高光</dt><dd>' + esc(rider.best) + '</dd></div>' +
              '<div><dt>来自</dt><dd>' + esc(rider.hometown) + '</dd></div>' +
              '<div><dt>习惯</dt><dd>' + esc(rider.habit) + '</dd></div>' +
              '<div><dt>坐骑</dt><dd>' + esc(team.bike) + '</dd></div>' +
            '</dl>' +
            '<p class="rider-page__links">同队：' + teammates.map(function (n) {
              return '<a href="/rider?name=' + encodeURIComponent(n) + '">' + esc(n) + '</a>';
            }).join('、') + ' · <a href="/teams">车队积分 →</a></p>' +
          '</div>' +
        '</div>';
    }
  }

  /* ------------------------------------------------------------
     7. 报名（写入后端，跳转邀请函）
     ------------------------------------------------------------ */
  var form = document.getElementById('join-form');
  var note = document.getElementById('join-note');
  var submitBtn = form ? form.querySelector('button[type="submit"]') : null;
  var levelSelect = document.getElementById('level');
  var contextBanner = document.getElementById('join-context');
  var contextTitle = document.getElementById('join-context-title');
  var contextMeta = document.getElementById('join-context-meta');
  var contextClear = document.getElementById('join-context-clear');
  var joinContext = null;
  var sending = false;

  function routeById(id) {
    return D.routes.filter(function (r) { return r.id === id; })[0];
  }

  function setJoinContext(ctx) {
    joinContext = ctx;
    if (!contextBanner) return;
    if (!ctx) {
      contextBanner.hidden = true;
      if (levelSelect) levelSelect.value = 'rookie';
      if (history.replaceState) history.replaceState(null, '', window.location.pathname);
      return;
    }
    contextBanner.hidden = false;
    if (contextTitle) contextTitle.textContent = ctx.title;
    if (contextMeta) contextMeta.textContent = ctx.meta;
    if (levelSelect) levelSelect.value = ctx.level;
  }

  if (form && contextBanner) {
    var qs = new URLSearchParams(window.location.search);
    var raceId = qs.get('race');
    var routeId = qs.get('route');
    var chosen = routeById(raceId || routeId || '');
    if (chosen) {
      if (raceId) {
        var rounds = CAL.filter(function (r) { return r.route === chosen.id; });
        var round = rounds.sort(function (a, b) { return roundDate(b) - roundDate(a); })[0];
        var title = round ? round.name : chosen.name;
        var meta = round
          ? (roundDate(round).getMonth() + 1) + ' 月 ' + roundDate(round).getDate() + ' 日 ' + round.time + ' · ' + chosen.distance + ' km'
          : chosen.distance + ' km';
        setJoinContext({ route: chosen.id, kind: 'race', level: chosen.level, title: title, meta: meta });
      } else {
        setJoinContext({
          route: chosen.id,
          kind: 'route',
          level: chosen.level,
          title: chosen.name,
          meta: '每周日 06:40 · ' + chosen.start + ' · ' + chosen.distance + ' km'
        });
      }
    }
    if (contextClear) {
      contextClear.addEventListener('click', function () { setJoinContext(null); });
    }
    if (joinContext || window.location.hash === '#join') {
      window.setTimeout(function () {
        var joinSection = document.getElementById('join');
        if (joinSection) joinSection.scrollIntoView({ behavior: 'auto', block: 'start' });
      }, 120);
    }
  }

  function setNote(text, kind) {
    if (!note) return;
    note.textContent = text;
    note.classList.remove('is-ok', 'is-demo', 'is-error');
    if (kind) note.classList.add('is-' + kind);
  }

  if (form && note) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (sending) return;

      var honey = form.querySelector('input[name="_honey"]');
      if (honey && honey.value) { setNote('收到了，谢谢你。', 'ok'); return; }

      var nameInput = document.getElementById('name');
      var input = document.getElementById('email');
      var levelSel = document.getElementById('level');
      var value = input ? input.value.trim() : '';
      var name = nameInput ? nameInput.value.trim() : '';

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        setNote('这个邮箱好像被海风吹乱了，再检查一下？', 'error');
        if (input) input.focus();
        return;
      }

      var lv = levelSel ? levelOf(levelSel.value) : LEVELS.rookie;
      sending = true;
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.dataset.label = submitBtn.textContent;
        submitBtn.textContent = '正在生成…';
      }
      setNote('正在把它交给海风…', null);

      fetch('/api/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: value,
          level: lv.key,
          name: name,
          event: joinContext ? joinContext.route : '',
          kind: joinContext ? joinContext.kind : ''
        })
      }).then(function (res) {
        return res.json().then(function (data) {
          if (!res.ok || !data.ok) throw new Error((data && data.error) || 'signup_failed');
          return data;
        });
      }).then(function (data) {
        setNote('邀请函已生成，正在打开…', 'ok');
        window.location.href = data.inviteUrl;
      }).catch(function (err) {
        var msg = err && err.message === 'rate_limited'
          ? '试得有点频繁，等一分钟再来。'
          : '报名服务没有响应。请稍后再试，或通过网址访问本站。';
        setNote(msg, 'error');
        sending = false;
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = submitBtn.dataset.label || '生成邀请函';
        }
      });
    });
  }

  /* ------------------------------------------------------------
     8. 入场 / 导航 / 锚点 / 回到顶部
     ------------------------------------------------------------ */
  var revealables = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });
    revealables.forEach(function (node) { io.observe(node); });
  } else {
    revealables.forEach(function (node) { node.classList.add('in'); });
  }

  var nav = document.getElementById('nav');
  if (nav) {
    var onScroll = function () { nav.classList.toggle('is-scrolled', window.scrollY > 8); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  var navLinks = Array.prototype.slice.call(document.querySelectorAll('[data-nav]'));
  var sections = navLinks.map(function (a) { return document.getElementById(a.getAttribute('data-nav')); }).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    var navIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (a) {
          a.classList.toggle('is-active', a.getAttribute('data-nav') === entry.target.id);
        });
      });
    }, { rootMargin: '-42% 0px -52% 0px' });
    sections.forEach(function (s) { navIo.observe(s); });
  }

  var goToSection = function (id) {
    var target = document.getElementById(id);
    if (!target) return false;
    target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    try { history.replaceState(null, '', '#' + id); } catch (err) { /* 忽略 */ }
    return true;
  };
  Array.prototype.forEach.call(document.querySelectorAll('a[href^="#"]'), function (a) {
    a.addEventListener('click', function (e) {
      var href = a.getAttribute('href');
      if (!href || href.length < 2) return;
      var id = href.slice(1);
      if (!document.getElementById(id)) return;
      e.preventDefault();
      goToSection(id);
    });
  });

  var toTop = document.createElement('button');
  toTop.type = 'button';
  toTop.className = 'to-top';
  toTop.id = 'to-top';
  toTop.setAttribute('aria-label', '回到顶部');
  toTop.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 19V6M6 12l6-6 6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  document.body.appendChild(toTop);
  var syncTop = function () { toTop.classList.toggle('is-on', window.scrollY > 700); };
  syncTop();
  window.addEventListener('scroll', syncTop, { passive: true });
  toTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  });
})();
