import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { verifyToken } from "@/lib/auth";

// GET /api/admin/topup - Get all pending transactions
export async function GET(req: NextRequest) {
  const authHeader = req.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
  }
  const token = authHeader.slice(7);
  const payload = verifyToken(token);
  if (!payload || payload.role !== "ADMIN") {
    return NextResponse.json({ error: "Không có quyền" }, { status: 403 });
  }

  const transactions = await prisma.transaction.findMany({
    orderBy: { createdAt: "desc" },
    include: { user: { select: { username: true, displayName: true } } },
  });

  return NextResponse.json({ transactions });
}

// PUT /api/admin/topup - Approve/Reject transaction
export async function PUT(req: NextRequest) {
  const authHeader = req.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
  }
  const token = authHeader.slice(7);
  const payload = verifyToken(token);
  if (!payload || payload.role !== "ADMIN") {
    return NextResponse.json({ error: "Không có quyền" }, { status: 403 });
  }

  const { transactionId, action } = await req.json();
  if (!transactionId || !action) {
    return NextResponse.json({ error: "Thiếu thông tin" }, { status: 400 });
  }

  const transaction = await prisma.transaction.findUnique({ where: { id: transactionId } });
  if (!transaction || transaction.status !== "PENDING") {
    return NextResponse.json({ error: "Giao dịch không hợp lệ" }, { status: 400 });
  }

  if (action === "approve") {
    await prisma.$transaction([
      prisma.transaction.update({
        where: { id: transactionId },
        data: { status: "APPROVED" },
      }),
      prisma.user.update({
        where: { id: transaction.userId },
        data: { balance: { increment: transaction.amount } },
      }),
    ]);
    return NextResponse.json({ message: `Đã duyệt +${transaction.amount.toLocaleString()}đ` });
  } else {
    await prisma.transaction.update({
      where: { id: transactionId },
      data: { status: "REJECTED" },
    });
    return NextResponse.json({ message: "Đã từ chối" });
  }
}
