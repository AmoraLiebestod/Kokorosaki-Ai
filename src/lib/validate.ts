import { z } from "zod";

/** 上传上限（MB），可用环境变量 MAX_UPLOAD_MB 覆盖，默认 4MB */
export const MAX_UPLOAD_MB = Math.max(1, Number(process.env.MAX_UPLOAD_MB || 4));
export const MAX_UPLOAD_BYTES = MAX_UPLOAD_MB * 1024 * 1024;

/**
 * 文本安全策略：
 * - 所有文本先清洗控制字符并 trim；
 * - 渲染端：普通文本走 React 转义，Markdown 走 react-markdown + rehype-sanitize，
 *   全站不存在 dangerouslySetInnerHTML，从根源上杜绝存储型 XSS。
 */
function clean(s: string): string {
  // eslint-disable-next-line no-control-regex
  return s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim();
}

const text = (max: number) => z.string().max(max, "内容过长").transform(clean);
const required = (max: number) => text(max).refine((v) => v.length > 0, "内容不能为空");

const httpUrl = z
  .string()
  .max(600)
  .url("链接格式不正确")
  .refine((u) => /^https?:\/\//i.test(u), "仅支持 http/https 链接");

/** 只接受本站上传产生的图片地址（本地 /uploads/ 或 https 对象存储） */
const imageUrl = z
  .string()
  .min(1, "请先上传图片")
  .max(600)
  .refine((u) => u.startsWith("/uploads/") || /^https:\/\//i.test(u), "图片地址不合法");

const imageKey = z.string().min(1, "缺少图片 key").max(300);

const sortOrder = z.number().int().min(0).max(100000);

export const registerSchema = z.object({
  email: z.string().max(200).email("邮箱格式不正确").transform((s) => s.toLowerCase().trim()),
  password: z.string().min(8, "密码至少 8 位").max(100, "密码过长"),
  displayName: required(30),
});

export const fanArtSchema = z.object({
  title: required(80),
  description: text(2000).default(""),
  authorName: required(40),
  externalUrl: httpUrl.optional(),
  imageUrl,
  imageKey,
});

export const fanArtEditSchema = z.object({
  action: z.enum(["update", "unpublish", "resubmit"]).optional(),
  title: required(80).optional(),
  description: text(2000).optional(),
  authorName: required(40).optional(),
  externalUrl: httpUrl.nullable().optional(),
  imageUrl: imageUrl.optional(),
  imageKey: imageKey.optional(),
});

export const fanArtModerationSchema = z.object({
  status: z.enum(["PENDING", "APPROVED", "REJECTED", "HIDDEN"]).optional(),
  reviewNote: text(500).nullable().optional(),
  title: required(80).optional(),
  description: text(2000).optional(),
  authorName: required(40).optional(),
});

export const marshmallowSchema = z.object({
  question: required(1000),
  nickname: text(30).optional(),
  isAnonymous: z.boolean().default(true),
});

export const answerSchema = z.object({
  answer: text(3000).optional(),
  status: z.enum(["PENDING", "ANSWERED", "HIDDEN"]).optional(),
});

export const personaSchema = z.object({
  title: required(80),
  body: required(5000),
  imageUrl: imageUrl.nullable().optional(),
  imageKey: imageKey.nullable().optional(),
  sortOrder: sortOrder.default(0),
  published: z.boolean().default(true),
});

export const gallerySchema = z.object({
  title: text(80).nullable().optional(),
  description: text(1000).nullable().optional(),
  imageUrl,
  imageKey,
  width: z.number().int().positive().nullable().optional(),
  height: z.number().int().positive().nullable().optional(),
  sortOrder: sortOrder.optional(),
  published: z.boolean().default(true),
});

export const profileSchema = z.object({
  tagline: text(120).default(""),
  introMarkdown: z.string().max(20000, "介绍过长").transform(clean).default(""),
});

export const settingsSchema = z.object({
  socialLinks: z
    .array(z.object({ label: required(30), url: httpUrl }))
    .max(12)
    .optional(),
  footerNote: text(200).optional(),
  heroImageUrl: z
    .string()
    .max(600)
    .refine((u) => u === "" || u.startsWith("/uploads/") || /^https:\/\//i.test(u), "图片地址不合法")
    .optional(),
});
