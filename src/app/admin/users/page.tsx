"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [balanceModal, setBalanceModal] = useState<any>(null);
  const [amount, setAmount] = useState("");
  const router = useRouter();

  useEffect(() => {
    const u = JSON.parse(localStorage.getItem("user") || "null");
    if (!u || u.role !== "ADMIN") { router.push("/login"); return; }
    loadUsers();
  }, []);

  async function loadUsers() {
    const resp = await fetch("/api/admin/users");
    const data = await resp.json();
    setUsers(data.users || []);
  }

  async function handleBalance(userId: string, amt: number) {
    const token = localStorage.getItem("token");
    const resp = await fetch("/api/admin/users", {
      method: "PUT",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ userId, action: "balance", amount: amt }),
    });
    const data = await resp.json();
    if (resp.ok) {
      alert(`✅ Thành công! Số dư mới: ${data.newBalance?.toLocaleString()}đ`);
      setBalanceModal(null);
      setAmount("");
      loadUsers();
    } else {
      alert("❌ " + data.error);
    }
  }

  async function toggleRole(userId: string, currentRole: string) {
    const newRole = currentRole === "ADMIN" ? "USER" : "ADMIN";
    if (!confirm(`Đổi role thành ${newRole}?`)) return;
    await fetch("/api/admin/users", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, action: "role", role: newRole }),
    });
    loadUsers();
  }

  async function toggleBan(userId: string, isActive: boolean) {
    if (!confirm(isActive ? "Ban user này?" : "Unban user này?")) return;
    await fetch("/api/admin/users", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, action: "status", isActive: !isActive }),
    });
    loadUsers();
  }

  function formatPrice(p: number) {
    return new Intl.NumberFormat("vi-VN").format(p) + "đ";
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-[#f0d878]">Quản Lý Người Dùng</h1>
        <a href="/admin" className="text-xs text-[#c8aa6e] hover:text-[#f0d878]">← Admin</a>
      </div>

      <div className="card overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-[rgba(200,170,110,0.1)]">
              <th className="px-4 py-3 text-left text-[10px] text-[#8b9ab5] uppercase tracking-wider">Username</th>
              <th className="px-4 py-3 text-left text-[10px] text-[#8b9ab5] uppercase tracking-wider">Email</th>
              <th className="px-4 py-3 text-left text-[10px] text-[#8b9ab5] uppercase tracking-wider">Số dư</th>
              <th className="px-4 py-3 text-left text-[10px] text-[#8b9ab5] uppercase tracking-wider">Role</th>
              <th className="px-4 py-3 text-left text-[10px] text-[#8b9ab5] uppercase tracking-wider">Đơn</th>
              <th className="px-4 py-3 text-left text-[10px] text-[#8b9ab5] uppercase tracking-wider">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u: any) => (
              <tr key={u.id} className="border-b border-[rgba(200,170,110,0.05)] hover:bg-[rgba(200,170,110,0.03)] transition-colors">
                <td className="px-4 py-3 text-sm font-medium text-gray-200">
                  {u.username}
                  {!u.isActive && <span className="ml-2 text-[10px] text-red-400 bg-red-900/30 px-1.5 py-0.5 rounded">BAN</span>}
                </td>
                <td className="px-4 py-3 text-sm text-gray-400">{u.email || "—"}</td>
                <td className="px-4 py-3 text-sm font-semibold text-emerald-400">{formatPrice(u.balance)}</td>
                <td className="px-4 py-3">
                  <span className={`text-[10px] font-semibold px-2 py-1 rounded-lg ${u.role === "ADMIN" ? "bg-[rgba(200,170,110,0.1)] text-[#c8aa6e]" : "bg-gray-800 text-gray-400"}`}>
                    {u.role}
                  </span>
                </td>
                <td className="px-4 py-3 text-sm text-gray-400">{u._count.orders}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => setBalanceModal(u)}
                      className="text-[10px] font-semibold px-2 py-1 rounded-lg bg-emerald-900/20 text-emerald-400 border border-emerald-900/30 hover:border-emerald-500 transition-all"
                    >
                      💰 Tiền
                    </button>
                    <button
                      onClick={() => toggleRole(u.id, u.role)}
                      className="text-[10px] font-semibold px-2 py-1 rounded-lg bg-[rgba(200,170,110,0.1)] text-[#c8aa6e] border border-[rgba(200,170,110,0.2)] hover:border-[#c8aa6e] transition-all"
                    >
                      Role
                    </button>
                    <button
                      onClick={() => toggleBan(u.id, u.isActive)}
                      className={`text-[10px] font-semibold px-2 py-1 rounded-lg border transition-all ${u.isActive ? "bg-red-900/20 text-red-400 border-red-900/30 hover:border-red-500" : "bg-emerald-900/20 text-emerald-400 border-emerald-900/30 hover:border-emerald-500"}`}
                    >
                      {u.isActive ? "Ban" : "Unban"}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {users.length === 0 && <div className="text-center py-8 text-gray-600 text-sm">Chưa có user</div>}
      </div>

      {/* Balance Modal */}
      {balanceModal && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4" onClick={() => setBalanceModal(null)}>
          <div className="card p-6 w-full max-w-sm" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-lg font-bold text-[#f0d878] mb-4">Cộng/Trừ tiền — {balanceModal.username}</h2>
            <p className="text-sm text-gray-400 mb-4">Số dư hiện tại: <span className="text-emerald-400 font-bold">{formatPrice(balanceModal.balance)}</span></p>
            <input
              type="number"
              className="input-field mb-4"
              placeholder="Nhập số tiền (âm = trừ)"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
            <div className="flex gap-2">
              <button
                onClick={() => handleBalance(balanceModal.id, parseInt(amount) || 0)}
                className="btn-primary flex-1 py-2.5"
              >
                Xác nhận
              </button>
              <button onClick={() => setBalanceModal(null)} className="btn-outline flex-1 py-2.5">Hủy</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
