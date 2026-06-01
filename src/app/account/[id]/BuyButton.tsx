"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function BuyButton({ accountId, price }: { accountId: number; price: number }) {
  const [loading, setLoading] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [result, setResult] = useState<any>(null);
  const router = useRouter();

  function formatPrice(p: number) {
    return new Intl.NumberFormat("vi-VN").format(p) + "đ";
  }

  async function handleBuy() {
    const user = JSON.parse(localStorage.getItem("user") || "null");
    if (!user) {
      router.push("/login");
      return;
    }
    setShowConfirm(true);
  }

  async function confirmPurchase() {
    setShowConfirm(false);
    setLoading(true);
    const token = localStorage.getItem("token");

    try {
      const resp = await fetch("/api/orders", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ accountId }),
      });

      const data = await resp.json();

      if (resp.ok) {
        setResult({ success: true, data });
        const u = JSON.parse(localStorage.getItem("user") || "{}");
        u.balance = (u.balance || 0) - price;
        localStorage.setItem("user", JSON.stringify(u));
      } else {
        if (data.needTopup) {
          setResult({ needTopup: true, error: data.error });
        } else {
          setResult({ error: data.error });
        }
      }
    } catch {
      setResult({ error: "Lỗi kết nối" });
    }
    setLoading(false);
  }

  return (
    <>
      <button
        onClick={handleBuy}
        disabled={loading}
        className="w-full py-4 text-base font-bold rounded-xl transition-all disabled:opacity-50 cursor-pointer"
        style={{
          background: "linear-gradient(135deg, #c8aa6e 0%, #8b6914 100%)",
          color: "#fff",
          boxShadow: "0 4px 20px rgba(200,170,110,0.3)",
        }}
      >
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="animate-spin w-5 h-5" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
            </svg>
            Đang xử lý...
          </span>
        ) : (
          "🛒 Mua Ngay"
        )}
      </button>

      {/* Confirm Modal */}
      {showConfirm && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setShowConfirm(false)}>
          <div className="w-full max-w-sm rounded-2xl p-6 text-center animate-fade-in" style={{background: '#0f1629', border: '1px solid rgba(200,170,110,0.2)'}} onClick={(e) => e.stopPropagation()}>
            <div className="text-4xl mb-3">🛒</div>
            <h3 className="text-lg font-bold text-[#f0d878] mb-2">Xác nhận mua</h3>
            <p className="text-sm text-gray-400 mb-1">Tài khoản #{accountId}</p>
            <p className="text-2xl font-bold text-emerald-400 mb-6">{formatPrice(price)}</p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowConfirm(false)}
                className="flex-1 py-3 rounded-xl text-sm font-semibold text-gray-400 transition-all"
                style={{background: '#1a2035', border: '1px solid rgba(200,170,110,0.15)'}}
              >
                Hủy
              </button>
              <button
                onClick={confirmPurchase}
                className="flex-1 py-3 rounded-xl text-sm font-bold text-white transition-all"
                style={{background: 'linear-gradient(135deg, #c8aa6e, #8b6914)', boxShadow: '0 4px 15px rgba(200,170,110,0.3)'}}
              >
                Xác nhận
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Result Modal */}
      {result && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => { setResult(null); if (result.success) router.push("/profile"); }}>
          <div className="w-full max-w-sm rounded-2xl p-6 text-center animate-fade-in" style={{background: '#0f1629', border: '1px solid rgba(200,170,110,0.2)'}} onClick={(e) => e.stopPropagation()}>
            {result.success ? (
              <>
                <div className="text-5xl mb-3">✅</div>
                <h3 className="text-lg font-bold text-emerald-400 mb-4">Mua thành công!</h3>
                <div className="rounded-xl p-4 mb-4 text-left" style={{background: '#1a2035', border: '1px solid rgba(200,170,110,0.15)'}}>
                  <div className="text-xs text-gray-500 mb-2">Thông tin đăng nhập:</div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-gray-400">Tài khoản:</span>
                    <span className="text-sm font-mono text-[#f0d878]">{result.data.order.loginEmail}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-400">Mật khẩu:</span>
                    <span className="text-sm font-mono text-[#f0d878]">{result.data.order.loginPassword}</span>
                  </div>
                </div>
                <p className="text-xs text-gray-500 mb-4">Thông tin đã lưu trong Lịch Sử Mua</p>
                <button
                  onClick={() => { setResult(null); router.push("/profile"); }}
                  className="w-full py-3 rounded-xl text-sm font-bold text-white"
                  style={{background: 'linear-gradient(135deg, #c8aa6e, #8b6914)'}}
                >
                  Xem lịch sử →
                </button>
              </>
            ) : result.needTopup ? (
              <>
                <div className="text-5xl mb-3">💰</div>
                <h3 className="text-lg font-bold text-red-400 mb-2">Số dư không đủ</h3>
                <p className="text-sm text-gray-400 mb-6">{result.error}</p>
                <div className="flex gap-3">
                  <button onClick={() => setResult(null)} className="flex-1 py-3 rounded-xl text-sm font-semibold text-gray-400" style={{background: '#1a2035', border: '1px solid rgba(200,170,110,0.15)'}}>
                    Đóng
                  </button>
                  <button onClick={() => router.push("/topup")} className="flex-1 py-3 rounded-xl text-sm font-bold text-white" style={{background: 'linear-gradient(135deg, #c8aa6e, #8b6914)'}}>
                    Nạp tiền
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="text-5xl mb-3">❌</div>
                <h3 className="text-lg font-bold text-red-400 mb-2">Lỗi</h3>
                <p className="text-sm text-gray-400 mb-6">{result.error}</p>
                <button onClick={() => setResult(null)} className="w-full py-3 rounded-xl text-sm font-bold text-white" style={{background: 'linear-gradient(135deg, #c8aa6e, #8b6914)'}}>
                  Đóng
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
