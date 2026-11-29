# 部署手册 · 心中绽放的爱（KokorosakiAi）

目标：把项目部署到 Vercel，绑定域名，接上 PostgreSQL 与对象存储，创建一个管理员账号后即可上线。

---

## 1. 准备清单

| 资源 | 推荐 | 说明 |
| --- | --- | --- |
| 代码仓库 | GitHub | Vercel 直接连仓库，推送即部署 |
| 数据库 | Supabase / Neon | 免费额度足够起步；用 Pooler 连接串 |
| 对象存储 | Cloudflare R2 / Supabase Storage | 需要公共读域名 |
| 域名 | 任意注册商 | 例如 `kokorosaki.ai`，DNS 交给 Vercel 或 Cloudflare |

---

## 2. 数据库

### Supabase

1. 新建 Project → Settings → Database → Connection string → **URI**。
2. 使用 **Connection pooling** 的 6543 端口连接串，末尾加 `?pgbouncer=true&connection_limit=1`。
3. 将连接串填入 Vercel 环境变量 `DATABASE_URL`。

### Neon

1. 新建 Project，复制 pooled connection string。
2. 填入 `DATABASE_URL`。

> Prisma 迁移建议用直连串执行；如使用 Pooler 报错，可临时把 `DATABASE_URL` 换成 5432 直连串跑一次 `npm run db:deploy`。

---

## 3. 对象存储（以 Cloudflare R2 为例）

1. R2 → Create bucket，例如 `kokorosaki`。
2. 开启 Public Access，或绑定自定义域 `cdn.kokorosaki.ai`。
3. 创建 API Token（Object Read & Write），记下 Access Key / Secret。
4. 环境变量：

```
STORAGE_DRIVER=s3
S3_ENDPOINT=https://<ACCOUNT_ID>.r2.cloudflarestorage.com
S3_REGION=auto
S3_BUCKET=kokorosaki
S3_ACCESS_KEY_ID=...
S3_SECRET_ACCESS_KEY=...
S3_FORCE_PATH_STYLE=true
S3_PUBLIC_BASE_URL=https://cdn.kokorosaki.ai
```

Supabase Storage 对应配置：

```
STORAGE_DRIVER=s3
S3_ENDPOINT=https://<PROJECT>.supabase.co/storage/v1/s3
S3_REGION=<PROJECT_REGION>
S3_BUCKET=kokorosaki
S3_ACCESS_KEY_ID=<S3 access key>
S3_SECRET_ACCESS_KEY=<S3 secret>
S3_FORCE_PATH_STYLE=true
S3_PUBLIC_BASE_URL=https://<PROJECT>.supabase.co/storage/v1/object/public/kokorosaki
```

---

## 4. Vercel 部署

1. Import Git Repository → Framework 自动识别为 Next.js。
2. Build Command：`npm run build`（已包含 `prisma generate`）。
3. 环境变量（Production / Preview 都建议配置）：

```
DATABASE_URL=postgresql://...
NEXTAUTH_URL=https://kokorosaki.ai
NEXTAUTH_SECRET=<openssl rand -base64 32>
NEXT_PUBLIC_SITE_URL=https://kokorosaki.ai
NEXT_PUBLIC_SITE_NAME=心中绽放的爱
STORAGE_DRIVER=s3
S3_*（见上）
MAX_UPLOAD_MB=4
```

4. 首次部署完成后，在本地或 CI 执行迁移：

```bash
DATABASE_URL="<生产连接串>" npx prisma migrate deploy
```

5. 创建管理员（只创建账号，不写入任何业务数据）：

```bash
DATABASE_URL="<生产连接串>" \
ADMIN_EMAIL="you@example.com" \
ADMIN_PASSWORD="<强密码>" \
ADMIN_NAME="心咲爱" \
npm run admin:create
```

6. 打开 `https://<vercel-domain>/login` 登录，进入 `/admin`，开始上传内容。

> 可选：在 Vercel 的 Build & Development Settings 中把 `prisma migrate deploy` 加入构建命令，
> 但不建议自动迁移；首次部署手动执行更可控。

---

## 5. 域名

1. Vercel → Project → Settings → Domains → 添加 `kokorosaki.ai` 与 `www.kokorosaki.ai`。
2. 按提示配置 DNS：
   - 根域：`A 76.76.21.21`（以 Vercel 控制台显示为准）
   - `www`：`CNAME cname.vercel-dns.com`
3. 等待证书签发（通常几分钟）。
4. 把 `NEXTAUTH_URL`、`NEXT_PUBLIC_SITE_URL` 改成正式域名后重新部署。
5. 在 Vercel 设置中将主域名设为 `kokorosaki.ai`，`www` 301 跳转到主域。

---

## 6. 上线后检查

- [ ] 首页可访问，标题为「心中绽放的爱｜VUP 心咲爱」
- [ ] 各板块显示空状态「等待心咲爱上传♡」
- [ ] 注册一个测试账号，上传二创 → 后台待审核 → 通过后前台可见
- [ ] 匿名投递棉花糖 → 后台回答并公开 → 前台可见
- [ ] 普通用户访问 `/admin` 被重定向
- [ ] 图片 URL 指向对象存储域名，刷新后仍可访问
- [ ] 分享链接时 OG 卡片正常（`/opengraph-image`）
- [ ] Lighthouse 移动端可用性通过

---

## 7. 运维建议

- **备份**：Supabase / Neon 自带每日备份；对象存储开启版本控制可选。
- **监控**：Vercel Analytics / Sentry 可选接入。
- **限流**：当前为数据库限流，若流量增大可换成 Upstash Redis（替换 `src/lib/rate-limit.ts` 实现即可）。
- **图片体积**：如投稿量很大，可在 `src/lib/image.ts` 增加多尺寸缩略图，前台列表用缩略图、灯箱用原图。
- **合规**：上线前补充隐私政策与投稿规范页面（可复用 Markdown 组件，放在 `/about` 或页脚）。

---

## 8. Netlify 部署（替代方案）

若 Vercel 注册受限（如手机验证被临时封锁），可用 Netlify 托管，功能等价：

1. 在 app.netlify.com 用 GitHub 登录注册。
2. 仓库已内置 `netlify.toml` 与 `@netlify/plugin-nextjs`，导入仓库后无需额外构建配置。
3. 环境变量与 Vercel 相同（见第 5 节），另需：
   - `NEXTAUTH_URL` = `https://<你的站点>.netlify.app`（Netlify 不会自动推断，必须显式设置）
   - `NEXT_PUBLIC_SITE_URL` = 同上
4. Prisma 已配置 `binaryTargets = ["native", "rhel-openssl-3.0.x", "debian-openssl-3.0.x"]`，兼容 Netlify 的 AWS Lambda 运行时。
5. 也可用 CLI 部署：`npm i -g netlify-cli` → `netlify login` → `netlify init` → `netlify deploy --build --prod`。
6. 迁移与管理员创建同第 6 节（在本地用直连串执行 `npm run db:deploy` 与 `npm run admin:create`）。
