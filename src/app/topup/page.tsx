"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function TopupPage() {
  const [tab, setTab] = useState<"card" | "bank">("bank");
  const [cardForm, setCardForm] = useState({ cardType: "VIETTEL", amount: "", serial: "", code: "" });
  const [loading, setLoading] = useState(false);
  const [balance, setBalance] = useState(0);
  const [username, setUsername] = useState("");
  const router = useRouter();

  useEffect(() => {
    const u = JSON.parse(localStorage.getItem("user") || "null");
    if (!u) { router.push("/login"); return; }
    setUsername(u.username || "");
    loadBalance();
  }, []);

  async function loadBalance() {
    const token = localStorage.getItem("token");
    const resp = await fetch("/api/topup", { headers: { Authorization: `Bearer ${token}` } });
    const data = await resp.json();
    setBalance(data.balance || 0);
  }

  async function handleCardSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const token = localStorage.getItem("token");

    const resp = await fetch("/api/topup", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "TOPUP_CARD",
        amount: cardForm.amount,
        cardType: cardForm.cardType,
        cardSerial: cardForm.serial,
        cardCode: cardForm.code,
      }),
    });
    const data = await resp.json();
    setLoading(false);
    if (resp.ok) {
      alert("✅ " + data.message);
      setCardForm({ cardType: "VIETTEL", amount: "", serial: "", code: "" });
    } else {
      alert("❌ " + data.error);
    }
  }

  async function handleBankSubmit() {
    const amount = prompt("Nhập số tiền muốn nạp (VNĐ):");
    if (!amount) return;
    const token = localStorage.getItem("token");

    const resp = await fetch("/api/topup", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "TOPUP_BANK",
        amount: amount,
        note: `Nạp banking ${parseInt(amount).toLocaleString()}đ`,
      }),
    });
    const data = await resp.json();
    if (resp.ok) {
      alert("✅ " + data.message);
    } else {
      alert("❌ " + data.error);
    }
  }

  function formatPrice(p: number) {
    return new Intl.NumberFormat("vi-VN").format(p) + "đ";
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold text-[#f0d878]">Nạp Tiền</h1>
        <p className="text-sm text-gray-500 mt-2">
          Số dư: <span className="text-emerald-400 font-bold text-lg">{formatPrice(balance)}</span>
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setTab("bank")}
          className={`flex-1 py-3 rounded-xl text-sm font-semibold transition-all ${tab === "bank" ? "text-white shadow-md" : "text-gray-400 hover:text-gray-200"}`}
          style={tab === "bank" ? {background: 'linear-gradient(135deg, #c8aa6e, #8b6914)'} : {background: '#151a30', border: '1px solid rgba(200,170,110,0.15)'}}
        >
          🏦 Chuyển khoản
        </button>
        <button
          onClick={() => setTab("card")}
          className={`flex-1 py-3 rounded-xl text-sm font-semibold transition-all ${tab === "card" ? "text-white shadow-md" : "text-gray-400 hover:text-gray-200"}`}
          style={tab === "card" ? {background: 'linear-gradient(135deg, #c8aa6e, #8b6914)'} : {background: '#151a30', border: '1px solid rgba(200,170,110,0.15)'}}
        >
          🎴 Thẻ cào
        </button>
      </div>

      {/* Banking */}
      {tab === "bank" && (
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-[#f0d878] mb-4">Nạp qua chuyển khoản</h2>
          <div className="space-y-4 mb-6">
            <div className="p-4 rounded-xl" style={{background: '#151a30', border: '1px solid rgba(200,170,110,0.2)'}}>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">Ngân hàng</span>
                  <p className="text-gray-200 font-semibold">MB Bank</p>
                </div>
                <div>
                  <span className="text-gray-500">Số tài khoản</span>
                  <p className="text-[#f0d878] font-bold text-lg">0123456789</p>
                </div>
                <div>
                  <span className="text-gray-500">Chủ TK</span>
                  <p className="text-gray-200 font-semibold">NGUYEN VAN A</p>
                </div>
                <div>
                  <span className="text-gray-500">Nội dung CK</span>
                  <p className="text-emerald-400 font-bold">NAP {username || "username"}</p>
                </div>
              </div>
            </div>
            <div className="p-3 rounded-xl" style={{background: 'rgba(200,170,110,0.05)', border: '1px solid rgba(200,170,110,0.2)'}}>
              <p className="text-xs text-[#c8aa6e]">
                ⚠️ Nội dung CK BẮT BUỘC ghi: <strong>NAP {username || "username"}</strong><br/>
                Tiền sẽ được cộng trong 1-5 phút sau khi admin xác nhận.
              </p>
            </div>
          </div>
          <button onClick={handleBankSubmit} className="btn-primary w-full py-3">
            Tôi đã chuyển khoản — Xác nhận
          </button>
        </div>
      )}

      {/* Card */}
      {tab === "card" && (
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-[#f0d878] mb-4">Nạp thẻ cào</h2>
          <form onSubmit={handleCardSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1.5">Loại thẻ</label>
              <select
                className="input-field"
                value={cardForm.cardType}
                onChange={(e) => setCardForm({ ...cardForm, cardType: e.target.value })}
              >
                <option value="VIETTEL">Viettel</option>
                <option value="MOBIFONE">Mobifone</option>
                <option value="VINAPHONE">Vinaphone</option>
                <option value="ZING">Zing</option>
                <option value="GARENA">Garena</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1.5">Mệnh giá</label>
              <select
                className="input-field"
                value={cardForm.amount}
                onChange={(e) => setCardForm({ ...cardForm, amount: e.target.value })}
              >
                <option value="">Chọn mệnh giá</option>
                <option value="10000">10,000đ</option>
                <option value="20000">20,000đ</option>
                <option value="50000">50,000đ</option>
                <option value="100000">100,000đ</option>
                <option value="200000">200,000đ</option>
                <option value="500000">500,000đ</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1.5">Số Serial</label>
              <input
                type="text"
                className="input-field"
                placeholder="Nhập số serial"
                value={cardForm.serial}
                onChange={(e) => setCardForm({ ...cardForm, serial: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1.5">Mã thẻ</label>
              <input
                type="text"
                className="input-field"
                placeholder="Nhập mã thẻ"
                value={cardForm.code}
                onChange={(e) => setCardForm({ ...cardForm, code: e.target.value })}
                required
              />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full py-3 disabled:opacity-50">
              {loading ? "Đang xử lý..." : "Nạp Thẻ"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
