# 心中绽放的爱 · KokorosakiAi

VUP「心咲爱」的官方网站：公开前台 + 用户投稿 + 管理员后台，一套可部署上线的完整工程。

- 站点名：**心中绽放的爱**
- VUP：**心咲爱**
- 站点标识：**KokorosakiAi**（域名按实际注册配置）
- 技术栈：Next.js 14（App Router）+ TypeScript + Tailwind CSS + Prisma + PostgreSQL + Auth.js(NextAuth) + S3 兼容对象存储
- 初始状态：**数据库为空**，没有任何示例介绍、设定、图集、二创、棉花糖或假用户。所有内容都由心咲爱本人在 `/admin` 上传。

---

## 1. 快速开始（本地）

```bash
# 1) 安装依赖
npm install

# 2) 准备环境变量
cp .env.example .env
# 编辑 .env：至少填 DATABASE_URL、NEXTAUTH_SECRET
# 本地想直接跑通，把 STORAGE_DRIVER 保持为 local

# 3) 初始化数据库（二选一）
npx prisma migrate deploy     # 使用仓库内的 0001_init 迁移（推荐）
# 或：npm run db:push         # 无迁移历史，直接同步 schema

# 4) 创建管理员（仅账号，不含任何业务内容）
npm run admin:create

# 5) 启动
npm run dev
```

打开 http://localhost:3000 ，用管理员邮箱登录 → 顶栏「管理后台」→ `/admin`。

> 本地 `STORAGE_DRIVER=local` 时，上传的图片写入 `public/uploads/`，只在开发环境可用；
> 生产环境必须配置对象存储（见第 4 节）。

---

## 2. 目录结构

```
kokorosaki-ai/
├── prisma/
│   ├── schema.prisma                 # 数据库模型（唯一事实来源）
│   └── migrations/0001_init/         # 初始迁移 SQL（无业务数据）
├── scripts/
│   ├── create-admin.ts               # 管理员初始化（幂等，仅账号）
│   └── smoke-test.mjs                # 端到端冒烟测试（45 项断言）
├── public/
│   ├── favicon.svg                   # 品牌图标（♡ / 黑白 / #FFCCCC）
│   └── uploads/                      # 仅本地开发的图片目录（已被 gitignore）
├── docs/
│   ├── DEPLOYMENT.md                 # Vercel + 域名 + 对象存储部署手册
│   └── API.md                        # 接口说明
├── src/
│   ├── middleware.ts                 # /admin /account /fanart/upload 路由保护 + RBAC
│   ├── types/next-auth.d.ts          # Session / JWT 类型扩展（id、role）
│   ├── lib/
│   │   ├── auth.ts                   # NextAuth 配置（Credentials + JWT）
│   │   ├── prisma.ts                 # Prisma 单例
│   │   ├── http.ts                   # 统一响应 / 同源校验 / 当前用户 / requireAdmin
│   │   ├── rate-limit.ts             # 数据库滑动窗口限流
│   │   ├── validate.ts               # zod 校验 + 图片魔数识别 + 上传上限
│   │   ├── image.ts                  # sharp 压缩 / 转 WebP / 去元数据
│   │   ├── storage.ts                # 存储抽象（local / S3 兼容）
│   │   ├── settings.ts               # 站点资料与站点设置读取
│   │   └── audit.ts                  # 管理操作日志
│   ├── components/
│   │   ├── SiteHeader.tsx / SiteFooter.tsx
│   │   ├── LoginForm.tsx / RegisterForm.tsx
│   │   ├── FanArtForm.tsx / ImageUploadField.tsx
│   │   ├── MarshmallowForm.tsx / AccountBoard.tsx
│   │   ├── ui/                       # Markdown、Lightbox、EmptyState、StatusPill…
│   │   └── admin/                    # 后台各管理面板
│   └── app/
│       ├── layout.tsx / page.tsx     # 全站布局 + 首页
│       ├── profile/                  # 个人介绍（独立页）
│       ├── persona/                  # 形象设定（独立页）
│       ├── gallery/                  # 官方图集
│       ├── fanart/                   # 二创列表 / 详情 / 上传
│       ├── marshmallow/              # 棉花糖提问箱
│       ├── login/ register/ account/
│       ├── admin/                    # 后台（layout 内做服务端鉴权）
│       ├── api/                      # 所有接口
│       ├── robots.ts / sitemap.ts / opengraph-image.tsx
│       └── globals.css
├── .env.example
├── next.config.mjs                   # 安全响应头（CSP / XFO / nosniff…）
├── tailwind.config.ts                # 仅 sakura / ink / paper 三色
└── README.md
```

---

## 3. 环境变量

| 变量 | 必填 | 说明 |
| --- | --- | --- |
| `DATABASE_URL` | ✅ | PostgreSQL 连接串（Supabase / Neon 均可，建议用 Pooler 连接） |
| `NEXTAUTH_URL` | ✅ | 站点完整地址，如 `https://kokorosaki.ai` |
| `NEXTAUTH_SECRET` | ✅ | 会话签名密钥，`openssl rand -base64 32` |
| `NEXT_PUBLIC_SITE_URL` | ✅ | 用于 SEO / sitemap / 分享卡片 |
| `NEXT_PUBLIC_SITE_NAME` | — | 站点对外名称，默认「心中绽放的爱」 |
| `STORAGE_DRIVER` | ✅ | `local`（仅开发）或 `s3` |
| `S3_ENDPOINT` | s3 时必填 | 如 R2：`https://<accountid>.r2.cloudflarestorage.com` |
| `S3_REGION` | — | R2 用 `auto` |
| `S3_BUCKET` | s3 时必填 | 存储桶名 |
| `S3_ACCESS_KEY_ID` / `S3_SECRET_ACCESS_KEY` | s3 时必填 | 访问密钥 |
| `S3_FORCE_PATH_STYLE` | — | 默认 `true`（R2 / MinIO 需要） |
| `S3_PUBLIC_BASE_URL` | s3 时必填 | 图片对外访问域名（R2 自定义域 / Supabase public URL / CDN） |
| `MAX_UPLOAD_MB` | — | 单图大小上限，默认 `4` |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` / `ADMIN_NAME` | 初始化时 | 仅 `npm run admin:create` 读取，不会写入前端 |

---

## 4. 对象存储

上传流程：浏览器 → `POST /api/uploads` → 魔数校验 → sharp 压缩（最长边 2400、转 WebP、去 EXIF）→ 写入对象存储 → 返回 `{ url, key }` → 业务表保存。

- **Cloudflare R2**：建桶 → 开 Public Access 或绑自定义域 → 用 `S3_PUBLIC_BASE_URL` 指向该域名。`S3_REGION=auto`。
- **Supabase Storage**：建 public bucket → `S3_ENDPOINT=https://<project>.supabase.co/storage/v1/s3`，`S3_PUBLIC_BASE_URL=https://<project>.supabase.co/storage/v1/object/public/<bucket>`。
- **AWS S3 / 阿里云 OSS**：同样走 S3 兼容接口，注意 `S3_FORCE_PATH_STYLE` 与公共读权限。

> GIF 不做转码，保留动画；其余格式统一转 WebP，体积更小且自动剥离元数据。

---

## 5. 权限与角色

| 能力 | 访客 | 普通用户 | 管理员 / VUP |
| --- | --- | --- | --- |
| 浏览介绍 / 设定 / 图集 / 已通过二创 / 已公开棉花糖 | ✅ | ✅ | ✅ |
| 匿名投递棉花糖 | ✅（限流 3 次/小时/IP） | ✅ | ✅ |
| 注册 / 登录 | ✅ | — | — |
| 上传二创（进入待审核） | ❌ | ✅（5 次/小时） | ✅ |
| 编辑 / 下架 / 删除自己的二创 | ❌ | ✅ | ✅ |
| 进入 `/admin` | ❌ | ❌ | ✅ |
| 编辑介绍 / 设定、图集 CRUD、审核二创、回答棉花糖、站点设置、用户角色 | ❌ | ❌ | ✅ |

访问 `/admin` 由两层保护：`middleware` 校验 JWT，`app/admin/layout.tsx` 再次服务端校验角色；所有 `/api/admin/*` 接口独立调用 `requireAdmin()`，不依赖前端隐藏。

---

## 6. 接口一览

完整说明见 [`docs/API.md`](docs/API.md)。

| 方法 | 路径 | 权限 | 说明 |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | 公开 | 注册（限流 5 次/小时/IP） |
| GET/POST | `/api/auth/[...nextauth]` | 公开 | 登录 / 会话 |
| POST | `/api/uploads` | 登录 | 上传图片（`kind=fanart` 用户可用；`gallery/persona/profile` 仅管理员） |
| POST | `/api/fanart` | 登录 | 投稿二创 → `PENDING` |
| PATCH | `/api/fanart/:id` | 作者 | 编辑 / 下架 / 重新提交 |
| DELETE | `/api/fanart/:id` | 作者 | 删除自己的作品 |
| POST | `/api/marshmallow` | 公开 | 投递棉花糖（限流） |
| PUT | `/api/admin/profile` | 管理员 | 保存介绍与标语 |
| GET/POST | `/api/admin/persona` | 管理员 | 设定列表 / 新建 |
| PATCH/DELETE | `/api/admin/persona/:id` | 管理员 | 修改 / 删除设定 |
| GET/POST | `/api/admin/gallery` | 管理员 | 图集列表 / 新增 |
| PATCH/DELETE | `/api/admin/gallery/:id` | 管理员 | 排序 / 隐藏 / 编辑 / 删除 |
| GET | `/api/admin/fanart?status=` | 管理员 | 按状态查二创 |
| PATCH/DELETE | `/api/admin/fanart/:id` | 管理员 | 审核 / 备注 / 删除 |
| GET | `/api/admin/marshmallow?status=` | 管理员 | 棉花糖列表 |
| PATCH/DELETE | `/api/admin/marshmallow/:id` | 管理员 | 回答 / 公开 / 隐藏 / 删除 |
| GET/PUT | `/api/admin/settings` | 管理员 | 站点设置 |
| GET/PATCH | `/api/admin/users` | 管理员 | 用户列表 / 角色变更 |

---

## 7. 安全措施

- **密码**：bcrypt（cost 12），登录失败走等时比较，避免账号枚举。
- **会话**：NextAuth JWT，7 天过期，`NEXTAUTH_SECRET` 签名；Cookie 为 `httpOnly` + `sameSite=lax`。
- **CSRF**：NextAuth 自带 CSRF token；所有自定义写接口额外校验 `Origin` 与 `Host` 同源。
- **XSS**：服务端不拼接 HTML；Markdown 由 `react-markdown` 渲染，原始 HTML 默认丢弃，并叠加 `rehype-sanitize`。
- **SQL 注入**：全部通过 Prisma ORM 参数化查询。
- **上传**：类型白名单 + 文件头魔数校验 + 大小上限 + sharp 重编码（顺带净化畸形文件）；存储 key 由服务端生成（UUID + 日期），不使用用户文件名。
- **越权**：所有写操作在服务端校验资源归属（作者本人 / 管理员），RBAC 双层校验。
- **限流**：注册、上传、二创投稿、棉花糖投递均有数据库滑动窗口限流。
- **审核**：二创与棉花糖默认 `PENDING`，管理员通过后才公开。
- **响应头**：CSP、`X-Frame-Options`、`X-Content-Type-Options`、`Referrer-Policy`、`Permissions-Policy`。
- **日志**：管理操作写入 `AuditLog`（操作者、对象、状态、时间）。

> 备注：CSP 中 `script-src` 含 `'unsafe-inline'` 以兼容 Next.js 运行时注入；如需更严格可改为 nonce 方案。

---

## 8. 视觉规范

- 只使用三种颜色：`#FFCCCC`（主色）、`#FFFFFF`、`#000000`，以及它们产生的透明度/灰阶。
- Tailwind 中对应 `sakura` / `paper` / `ink`，支持 `bg-sakura/30`、`text-ink/55` 等写法。
- 风格：细黑线、轻蕾丝花边（`.lace`）、大量留白、轻微淡入动效；符号 `♡ ✟ ⊹` 作为装饰与图标。
- 不使用彩色 emoji；不使用蓝 / 紫 / 绿 / 橙 / 黄等色相。
- 移动端优先：网格从 2 列起，桌面端最多 3–4 列；灯箱支持键盘 ← → Esc。
- 空状态统一文案：「等待心咲爱上传♡」。

---

## 9. 验收清单

以下验收项已在本地 PostgreSQL 17 + Next.js 生产构建环境逐项核验，`npm run test:smoke` 自动化冒烟测试 45 项断言全部通过（覆盖公开浏览、注册登录、RBAC、上传校验、二创审核流、棉花糖限流与回答公开、介绍/图集管理、XSS 无害化）。

| # | 验收项 | 结果 |
| --- | --- | --- |
| 1 | 未登录可浏览介绍 / 设定 / 图集 / 二创 / 棉花糖，全部公开板块无登录墙 | ✅ |
| 2 | 数据库初始化后无任何预置内容，所有板块显示空状态 | ✅ |
| 3 | 普通用户可注册、登录、上传二创，投稿为待审核且不公开 | ✅ |
| 4 | 棉花糖支持匿名/登录投递，默认待审核，回答并公开后才展示 | ✅ |
| 5 | 管理员可登录 `/admin`，编辑介绍与设定、管理图集、审核二创、回答棉花糖 | ✅ |
| 6 | 普通用户访问 `/admin` 被重定向，直接调用 `/api/admin/*` 返回 403 | ✅ |
| 7 | 全站 UI 仅出现 #FFCCCC + 黑白及其透明度灰阶 | ✅ |
| 8 | 移动端导航、表单、灯箱可用；上传/审核状态清晰（待审核 / 已通过 / 未通过 / 已隐藏） | ✅ |
| 9 | 上传限制 jpg/png/webp/gif、≤4MB、魔数校验、自动压缩 | ✅ |
| 10 | Markdown 防 XSS，所有写接口校验同源，用户操作校验归属 | ✅ |
| 11 | 管理员仅通过环境变量创建，不 seed 任何业务数据 | ✅ |
| 12 | SEO：标题模板、描述、Open Graph、sitemap、robots 均指向「心中绽放的爱」 | ✅ |

---

## 10. 常用命令

```bash
npm run dev          # 本地开发
npm run build        # 生产构建（含 prisma generate）
npm run start        # 生产启动
npm run typecheck    # TypeScript 检查
npm run lint         # ESLint
npm run db:deploy    # 应用迁移（生产）
npm run db:migrate   # 新建迁移（开发）
npm run db:studio    # Prisma Studio
npm run admin:create # 创建/重置管理员
npm run test:smoke   # 端到端冒烟测试（需先启动站点并配置 ADMIN_EMAIL/ADMIN_PASSWORD/BASE_URL）
```

部署与域名配置详见 [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md)。

---

## 11. 说明

- 项目中所有展示位初始为空，符合「不预置业务内容」的要求；首页 Logo 区的 `♡ / 心咲爱 / KOKOROSAKI AI` 属于品牌排版，不是业务内容。
- 如需独立 admin 子域（如 `admin.kokorosaki.ai`），在 Vercel 绑定同一项目，并在 `middleware.ts` 的 matcher 中增加该域路径即可；当前默认 `/admin`。
- 站点名、SEO、分享卡片统一使用「心中绽放的爱」；`KokorosakiAi` 仅作为工程/域名标识。