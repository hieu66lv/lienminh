"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function AdminTopupPage() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const router = useRouter();

  useEffect(() => {
    const u = JSON.parse(localStorage.getItem("user") || "null");
    if (!u || u.role !== "ADMIN") { router.push("/login"); return; }
    loadData();
  }, []);

  async function loadData() {
    const token = localStorage.getItem("token");
    const resp = await fetch("/api/admin/topup", { headers: { Authorization: `Bearer ${token}` } });
    const data = await resp.json();
    setTransactions(data.transactions || []);
  }

  async function handleAction(id: number, action: "approve" | "reject") {
    const token = localStorage.getItem("token");
    const resp = await fetch("/api/admin/topup", {
      method: "PUT",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ transactionId: id, action }),
    });
    const data = await resp.json();
    alert(data.message || data.error);
    loadData();
  }

  function formatPrice(p: number) { return new Intl.NumberFormat("vi-VN").format(p) + "đ"; }
  function formatDate(d: string) { return new Date(d).toLocaleString("vi-VN"); }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-yellow-400">💳 Quản Lý Nạp Tiền</h1>
        <a href="/admin" className="text-sm text-gray-400 hover:text-yellow-400">← Về Dashboard</a>
      </div>

      <div className="card-gaming overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-yellow-900/20">
              <th className="px-4 py-3 text-left text-xs text-gray-400">ID</th>
              <th className="px-4 py-3 text-left text-xs text-gray-400">User</th>
              <th className="px-4 py-3 text-left text-xs text-gray-400">Loại</th>
              <th className="px-4 py-3 text-left text-xs text-gray-400">Số tiền</th>
              <th className="px-4 py-3 text-left text-xs text-gray-400">Chi tiết</th>
              <th className="px-4 py-3 text-left text-xs text-gray-400">Trạng thái</th>
              <th className="px-4 py-3 text-left text-xs text-gray-400">Ngày</th>
              <th className="px-4 py-3 text-left text-xs text-gray-400">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((t: any) => (
              <tr key={t.id} className="border-b border-yellow-900/10 hover:bg-yellow-900/5">
                <td className="px-4 py-3 text-sm">#{t.id}</td>
                <td className="px-4 py-3 text-sm text-gray-200">{t.user?.username}</td>
                <td className="px-4 py-3 text-sm">
                  {t.type === "TOPUP_CARD" ? "🎴 Thẻ" : t.type === "TOPUP_BANK" ? "🏦 Bank" : "🛒 Mua"}
                </td>
                <td className="px-4 py-3 text-sm font-semibold text-emerald-400">{formatPrice(t.amount)}</td>
                <td className="px-4 py-3 text-xs text-gray-400 max-w-[150px] truncate">
                  {t.cardType && `${t.cardType} | S:${t.cardSerial} | M:${t.cardCode}`}
                  {!t.cardType && (t.note || "-")}
                </td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-0.5 rounded ${
                    t.status === "APPROVED" ? "bg-emerald-900/30 text-emerald-400" :
                    t.status === "PENDING" ? "bg-yellow-900/30 text-yellow-400" :
                    "bg-red-900/30 text-red-400"
                  }`}>
                    {t.status === "APPROVED" ? "✓ Duyệt" : t.status === "PENDING" ? "⏳ Chờ" : "✗ Từ chối"}
                  </span>
                </td>
                <td className="px-4 py-3 text-xs text-gray-500">{formatDate(t.createdAt)}</td>
                <td className="px-4 py-3">
                  {t.status === "PENDING" && (
                    <div className="flex gap-1">
                      <button
                        onClick={() => handleAction(t.id, "approve")}
                        className="text-xs px-2 py-1 bg-emerald-900/30 text-emerald-400 rounded hover:bg-emerald-900/50"
                      >
                        ✓ Duyệt
                      </button>
                      <button
                        onClick={() => handleAction(t.id, "reject")}
                        className="text-xs px-2 py-1 bg-red-900/30 text-red-400 rounded hover:bg-red-900/50"
                      >
                        ✗ Từ chối
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
            {transactions.length === 0 && (
              <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-500">Chưa có giao dịch</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
