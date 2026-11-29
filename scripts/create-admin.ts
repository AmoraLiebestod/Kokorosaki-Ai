/**
 * 初始化管理员（VUP 本人）账号。
 * 仅从环境变量 ADMIN_EMAIL / ADMIN_PASSWORD / ADMIN_NAME 读取，
 * 幂等：已存在则升级为管理员并重置密码。不写入任何业务数据。
 * 用法：npm run admin:create
 */
import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = process.env.ADMIN_EMAIL?.toLowerCase().trim();
  const password = process.env.ADMIN_PASSWORD;
  const displayName = process.env.ADMIN_NAME?.trim() || "心咲爱";

  if (!email || !password) {
    throw new Error("请先在 .env 中设置 ADMIN_EMAIL 与 ADMIN_PASSWORD");
  }
  if (password.length < 10) {
    throw new Error("管理员密码至少 10 位");
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const existing = await prisma.user.findUnique({ where: { email } });

  if (existing) {
    await prisma.user.update({
      where: { email },
      data: { role: "ADMIN", passwordHash },
    });
    console.log(`已将该账号升级为管理员并重置密码：${email}`);
  } else {
    await prisma.user.create({
      data: { email, displayName, passwordHash, role: "ADMIN" },
    });
    console.log(`已创建管理员账号：${email}（${displayName}）`);
  }
  console.log("数据库中没有写入任何示例业务内容。");
}

main()
  .catch((e) => {
    console.error(e.message ?? e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
