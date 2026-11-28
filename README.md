# Pelican Vélo · 鹈鹕骑行俱乐部

千礁海岸的虚构骑行俱乐部：多页站点 + 报名后端 + 中文邀请函。

## 页面

| 路径 | 内容 |
| --- | --- |
| `/` | 首页：手绘鹈鹕主视觉、三个入口、报名 |
| `/routes` | 八条路线、三个等级、筛选与展开详情 |
| `/teams` | 车队 / 车手双积分榜、六支车队 |
| `/calendar` | 八站赛历、下一站倒计时 |
| `/rider?name=阿鹕` | 车手独立档案页 |
| `/invite?t=TOKEN` | 报名后生成的中文邀请函 |

## 本地运行

```bash
node server.js
# http://127.0.0.1:8080
```

环境变量：

- `PORT`：端口，默认 `8080`
- `ADMIN_KEY`：报名记录接口的密钥，默认 `pelican2026`

## 报名与邀请函

1. 首页填「昵称 / 邮箱 / 组别」
2. `POST /api/signup` 写入 `data/signups.json`，返回 token
3. 跳转 `/invite?t=TOKEN`，显示中文邀请函：
   - 姓名、组别、时间、集合点、邀请编号
   - 加入日历（.ics）、保存 / 打印、发送到邮箱（调起本机邮件客户端）、复制链接

### API

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| POST | `/api/signup` | `{ name, email, level }`，返回 `{ token, inviteUrl }` |
| GET | `/api/invite/:token` | 邀请函数据 |
| GET | `/api/stats` | 报名总数与组别分布 |
| GET | `/api/signups?key=ADMIN_KEY` | 全部报名记录（仅管理员） |

## 数据

`data/signups.json` 是简单的 JSON 文件存储，适合演示与小规模使用。
免费托管（如 Render Free）磁盘是临时的，重新部署会清空；正式使用请换 Postgres / SQLite 持久盘。

## 邮件说明

站点不会通过 FormSubmit 之类的第三方发送英文通知。
邀请函页面提供「发送到邮箱」按钮，调用本机邮件客户端，正文是中文并带邀请链接。

服务端已支持 **SMTP 自动发信**：配置 `SMTP_USER` / `SMTP_PASS` / `SITE_URL` 后，
每个新报名都会收到一封中文 HTML 邀请函邮件（编号、时间、集合点、邀请链接）。
没有配置时静默跳过，只生成邀请函页面。

QQ 邮箱授权码的获取步骤见 [DEPLOY.md](DEPLOY.md)。

## 环境变量

| 变量 | 说明 |
| --- | --- |
| `PORT` | 端口，默认 8080 |
| `ADMIN_KEY` | 报名记录密钥，默认 pelican2026 |
| `SITE_URL` | 站点公网地址，用于邮件里的邀请链接 |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_SECURE` | 默认 smtp.qq.com / 465 / true |
| `SMTP_USER` / `SMTP_PASS` | QQ 邮箱 + 16 位授权码 |
| `MAIL_FROM` | 发件人（可选） |

## 部署

见 [DEPLOY.md](DEPLOY.md)。`render.yaml` 已准备好，Render 新建 Blueprint 指向本目录即可。
