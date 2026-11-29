import sharp from "sharp";

export type ProcessedImage = {
  buffer: Buffer;
  mime: string;
  width: number;
  height: number;
};

/** 通过文件头魔数校验真实类型，不信任客户端 MIME */
function sniff(buf: Buffer): "jpeg" | "png" | "webp" | "gif" | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "jpeg";
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return "png";
  if (buf.toString("ascii", 0, 4) === "GIF8") return "gif";
  if (buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP") return "webp";
  return null;
}

/**
 * 图片处理：
 * - 魔数白名单校验（JPG / PNG / WEBP / GIF）；
 * - 静图：自动纠正 EXIF 方向 → 最长边 2400 → 转 WebP（质量 82）→ 剥离元数据；
 * - GIF：保留原样以保留动画；
 * - sharp 重编码同时净化畸形 / 多义文件。
 * 不支持或损坏的文件返回 null。
 */
export async function processImage(input: Buffer): Promise<ProcessedImage | null> {
  const kind = sniff(input);
  if (!kind) return null;

  try {
    if (kind === "gif") {
      const meta = await sharp(input, { animated: true }).metadata();
      return {
        buffer: input,
        mime: "image/gif",
        width: meta.width ?? 0,
        height: meta.pageHeight ?? meta.height ?? 0,
      };
    }

    const out = await sharp(input)
      .rotate()
      .resize({ width: 2400, height: 2400, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer({ resolveWithObject: true });

    return {
      buffer: out.data,
      mime: "image/webp",
      width: out.info.width,
      height: out.info.height,
    };
  } catch {
    return null;
  }
}
