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
  var route = D.routes.filter(function (r) { return r.id === next.route; })[0];
  var eventDate = new Date(next.date + 'T' + next.time + ':00+08:00');

  function eventLabel() {
    return eventDate.getFullYear() + ' 年 ' + (eventDate.getMonth() + 1) + ' 月 ' + eventDate.getDate() +
      ' 日 · ' + next.time;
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

      card.style.setProperty('--c', lv.color);
      document.getElementById('invite-name').textContent = name;
      document.getElementById('invite-level').textContent = lv.label;
      document.getElementById('invite-level-2').textContent = lv.label + ' · ' + lv.en;
      document.getElementById('invite-date').textContent = eventLabel();
      document.getElementById('invite-place').textContent = route.start;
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
          var start = eventDate.toISOString().replace(/[-:.]/g, '').slice(0, 15) + 'Z';
          var end = new Date(eventDate.getTime() + 2 * 3600 * 1000).toISOString().replace(/[-:.]/g, '').slice(0, 15) + 'Z';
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
            'SUMMARY:鹈鹕杯 · 群岛计时',
            'LOCATION:' + route.start,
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
          '组别：' + lv.label,
          '时间：' + eventLabel(),
          '集合：' + route.start,
          '编号：' + inv.code,
          '',
          '打开邀请函：' + window.location.href,
          '',
          '周日早上六点四十，白灯塔下见。',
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
