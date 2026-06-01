"use client";
import { useState, useEffect, useRef } from "react";

export default function NavAuthClient() {
  const [user, setUser] = useState<any>(null);
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const u = JSON.parse(localStorage.getItem("user") || "null");
    setUser(u);
    const handler = () => setUser(JSON.parse(localStorage.getItem("user") || "null"));
    window.addEventListener("storage", handler);
    return () => window.removeEventListener("storage", handler);
  }, []);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowMenu(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function formatPrice(p: number) {
    return new Intl.NumberFormat("vi-VN").format(p) + "đ";
  }

  function handleLogout() {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    setUser(null);
    setShowMenu(false);
    window.location.href = "/";
  }

  if (!user) {
    return (
      <a href="/login" className="px-5 py-2 text-sm font-bold rounded-xl text-white transition-all" style={{background: 'linear-gradient(135deg, #c8aa6e, #8b6914)', boxShadow: '0 4px 15px rgba(200,170,110,0.3)'}}>
        Đăng nhập
      </a>
    );
  }

  const menuItems = [
    { icon: "👤", label: "Thông tin cá nhân", desc: "Cài đặt bảo mật, đổi mật khẩu...", href: "/profile" },
    { icon: "💳", label: "Nạp tiền", desc: "Nạp thẻ cào, banking tự động", href: "/topup" },
    { icon: "📋", label: "Lịch sử giao dịch", desc: "Xem lại các tài khoản đã mua", href: "/profile" },
  ];

  if (user.role === "ADMIN") {
    menuItems.push({ icon: "⚙️", label: "Quản trị Admin", desc: "Dashboard, quản lý hệ thống", href: "/admin" });
  }

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setShowMenu(!showMenu)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-full transition-all"
        style={{background: showMenu ? 'rgba(200,170,110,0.15)' : 'rgba(200,170,110,0.08)', border: '1px solid rgba(200,170,110,0.2)'}}
      >
        <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white" style={{background: 'linear-gradient(135deg, #c8aa6e, #8b6914)'}}>
          {user.username?.charAt(0).toUpperCase()}
        </div>
        <span className="text-sm font-medium text-gray-300 hidden md:block">{user.displayName || user.username}</span>
        <span className="text-emerald-400 text-xs font-semibold hidden md:block">{formatPrice(user.balance || 0)}</span>
      </button>

      {/* Dropdown Menu */}
      {showMenu && (
        <div className="absolute right-0 top-full mt-2 w-72 rounded-2xl overflow-hidden z-50 animate-fade-in" style={{background: '#0f1629', border: '1px solid rgba(200,170,110,0.15)', boxShadow: '0 20px 60px rgba(0,0,0,0.5)'}}>
          {/* User Header */}
          <div className="p-4 border-b border-[rgba(200,170,110,0.1)]">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold text-white" style={{background: 'linear-gradient(135deg, #c8aa6e, #8b6914)'}}>
                {user.username?.charAt(0).toUpperCase()}
              </div>
              <div>
                <div className="text-sm font-bold text-gray-200">{user.displayName || user.username}</div>
                <div className="text-xs text-gray-500">Tiền: <span className="text-emerald-400 font-semibold">{formatPrice(user.balance || 0)}</span></div>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="mt-3 w-full py-2 rounded-lg text-xs font-semibold text-red-400 transition-all"
              style={{background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)'}}
            >
              Đăng xuất
            </button>
          </div>

          {/* Menu Items */}
          <div className="py-2">
            {menuItems.map((item, i) => (
              <a
                key={i}
                href={item.href}
                onClick={() => setShowMenu(false)}
                className="flex items-center gap-3 px-4 py-3 hover:bg-[rgba(200,170,110,0.05)] transition-colors"
              >
                <span className="text-lg">{item.icon}</span>
                <div>
                  <div className="text-sm font-medium text-gray-200">{item.label}</div>
                  <div className="text-[11px] text-gray-500">{item.desc}</div>
                </div>
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
