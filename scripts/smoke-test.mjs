/**
 * 端到端冒烟测试（不依赖任何预置业务数据）
 * 用法：
 *   1. 先启动站点（npm run dev，本地存储模式）
 *   2. 配置环境变量后运行：
 *      BASE_URL=http://localhost:3000 \
 *      ADMIN_EMAIL=... ADMIN_PASSWORD=... \
 *      node scripts/smoke-test.mjs
 * 覆盖：公开浏览 / 注册 / 登录 / RBAC / 上传校验 / 二创审核流 /
 *       棉花糖匿名提交与限流 / 管理员回答公开 / 个人介绍与图集管理。
 * 测试产生的数据会尽量清理；重复运行前建议清空 RateLimit 表或使用全新数据库。
 */
import sharp from "sharp";

const BASE = (process.env.BASE_URL || "http://localhost:3000").replace(/\/$/, "");
const ADMIN_EMAIL = process.env.ADMIN_EMAIL;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
  console.error("缺少 ADMIN_EMAIL / ADMIN_PASSWORD 环境变量");
  process.exit(1);
}

let passed = 0;
let failed = 0;
function check(name, cond, extra = "") {
  if (cond) {
    passed++;
    console.log(`  PASS  ${name}`);
  } else {
    failed++;
    console.log(`  FAIL  ${name} ${extra}`);
  }
}

class Client {
  constructor() {
    this.cookies = new Map();
  }
  cookieHeader() {
    return [...this.cookies.entries()].map(([k, v]) => `${k}=${v}`).join("; ");
  }
  absorb(res) {
    for (const c of res.headers.getSetCookie?.() ?? []) {
      const [pair] = c.split(";");
      const idx = pair.indexOf("=");
      const k = pair.slice(0, idx).trim();
      const v = pair.slice(idx + 1).trim();
      if (v === "" || /expires=Thu, 01 Jan 1970/i.test(c)) this.cookies.delete(k);
      else this.cookies.set(k, v);
    }
  }
  async fetch(path, opts = {}) {
    const headers = new Headers(opts.headers || {});
    headers.set("origin", BASE);
    if (this.cookies.size) headers.set("cookie", this.cookieHeader());
    const res = await fetch(BASE + path, { ...opts, headers, redirect: "manual" });
    this.absorb(res);
    return res;
  }
  async json(path, method, body) {
    const res = await this.fetch(path, {
      method,
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    let data = null;
    try {
      data = await res.json();
    } catch {}
    return { status: res.status, data };
  }
  async login(email, password) {
    const csrfRes = await this.fetch("/api/auth/csrf");
    const { csrfToken } = await csrfRes.json();
    const res = await this.fetch("/api/auth/callback/credentials", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ csrfToken, email, password, json: "true" }),
    });
    const session = await (await this.fetch("/api/auth/session")).json();
    return { status: res.status, session };
  }
}

const anon = new Client();
const user = new Client();
const admin = new Client();
const runId = Date.now().toString(36);
const userEmail = `smoke-${runId}@test.local`;
const userPass = "SmokeTestPass123!";

console.log(`目标站点：${BASE}\n`);

// ---------- 1. 公开浏览 ----------
console.log("[1] 公开浏览（未登录）");
const home = await anon.fetch("/");
const homeHtml = await home.text();
check("首页 200", home.status === 200);
check("首页首屏标语正确", homeHtml.includes("永远喜爱着守爱者们"));
check("首页仅首屏（不含板块内容）", !homeHtml.includes("等待心咲爱上传") && !homeHtml.includes('id="profile"'));
for (const p of ["/profile", "/persona", "/gallery", "/fanart", "/marshmallow", "/login", "/register"]) {
  const r = await anon.fetch(p);
  check(`公开页 ${p} 可访问`, r.status === 200);
}
const adminRedirect = await anon.fetch("/admin");
check("未登录访问 /admin 被重定向", [302, 307].includes(adminRedirect.status));
const pubFan = await anon.fetch("/fanart");
const pubFanHtml = await pubFan.text();
check("公开二创页为空状态", pubFan.status === 200 && pubFanHtml.includes("等待"));

// ---------- 2. 注册与登录 ----------
console.log("[2] 注册 / 登录 / RBAC");
const reg = await user.json("/api/auth/register", "POST", {
  email: userEmail,
  password: userPass,
  displayName: "冒烟测试员",
});
check("注册成功 201", reg.status === 201, JSON.stringify(reg.data));
const regDup = await user.json("/api/auth/register", "POST", {
  email: userEmail,
  password: userPass,
  displayName: "冒烟测试员",
});
check("重复注册被拒 409", regDup.status === 409);
const weak = await anon.json("/api/auth/register", "POST", {
  email: `weak-${runId}@test.local`,
  password: "123",
  displayName: "弱密码",
});
check("弱密码被拒", weak.status === 400);
const uLogin = await user.login(userEmail, userPass);
check("普通用户登录成功", uLogin.session?.user?.email === userEmail);
check("普通用户角色为 USER", uLogin.session?.user?.role === "USER");
const forbidden = await user.json("/api/admin/fanart", "GET");
check("普通用户访问管理 API 被拒 403", forbidden.status === 403);
const adminPageAsUser = await user.fetch("/admin");
check("普通用户访问 /admin 被重定向", [302, 307].includes(adminPageAsUser.status));

// ---------- 3. 上传校验 ----------
console.log("[3] 图片上传与校验");
const png = await sharp({
  create: { width: 64, height: 64, channels: 3, background: { r: 255, g: 204, b: 204 } },
}).png().toBuffer();
async function upload(client, buf, filename, kind = "fanart") {
  const fd = new FormData();
  fd.append("file", new Blob([buf]), filename);
  fd.append("kind", kind);
  const res = await client.fetch("/api/uploads", { method: "POST", body: fd });
  let data = null;
  try {
    data = await res.json();
  } catch {}
  return { status: res.status, data };
}
const up = await upload(user, png, "test.png");
check("合法 PNG 上传成功 201", up.status === 201, JSON.stringify(up.data));
const upData = up.data?.data ?? up.data;
check("静图被压缩转码为 WebP", Boolean(upData?.url?.endsWith(".webp")));
const fake = await upload(user, Buffer.from("this is not an image at all"), "evil.png");
check("伪造 MIME 的文件被拒", fake.status === 400);
const adminKind = await upload(user, png, "x.png", "gallery");
check("普通用户上传官方图集被拒 403", adminKind.status === 403);
const noAuth = await upload(anon, png, "x.png");
check("未登录上传被拒 401", noAuth.status === 401);

// ---------- 4. 二创审核流 ----------
console.log("[4] 二创提交 → 待审核 → 管理员通过 → 公开");
const created = await user.json("/api/fanart", "POST", {
  title: "冒烟测试作品",
  description: "端到端测试用，稍后删除。",
  authorName: "测试员",
  imageUrl: upData.url,
  imageKey: upData.key,
});
check("二创提交成功", created.status === 201, JSON.stringify(created.data));
const fanItem = created.data?.data?.item ?? created.data?.item;
check("新作品状态为 PENDING", fanItem?.status === "PENDING");
const detailBefore = await anon.fetch(`/fanart/${fanItem.id}`);
check("待审核作品详情页 404", detailBefore.status === 404);

const aLogin = await admin.login(ADMIN_EMAIL, ADMIN_PASSWORD);
check("管理员登录成功", aLogin.session?.user?.role === "ADMIN");
const pendingList = await admin.json("/api/admin/fanart?status=PENDING", "GET");
const pendingItems = pendingList.data?.data?.items ?? pendingList.data?.items ?? [];
check("管理端待审核列表包含新作品", pendingItems.some((i) => i.id === fanItem?.id));
const approve = await admin.json(`/api/admin/fanart/${fanItem.id}`, "PATCH", { status: "APPROVED" });
check("管理员审核通过", approve.status === 200);
const detailAfter = await anon.fetch(`/fanart/${fanItem.id}`);
const detailHtml = await detailAfter.text();
check("通过后作品公开可见", detailAfter.status === 200 && detailHtml.includes("冒烟测试作品"), `status=${detailAfter.status}`);
const userHide = await user.json(`/api/fanart/${fanItem.id}`, "PATCH", { action: "unpublish" });
check("作者可下架自己的作品", userHide.status === 200);
const detailHidden = await anon.fetch(`/fanart/${fanItem.id}`);
check("下架后详情页 404", detailHidden.status === 404);

// ---------- 5. 棉花糖 ----------
console.log("[5] 棉花糖匿名提交 / 限流 / 回答公开");
const m1 = await anon.json("/api/marshmallow", "POST", {
  question: "冒烟测试提问：你好呀？",
  isAnonymous: true,
});
check("匿名提交成功", m1.status === 201, JSON.stringify(m1.data));
const mItem = m1.data?.data?.item ?? m1.data?.item;
const m2 = await anon.json("/api/marshmallow", "POST", { question: "第二颗", isAnonymous: true });
const m3 = await anon.json("/api/marshmallow", "POST", { question: "第三颗", isAnonymous: true });
const m4 = await anon.json("/api/marshmallow", "POST", { question: "第四颗应被限流", isAnonymous: true });
check("同 IP 每小时 3 颗限流生效（第 4 颗 429）", m2.status === 201 && m3.status === 201 && m4.status === 429);
const pubM = await anon.fetch("/marshmallow");
const pubMHtml = await pubM.text();
check("未回答棉花糖不公开", !pubMHtml.includes("冒烟测试提问"));
const answer = await admin.json(`/api/admin/marshmallow/${mItem.id}`, "PATCH", {
  answer: "这是冒烟测试回答，稍后删除。",
});
check("管理员回答成功", answer.status === 200);
const pubM2 = await anon.fetch("/marshmallow");
const pubM2Html = await pubM2.text();
check("回答后问答公开", pubM2Html.includes("这是冒烟测试回答"), `len=${pubM2Html.length}`);

// ---------- 6. 管理端内容管理 ----------
console.log("[6] 个人介绍 / 官方图集管理");
const prof = await admin.json("/api/admin/profile", "PUT", {
  tagline: "冒烟测试标语",
  introMarkdown: "这是一段**冒烟测试**介绍。<script>alert(1)</script>",
});
check("管理员编辑个人介绍成功", prof.status === 200, JSON.stringify(prof.data).slice(0, 120));
const homeAfterProf = await anon.fetch("/");
const homeAfterProfHtml = await homeAfterProf.text();
check("介绍中的脚本标签被无害化（无原始 script 注入）", !homeAfterProfHtml.includes("<script>alert(1)</script>"));
const profAsUser = await user.json("/api/admin/profile", "PUT", { tagline: "hack", introMarkdown: "hack" });
check("普通用户编辑介绍被拒 403", profAsUser.status === 403);
const gUp = await upload(admin, png, "official.png", "gallery");
check("管理员上传图集图片成功", gUp.status === 201);
const gData = gUp.data?.data ?? gUp.data;
const gCreate = await admin.json("/api/admin/gallery", "POST", {
  title: "冒烟测试图",
  imageUrl: gData.url,
  imageKey: gData.key,
});
check("官方图集条目创建成功", gCreate.status === 201, JSON.stringify(gCreate.data).slice(0, 120));
const gItem = gCreate.data?.data?.item ?? gCreate.data?.item;
const galleryPage = await anon.fetch("/gallery");
const galleryHtml = await galleryPage.text();
check("图集页展示新条目", galleryHtml.includes("冒烟测试图"));

// ---------- 7. 清理测试数据 ----------
console.log("[7] 清理测试数据");
if (gItem?.id) {
  const d = await admin.json(`/api/admin/gallery/${gItem.id}`, "DELETE");
  check("删除测试图集条目", d.status === 200);
}
const resetProf = await admin.json("/api/admin/profile", "PUT", { tagline: "", introMarkdown: "" });
check("清空测试介绍", resetProf.status === 200);
if (mItem?.id) {
  const d = await admin.json(`/api/admin/marshmallow/${mItem.id}`, "DELETE");
  check("删除测试棉花糖", d.status === 200);
}
const allM = await admin.json("/api/admin/marshmallow", "GET");
const allMItems = allM.data?.data?.items ?? allM.data?.items ?? [];
for (const m of allMItems.filter((i) => /第[二三]颗|冒烟测试/.test(i.question))) {
  await admin.json(`/api/admin/marshmallow/${m.id}`, "DELETE");
}
if (fanItem?.id) {
  const d = await user.json(`/api/fanart/${fanItem.id}`, "DELETE");
  check("作者删除测试作品", d.status === 200);
}

console.log(`\n结果：${passed} 通过，${failed} 失败`);
process.exit(failed ? 1 : 0);
