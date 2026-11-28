# Pelican Vélo · 鹈鹕骑行俱乐部

千礁海岸的虚构骑行俱乐部：多页站点 + 报名后端 + 中文邀请函。

> **线上地址**：https://pelican-velo.onrender.com
>
> **当前模式**：报名后生成**自带数据的永久邀请函链接**（`/invite?d=...`）。
> Render 免费实例封锁出站 SMTP，所以不自动发邮件；邀请函页面可「发送到邮箱」或「复制邀请链接」分享。
> 邀请函链接不依赖服务器存储，重新部署也不会失效。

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

## 邮件说明（当前线上不自动发信）

- Render 免费实例封锁 25 / 465 / 587 端口，SMTP 连不出去；代码检测到 Render 环境会自动跳过，不会卡报名。
- 报名后立即生成邀请函页面，页面提供：
  - **发送到邮箱**：调起本机邮件客户端，中文正文 + 邀请链接
  - **复制邀请链接**：发微信 / QQ
  - **加入日历**、**保存 / 打印**
- 邀请函链接使用 `?d=` 携带签名数据，**不依赖 `data/signups.json`**，重新部署后仍有效。
- 可选升级：
  - Render 付费实例不封 SMTP：设置 `MAIL_MODE=smtp` 即可恢复自动邮件
  - 或使用 HTTP 发信（代码已预留 `BREVO_API_KEY`，走 443 端口）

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
