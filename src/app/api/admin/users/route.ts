import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      username: true,
      email: true,
      balance: true,
      role: true,
      isActive: true,
      createdAt: true,
      _count: { select: { orders: true } },
    },
  });
  return NextResponse.json({ users });
}

export async function PUT(req: NextRequest) {
  const { userId, action, amount, role, isActive } = await req.json();

  if (!userId) return NextResponse.json({ error: "Missing userId" }, { status: 400 });

  if (action === "balance") {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    const newBalance = user.balance + (amount || 0);
    if (newBalance < 0) return NextResponse.json({ error: "Số dư không đủ" }, { status: 400 });

    await prisma.user.update({
      where: { id: userId },
      data: { balance: newBalance },
    });

    // Create transaction record
    await prisma.transaction.create({
      data: {
        userId,
        type: amount > 0 ? "TOPUP_ADMIN" : "DEDUCT_ADMIN",
        amount: Math.abs(amount),
        status: "APPROVED",
        note: `Admin ${amount > 0 ? "cộng" : "trừ"} ${Math.abs(amount).toLocaleString()}đ`,
      },
    });

    return NextResponse.json({ success: true, newBalance });
  }

  if (action === "role") {
    await prisma.user.update({
      where: { id: userId },
      data: { role },
    });
    return NextResponse.json({ success: true });
  }

  if (action === "status") {
    await prisma.user.update({
      where: { id: userId },
      data: { isActive },
    });
    return NextResponse.json({ success: true });
  }

  return NextResponse.json({ error: "Invalid action" }, { status: 400 });
}
