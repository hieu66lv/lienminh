import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const thisYear = new Date(now.getFullYear(), 0, 1);

  const [totalUsers, totalAccounts, totalSold, totalRevenue, todayOrders, monthOrders, yearOrders, recentTransactions, dailyStats] = await Promise.all([
    prisma.user.count(),
    prisma.account.count(),
    prisma.account.count({ where: { status: "SOLD" } }),
    prisma.order.aggregate({ _sum: { price: true } }),
    prisma.order.count({ where: { createdAt: { gte: today } } }),
    prisma.order.count({ where: { createdAt: { gte: thisMonth } } }),
    prisma.order.count({ where: { createdAt: { gte: thisYear } } }),
    prisma.transaction.findMany({
      orderBy: { createdAt: "desc" },
      take: 20,
      include: { user: { select: { username: true } } },
    }),
    // Last 30 days stats
    prisma.$queryRawUnsafe(`
      SELECT DATE(createdAt) as date, COUNT(*) as count, SUM(price) as revenue
      FROM \`Order\`
      WHERE createdAt >= datetime('now', '-30 days')
      GROUP BY DATE(createdAt)
      ORDER BY date DESC
    `),
  ]);

  return NextResponse.json({
    totalUsers,
    totalAccounts,
    totalSold,
    totalRevenue: totalRevenue._sum.price || 0,
    todayOrders,
    monthOrders,
    yearOrders,
    recentTransactions,
    dailyStats,
  });
}
