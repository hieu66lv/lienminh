"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function AdminStatsPage() {
  const [stats, setStats] = useState<any>(null);
  const router = useRouter();

  useEffect(() => {
    const u = JSON.parse(localStorage.getItem("user") || "null");
    if (!u || u.role !== "ADMIN") { router.push("/login"); return; }
    loadStats();
  }, []);

  async function loadStats() {
    const resp = await fetch("/api/admin/stats");
    const data = await resp.json();
    setStats(data);
  }

  function formatPrice(p: number) {
    return new Intl.NumberFormat("vi-VN").format(p) + "đ";
  }

  function formatDate(d: string) {
    return new Date(d).toLocaleString("vi-VN");
  }

  if (!stats) return <div className="text-center py-20 text-gray-500">Đang tải...</div>;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-[#f0d878]">Thống Kê</h1>
        <a href="/admin" className="text-xs text-[#c8aa6e] hover:text-[#f0d878]">← Admin</a>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
        <div className="stat-card">
          <div className="text-xl font-extrabold text-[#f0d878]">{stats.totalUsers}</div>
          <div className="text-[10px] text-[#8b9ab5] uppercase tracking-wider mt-1">Thành viên</div>
        </div>
        <div className="stat-card">
          <div className="text-xl font-extrabold text-emerald-400">{stats.totalSold}</div>
          <div className="text-[10px] text-[#8b9ab5] uppercase tracking-wider mt-1">Acc đã bán</div>
        </div>
        <div className="stat-card">
          <div className="text-xl font-extrabold text-[#f0d878]">{formatPrice(stats.totalRevenue)}</div>
          <div className="text-[10px] text-[#8b9ab5] uppercase tracking-wider mt-1">Doanh thu</div>
        </div>
        <div className="stat-card">
          <div className="text-xl font-extrabold text-gray-300">{stats.totalAccounts}</div>
          <div className="text-[10px] text-[#8b9ab5] uppercase tracking-wider mt-1">Tổng acc</div>
        </div>
      </div>

      {/* Time-based Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-8">
        <div className="card p-5 text-center">
          <div className="text-2xl font-bold text-[#f0d878]">{stats.todayOrders}</div>
          <div className="text-xs text-gray-500 mt-1">Đơn hôm nay</div>
        </div>
        <div className="card p-5 text-center">
          <div className="text-2xl font-bold text-[#f0d878]">{stats.monthOrders}</div>
          <div className="text-xs text-gray-500 mt-1">Đơn tháng này</div>
        </div>
        <div className="card p-5 text-center">
          <div className="text-2xl font-bold text-[#f0d878]">{stats.yearOrders}</div>
          <div className="text-xs text-gray-500 mt-1">Đơn năm nay</div>
        </div>
      </div>

      {/* Daily Stats Table */}
      {stats.dailyStats && stats.dailyStats.length > 0 && (
        <div className="card overflow-hidden mb-8">
          <div className="p-4 border-b border-[rgba(200,170,110,0.1)]">
            <h2 className="text-base font-semibold text-[#f0d878]">Doanh thu 30 ngày gần nhất</h2>
          </div>
          <table className="w-full">
            <thead>
              <tr className="border-b border-[rgba(200,170,110,0.1)]">
                <th className="px-4 py-3 text-left text-[10px] text-[#8b9ab5] uppercase tracking-wider">Ngày</th>
                <th className="px-4 py-3 text-left text-[10px] text-[#8b9ab5] uppercase tracking-wider">Số đơn</th>
                <th className="px-4 py-3 text-left text-[10px] text-[#8b9ab5] uppercase tracking-wider">Doanh thu</th>
              </tr>
            </thead>
            <tbody>
              {stats.dailyStats.map((day: any, i: number) => (
                <tr key={i} className="border-b border-[rgba(200,170,110,0.05)] hover:bg-[rgba(200,170,110,0.03)]">
                  <td className="px-4 py-3 text-sm text-gray-300">{day.date}</td>
                  <td className="px-4 py-3 text-sm text-gray-400">{Number(day.count)}</td>
                  <td className="px-4 py-3 text-sm font-semibold text-emerald-400">{formatPrice(Number(day.revenue) || 0)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Recent Transactions */}
      <div className="card overflow-hidden">
        <div className="p-4 border-b border-[rgba(200,170,110,0.1)]">
          <h2 className="text-base font-semibold text-[#f0d878]">Giao dịch gần đây</h2>
        </div>
        <table className="w-full">
          <thead>
            <tr className="border-b border-[rgba(200,170,110,0.1)]">
              <th className="px-4 py-3 text-left text-[10px] text-[#8b9ab5] uppercase tracking-wider">User</th>
              <th className="px-4 py-3 text-left text-[10px] text-[#8b9ab5] uppercase tracking-wider">Loại</th>
              <th className="px-4 py-3 text-left text-[10px] text-[#8b9ab5] uppercase tracking-wider">Số tiền</th>
              <th className="px-4 py-3 text-left text-[10px] text-[#8b9ab5] uppercase tracking-wider">Trạng thái</th>
              <th className="px-4 py-3 text-left text-[10px] text-[#8b9ab5] uppercase tracking-wider">Ngày</th>
            </tr>
          </thead>
          <tbody>
            {(stats.recentTransactions || []).map((t: any) => (
              <tr key={t.id} className="border-b border-[rgba(200,170,110,0.05)] hover:bg-[rgba(200,170,110,0.03)]">
                <td className="px-4 py-3 text-sm text-gray-300">{t.user?.username || "—"}</td>
                <td className="px-4 py-3 text-sm text-gray-400">
                  {t.type === "TOPUP_CARD" ? "Thẻ cào" : t.type === "TOPUP_BANK" ? "Banking" : t.type === "TOPUP_ADMIN" ? "Admin cộng" : t.type === "DEDUCT_ADMIN" ? "Admin trừ" : "Mua acc"}
                </td>
                <td className="px-4 py-3 text-sm font-semibold text-emerald-400">{formatPrice(t.amount)}</td>
                <td className="px-4 py-3">
                  <span className={`text-[10px] font-semibold px-2 py-1 rounded-lg ${
                    t.status === "APPROVED" ? "bg-emerald-900/30 text-emerald-400" :
                    t.status === "PENDING" ? "bg-yellow-900/30 text-yellow-400" :
                    "bg-red-900/30 text-red-400"
                  }`}>
                    {t.status === "APPROVED" ? "OK" : t.status === "PENDING" ? "Chờ" : "Từ chối"}
                  </span>
                </td>
                <td className="px-4 py-3 text-xs text-gray-500">{formatDate(t.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {(!stats.recentTransactions || stats.recentTransactions.length === 0) && (
          <div className="text-center py-8 text-gray-600 text-sm">Chưa có giao dịch</div>
        )}
      </div>
    </div>
  );
}
