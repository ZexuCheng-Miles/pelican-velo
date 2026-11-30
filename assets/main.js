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
  var nextCal = D.calendar.filter(function (r) {
    return new Date(r.date + 'T' + r.time + ':00+08:00').getTime() > Date.now();
  })[0] || D.calendar[D.calendar.length - 1];
  var NAV = [
    { id: 'routes', href: '/routes', label: '路线' },
    { id: 'teams', href: '/teams', label: '车队' },
    { id: 'race', href: '/race?round=' + nextCal.round, label: '比赛' },
    { id: 'results', href: '/results', label: '成绩' },
    { id: 'journal', href: '/journal', label: '笔记' },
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
              var on = n.id === PAGE ? ' class="is-active" aria-current="page"' : '';
              return '<a href="' + n.href + '" data-nav="' + n.id + '"' + on + '>' + n.label + '</a>';
            }).join('') +
          '</nav>' +
          '<a class="btn btn--small" href="' + (PAGE === 'home' ? '#join' : '/#join') + '">加入我们</a>' +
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
            '<a href="/routes">路线库</a><a href="/teams">车队积分</a><a href="/race?round=' + nextCal.round + '">比赛</a><a href="/results">成绩</a><a href="/journal">笔记</a><a href="/compare?team=scarlet">队友对比</a><a href="/calendar">赛历</a><a href="/#join">加入</a>' +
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

    var navEl = document.getElementById('nav');
    function setNavH() {
      if (navEl) document.documentElement.style.setProperty('--nav-h', navEl.offsetHeight + 'px');
    }
    setNavH();
    window.addEventListener('resize', setNavH);
    window.addEventListener('load', setNavH);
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
          '<a class="team-card__compare" href="/compare?team=' + t.id + '">队友对比 →</a>' +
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
      '<a class="race-hero__link" href="/race?round=' + next.round + '">进入比赛 →</a>' +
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
        '<h3><a href="/race?round=' + r.round + '">' + esc(r.name) + '</a> <span class="lvl lvl-' + route.level + '">' + lv.label + '</span></h3>' +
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
     5.5 比赛中心 /race?round=
     ------------------------------------------------------------ */
  var raceHero = document.getElementById('race-hero');

  function addMinutes(t, delta) {
    var p = t.split(':').map(Number);
    var m = p[0] * 60 + p[1] + delta;
    m = ((m % 1440) + 1440) % 1440;
    return pad(Math.floor(m / 60)) + ':' + pad(m % 60);
  }

  function renderRacePage() {
    var q = new URLSearchParams(window.location.search);
    var wanted = Number(q.get('round'));
    var idx = CAL.findIndex(function (r) { return r.round === wanted; });
    if (idx < 0) idx = CAL.findIndex(function (r) { return roundDate(r).getTime() > Date.now(); });
    if (idx < 0) idx = CAL.length - 1;

    var r = CAL[idx];
    var route = D.routes.filter(function (x) { return x.id === r.route; })[0];
    var lv = levelOf(route.level);
    var d = roundDate(r);
    var now = Date.now();
    var isPast = d.getTime() <= now;
    var nextIdx = CAL.findIndex(function (x) { return roundDate(x).getTime() > now; });
    var isNext = idx === nextIdx;
    var status = isPast ? '已完赛' : (isNext ? '下一站' : '未开始');
    var win = r.results && r.results[0] ? r.results[0] : null;
    var winTeam = win ? teamById(win.team) : null;

    document.title = r.name + ' · R' + r.round + ' · Pelican Vélo';
    var metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', r.name + '：' + route.name + '，' + route.distance + ' 公里，' +
        (d.getMonth() + 1) + ' 月 ' + d.getDate() + ' 日 ' + r.time + ' 发车。');
    }

    var actions = isPast
      ? '<a class="btn btn--light" href="#results">查看成绩</a>' +
        '<a class="race-hero__link" href="/?route=' + route.id + '">报名这条路线 →</a>'
      : '<a class="btn btn--light" href="/?race=' + route.id + '">报名这场比赛</a>' +
        '<a class="race-hero__link" href="/routes">查看路线 →</a>';

    var side = '<div class="race-hero__no">' + pad(r.round) + '</div>' +
      (isPast && win
        ? '<div class="race-hero__winner"><span>冠军</span><b>' + esc(win.rider) + '</b><em>' +
          esc(winTeam ? winTeam.name : '') + ' · ' + esc(win.time) + '</em></div>'
        : '<div class="countdown" data-target="' + d.getTime() + '">' +
            '<div><b data-cd="d">--</b><span>天</span></div>' +
            '<div><b data-cd="h">--</b><span>时</span></div>' +
            '<div><b data-cd="m">--</b><span>分</span></div>' +
            '<div><b data-cd="s">--</b><span>秒</span></div>' +
          '</div><p class="race-hero__note">距发车 · 当地时间</p>');

    raceHero.innerHTML =
      '<div class="wrap race-hero__inner">' +
        '<div class="race-hero__copy">' +
          '<p class="race-hero__kicker"><span>ROUND ' + pad(r.round) + ' · 2026 赛季</span>' +
            '<span class="race-hero__status">' + status + '</span></p>' +
          '<h1>' + esc(r.name) + '</h1>' +
          '<p class="race-hero__meta">' + esc(route.name) + ' · ' + (d.getMonth() + 1) + ' 月 ' + d.getDate() +
            ' 日 ' + r.time + ' · ' + route.distance + ' km · 爬升 ' + route.climb + ' m</p>' +
          '<div class="race-hero__actions">' + actions + '</div>' +
        '</div>' +
        '<div class="race-hero__side">' + side + '</div>' +
      '</div>';

    var stats = document.getElementById('race-stats');
    if (stats) {
      var cutoffShort = route.cutoff.split('·')[0].trim();
      stats.innerHTML = '<div class="wrap race-stats">' + [
        ['日期', (d.getMonth() + 1) + ' 月 ' + d.getDate() + ' 日'],
        ['发车', r.time],
        ['距离', route.distance + ' km'],
        ['爬升', route.climb + ' m'],
        ['关门', cutoffShort],
        ['路面', route.surface]
      ].map(function (x) {
        return '<div><span>' + x[0] + '</span><b>' + esc(x[1]) + '</b></div>';
      }).join('') + '</div>';
    }

    var resultsBlock;
    if (isPast && r.results) {
      resultsBlock =
        '<section class="race-card" id="results">' +
          '<header class="race-card__head"><h2>比赛成绩</h2><span>前五名</span></header>' +
          '<table class="race-table"><thead><tr><th class="num">名次</th><th>车手</th><th>车队</th><th class="num">用时</th><th class="num">差距</th></tr></thead><tbody>' +
          r.results.map(function (x) {
            var t = teamById(x.team);
            return '<tr' + (x.pos === 1 ? ' class="is-win"' : '') + '>' +
              '<td class="num">' + pad(x.pos) + '</td>' +
              '<td><a href="/rider?name=' + encodeURIComponent(x.rider) + '">' + esc(x.rider) + '</a></td>' +
              '<td>' + esc(t ? t.name : '') + '</td>' +
              '<td class="num">' + esc(x.time) + '</td>' +
              '<td class="num">' + esc(x.gap) + '</td>' +
            '</tr>';
          }).join('') +
          '</tbody></table>' +
        '</section>';
    } else {
      var startRows = D.riders.slice().sort(function (a, b) {
        return Number(a.number) - Number(b.number);
      }).map(function (x) {
        var t = teamById(x.team);
        return '<tr>' +
          '<td class="num">' + esc(x.number) + '</td>' +
          '<td><a href="/rider?name=' + encodeURIComponent(x.name) + '">' + esc(x.name) + '</a></td>' +
          '<td>' + esc(t ? t.name : '') + '</td>' +
          '<td>' + esc(x.role) + '</td>' +
        '</tr>';
      }).join('');
      resultsBlock =
        '<section class="race-card" id="startlist">' +
          '<header class="race-card__head"><h2>发车名单</h2><span>' + D.riders.length + ' 位车手</span></header>' +
          '<table class="race-table"><thead><tr><th class="num">号码</th><th>车手</th><th>车队</th><th>角色</th></tr></thead><tbody>' +
          startRows + '</tbody></table>' +
        '</section>';
    }

    var timeRows = [
      [-80, '签到 · 领号码牌'],
      [-50, '赛前简报'],
      [-30, '检录 · 器材检查'],
      [0, '发车']
    ].map(function (x) {
      return '<tr><td class="num">' + addMinutes(r.time, x[0]) + '</td><td>' + x[1] + '</td></tr>';
    }).join('') +
      '<tr><td class="num">—</td><td>关门 · ' + esc(route.cutoff) + '</td></tr>' +
      '<tr><td class="num">赛后</td><td>颁奖</td></tr>';

    var main = document.getElementById('race-main');
    if (main) {
      main.innerHTML =
        '<section class="race-card">' +
          '<header class="race-card__head"><h2>路线剖面</h2><span>' + route.distance + ' km · 爬升 ' + route.climb + ' m</span></header>' +
          '<div class="race-profile">' + profileSVG(route.profile) + '</div>' +
          '<ol class="race-waypoints">' + route.waypoints.map(function (w) {
            return '<li><b>' + w.km + ' km</b><span>' + esc(w.name) + '</span></li>';
          }).join('') + '</ol>' +
        '</section>' +
        '<section class="race-card">' +
          '<header class="race-card__head"><h2>比赛时间表</h2><span>当地时间</span></header>' +
          '<table class="race-table race-table--times"><tbody>' + timeRows + '</tbody></table>' +
        '</section>' +
        resultsBlock +
        '<section class="race-card">' +
          '<header class="race-card__head"><h2>' + (isPast ? '赛后简报' : '赛前前瞻') + '</h2><span>R' + r.round + '</span></header>' +
          '<p class="race-report">' + esc(r.report) + '</p>' +
        '</section>';
    }

    var sideEl = document.getElementById('race-side');
    if (sideEl) {
      var riderRows = D.riders.slice().sort(function (a, b) { return b.points - a.points; }).slice(0, 6)
        .map(function (x, i) {
          var t = teamById(x.team);
          return '<li><span>' + pad(i + 1) + '</span><div><b><a href="/rider?name=' +
            encodeURIComponent(x.name) + '">' + esc(x.name) + '</a></b><em>' +
            esc(t ? t.name : '') + '</em></div><strong>' + x.points + '</strong></li>';
        }).join('');
      var teamRows = D.teams.slice().sort(function (a, b) { return b.points - a.points; }).slice(0, 6)
        .map(function (x, i) {
          return '<li><span>' + pad(i + 1) + '</span><div><b>' + esc(x.name) + '</b><em>' +
            esc(x.base) + '</em></div><strong>' + x.points + '</strong></li>';
        }).join('');

      sideEl.innerHTML =
        '<section class="race-card"><header class="race-card__head"><h2>车手积分</h2><a href="/teams">全部 →</a></header>' +
          '<ol class="race-standings">' + riderRows + '</ol></section>' +
        '<section class="race-card"><header class="race-card__head"><h2>车队积分</h2><a href="/teams">全部 →</a></header>' +
          '<ol class="race-standings">' + teamRows + '</ol></section>' +
        '<section class="race-card"><header class="race-card__head"><h2>赛场信息</h2><span>' + lv.label + ' · ' + lv.en + '</span></header>' +
          '<dl class="race-facts">' +
            '<div><dt>集合</dt><dd>' + esc(route.start) + '</dd></div>' +
            '<div><dt>补给</dt><dd>' + esc(route.support) + '</dd></div>' +
            '<div><dt>装备</dt><dd>' + esc(route.gear) + '</dd></div>' +
            '<div><dt>关门</dt><dd>' + esc(route.cutoff) + '</dd></div>' +
          '</dl>' +
        '</section>' +
        (isPast ? '' : '<section class="race-card race-card--cta"><p class="race-card__kicker">这场比赛</p>' +
          '<h2>还有位置</h2><p>报名后立即生成邀请函，也能加进日历。</p>' +
          '<a class="btn btn--small" href="/?race=' + route.id + '">报名这场比赛</a></section>');
    }

    var switchEl = document.getElementById('race-switch');
    if (switchEl) {
      var prev = CAL[idx - 1];
      var next = CAL[idx + 1];
      switchEl.innerHTML =
        (prev ? '<a class="race-switch__item" href="/race?round=' + prev.round + '"><span>上一站 · R' +
          prev.round + '</span><b>' + esc(prev.name) + '</b></a>' : '<span></span>') +
        (next ? '<a class="race-switch__item race-switch__next" href="/race?round=' + next.round +
          '"><span>下一站 · R' + next.round + '</span><b>' + esc(next.name) + '</b></a>' : '<span></span>');
    }

    startCountdown();
  }

  if (raceHero) renderRacePage();

  /* ------------------------------------------------------------
     5.6 首页赛场笔记
     ------------------------------------------------------------ */
  var journalGrid = document.getElementById('journal-grid');
  if (journalGrid && D.journal) {
    journalGrid.innerHTML = D.journal.slice(0, 3).map(function (c) {
      return '<a class="journal-card" href="' + c.href + '">' +
        '<span class="journal-card__kicker">' + esc(c.tag) + ' · ' + mdDate(c.date) + '</span>' +
        '<h3>' + esc(c.title) + '</h3>' +
        '<p>' + esc(c.excerpt) + '</p>' +
        '<span class="journal-card__foot">读 ' + esc(c.read) + ' →</span>' +
      '</a>';
    }).join('');
  }

  /* ------------------------------------------------------------
     5.7 赛季成绩 /results
     ------------------------------------------------------------ */
  var resultsHero = document.getElementById('results-hero');

  function mdDate(s) {
    return s.slice(5).replace('-', '.');
  }

  function renderResultsPage() {
    var done = CAL.filter(function (r) { return r.results && r.results.length; });
    var totalKm = done.reduce(function (sum, r) {
      var rt = D.routes.filter(function (x) { return x.id === r.route; })[0];
      return sum + (rt ? rt.distance : 0);
    }, 0);
    var winners = {};
    done.forEach(function (r) { winners[r.winner] = true; });
    var winnerCount = Object.keys(winners).length;
    var next = CAL.filter(function (r) { return !r.results; })[0] || CAL[CAL.length - 1];
    var nextDate = next ? new Date(next.date + 'T00:00:00+08:00') : null;
    var nextRoute = next ? D.routes.filter(function (x) { return x.id === next.route; })[0] : null;

    var progress = CAL.map(function (r) {
      return '<i class="' + (r.results ? 'is-done' : 'is-next') + '"></i>';
    }).join('');
    var progressLabels = CAL.map(function (r) { return '<span>R' + r.round + '</span>'; }).join('');
    var nextCard = next ? '<a class="results-next" href="/race?round=' + next.round + '">' +
      '<span class="results-next__kicker">下一站 · R' + next.round + '</span>' +
      '<strong>' + esc(next.name) + '</strong>' +
      '<span class="results-next__meta">' + (nextDate.getMonth() + 1) + ' 月 ' + nextDate.getDate() +
        ' 日 · ' + next.time + ' · ' + (nextRoute ? nextRoute.distance : '') + ' km</span>' +
      '<span class="results-next__cta">进入比赛 <i>→</i></span>' +
    '</a>' : '';

    resultsHero.innerHTML =
      '<div class="wrap">' +
        '<div class="results-hero__grid">' +
          '<div class="results-hero__copy">' +
            '<p class="eyebrow eyebrow--light"><span class="eyebrow__dot"></span>RESULTS · 2026 赛季</p>' +
            '<h1 class="results-hero__title">七站战罢，<br>只差最后一站</h1>' +
            '<p class="results-hero__sub">' + done.length + ' 站冠军、' + winnerCount + ' 位赢家、' +
              totalKm + ' 公里的海岸线。' +
              (nextDate ? ' ' + (nextDate.getMonth() + 1) + ' 月 ' + nextDate.getDate() + ' 日收官。' : '') +
            '</p>' +
            '<div class="results-progress">' +
              '<div class="results-progress__bar">' + progress + '</div>' +
              '<div class="results-progress__labels">' + progressLabels + '</div>' +
              '<p>赛季进度 ' + done.length + ' / ' + CAL.length + '</p>' +
            '</div>' +
          '</div>' +
          nextCard +
        '</div>' +
        '<div class="results-stats">' +
          '<div><b>' + pad(done.length) + '</b><span>已完赛</span></div>' +
          '<div><b>' + pad(winnerCount) + '</b><span>分站冠军</span></div>' +
          '<div><b>' + totalKm + '</b><span>已骑公里</span></div>' +
          '<div><b>' + (nextDate ? (nextDate.getMonth() + 1) + '.' + pad(nextDate.getDate()) : '—') + '</b><span>收官战</span></div>' +
        '</div>' +
      '</div>';

    var rows = CAL.map(function (r) {
      var rt = D.routes.filter(function (x) { return x.id === r.route; })[0];
      var t = r.team ? teamById(r.team) : null;
      var d = new Date(r.date + 'T00:00:00+08:00');
      var win = r.results && r.results[0];
      return '<tr' + (r.results ? '' : ' class="is-next"') + '>' +
        '<td class="num"><span class="round-badge">R' + r.round + '</span></td>' +
        '<td class="num mono">' + pad(d.getMonth() + 1) + '.' + pad(d.getDate()) + '</td>' +
        '<td><a class="results-race" href="/race?round=' + r.round + '">' + esc(r.name) + '</a><span class="results-table__route">' + esc(rt.name) + '</span></td>' +
        '<td>' + (win ? '<a class="results-rider" href="/rider?name=' + encodeURIComponent(win.rider) + '">' + esc(win.rider) + '</a>' : '<span class="status-pill">待发车</span>') + '</td>' +
        '<td>' + (t ? '<span class="team-dot" style="--dot:' + t.color + '"></span>' + esc(t.name) : '—') + '</td>' +
        '<td class="num mono">' + (win ? esc(win.time) : '—') + '</td>' +
        '<td class="num"><a class="results-table__go" href="/race?round=' + r.round + '">→</a></td>' +
      '</tr>';
    }).join('');

    var mobileRows = CAL.map(function (r) {
      var rt = D.routes.filter(function (x) { return x.id === r.route; })[0];
      var t = r.team ? teamById(r.team) : null;
      var d = new Date(r.date + 'T00:00:00+08:00');
      var win = r.results && r.results[0];
      return '<a class="result-row" href="/race?round=' + r.round + '">' +
        '<span class="result-row__r">R' + r.round + '</span>' +
        '<span class="result-row__race"><b>' + esc(r.name) + '</b><em>' +
          pad(d.getMonth() + 1) + '.' + pad(d.getDate()) + ' · ' + esc(rt.name) + ' · ' + rt.distance + ' km</em></span>' +
        '<span class="result-row__win">' + (win
          ? '<b>' + esc(win.rider) + '</b><em>' +
            (t ? '<span class="team-dot" style="--dot:' + t.color + '"></span>' : '') +
            esc(t ? t.name : '') + ' · ' + esc(win.time) + '</em>'
          : '<span class="status-pill">待发车</span><em>12 位车手</em>') + '</span>' +
        '<span class="result-row__go">→</span>' +
      '</a>';
    }).join('');

    var riderRows = D.riders.slice().sort(function (a, b) { return b.points - a.points; })
      .map(function (x, i) {
        var t = teamById(x.team);
        var rank = i + 1;
        return '<tr' + (rank <= 3 ? ' class="is-top is-top-' + rank + '"' : '') + '>' +
          '<td class="num"><span class="rank-badge rank-badge--' + rank + '">' + pad(rank) + '</span></td>' +
          '<td><a class="results-rider" href="/rider?name=' + encodeURIComponent(x.name) + '">' + esc(x.name) + '</a></td>' +
          '<td>' + (t ? '<span class="team-dot" style="--dot:' + t.color + '"></span>' + esc(t.name) : '') + '</td>' +
          '<td class="num mono">' + x.points + '</td>' +
          '<td class="num mono">' + x.wins + '</td>' +
          '<td class="num mono">' + x.podiums + '</td></tr>';
      }).join('');

    var teamRows = D.teams.slice().sort(function (a, b) { return b.points - a.points; })
      .map(function (x, i) {
        var rank = i + 1;
        return '<tr' + (rank <= 3 ? ' class="is-top is-top-' + rank + '"' : '') + '>' +
          '<td class="num"><span class="rank-badge rank-badge--' + rank + '">' + pad(rank) + '</span></td>' +
          '<td><span class="team-dot" style="--dot:' + x.color + '"></span>' + esc(x.name) + '</td>' +
          '<td>' + esc(x.base) + '</td>' +
          '<td class="num mono">' + x.points + '</td>' +
          '<td class="num mono">' + x.wins + '</td></tr>';
      }).join('');

    var podiumCards = done.map(function (r) {
      var d = new Date(r.date + 'T00:00:00+08:00');
      var winTeam = r.results[0].team ? teamById(r.results[0].team) : null;
      var top = r.results.slice(0, 3).map(function (x, i) {
        var t = teamById(x.team);
        return '<li><span class="podium-pos podium-pos--' + (i + 1) + '">' + (i + 1) + '</span>' +
          '<b>' + esc(x.rider) + '</b>' +
          '<em>' + (t ? '<span class="team-dot" style="--dot:' + t.color + '"></span>' : '') + esc(t ? t.name : '') + '</em></li>';
      }).join('');
      return '<a class="podium-card" href="/race?round=' + r.round + '">' +
        '<span class="podium-card__bar" style="background:' + (winTeam ? winTeam.color : 'var(--coral)') + '"></span>' +
        '<span class="podium-card__no">' + pad(r.round) + '</span>' +
        '<header><span>R' + r.round + ' · ' + (d.getMonth() + 1) + '.' + pad(d.getDate()) + '</span>' +
          '<h3>' + esc(r.name) + '</h3></header>' +
        '<ol>' + top + '</ol>' +
        '<div class="podium-card__foot"><span class="podium-card__time">' + esc(r.results[0].time) + '</span>' +
          '<span class="podium-card__go">比赛中心 →</span></div>' +
      '</a>';
    }).join('');

    var nextPodium = next ? '<a class="podium-card podium-card--next" href="/race?round=' + next.round + '">' +
      '<span class="podium-card__bar" style="background:var(--gold)"></span>' +
      '<span class="podium-card__no">' + pad(next.round) + '</span>' +
      '<header><span>R' + next.round + ' · ' + (nextDate.getMonth() + 1) + '.' + pad(nextDate.getDate()) + '</span>' +
        '<h3>' + esc(next.name) + '</h3></header>' +
      '<div class="podium-next"><span class="status-pill">待发车</span><p>12 位车手 · ' +
        (nextRoute ? nextRoute.distance : '') + ' km 个人计时</p></div>' +
      '<div class="podium-card__foot"><span class="podium-card__time">' +
        (nextDate.getMonth() + 1) + '.' + pad(nextDate.getDate()) + '</span>' +
        '<span class="podium-card__go">进入比赛 →</span></div>' +
    '</a>' : '';

    var body = document.getElementById('results-body');
    body.innerHTML =
      '<section class="results-block" id="rounds">' +
        '<header class="results-block__head">' +
          '<div><span class="results-block__kicker">RACE RESULTS</span><h2>分站成绩</h2></div>' +
          '<span>R1–R8 · 2026</span>' +
        '</header>' +
        '<div class="results-table-wrap"><table class="results-table">' +
          '<thead><tr><th class="num">站</th><th class="num">日期</th><th>比赛</th><th>冠军</th><th>车队</th><th class="num">用时</th><th></th></tr></thead>' +
          '<tbody>' + rows + '</tbody>' +
        '</table></div>' +
        '<div class="results-mobile">' + mobileRows + '</div>' +
      '</section>' +
      '<div class="results-two">' +
        '<section class="results-block" id="riders">' +
          '<header class="results-block__head">' +
            '<div><span class="results-block__kicker">RIDER STANDINGS</span><h2>车手积分</h2></div>' +
            '<a href="/teams">完整榜单 →</a>' +
          '</header>' +
          '<div class="results-table-wrap"><table class="results-table results-table--compact"><thead><tr><th class="num">#</th><th>车手</th><th>车队</th><th class="num">积分</th><th class="num">胜场</th><th class="num">领奖台</th></tr></thead><tbody>' +
            riderRows + '</tbody></table></div>' +
        '</section>' +
        '<section class="results-block" id="teams">' +
          '<header class="results-block__head">' +
            '<div><span class="results-block__kicker">TEAM STANDINGS</span><h2>车队积分</h2></div>' +
            '<a href="/teams">完整榜单 →</a>' +
          '</header>' +
          '<div class="results-table-wrap"><table class="results-table results-table--compact"><thead><tr><th class="num">#</th><th>车队</th><th>基地</th><th class="num">积分</th><th class="num">胜场</th></tr></thead><tbody>' +
            teamRows + '</tbody></table></div>' +
        '</section>' +
      '</div>' +
      '<section class="results-block" id="podiums">' +
        '<header class="results-block__head">' +
          '<div><span class="results-block__kicker">PODIUMS</span><h2>领奖台</h2></div>' +
          '<span>前七站 + 收官战</span>' +
        '</header>' +
        '<div class="podium-grid">' + podiumCards + nextPodium + '</div>' +
      '</section>';

    function scrollToHash() {
      if (!window.location.hash) return;
      var anchor = document.querySelector(window.location.hash);
      if (anchor) anchor.scrollIntoView({ block: 'start' });
    }
    if (window.location.hash) {
      window.setTimeout(scrollToHash, 80);
      window.addEventListener('load', scrollToHash);
    }
  }

  if (resultsHero) renderResultsPage();

  /* ------------------------------------------------------------
     5.8 赛场笔记 /journal
     ------------------------------------------------------------ */
  var journalHero = document.getElementById('journal-hero');

  function journalTagColor(tag) {
    var map = {
      '比赛': 'var(--coral)',
      '车队': 'var(--gold)',
      '路线': 'var(--sea)',
      '人物': '#8A6A9A',
      '前瞻': 'var(--gold)'
    };
    return map[tag] || 'var(--ink-mute)';
  }

  function renderJournalPage() {
    var J = D.journal || [];
    if (!J.length) return;

    var tags = ['全部'];
    J.forEach(function (x) { if (tags.indexOf(x.tag) < 0) tags.push(x.tag); });
    var feature = J[0];

    journalHero.innerHTML =
      '<div class="wrap journal-hero__grid">' +
        '<div class="journal-hero__copy">' +
          '<p class="eyebrow eyebrow--light"><span class="eyebrow__dot"></span>JOURNAL · 赛场笔记</p>' +
          '<h1 class="journal-hero__title">海岸线上的<br>比赛、人和路线</h1>' +
          '<p class="journal-hero__sub">' + J.length + ' 篇笔记，来自 2026 赛季。比赛报告、车队动态、路线故事。</p>' +
        '</div>' +
        '<div class="journal-cover">' +
          '<span class="journal-cover__kicker">JOURNAL · ' + pad(J.length) + '</span>' +
          '<span class="journal-cover__no">' + pad(J.length) + '</span>' +
          '<strong>2026 赛季</strong>' +
          '<p>比赛、车队、路线、人物。<br>赛后第二天更新。</p>' +
          '<div class="journal-cover__tags">' +
            tags.slice(1).map(function (t) {
              return '<span style="--tag:' + journalTagColor(t) + '"><i class="tag-dot"></i>' + t + ' ' +
                J.filter(function (x) { return x.tag === t; }).length + '</span>';
            }).join('') +
          '</div>' +
          '<span class="journal-cover__latest">最新 · ' + mdDate(feature.date) + '</span>' +
        '</div>' +
      '</div>';

    var tabs = document.getElementById('journal-tabs');
    tabs.innerHTML = tags.map(function (tag, i) {
      var count = tag === '全部' ? J.length : J.filter(function (x) { return x.tag === tag; }).length;
      return '<button type="button" class="journal-tab' + (i === 0 ? ' is-on' : '') + '" data-tag="' + tag +
        '" aria-pressed="' + (i === 0) + '" style="--tag:' + journalTagColor(tag) + '">' +
        (tag === '全部' ? '' : '<i class="tag-dot"></i>') + tag + ' <span>' + count + '</span></button>';
    }).join('');

    var featureEl = document.getElementById('journal-feature');
    featureEl.innerHTML = '<a class="journal-feature__card" href="' + feature.href +
      '" style="--tag:' + journalTagColor(feature.tag) + '">' +
      '<span class="journal-feature__flag">封面故事</span>' +
      '<span class="journal-card__kicker"><i class="tag-dot"></i>' + esc(feature.tag) + ' · ' + mdDate(feature.date) + '</span>' +
      '<h2>' + esc(feature.title) + '</h2>' +
      '<p>' + esc(feature.excerpt) + '</p>' +
      '<span class="journal-feature__meta">读 ' + esc(feature.read) + ' →</span>' +
    '</a>';

    var list = document.getElementById('journal-list');
    list.innerHTML = J.slice(1).map(function (x, i) {
      return '<a class="journal-item" data-tag="' + esc(x.tag) + '" href="' + x.href +
        '" style="--tag:' + journalTagColor(x.tag) + '">' +
        '<span class="journal-item__no">' + pad(i + 2) + '</span>' +
        '<span class="journal-card__kicker"><i class="tag-dot"></i>' + esc(x.tag) + ' · ' + mdDate(x.date) + '</span>' +
        '<h3>' + esc(x.title) + '</h3>' +
        '<p>' + esc(x.excerpt) + '</p>' +
        '<span class="journal-item__meta">读 ' + esc(x.read) + ' →</span>' +
      '</a>';
    }).join('');

    tabs.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('.journal-tab') : null;
      if (!btn) return;
      var tag = btn.getAttribute('data-tag');
      tabs.querySelectorAll('.journal-tab').forEach(function (b) {
        b.classList.toggle('is-on', b === btn);
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
      featureEl.hidden = !(tag === '全部' || feature.tag === tag);
      list.querySelectorAll('.journal-item').forEach(function (item) {
        item.hidden = !(tag === '全部' || item.getAttribute('data-tag') === tag);
      });
    });
  }

  if (journalHero) renderJournalPage();

  /* ------------------------------------------------------------
     5.9 队友对比 /compare
     ------------------------------------------------------------ */
  var compareHero = document.getElementById('compare-hero');

  function trendSVG(a, b) {
    var w = 640, h = 260, padL = 40, padR = 20, padT = 18, padB = 34;
    var values = a.trend.concat(b.trend);
    var max = Math.max.apply(null, values) || 100;
    max = Math.ceil(max / 20) * 20;
    var n = a.trend.length;

    function x(i) { return padL + (i / (n - 1)) * (w - padL - padR); }
    function y(v) { return padT + (1 - v / max) * (h - padT - padB); }
    function line(t) {
      return t.map(function (v, i) {
        return (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1);
      }).join(' ');
    }
    function dots(t, color) {
      return t.map(function (v, i) {
        return '<circle cx="' + x(i).toFixed(1) + '" cy="' + y(v).toFixed(1) + '" r="2.6" fill="' + color + '"/>';
      }).join('');
    }

    var grid = [0, .5, 1].map(function (p) {
      var v = Math.round(max * p);
      return '<line x1="' + padL + '" y1="' + y(v).toFixed(1) + '" x2="' + (w - padR) + '" y2="' + y(v).toFixed(1) + '" stroke="currentColor" stroke-opacity=".14" stroke-width="1"/>' +
        '<text x="' + (padL - 8) + '" y="' + (y(v) + 4).toFixed(1) + '" text-anchor="end" font-size="9" fill="currentColor" opacity=".55">' + v + '</text>';
    }).join('');

    var xLabels = a.trend.map(function (_, i) {
      return '<text x="' + x(i).toFixed(1) + '" y="' + (h - 10) + '" text-anchor="middle" font-size="9" fill="currentColor" opacity=".55">R' + (i + 1) + '</text>';
    }).join('');

    return '<div class="compare-chart"><svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="赛季积分走势">' +
      grid + xLabels +
      '<path d="' + line(a.trend) + '" fill="none" stroke="#C0392B" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>' +
      '<path d="' + line(b.trend) + '" fill="none" stroke="#2F6E6A" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>' +
      dots(a.trend, '#C0392B') + dots(b.trend, '#2F6E6A') +
    '</svg>' +
    '<div class="compare-legend">' +
      '<span><i style="background:#C0392B"></i>' + esc(a.name) + '</span>' +
      '<span><i style="background:#2F6E6A"></i>' + esc(b.name) + '</span>' +
    '</div></div>';
  }

  function renderComparePage() {
    var q = new URLSearchParams(window.location.search);
    var team = teamById(q.get('team')) || D.teams[0];
    var riders = team.roster.map(function (name) {
      return D.riders.filter(function (r) { return r.name === name; })[0];
    }).filter(Boolean);

    if (riders.length < 2) {
      document.getElementById('compare-body').innerHTML = '<p class="compare-empty">这支车队的阵容还没满两人。</p>';
      return;
    }

    var gap = Math.abs(riders[0].points - riders[1].points);
    var leadIdx = riders[0].points >= riders[1].points ? 0 : 1;

    compareHero.innerHTML =
      '<div class="wrap compare-hero__grid">' +
        '<div class="compare-hero__copy">' +
          '<p class="eyebrow eyebrow--light"><span class="eyebrow__dot"></span>TEAMMATE COMPARISON · 队友对比</p>' +
          '<h1 class="compare-hero__title">同一支队，<br>两种活法</h1>' +
          '<p class="compare-hero__sub">选一支车队，把两位队友放在同一条积分曲线上。</p>' +
        '</div>' +
        '<div class="compare-hero__card" style="--c:' + team.color + '">' +
          '<span class="compare-hero__kicker">' + esc(team.en) + '</span>' +
          '<div class="compare-hero__riders">' +
            '<div><span>#' + esc(riders[0].number) + '</span><b>' + esc(riders[0].name) +
              (leadIdx === 0 ? '<em class="compare-hero__lead">领先</em>' : '') + '</b><strong>' + riders[0].points + '</strong></div>' +
            '<span class="compare-hero__vs">VS</span>' +
            '<div><span>#' + esc(riders[1].number) + '</span><b>' + esc(riders[1].name) +
              (leadIdx === 1 ? '<em class="compare-hero__lead">领先</em>' : '') + '</b><strong>' + riders[1].points + '</strong></div>' +
          '</div>' +
          '<p class="compare-hero__gap">积分差 ' + gap + ' · 胜场 ' + riders[0].wins + ' : ' + riders[1].wins + '</p>' +
        '</div>' +
      '</div>';

    var tabs = D.teams.map(function (t) {
      return '<a class="compare-tab' + (t.id === team.id ? ' is-on' : '') + '" href="/compare?team=' + t.id + '">' +
        '<span class="team-dot" style="--dot:' + t.color + '"></span>' + esc(t.name) + '</a>';
    }).join('');

    var cards = riders.map(function (r, i) {
      var isLead = r.points >= riders[1 - i].points;
      var opts = Object.assign({
        scene: 'paper',
        viewBox: '160 40 700 560',
        label: r.name + '，' + team.name + '车队'
      }, team.art);
      return '<article class="compare-card" style="--c:' + (i ? '#2F6E6A' : '#C0392B') + '">' +
        '<span class="compare-card__bar"></span>' +
        '<span class="compare-card__lead' + (isLead ? ' is-lead' : '') + '">' + (isLead ? '领先' : '追赶') + '</span>' +
        '<div class="compare-card__art">' + art.riderSVG('compare-' + team.id + '-' + i, opts) + '</div>' +
        '<div class="compare-card__body">' +
          '<span class="compare-card__no">#' + esc(r.number) + '</span>' +
          '<h2>' + esc(r.name) + '</h2>' +
          '<p class="compare-card__role">' + esc(r.role) + '</p>' +
          '<div class="compare-card__stats">' +
            '<div><b>' + r.points + '</b><span>积分</span></div>' +
            '<div><b>' + r.wins + '</b><span>胜场</span></div>' +
            '<div><b>' + r.podiums + '</b><span>领奖台</span></div>' +
          '</div>' +
          '<a class="compare-card__link" href="/rider?name=' + encodeURIComponent(r.name) + '">完整档案 →</a>' +
        '</div>' +
      '</article>';
    });

    var statRows = [
      ['积分', function (r) { return r.points; }],
      ['胜场', function (r) { return r.wins; }],
      ['领奖台', function (r) { return r.podiums; }],
      ['号码', function (r) { return '#' + r.number; }],
      ['家乡', function (r) { return r.hometown; }],
      ['角色', function (r) { return r.role; }],
      ['高光', function (r) { return r.best; }],
      ['习惯', function (r) { return r.habit; }]
    ].map(function (row) {
      var a = row[1](riders[0]);
      var b = row[1](riders[1]);
      var numeric = typeof a === 'number';
      var clsA = numeric ? ' class="mono' + (a > b ? ' is-lead' : '') + '"' : '';
      var clsB = numeric ? ' class="mono' + (b > a ? ' is-lead' : '') + '"' : '';
      return '<tr><td' + clsA + '>' + esc(a) + '</td><th>' + row[0] + '</th><td' + clsB + '>' + esc(b) + '</td></tr>';
    }).join('');

    document.getElementById('compare-body').innerHTML =
      '<div class="compare-tabs">' + tabs + '</div>' +
      '<div class="compare-team" style="--c:' + team.color + '">' +
        '<div class="compare-team__id"><span class="compare-team__kicker">' + esc(team.en) + '</span><h2>' + esc(team.name) + '</h2></div>' +
        '<div class="compare-team__stats">' +
          '<span><b>' + team.points + '</b>积分</span>' +
          '<span><b>' + team.wins + '</b>胜场</span>' +
          '<span><b>' + team.podiums + '</b>领奖台</span>' +
        '</div>' +
        '<p class="compare-team__meta">' + esc(team.base) + ' · ' + esc(team.bike) + '</p>' +
      '</div>' +
      '<div class="compare-grid">' + cards[0] +
        '<div class="compare-vs">VS</div>' + cards[1] +
      '</div>' +
      '<div class="compare-lower">' +
        '<section class="compare-panel"><header><h2>赛季积分走势</h2><span>R1–R7 累计</span></header>' + trendSVG(riders[0], riders[1]) + '</section>' +
        '<section class="compare-panel"><header><h2>逐项对比</h2><span>2026</span></header>' +
          '<table class="compare-table"><tbody>' + statRows + '</tbody></table>' +
        '</section>' +
      '</div>';
  }

  if (compareHero) renderComparePage();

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
            }).join('、') + ' · <a href="/compare?team=' + team.id + '">和队友对比 →</a> · <a href="/teams">车队积分 →</a></p>' +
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
