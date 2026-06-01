import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { verifyToken } from "@/lib/auth";
import { writeFile, mkdir } from "fs/promises";
import path from "path";

// GET /api/accounts/[id]
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const account = await prisma.account.findUnique({
    where: { id: parseInt(id) },
    include: { category: true },
  });
  if (!account) {
    return NextResponse.json({ error: "Không tìm thấy" }, { status: 404 });
  }
  return NextResponse.json({ account });
}

// PUT /api/accounts/[id] - Edit account
export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const authHeader = req.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
  }
  const token = authHeader.slice(7);
  const payload = verifyToken(token);
  if (!payload || payload.role !== "ADMIN") {
    return NextResponse.json({ error: "Không có quyền" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { title, price, categoryId, status, loginEmail, loginPassword, description } = body;

    const updateData: any = {};
    if (title !== undefined) updateData.title = title;
    if (price !== undefined) updateData.price = parseFloat(price);
    if (categoryId !== undefined) updateData.categoryId = parseInt(categoryId);
    if (status !== undefined) updateData.status = status;
    if (loginEmail !== undefined) updateData.loginEmail = loginEmail;
    if (loginPassword !== undefined) updateData.loginPassword = loginPassword;
    if (description !== undefined) updateData.description = description;

    const account = await prisma.account.update({
      where: { id: parseInt(id) },
      data: updateData,
    });

    return NextResponse.json({ message: "Cập nhật thành công", account });
  } catch (error: any) {
    return NextResponse.json({ error: "Lỗi: " + error.message }, { status: 500 });
  }
}

// DELETE /api/accounts/[id]
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const authHeader = req.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
  }
  const token = authHeader.slice(7);
  const payload = verifyToken(token);
  if (!payload || payload.role !== "ADMIN") {
    return NextResponse.json({ error: "Không có quyền" }, { status: 403 });
  }

  await prisma.account.delete({ where: { id: parseInt(id) } });
  return NextResponse.json({ message: "Đã xóa" });
}
