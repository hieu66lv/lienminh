import type { Metadata } from "next";
import "./globals.css";
import NavAuthClient from "./NavAuthClient";
import AuthProvider from "./AuthProvider";

export const metadata: Metadata = {
  title: "ShopGame.VN - Mua Bán Nick Game Tự Động",
  description: "Hệ thống mua bán tài khoản game tự động uy tín hàng đầu Việt Nam.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body className="antialiased">
        <AuthProvider>
          <Navbar />
          <main>{children}</main>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}

function Navbar() {
  return (
    <header className="site-header sticky top-0 z-50 relative">
      <div className="mx-auto max-w-6xl px-4 h-16 flex items-center justify-between">
        <a href="/" className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-sm" style={{background: 'linear-gradient(135deg, #c8aa6e, #8b6914)'}}>SG</div>
          <span className="text-lg font-bold">
            <span className="gold-gradient">ShopGame</span>
            <span className="text-gray-500 text-sm">.VN</span>
          </span>
        </a>

        <nav className="hidden md:flex items-center gap-1">
          <a href="/" className="px-4 py-2 text-sm font-medium text-gray-400 hover:text-[#f0d878] rounded-xl transition-all">Trang chủ</a>
          <a href="/category/lien-minh" className="px-4 py-2 text-sm font-medium text-gray-400 hover:text-[#f0d878] rounded-xl transition-all">Liên Minh</a>
          <a href="/category/valorant" className="px-4 py-2 text-sm font-medium text-gray-400 hover:text-[#f0d878] rounded-xl transition-all">Valorant</a>
          <a href="/topup" className="px-4 py-2 text-sm font-medium text-gray-400 hover:text-[#f0d878] rounded-xl transition-all">Nạp tiền</a>
        </nav>

        <NavAuthClient />
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="mt-20 border-t border-[rgba(200,170,110,0.1)]" style={{background: 'linear-gradient(135deg, #0d1225, #0a0e1a)'}}>
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-xs" style={{background: 'linear-gradient(135deg, #c8aa6e, #8b6914)'}}>SG</div>
              <span className="text-base font-bold gold-gradient">ShopGame</span>
            </div>
            <p className="text-sm text-gray-500 leading-relaxed">
              Hệ thống mua bán tài khoản game tự động, uy tín #1 Việt Nam.
            </p>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-[#c8aa6e] mb-4">Danh mục</h4>
            <ul className="space-y-2.5 text-sm text-gray-500">
              <li><a href="/category/lien-minh" className="hover:text-[#f0d878] transition-colors">Liên Minh Huyền Thoại</a></li>
              <li><a href="/category/valorant" className="hover:text-[#f0d878] transition-colors">Valorant</a></li>
              <li><a href="/category/lien-quan" className="hover:text-[#f0d878] transition-colors">Liên Quân Mobile</a></li>
              <li><a href="/category/free-fire" className="hover:text-[#f0d878] transition-colors">Free Fire</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-[#c8aa6e] mb-4">Hỗ trợ</h4>
            <ul className="space-y-2.5 text-sm text-gray-500">
              <li><a href="#" className="hover:text-[#f0d878] transition-colors">Hướng dẫn mua acc</a></li>
              <li><a href="#" className="hover:text-[#f0d878] transition-colors">Chính sách bảo hành</a></li>
              <li><a href="#" className="hover:text-[#f0d878] transition-colors">Điều khoản sử dụng</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-[#c8aa6e] mb-4">Liên hệ</h4>
            <ul className="space-y-2.5 text-sm text-gray-500">
              <li>Zalo: 0123 456 789</li>
              <li>Email: support@shopgame.vn</li>
              <li>Facebook: /shopgame</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-[rgba(200,170,110,0.1)] mt-10 pt-6 text-center text-xs text-gray-600">
          © 2024 ShopGame.VN — All rights reserved.
        </div>
      </div>
    </footer>
  );
}
