import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { verifyToken } from "@/lib/auth";

// POST /api/topup - Create top-up request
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
    const { type, amount, cardType, cardSerial, cardCode, note } = await req.json();

    if (!type || !amount) {
      return NextResponse.json({ error: "Thiếu thông tin" }, { status: 400 });
    }

    if (type === "TOPUP_CARD" && (!cardType || !cardSerial || !cardCode)) {
      return NextResponse.json({ error: "Thiếu thông tin thẻ cào" }, { status: 400 });
    }

    const transaction = await prisma.transaction.create({
      data: {
        userId: payload.userId,
        type,
        amount: parseFloat(amount),
        status: "PENDING",
        note: note || (type === "TOPUP_BANK" ? `Nạp bank ${amount}đ` : `Nạp thẻ ${cardType} ${amount}đ`),
        cardType: cardType || null,
        cardSerial: cardSerial || null,
        cardCode: cardCode || null,
      },
    });

    return NextResponse.json({
      message: type === "TOPUP_BANK"
        ? "Đã tạo yêu cầu nạp. Vui lòng chuyển khoản và chờ admin duyệt."
        : "Đã gửi thẻ. Chờ admin xác nhận.",
      transactionId: transaction.id,
    });
  } catch (error: any) {
    return NextResponse.json({ error: "Lỗi: " + error.message }, { status: 500 });
  }
}

// GET /api/topup - Get user's transaction history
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

  const transactions = await prisma.transaction.findMany({
    where: { userId: payload.userId },
    orderBy: { createdAt: "desc" },
  });

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: { balance: true },
  });

  return NextResponse.json({ transactions, balance: user?.balance || 0 });
}
