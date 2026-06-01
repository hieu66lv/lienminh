import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { verifyToken } from "@/lib/auth";

// POST /api/orders - Purchase account
export async function POST(req: NextRequest) {
  const authHeader = req.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
  }
  const token = authHeader.slice(7);
  const payload = verifyToken(token);
  if (!payload) {
    return NextResponse.json({ error: "Token không hợp lệ" }, { status: 401 });
  }

  try {
    const { accountId } = await req.json();
    if (!accountId) {
      return NextResponse.json({ error: "Thiếu accountId" }, { status: 400 });
    }

    // Get account
    const account = await prisma.account.findUnique({ where: { id: accountId } });
    if (!account || account.status !== "AVAILABLE") {
      return NextResponse.json({ error: "Tài khoản không tồn tại hoặc đã bán" }, { status: 400 });
    }

    // Get user
    const user = await prisma.user.findUnique({ where: { id: payload.userId } });
    if (!user) {
      return NextResponse.json({ error: "User không tồn tại" }, { status: 400 });
    }

    // Check balance
    if (user.balance < account.price) {
      return NextResponse.json({
        error: `Số dư không đủ. Cần ${account.price.toLocaleString()}đ, hiện có ${user.balance.toLocaleString()}đ`,
        needTopup: true,
      }, { status: 400 });
    }

    // Process purchase - transaction
    const order = await prisma.$transaction(async (tx) => {
      // Create order
      const newOrder = await tx.order.create({
        data: {
          userId: payload.userId,
          accountId: account.id,
          price: account.price,
          status: "completed",
        },
      });
      // Deduct balance
      await tx.user.update({
        where: { id: payload.userId },
        data: { balance: { decrement: account.price } },
      });
      // Mark account as sold
      await tx.account.update({
        where: { id: account.id },
        data: {
          status: "SOLD",
          buyerId: payload.userId,
          soldAt: new Date(),
        },
      });
      // Create transaction record via raw SQL (prisma client not regenerated)
      await tx.$executeRawUnsafe(
        `INSERT INTO "Transaction" (userId, type, amount, status, note, createdAt) VALUES (?, ?, ?, ?, ?, datetime('now'))`,
        payload.userId,
        "PURCHASE",
        -account.price,
        "APPROVED",
        `Mua acc #${account.id}: ${account.title}`
      );
      return newOrder;
    });

    return NextResponse.json({
      message: "Mua thành công!",
      order: {
        id: order.id,
        accountId: account.id,
        title: account.title,
        loginEmail: account.loginEmail,
        loginPassword: account.loginPassword,
        price: account.price,
      },
    });
  } catch (error: any) {
    return NextResponse.json({ error: "Lỗi: " + error.message }, { status: 500 });
  }
}

// GET /api/orders - Get user's order history
export async function GET(req: NextRequest) {
  const authHeader = req.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
  }
  const token = authHeader.slice(7);
  const payload = verifyToken(token);
  if (!payload) {
    return NextResponse.json({ error: "Token không hợp lệ" }, { status: 401 });
  }

  const orders = await prisma.order.findMany({
    where: { userId: payload.userId },
    orderBy: { createdAt: "desc" },
    include: {
      account: {
        select: {
          id: true,
          title: true,
          loginEmail: true,
          loginPassword: true,
          level: true,
          skinsCount: true,
          profileIconId: true,
        },
      },
    },
  });

  return NextResponse.json({ orders });
}
