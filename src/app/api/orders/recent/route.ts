import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// GET /api/orders/recent - Public endpoint for recent purchases (ticker)
export async function GET() {
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    take: 20,
    include: {
      user: { select: { username: true } },
      account: { select: { id: true, title: true, price: true } },
    },
  });

  const items = orders.map((o) => {
    const username = o.user.username;
    const masked = username.slice(0, 2) + "****";
    const now = Date.now();
    const diff = now - new Date(o.createdAt).getTime();
    const mins = Math.floor(diff / 60000);
    let time = "";
    if (mins < 1) time = "vừa xong";
    else if (mins < 60) time = `${mins} phút trước`;
    else if (mins < 1440) time = `${Math.floor(mins / 60)} giờ trước`;
    else time = `${Math.floor(mins / 1440)} ngày trước`;

    return {
      username: masked,
      accountId: o.account.id,
      price: o.account.price,
      time,
    };
  });

  return NextResponse.json({ orders: items });
}
