# 永久部署 + 自动邮件：一步一步

> **当前线上状态**：https://pelican-velo.onrender.com
> Render 免费实例封锁 SMTP，线上采用「邀请函链接」模式，不自动发信。
> 邀请函使用 `?d=` 自带数据的签名链接，重新部署不会失效。
> 下面第二部分（QQ 授权码）只在升级付费实例或本地运行时需要。

## 一、永久部署到 Render（推荐）

### 1. 把代码放到 GitHub（不需要装 Git）

1. 注册 / 登录 <https://github.com>
2. 右上角 **+ → New repository** → 名字填 `pelican-velo` → **Private** → Create
3. 解压 `pelican-velo.zip`
4. 在仓库页点 **Add file → Upload files**
5. 把解压出来的**所有文件和 assets 文件夹**拖进去（Chrome 支持拖文件夹）
6. 底部 **Commit changes**

> 不要上传 `node_modules` 和 `data/signups.json`（`.gitignore` 已经排除）。

### 2. 在 Render 建服务

1. 打开 <https://render.com>，用 GitHub 登录
2. **New → Blueprint**
3. 选择刚才的仓库 → **Connect**
4. Render 会自动读取 `render.yaml`
5. 按提示填环境变量：
   - `SITE_URL`：你的 Render 域名，例如 `https://pelican-velo.onrender.com`
   - `SMTP_USER` / `SMTP_PASS`：见下面「QQ 授权码」
   - `ADMIN_KEY` 会自动生成，记下来
6. **Apply**，等 2–3 分钟

得到 `https://pelican-velo.onrender.com`，可以绑定自己的域名。

> 免费实例 15 分钟无访问会休眠，第一次打开会慢 30 秒左右。
> 免费实例的磁盘是临时的，重新部署会清空 `data/signups.json`。
> 要长期保存报名，挂持久盘或换 Postgres（告诉我，我改）。

### 如果不想用 GitHub

Railway、Zeabur、Fly.io 也都支持 Node 18+：
- 启动命令：`node server.js`
- 安装命令：`npm install`
- 端口：读 `PORT` 环境变量

---

## 二、QQ 邮箱授权码（自动发中文邀请函）

**不要去猜登录密码。授权码是一个 16 位的专用密码。**

### 获取步骤

1. 电脑浏览器打开 <https://mail.qq.com> 并登录
2. 顶部 **设置** → **账户**
3. 找到 **POP3/IMAP/SMTP/Exchange/CardDAV/CalDAV服务**
4. 开启 **IMAP/SMTP服务**
5. 按提示用手机发一条短信验证
6. 页面会显示一个 **16 位授权码**（只显示一次，复制下来）

> 同一个页面可以随时「删除」或「重置」授权码。
> 不要把这个码发到聊天里；直接填到 Render 的环境变量最安全。

### 在 Render 填什么

| 变量 | 值 |
| --- | --- |
| `SMTP_HOST` | `smtp.qq.com` |
| `SMTP_PORT` | `465` |
| `SMTP_SECURE` | `true` |
| `SMTP_USER` | 你的 QQ 邮箱，如 `yourname@qq.com` |
| `SMTP_PASS` | 16 位授权码 |
| `MAIL_FROM` | `Pelican Vélo <你的QQ邮箱>`（可选） |
| `SITE_URL` | `https://你的域名` |

保存后 Render 会自动重启。之后**每个新报名都会收到一封中文邀请函邮件**，带编号、时间、集合点和邀请函链接。

没配 `SMTP_PASS` 时，代码会跳过发信，只生成邀请函页面，不会报错、不会发广告邮件。

### 本地测试

```powershell
$env:SMTP_USER="你的QQ邮箱"
$env:SMTP_PASS="授权码"
$env:SITE_URL="http://127.0.0.1:8080"
node server.js
```

然后提交一次报名，看控制台 `[mail] 已发送`。

---

## 三、当前临时地址

`https://address-commissioner-longer-column.trycloudflare.com`

这只是临时隧道，用来先验收；永久地址按上面部署后就有了。
