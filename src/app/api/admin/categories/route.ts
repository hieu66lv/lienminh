import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  const categories = await prisma.category.findMany({
    orderBy: { sortOrder: "asc" },
    include: { _count: { select: { accounts: true } } },
  });
  return NextResponse.json({ categories });
}

export async function POST(req: NextRequest) {
  const { name, slug, description, icon, sortOrder, image } = await req.json();
  if (!name || !slug) return NextResponse.json({ error: "Tên và slug bắt buộc" }, { status: 400 });

  const existing = await prisma.category.findUnique({ where: { slug } });
  if (existing) return NextResponse.json({ error: "Slug đã tồn tại" }, { status: 400 });

  const category = await prisma.category.create({
    data: { name, slug, description, image, sortOrder: sortOrder || 0 },
  });
  return NextResponse.json({ category });
}

export async function PUT(req: NextRequest) {
  const { id, name, slug, description, icon, sortOrder, isActive, image } = await req.json();
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  const category = await prisma.category.update({
    where: { id },
    data: { name, slug, description, image, sortOrder, isActive },
  });
  return NextResponse.json({ category });
}

export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = parseInt(searchParams.get("id") || "0");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  const accCount = await prisma.account.count({ where: { categoryId: id } });
  if (accCount > 0) return NextResponse.json({ error: `Không thể xóa — có ${accCount} acc trong danh mục` }, { status: 400 });

  await prisma.category.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
