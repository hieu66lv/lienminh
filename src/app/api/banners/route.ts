import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { verifyToken } from "@/lib/auth";

// GET /api/banners
export async function GET() {
  const banners = await prisma.banner.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
  });
  return NextResponse.json({ banners });
}

// POST /api/banners - Create banner (admin)
export async function POST(req: NextRequest) {
  const authHeader = req.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
  }
  const token = authHeader.slice(7);
  const payload = verifyToken(token);
  if (!payload || payload.role !== "ADMIN") {
    return NextResponse.json({ error: "Không có quyền" }, { status: 403 });
  }

  const { title, image, link } = await req.json();
  if (!image) {
    return NextResponse.json({ error: "Thiếu ảnh banner" }, { status: 400 });
  }

  const banner = await prisma.banner.create({
    data: { title, image, link },
  });

  return NextResponse.json({ message: "Tạo banner thành công", banner });
}

// DELETE /api/banners
export async function DELETE(req: NextRequest) {
  const authHeader = req.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
  }
  const token = authHeader.slice(7);
  const payload = verifyToken(token);
  if (!payload || payload.role !== "ADMIN") {
    return NextResponse.json({ error: "Không có quyền" }, { status: 403 });
  }

  const { id } = await req.json();
  await prisma.banner.delete({ where: { id } });
  return NextResponse.json({ message: "Đã xóa banner" });
}
