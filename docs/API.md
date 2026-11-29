# API 说明

所有接口均为 JSON（上传接口为 `multipart/form-data`）。
错误统一返回 `{ "error": "中文提示" }`，成功返回对应资源对象。

写接口（POST / PATCH / PUT / DELETE）额外校验请求 `Origin` 与 `Host` 同源，否则返回 403。

---

## 认证

- `POST /api/auth/register`
  注册普通用户。
  Body：`{ "displayName": "昵称", "email": "a@b.com", "password": "至少8位" }`
  成功：`201 { user: { id, email, displayName } }`
  限流：5 次 / 小时 / IP。

- `GET|POST /api/auth/[...nextauth]`
  NextAuth 标准端点（Credentials 登录、会话、登出）。

会话通过 Cookie 维持，服务端用 `getServerSession(authOptions)` 读取；`session.user` 含 `id` 与 `role`（`USER` / `ADMIN`）。

---

## 图片上传

- `POST /api/uploads`
  权限：登录用户；`kind` 为 `gallery` / `persona` / `profile` 时需管理员。
  Form：`file`（二进制）、`kind`（`fanart` | `gallery` | `persona` | `profile`）
  限制：JPG / PNG / WEBP / GIF；≤ `MAX_UPLOAD_MB`（默认 4MB）；魔数校验；sharp 压缩。
  成功：`201 { url, key, width, height, bytes }`
  - 非 GIF 会转为 WebP（quality 82，最长边 2400），并去除 EXIF。
  - GIF 保留动画，仅探测尺寸。

---

## 二创（用户侧）

- `POST /api/fanart`
  权限：登录用户。
  Body：`{ title, description?, authorName, externalUrl?, imageUrl, imageKey }`
  成功：`201 { item: { id, status: "PENDING" } }`
  限流：5 次 / 小时 / 用户。

- `PATCH /api/fanart/:id`
  权限：作者本人。
  Body 三选一：
  - 修改：`{ title?, description?, authorName?, externalUrl?, imageUrl?, imageKey?, action: "update" }` → 状态回到 `PENDING`
  - 下架：`{ action: "unpublish" }`（仅 `APPROVED` 可用）→ `HIDDEN`
  - 重新提交：`{ action: "resubmit" }` → `PENDING`，清空审核备注

- `DELETE /api/fanart/:id`
  权限：作者本人。删除后不可恢复。

---

## 棉花糖

- `POST /api/marshmallow`
  权限：公开（未登录可匿名）。
  Body：`{ question, nickname?, isAnonymous }`
  限流：3 次 / 小时 / IP；登录用户另限 5 次 / 小时。
  成功：`201 { item: { id } }`，状态固定为 `PENDING`。

---

## 管理端（全部要求 ADMIN）

- `PUT /api/admin/profile`
  Body：`{ tagline, introMarkdown }` → 写入单例 `Profile(id="main")`。

- `GET /api/admin/persona` → `{ items: PersonaEntry[] }`（含未发布）
- `POST /api/admin/persona`
  Body：`{ title, body, imageUrl?, imageKey?, sortOrder?, published? }`
- `PATCH /api/admin/persona/:id`（字段均可选）
- `DELETE /api/admin/persona/:id`

- `GET /api/admin/gallery` → `{ items: GalleryItem[] }`
- `POST /api/admin/gallery`
  Body：`{ imageUrl, imageKey, title?, description?, width?, height?, sortOrder?, published? }`
  未传 `sortOrder` 时自动排到末尾。
- `PATCH /api/admin/gallery/:id`（用于排序 `sortOrder`、隐藏 `published`、编辑文案）
- `DELETE /api/admin/gallery/:id`

- `GET /api/admin/fanart?status=PENDING|APPROVED|REJECTED|HIDDEN`
- `PATCH /api/admin/fanart/:id`
  Body：`{ status?, reviewNote?, title?, description?, authorName? }`
  `reviewNote` 会展示给作者本人。
- `DELETE /api/admin/fanart/:id`

- `GET /api/admin/marshmallow?status=PENDING|ANSWERED|HIDDEN`
- `PATCH /api/admin/marshmallow/:id`
  Body：`{ answer?, status? }`
  - 只传 `answer`：有内容 → `ANSWERED`，清空 → 回到 `PENDING`
  - `status: "ANSWERED"` 时必须有回答，否则 400
  - `status: "HIDDEN"` 下架
- `DELETE /api/admin/marshmallow/:id`

- `GET /api/admin/settings` → `{ settings: { socialLinks: [{label,url}], footerNote } }`
- `PUT /api/admin/settings`（同上结构）

- `GET /api/admin/users` → `{ users: [{ id, email, displayName, role, createdAt, _count }] }`
- `PATCH /api/admin/users`
  Body：`{ id, role: "USER" | "ADMIN" }`；不能取消自己的管理员身份。

---

## 状态机

二创 `FanArtStatus`：

```
PENDING ──通过──> APPROVED ──下架(作者/管理员)──> HIDDEN
   │                  │
   └──不通过──> REJECTED └──作者修改──> PENDING
作者可删除任意状态的作品；REJECTED / HIDDEN 可由作者重新提交回 PENDING。
```

棉花糖 `MarshmallowStatus`：

```
PENDING ──回答+公开──> ANSWERED ──隐藏──> HIDDEN
   ↑                        │
   └──────清空回答 / 恢复─────┘
```