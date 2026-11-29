import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

const EXT: Record<string, string> = {
  "image/webp": "webp",
  "image/gif": "gif",
  "image/jpeg": "jpg",
  "image/png": "png",
};

/** 服务端生成存储 key（UUID + 日期），绝不使用用户文件名 */
export function buildKey(prefix: string, mime: string): string {
  const d = new Date();
  const ym = `${d.getUTCFullYear()}/${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
  return `${prefix}/${ym}/${randomUUID()}.${EXT[mime] ?? "bin"}`;
}

let client: S3Client | null = null;

function s3(): S3Client {
  if (!client) {
    const accessKeyId = process.env.S3_ACCESS_KEY_ID;
    const secretAccessKey = process.env.S3_SECRET_ACCESS_KEY;
    if (!accessKeyId || !secretAccessKey) throw new Error("缺少 S3 访问密钥");
    client = new S3Client({
      endpoint: process.env.S3_ENDPOINT || undefined,
      region: process.env.S3_REGION || "auto",
      forcePathStyle: process.env.S3_FORCE_PATH_STYLE !== "false",
      credentials: { accessKeyId, secretAccessKey },
    });
  }
  return client;
}

/**
 * 存储抽象：
 * - STORAGE_DRIVER=local：写入 public/uploads/（仅限本地开发，生产环境直接拒绝）；
 * - STORAGE_DRIVER=s3：写入 S3 兼容对象存储（R2 / AWS S3 / OSS）；
 * - STORAGE_DRIVER=supabase：写入 Supabase Storage（REST API，公开桶）。
 */
export async function putImage(
  key: string,
  buffer: Buffer,
  mime: string
): Promise<{ url: string; key: string }> {
  const driver = process.env.STORAGE_DRIVER || "local";

  if (driver === "local") {
    if (process.env.NODE_ENV === "production") {
      throw new Error("生产环境必须配置对象存储（STORAGE_DRIVER=s3）");
    }
    const dest = path.join(process.cwd(), "public", "uploads", key);
    await mkdir(path.dirname(dest), { recursive: true });
    await writeFile(dest, buffer);
    return { url: `/uploads/${key}`, key };
  }

  if (driver === "supabase") {
    const base = (process.env.SUPABASE_URL || "").replace(/\/+$/, "");
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const bucketName = process.env.SUPABASE_BUCKET || "kokorosaki";
    if (!base || !serviceKey) throw new Error("缺少 Supabase 存储配置（SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY）");

    const res = await fetch(`${base}/storage/v1/object/${bucketName}/${key}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${serviceKey}`,
        "Content-Type": mime,
        "Cache-Control": "public, max-age=31536000, immutable",
        "x-upsert": "false",
      },
      body: new Uint8Array(buffer),
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      throw new Error(`Supabase 上传失败（${res.status}）：${detail.slice(0, 200)}`);
    }
    return { url: `${base}/storage/v1/object/public/${bucketName}/${key}`, key };
  }

  const bucket = process.env.S3_BUCKET;
  const base = (process.env.S3_PUBLIC_BASE_URL || "").replace(/\/+$/, "");
  if (!bucket) throw new Error("缺少 S3_BUCKET");
  if (!base) throw new Error("缺少 S3_PUBLIC_BASE_URL");

  await s3().send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: buffer,
      ContentType: mime,
      CacheControl: "public, max-age=31536000, immutable",
    })
  );

  return { url: `${base}/${key}`, key };
}
