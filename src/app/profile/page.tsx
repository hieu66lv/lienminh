"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function ProfilePage() {
  const [user, setUser] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [balance, setBalance] = useState(0);
  const [tab, setTab] = useState<"orders" | "transactions">("orders");
  const router = useRouter();

  useEffect(() => {
    const u = JSON.parse(localStorage.getItem("user") || "null");
    if (!u) { router.push("/login"); return; }
    setUser(u);
    loadData();
  }, []);

  async function loadData() {
    const token = localStorage.getItem("token");
    const [ordersResp, topupResp] = await Promise.all([
      fetch("/api/orders", { headers: { Authorization: `Bearer ${token}` } }),
      fetch("/api/topup", { headers: { Authorization: `Bearer ${token}` } }),
    ]);
    const ordersData = await ordersResp.json();
    const topupData = await topupResp.json();
    setOrders(ordersData.orders || []);
    setTransactions(topupData.transactions || []);
    setBalance(topupData.balance || 0);
  }

  function formatPrice(p: number) {
    return new Intl.NumberFormat("vi-VN").format(p) + "đ";
  }

  function formatDate(d: string) {
    return new Date(d).toLocaleString("vi-VN");
  }

  if (!user) return null;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      {/* User Info */}
      <div className="card p-6 mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-[#f0d878]">{user.displayName || user.username}</h1>
            <p className="text-sm text-gray-500">@{user.username}</p>
          </div>
          <div className="text-right">
            <div className="text-xs text-gray-500 uppercase tracking-wider">Số dư</div>
            <div className="text-2xl font-bold text-emerald-400">{formatPrice(balance)}</div>
          </div>
        </div>
        <div className="flex gap-3 mt-4">
          <a href="/topup" className="btn-primary text-sm px-4 py-2">Nạp Tiền</a>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setTab("orders")}
          className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${tab === "orders" ? "text-white" : "text-gray-400 hover:text-gray-200"}`}
          style={tab === "orders" ? {background: 'linear-gradient(135deg, #c8aa6e, #8b6914)'} : {background: '#151a30', border: '1px solid rgba(200,170,110,0.15)'}}
        >
          Lịch Sử Mua ({orders.length})
        </button>
        <button
          onClick={() => setTab("transactions")}
          className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${tab === "transactions" ? "text-white" : "text-gray-400 hover:text-gray-200"}`}
          style={tab === "transactions" ? {background: 'linear-gradient(135deg, #c8aa6e, #8b6914)'} : {background: '#151a30', border: '1px solid rgba(200,170,110,0.15)'}}
        >
          Giao Dịch ({transactions.length})
        </button>
      </div>

      {/* Orders Tab */}
      {tab === "orders" && (
        <div className="space-y-3">
          {orders.map((order: any) => (
            <div key={order.id} className="card p-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-semibold text-gray-200">{order.account.title}</h3>
                <span className="text-sm font-bold text-emerald-400">{formatPrice(order.price)}</span>
              </div>
              <div className="text-xs text-gray-500 mb-3">{formatDate(order.createdAt)}</div>
              <div className="p-3 rounded-lg border border-[rgba(200,170,110,0.15)]" style={{background: '#151a30'}}>
                <div className="text-xs text-gray-500 mb-1">Thông tin đăng nhập:</div>
                <div className="text-sm text-[#f0d878] font-mono">
                  TK: {order.account.loginEmail} | MK: {order.account.loginPassword}
                </div>
              </div>
            </div>
          ))}
          {orders.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              <p>Chưa mua tài khoản nào</p>
              <a href="/" className="text-[#c8aa6e] text-sm hover:text-[#f0d878] mt-2 inline-block">Xem shop →</a>
            </div>
          )}
        </div>
      )}

      {/* Transactions Tab */}
      {tab === "transactions" && (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[rgba(200,170,110,0.1)]">
                <th className="px-4 py-3 text-left text-[10px] text-[#8b9ab5] uppercase tracking-wider">Loại</th>
                <th className="px-4 py-3 text-left text-[10px] text-[#8b9ab5] uppercase tracking-wider">Số tiền</th>
                <th className="px-4 py-3 text-left text-[10px] text-[#8b9ab5] uppercase tracking-wider">Trạng thái</th>
                <th className="px-4 py-3 text-left text-[10px] text-[#8b9ab5] uppercase tracking-wider">Ngày</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((t: any) => (
                <tr key={t.id} className="border-b border-[rgba(200,170,110,0.05)] hover:bg-[rgba(200,170,110,0.03)] transition-colors">
                  <td className="px-4 py-3 text-sm text-gray-300">
                    {t.type === "TOPUP_CARD" ? "Thẻ cào" : t.type === "TOPUP_BANK" ? "Banking" : "Mua acc"}
                  </td>
                  <td className={`px-4 py-3 text-sm font-semibold ${t.amount > 0 ? "text-emerald-400" : "text-red-400"}`}>
                    {t.amount > 0 ? "+" : ""}{formatPrice(t.amount)}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-[10px] font-semibold px-2 py-1 rounded-lg ${
                      t.status === "APPROVED" ? "bg-emerald-900/30 text-emerald-400" :
                      t.status === "PENDING" ? "bg-yellow-900/30 text-yellow-400" :
                      "bg-red-900/30 text-red-400"
                    }`}>
                      {t.status === "APPROVED" ? "Thành công" : t.status === "PENDING" ? "Chờ duyệt" : "Từ chối"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-500">{formatDate(t.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {transactions.length === 0 && (
            <div className="text-center py-8 text-gray-600 text-sm">Chưa có giao dịch</div>
          )}
        </div>
      )}
    </div>
  );
}
