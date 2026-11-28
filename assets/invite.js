/* ============================================================
   邀请函页面 — 读取报名 token，生成中文邀请函
   ============================================================ */
(function () {
  'use strict';

  var art = window.PelicanArt;
  var D = window.PCV;
  var card = document.getElementById('invite-card');
  var error = document.getElementById('invite-error');
  if (!art || !D || !card) return;

  var params = new URLSearchParams(window.location.search);
  var token = params.get('t');
  var payload = params.get('d');
  var endpoint = payload
    ? '/api/invite-data?d=' + encodeURIComponent(payload)
    : (token ? '/api/invite/' + encodeURIComponent(token) : null);

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function showError() {
    card.hidden = true;
    if (error) error.hidden = false;
    document.title = '邀请函不存在 · Pelican Vélo';
  }

  if (!endpoint) {
    showError();
    return;
  }

  var next = D.calendar.filter(function (r) {
    return new Date(r.date + 'T' + r.time + ':00+08:00').getTime() > Date.now();
  })[0] || D.calendar[D.calendar.length - 1];
  var fallbackRoute = D.routes.filter(function (r) { return r.id === next.route; })[0];
  var fallbackDate = new Date(next.date + 'T' + next.time + ':00+08:00');

  function ymd(d) {
    return d.getFullYear() + ' 年 ' + (d.getMonth() + 1) + ' 月 ' + d.getDate() + ' 日';
  }

  function nextSunday() {
    var d = new Date();
    d.setHours(6, 40, 0, 0);
    var add = (7 - d.getDay()) % 7;
    if (add === 0 && d.getTime() <= Date.now()) add = 7;
    d.setDate(d.getDate() + add);
    return d;
  }

  fetch(endpoint)
    .then(function (res) {
      if (!res.ok) throw new Error('not_found');
      return res.json();
    })
    .then(function (data) {
      if (!data.ok || !data.invite) throw new Error('not_found');
      var inv = data.invite;
      var lv = D.levels[inv.level] || D.levels.rookie;
      var name = inv.name || inv.email.split('@')[0];

      var eventRoute = inv.event
        ? D.routes.filter(function (r) { return r.id === inv.event; })[0]
        : null;
      var eventRound = null;
      if (eventRoute && inv.kind === 'race') {
        eventRound = D.calendar.filter(function (r) { return r.route === eventRoute.id; })
          .sort(function (a, b) {
            return new Date(b.date + 'T' + b.time + ':00+08:00') - new Date(a.date + 'T' + a.time + ':00+08:00');
          })[0] || null;
      }

      var project;
      var place;
      var dateText;
      var whenText;
      var startDate;
      var summary;

      if (eventRound) {
        startDate = new Date(eventRound.date + 'T' + eventRound.time + ':00+08:00');
        project = eventRound.name;
        place = eventRoute.start;
        dateText = ymd(startDate) + ' · ' + eventRound.time;
        whenText = (startDate.getMonth() + 1) + ' 月 ' + startDate.getDate() + ' 日 ' +
          eventRound.time + '，' + place + '见。';
        summary = eventRound.name;
      } else if (eventRoute) {
        startDate = nextSunday();
        project = eventRoute.name;
        place = eventRoute.start;
        dateText = '每周日 06:40';
        whenText = '每周日 06:40，' + place + '见。';
        summary = eventRoute.name + ' · 周日骑行';
      } else {
        startDate = fallbackDate;
        project = next.name;
        place = fallbackRoute.start;
        dateText = ymd(fallbackDate) + ' · ' + next.time;
        whenText = (fallbackDate.getMonth() + 1) + ' 月 ' + fallbackDate.getDate() + ' 日 ' +
          next.time + '，' + place + '见。';
        summary = next.name;
      }

      card.style.setProperty('--c', lv.color);
      document.getElementById('invite-name').textContent = name;
      document.getElementById('invite-level').textContent = lv.label;
      document.getElementById('invite-level-2').textContent = lv.label + ' · ' + lv.en;
      document.getElementById('invite-project').textContent = project;
      document.getElementById('invite-date').textContent = dateText;
      document.getElementById('invite-place').textContent = place;
      document.getElementById('invite-when').textContent = whenText;
      document.getElementById('invite-code').textContent = inv.code;

      var head = art.riderSVG('invite-pelican', {
        scene: 'paper',
        viewBox: '430 50 360 360',
        label: '鹈鹕头像',
        body: '#F8F2E5',
        bodyShade: '#E7DAC1',
        wing: '#E7D7B9',
        frame: '#D2603C',
        frameDeep: '#A9462A',
        scarf: '#D9563F',
        halo: '#F3D2C8',
        bgTop: '#FBF1E7',
        bgBottom: '#F1DBCE'
      });
      document.getElementById('invite-art').innerHTML = head;

      document.title = '邀请函 · ' + name + ' · Pelican Vélo';

      /* 加入日历 */
      var icsBtn = document.getElementById('invite-ics');
      if (icsBtn) {
        icsBtn.addEventListener('click', function () {
          var start = startDate.toISOString().replace(/[-:.]/g, '').slice(0, 15) + 'Z';
          var end = new Date(startDate.getTime() + 2 * 3600 * 1000).toISOString().replace(/[-:.]/g, '').slice(0, 15) + 'Z';
          var lines = [
            'BEGIN:VCALENDAR',
            'VERSION:2.0',
            'PRODID:-//Pelican Velo//2026//CN',
            'CALSCALE:GREGORIAN',
            'BEGIN:VEVENT',
            'UID:' + inv.code + '@pelicanvelo',
            'DTSTAMP:' + new Date().toISOString().replace(/[-:.]/g, '').slice(0, 15) + 'Z',
            'DTSTART:' + start,
            'DTEND:' + end,
            'SUMMARY:' + summary,
            'LOCATION:' + place,
            'DESCRIPTION:邀请编号 ' + inv.code + '。请提前 20 分钟到场，带头盔与前后灯。',
            'END:VEVENT',
            'END:VCALENDAR'
          ];
          var blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
          var a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = 'pelican-velo-' + inv.code + '.ics';
          document.body.appendChild(a);
          a.click();
          window.setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
        });
      }

      /* 发送到邮箱（调用本机邮件客户端） */
      var mailLink = document.getElementById('invite-mail');
      if (mailLink) {
        var subject = '邀请函 · Pelican Vélo 2026 赛季 · ' + inv.code;
        var body = [
          '嗨 ' + name + '，',
          '',
          '这是你的 Pelican Vélo 2026 赛季邀请函。',
          '',
          '项目：' + project,
          '组别：' + lv.label,
          '时间：' + dateText,
          '集合：' + place,
          '编号：' + inv.code,
          '',
          '打开邀请函：' + window.location.href,
          '',
          whenText,
          '—— 鹈鹕骑行俱乐部'
        ].join('\n');
        mailLink.href = 'mailto:' + encodeURIComponent(inv.email) +
          '?subject=' + encodeURIComponent(subject) +
          '&body=' + encodeURIComponent(body);
      }

      /* 打印 / 保存 PDF */
      var printBtn = document.getElementById('invite-print');
      if (printBtn) printBtn.addEventListener('click', function () { window.print(); });

      /* 复制链接 */
      var copyBtn = document.getElementById('invite-copy');
      if (copyBtn) {
        copyBtn.addEventListener('click', function () {
          var url = window.location.href;
          var done = function () {
            copyBtn.textContent = '已复制 ✓';
            window.setTimeout(function () { copyBtn.textContent = '复制邀请链接'; }, 1800);
          };
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(url).then(done).catch(function () { window.prompt('复制这个链接', url); });
          } else {
            window.prompt('复制这个链接', url);
          }
        });
      }
    })
    .catch(showError);
})();
