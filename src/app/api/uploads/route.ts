import { jsonError, ok, requireUser, sameOrigin } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";
import { MAX_UPLOAD_BYTES, MAX_UPLOAD_MB } from "@/lib/validate";
import { processImage } from "@/lib/image";
import { buildKey, putImage } from "@/lib/storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ADMIN_KINDS = new Set(["gallery", "persona", "profile"]);
const PREFIXES: Record<string, string> = {
  fanart: "fanart",
  gallery: "gallery",
  persona: "persona",
  profile: "profile",
};

export async function POST(req: Request) {
  if (!sameOrigin(req)) return jsonError("非法请求来源", 403);

  const user = await requireUser();
  if (!user) return jsonError("请先登录", 401);

  const limit = await rateLimit("upload", user.id, 40, 60 * 60);
  if (!limit.ok) return jsonError("上传过于频繁，请稍后再试", 429);

  const form = await req.formData().catch(() => null);
  if (!form) return jsonError("请求格式不正确");

  const file = form.get("file");
  if (!(file instanceof File)) return jsonError("缺少图片文件");

  const kind = String(form.get("kind") || "fanart");
  if (!PREFIXES[kind]) return jsonError("不支持的上传类型");
  if (ADMIN_KINDS.has(kind) && user.role !== "ADMIN") return jsonError("没有权限上传此类图片", 403);

  if (file.size <= 0) return jsonError("文件为空");
  if (file.size > MAX_UPLOAD_BYTES) return jsonError("图片不能超过 " + MAX_UPLOAD_MB + "MB");

  const input = Buffer.from(await file.arrayBuffer());
  const processed = await processImage(input);
  if (!processed) return jsonError("图片格式不受支持（仅 JPG / PNG / WEBP / GIF），或文件已损坏");

  const key = buildKey(PREFIXES[kind], processed.mime);
  const stored = await putImage(key, processed.buffer, processed.mime);

  return ok(
    {
      url: stored.url,
      key: stored.key,
      width: processed.width,
      height: processed.height,
      bytes: processed.buffer.length,
    },
    201
  );
}
