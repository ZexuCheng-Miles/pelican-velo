'use strict';

/**
 * Pelican Vélo — 单文件 Node 后端
 * 静态站点 + 报名 API + 邀请函 API + 统计
 * 启动：node server.js   （默认 http://0.0.0.0:8080）
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = __dirname;
const DATA_DIR = path.join(ROOT, 'data');
const DATA_FILE = path.join(DATA_DIR, 'signups.json');
const PORT = Number(process.env.PORT || 8080);
const ADMIN_KEY = process.env.ADMIN_KEY || 'pelican2026';

/* 邮件（可选）：配置 SMTP 环境变量后自动发送中文邀请函 */
let nodemailer = null;
try {
  nodemailer = require('nodemailer');
} catch (err) {
  console.warn('[mail] nodemailer 未安装，自动邮件已跳过');
}

const MAIL = {
  host: process.env.SMTP_HOST || 'smtp.qq.com',
  port: Number(process.env.SMTP_PORT || 465),
  secure: String(process.env.SMTP_SECURE || 'true') === 'true',
  user: process.env.SMTP_USER || '',
  pass: process.env.SMTP_PASS || '',
  from: process.env.MAIL_FROM || (process.env.SMTP_USER ? 'Pelican Vélo <' + process.env.SMTP_USER + '>' : '')
};

const LEVEL_LABEL = { rookie: '初级', sport: '进阶', elite: '高手' };
const EVENT = {
  name: '鹈鹕杯 · 群岛计时',
  date: '2026 年 12 月 6 日 · 09:00',
  place: '群岛海堤发车台'
};

const INVITE_SECRET = process.env.INVITE_SECRET || 'pelican-velo-2026';
const mailState = { at: null, code: null, status: 'idle', error: null };
const MAIL_MODE = process.env.MAIL_MODE || 'auto';

/* Render 免费实例封锁 25/465/587；auto 模式下自动跳过，避免每次报名卡住 */
function smtpAllowed() {
  if (MAIL_MODE === 'off') return false;
  if (MAIL_MODE === 'smtp') return true;
  if ((process.env.RENDER === 'true' || process.env.RENDER_SERVICE_ID) && process.env.SMTP_FORCE !== 'true') return false;
  return true;
}

let mailer = null;
function getMailer() {
  if (!nodemailer || !MAIL.user || !MAIL.pass) return null;
  if (!mailer) {
    mailer = nodemailer.createTransport({
      host: MAIL.host,
      port: MAIL.port,
      secure: MAIL.secure,
      auth: { user: MAIL.user, pass: MAIL.pass }
    });
  }
  return mailer;
}

function inviteHtml(rec, base) {
  const name = rec.name || rec.email.split('@')[0];
  const level = LEVEL_LABEL[rec.level] || '初级';
  const url = base + inviteUrlFor(rec);
  return '<!doctype html><html lang="zh-CN"><body style="margin:0;padding:0;background:#F7F1E4;font-family:-apple-system,\'PingFang SC\',\'Microsoft YaHei\',sans-serif;color:#22312F">' +
    '<div style="max-width:560px;margin:0 auto;padding:32px 20px">' +
      '<p style="margin:0 0 18px;font-size:10px;letter-spacing:3px;color:#7C8A83;text-transform:uppercase">PELICAN VÉLO · 2026 赛季</p>' +
      '<div style="background:#FBF6EA;border:1px solid #E5DAC4;border-radius:18px;padding:32px">' +
        '<h1 style="margin:0 0 18px;font-family:Georgia,\'Songti SC\',serif;font-size:34px;line-height:1.1;color:#22312F">邀请函</h1>' +
        '<p style="margin:0 0 8px;font-size:14px;color:#4E5E58">嗨 ' + name + '，</p>' +
        '<p style="margin:0 0 20px;font-size:14px;line-height:1.9;color:#4E5E58">你已加入「' + level + '」组。周日早上六点四十，白灯塔下见。</p>' +
        '<table style="width:100%;border-top:1px solid #E5DAC4;border-bottom:1px solid #E5DAC4;padding:8px 0;font-size:13px;color:#22312F">' +
          '<tr><td style="padding:6px 0;color:#7C8A83">时间</td><td style="padding:6px 0">' + EVENT.date + '</td></tr>' +
          '<tr><td style="padding:6px 0;color:#7C8A83">集合</td><td style="padding:6px 0">' + EVENT.place + '</td></tr>' +
          '<tr><td style="padding:6px 0;color:#7C8A83">组别</td><td style="padding:6px 0">' + level + '</td></tr>' +
          '<tr><td style="padding:6px 0;color:#7C8A83">编号</td><td style="padding:6px 0;font-family:Georgia,serif;color:#C9553C">' + rec.code + '</td></tr>' +
        '</table>' +
        '<p style="margin:26px 0 0"><a href="' + url + '" style="display:inline-block;background:#22312F;color:#F7F1E4;text-decoration:none;padding:12px 24px;border-radius:999px;font-size:13px">打开邀请函</a></p>' +
        '<p style="margin:18px 0 0;font-size:11px;line-height:1.8;color:#7C8A83">如果按钮失效，复制这个链接：<br><a href="' + url + '" style="color:#C9553C;word-break:break-all">' + url + '</a></p>' +
      '</div>' +
      '<p style="margin:18px 0 0;font-size:11px;line-height:1.8;color:#7C8A83">Pelican Vélo · 千礁海岸 · 盐田镇<br>请提前 20 分钟到场，带头盔与前后灯。</p>' +
    '</div></body></html>';
}

function markMail(rec, status, error) {
  mailState.at = new Date().toISOString();
  mailState.code = rec.code;
  mailState.status = status;
  mailState.error = error || null;
}

function mailText(rec, base) {
  return '邀请函 · ' + rec.code + '\n\n' +
    (rec.name || rec.email) + '，你已加入「' + (LEVEL_LABEL[rec.level] || '初级') + '」组。\n' +
    '时间：' + EVENT.date + '\n集合：' + EVENT.place + '\n' +
    '邀请函：' + base + inviteUrlFor(rec);
}

/* Brevo HTTP API：Render 免费实例封了 SMTP 端口，走 443 */
async function sendViaBrevo(rec, base) {
  const key = process.env.BREVO_API_KEY;
  const sender = process.env.MAIL_FROM_EMAIL || MAIL.user;
  if (!sender) throw new Error('brevo_sender_missing');
  if (typeof fetch !== 'function') throw new Error('fetch_unavailable');

  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'api-key': key,
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    },
    body: JSON.stringify({
      sender: { name: 'Pelican Vélo', email: sender },
      to: [{ email: rec.email, name: rec.name || rec.email.split('@')[0] }],
      subject: '邀请函 · Pelican Vélo 2026 赛季 · ' + rec.code,
      htmlContent: inviteHtml(rec, base),
      textContent: mailText(rec, base)
    })
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error('brevo_' + res.status + ':' + text.slice(0, 180));
  }
}

function sendInviteEmail(rec, base) {
  if (process.env.BREVO_API_KEY) {
    sendViaBrevo(rec, base).then(function () {
      markMail(rec, 'sent', null);
      console.log('[mail] brevo 已发送', rec.code, rec.email);
    }).catch(function (err) {
      markMail(rec, 'failed', err.message);
      console.error('[mail] brevo 失败', rec.code, err.message);
    });
    return;
  }

  if (!smtpAllowed()) {
    markMail(rec, 'skipped', 'smtp_disabled_on_host');
    console.log('[mail] 当前环境不自动发信（Render 免费实例封 SMTP）；邀请函：' + base + '/invite?t=' + rec.token);
    return;
  }

  const transport = getMailer();
  if (!transport) {
    markMail(rec, 'skipped', 'smtp_not_configured');
    console.log('[mail] SMTP 未配置，跳过自动邮件；邀请函：' + base + '/invite?t=' + rec.token);
    return;
  }

  transport.sendMail({
    from: MAIL.from,
    to: rec.email,
    subject: '邀请函 · Pelican Vélo 2026 赛季 · ' + rec.code,
    html: inviteHtml(rec, base),
    text: mailText(rec, base)
  }).then(function () {
    markMail(rec, 'sent', null);
    console.log('[mail] 已发送', rec.code, rec.email);
  }).catch(function (err) {
    markMail(rec, 'failed', err.code || err.message);
    console.error('[mail] 发送失败', rec.code, err.message);
  });
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.md': 'text/markdown; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8'
};

const PAGES = {
  '/': 'index.html',
  '/home': 'index.html',
  '/routes': 'routes.html',
  '/teams': 'teams.html',
  '/calendar': 'calendar.html',
  '/race': 'race.html',
  '/results': 'results.html',
  '/journal': 'journal.html',
  '/compare': 'compare.html',
  '/rider': 'rider.html',
  '/invite': 'invite.html',
  '/join': 'index.html'
};

/* ---------------- 数据 ---------------- */

function readSignups() {
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf8').replace(/^\uFEFF/, '');
    const list = JSON.parse(raw);
    return Array.isArray(list) ? list : [];
  } catch (err) {
    return [];
  }
}

function writeSignups(list) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = DATA_FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(list, null, 2), 'utf8');
  fs.renameSync(tmp, DATA_FILE);
}

function publicSignup(rec) {
  return {
    email: rec.email,
    name: rec.name || '',
    level: rec.level,
    event: rec.event || '',
    kind: rec.kind || '',
    code: rec.code,
    createdAt: rec.createdAt
  };
}

/* 邀请函自带数据：即使 Render 清空磁盘，已发出的链接也不会失效 */
function inviteTokenFor(rec) {
  const payload = {
    n: rec.name || '',
    e: rec.email,
    l: rec.level,
    v: rec.event || '',
    k: rec.kind || '',
    c: rec.code,
    t: rec.createdAt
  };
  const json = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', INVITE_SECRET).update(json).digest('base64url').slice(0, 20);
  return json + '.' + sig;
}

function inviteUrlFor(rec) {
  return '/invite?d=' + inviteTokenFor(rec);
}

/* ---------------- 工具 ---------------- */

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Length': Buffer.byteLength(body)
  });
  res.end(body);
}

function readBody(req, limit = 32 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > limit) {
        reject(new Error('body too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

const hits = new Map();
function tooMany(ip) {
  const now = Date.now();
  const rec = hits.get(ip) || { at: now, n: 0 };
  if (now - rec.at > 60 * 1000) {
    rec.at = now;
    rec.n = 0;
  }
  rec.n += 1;
  hits.set(ip, rec);
  return rec.n > 15;
}

function maskEmail(email) {
  const at = email.indexOf('@');
  if (at < 1) return '***';
  const name = email.slice(0, at);
  const tail = email.slice(at);
  if (name.length <= 2) return name[0] + '***' + tail;
  return name.slice(0, 2) + '***' + tail;
}

/* ---------------- API ---------------- */

async function handleApi(req, res, url) {
  const ip = req.socket.remoteAddress || 'local';
  const pathname = url.pathname;

  if (pathname === '/api/stats' && req.method === 'GET') {
    const list = readSignups();
    const byLevel = { rookie: 0, sport: 0, elite: 0 };
    list.forEach((item) => {
      if (byLevel[item.level] === undefined) byLevel[item.level] = 0;
      byLevel[item.level] += 1;
    });
    const provider = process.env.BREVO_API_KEY
      ? 'brevo'
      : (smtpAllowed() ? (getMailer() ? 'smtp' : 'none') : 'disabled');
    return sendJson(res, 200, {
      ok: true,
      total: list.length,
      byLevel,
      mail: {
        configured: provider === 'brevo' || provider === 'smtp',
        provider,
        host: MAIL.host,
        port: MAIL.port,
        secure: MAIL.secure,
        last: mailState
      }
    });
  }

  if (pathname === '/api/signups' && req.method === 'GET') {
    if (url.searchParams.get('key') !== ADMIN_KEY) {
      return sendJson(res, 401, { ok: false, error: 'unauthorized' });
    }
    const list = readSignups().sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
    return sendJson(res, 200, { ok: true, total: list.length, signups: list });
  }

  if (pathname === '/api/invite-data' && req.method === 'GET') {
    const raw = url.searchParams.get('d') || '';
    const parts = raw.split('.');
    if (parts.length !== 2 || !parts[0] || !parts[1]) {
      return sendJson(res, 404, { ok: false, error: 'not_found' });
    }
    const expect = crypto.createHmac('sha256', INVITE_SECRET).update(parts[0]).digest('base64url').slice(0, 20);
    const a = Buffer.from(parts[1]);
    const b = Buffer.from(expect);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return sendJson(res, 404, { ok: false, error: 'not_found' });
    }
    let payload;
    try {
      payload = JSON.parse(Buffer.from(parts[0], 'base64url').toString('utf8'));
    } catch (err) {
      return sendJson(res, 404, { ok: false, error: 'not_found' });
    }
    return sendJson(res, 200, {
      ok: true,
      invite: {
        email: payload.e,
        name: payload.n,
        level: payload.l,
        event: payload.v || '',
        kind: payload.k || '',
        code: payload.c,
        createdAt: payload.t
      }
    });
  }

  if (pathname === '/api/signup' && req.method === 'POST') {
    if (tooMany(ip)) return sendJson(res, 429, { ok: false, error: 'rate_limited' });

    let body;
    try {
      body = JSON.parse(await readBody(req));
    } catch (err) {
      return sendJson(res, 400, { ok: false, error: 'bad_json' });
    }

    const email = String(body.email || '').trim().toLowerCase();
    const level = ['rookie', 'sport', 'elite'].includes(body.level) ? body.level : 'rookie';
    const name = String(body.name || '').trim().replace(/[<>]/g, '').slice(0, 20);
    const event = String(body.event || '').replace(/[^a-z0-9-]/gi, '').slice(0, 40);
    const kind = body.kind === 'race' ? 'race' : (body.kind === 'route' ? 'route' : '');

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 120) {
      return sendJson(res, 400, { ok: false, error: 'bad_email' });
    }

    const list = readSignups();
    let rec = list.find((item) => item.email === email);

    if (!rec) {
      const token = crypto.randomBytes(6).toString('hex');
      rec = {
        token,
        email,
        name,
        level,
        event,
        kind,
        code: 'PV-' + token.slice(0, 4).toUpperCase(),
        createdAt: new Date().toISOString()
      };
      list.push(rec);
      writeSignups(list);
      console.log('[signup]', level, maskEmail(email), rec.code);

      const proto = req.headers['x-forwarded-proto'] || 'http';
      const host = req.headers.host || ('127.0.0.1:' + PORT);
      const base = process.env.SITE_URL || (proto + '://' + host);
      sendInviteEmail(rec, base);
    } else {
      rec.level = level;
      if (name) rec.name = name;
      if (event) rec.event = event;
      if (kind) rec.kind = kind;
      writeSignups(list);
    }

    return sendJson(res, 200, {
      ok: true,
      token: rec.token,
      inviteUrl: inviteUrlFor(rec),
      already: Boolean(list.filter((item) => item.email === email).length > 1)
    });
  }

  const inviteMatch = pathname.match(/^\/api\/invite\/([a-f0-9]{8,32})$/);
  if (inviteMatch && req.method === 'GET') {
    const rec = readSignups().find((item) => item.token === inviteMatch[1]);
    if (!rec) return sendJson(res, 404, { ok: false, error: 'not_found' });
    return sendJson(res, 200, { ok: true, invite: publicSignup(rec) });
  }

  return sendJson(res, 404, { ok: false, error: 'not_found' });
}

/* ---------------- 静态文件 ---------------- */

function serveStatic(req, res, url) {
  let pathname = decodeURIComponent(url.pathname);

  if (PAGES[pathname]) pathname = '/' + PAGES[pathname];

  if (!path.extname(pathname)) {
    const html = path.join(ROOT, pathname + '.html');
    if (fs.existsSync(html)) pathname = pathname + '.html';
  }

  const filePath = path.normalize(path.join(ROOT, pathname));
  if (!filePath.startsWith(ROOT)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }

  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end('<h1>404</h1><p><a href="/">回到首页</a></p>');
    }

    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
      'Content-Length': stat.size
    });
    fs.createReadStream(filePath).pipe(res);
  });
}

/* ---------------- 服务 ---------------- */

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://' + (req.headers.host || 'localhost'));

  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (url.pathname.startsWith('/api/')) {
    handleApi(req, res, url).catch((err) => {
      console.error('[api]', err);
      if (!res.headersSent) sendJson(res, 500, { ok: false, error: 'server_error' });
    });
    return;
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405);
    return res.end('Method Not Allowed');
  }

  serveStatic(req, res, url);
});

server.listen(PORT, '0.0.0.0', () => {
  console.log('Pelican Vélo server running on http://127.0.0.1:' + PORT);
});
