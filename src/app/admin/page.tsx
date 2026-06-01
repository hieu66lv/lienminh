"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function AdminPage() {
  const [accounts, setAccounts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [showUpload, setShowUpload] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [editAccount, setEditAccount] = useState<any>(null);
  const [uploadForm, setUploadForm] = useState({ price: "", loginInfo: "", categoryId: "1" });
  const [uploadImages, setUploadImages] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [stats, setStats] = useState({ total: 0, available: 0, sold: 0 });
  const router = useRouter();

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user") || "null");
    if (!user || user.role !== "ADMIN") {
      router.push("/login");
      return;
    }
    loadData();
  }, []);

  async function loadData() {
    const [accResp, catResp] = await Promise.all([
      fetch("/api/accounts?limit=100"),
      fetch("/api/categories"),
    ]);
    const accData = await accResp.json();
    const catData = await catResp.json();
    setAccounts(accData.accounts || []);
    setCategories(catData.categories || []);
    setStats({
      total: accData.total || 0,
      available: (accData.accounts || []).filter((a: any) => a.status === "AVAILABLE").length,
      sold: (accData.accounts || []).filter((a: any) => a.status === "SOLD").length,
    });
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files) return;
    setUploading(true);
    const token = localStorage.getItem("token");

    for (const file of Array.from(files)) {
      const formData = new FormData();
      formData.append("file", file);
      try {
        const resp = await fetch("/api/upload-image", {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
          body: formData,
        });
        const data = await resp.json();
        if (resp.ok) {
          setUploadImages((prev) => [...prev, data.url]);
        } else {
          alert("❌ " + data.error);
        }
      } catch {
        alert("❌ Lỗi upload ảnh");
      }
    }
    setUploading(false);
  }

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    const fileInput = document.getElementById("jsonFile") as HTMLInputElement;
    if (!fileInput?.files?.[0]) {
      alert("Chọn file JSON");
      return;
    }

    const reader = new FileReader();
    reader.onload = async (ev) => {
      try {
        const accountData = JSON.parse(ev.target?.result as string);
        const token = localStorage.getItem("token");

        const parts = uploadForm.loginInfo.split("|");
        const loginEmail = parts[0]?.trim() || "";
        const loginPassword = parts[1]?.trim() || "";

        const resp = await fetch("/api/upload", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            accountData,
            price: parseFloat(uploadForm.price) || 0,
            loginEmail,
            loginPassword,
            categoryId: parseInt(uploadForm.categoryId),
            images: uploadImages,
          }),
        });

        const data = await resp.json();
        if (resp.ok) {
          alert(`✅ Upload thành công! ID: ${data.accountId}\nTiêu đề: ${data.title}`);
          setShowUpload(false);
          setUploadForm({ price: "", loginInfo: "", categoryId: "1" });
          setUploadImages([]);
          loadData();
        } else {
          alert("❌ " + data.error);
        }
      } catch {
        alert("❌ File JSON không hợp lệ");
      }
    };
    reader.readAsText(fileInput.files[0]);
  }

  async function openEdit(acc: any) {
    const token = localStorage.getItem("token");
    const resp = await fetch(`/api/accounts/${acc.id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await resp.json();
    setEditAccount(data.account);
    setShowEdit(true);
  }

  async function handleEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editAccount) return;
    const token = localStorage.getItem("token");

    const resp = await fetch(`/api/accounts/${editAccount.id}`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title: editAccount.title,
        price: editAccount.price,
        categoryId: editAccount.categoryId,
        status: editAccount.status,
        loginEmail: editAccount.loginEmail,
        loginPassword: editAccount.loginPassword,
        description: editAccount.description,
      }),
    });

    const data = await resp.json();
    if (resp.ok) {
      alert("✅ Cập nhật thành công!");
      setShowEdit(false);
      setEditAccount(null);
      loadData();
    } else {
      alert("❌ " + data.error);
    }
  }

  async function deleteAccount(id: number) {
    if (!confirm("Xác nhận xóa tài khoản #" + id + "?")) return;
    const token = localStorage.getItem("token");
    const resp = await fetch(`/api/accounts/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (resp.ok) {
      alert("✅ Đã xóa");
      loadData();
    }
  }

  function formatPrice(p: number) {
    return new Intl.NumberFormat("vi-VN").format(p) + "đ";
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-[#f0d878]">Admin Dashboard</h1>
        <div className="flex gap-2 flex-wrap">
          <a href="/admin/users" className="text-xs font-semibold px-3 py-2 rounded-xl bg-[rgba(200,170,110,0.1)] text-[#c8aa6e] border border-[rgba(200,170,110,0.2)] hover:border-[#c8aa6e] transition-all">
            👥 Users
          </a>
          <a href="/admin/categories" className="text-xs font-semibold px-3 py-2 rounded-xl bg-[rgba(200,170,110,0.1)] text-[#c8aa6e] border border-[rgba(200,170,110,0.2)] hover:border-[#c8aa6e] transition-all">
            📂 Danh Mục
          </a>
          <a href="/admin/stats" className="text-xs font-semibold px-3 py-2 rounded-xl bg-[rgba(200,170,110,0.1)] text-[#c8aa6e] border border-[rgba(200,170,110,0.2)] hover:border-[#c8aa6e] transition-all">
            📊 Thống Kê
          </a>
          <a href="/admin/topup" className="text-xs font-semibold px-3 py-2 rounded-xl bg-[rgba(200,170,110,0.1)] text-[#c8aa6e] border border-[rgba(200,170,110,0.2)] hover:border-[#c8aa6e] transition-all">
            💳 Nạp Tiền
          </a>
          <a href="/admin/banners" className="text-xs font-semibold px-3 py-2 rounded-xl bg-[rgba(200,170,110,0.1)] text-[#c8aa6e] border border-[rgba(200,170,110,0.2)] hover:border-[#c8aa6e] transition-all">
            🖼️ Banner
          </a>
          <a href="/admin/settings" className="text-xs font-semibold px-3 py-2 rounded-xl bg-[rgba(200,170,110,0.1)] text-[#c8aa6e] border border-[rgba(200,170,110,0.2)] hover:border-[#c8aa6e] transition-all">
            ⚙️ Giao Diện
          </a>
          <button onClick={() => setShowUpload(!showUpload)} className="btn-primary text-xs">
            + Upload JSON
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="stat-card">
          <div className="text-2xl font-extrabold text-[#f0d878]">{stats.total}</div>
          <div className="text-[10px] text-[#8b9ab5] uppercase tracking-wider mt-1">Tổng Acc</div>
        </div>
        <div className="stat-card">
          <div className="text-2xl font-extrabold text-emerald-400">{stats.available}</div>
          <div className="text-[10px] text-[#8b9ab5] uppercase tracking-wider mt-1">Còn Hàng</div>
        </div>
        <div className="stat-card">
          <div className="text-2xl font-extrabold text-red-400">{stats.sold}</div>
          <div className="text-[10px] text-[#8b9ab5] uppercase tracking-wider mt-1">Đã Bán</div>
        </div>
      </div>

      {/* Upload Form */}
      {showUpload && (
        <div className="card p-6 mb-8 animate-fade-in">
          <h2 className="text-lg font-bold text-[#f0d878] mb-4">📤 Upload Account từ Checker</h2>
          <form onSubmit={handleUpload} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1.5">Danh mục</label>
                <select
                  className="input-field"
                  value={uploadForm.categoryId}
                  onChange={(e) => setUploadForm({ ...uploadForm, categoryId: e.target.value })}
                >
                  {categories.map((c: any) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1.5">File JSON (từ checker)</label>
                <input type="file" id="jsonFile" accept=".json" className="input-field text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1.5">Giá bán (VNĐ)</label>
                <input
                  type="number"
                  className="input-field"
                  placeholder="500000"
                  value={uploadForm.price}
                  onChange={(e) => setUploadForm({ ...uploadForm, price: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1.5">TK|MK (email|password)</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="email@example.com|password123"
                  value={uploadForm.loginInfo}
                  onChange={(e) => setUploadForm({ ...uploadForm, loginInfo: e.target.value })}
                />
              </div>
            </div>

            {/* Image Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1.5">📷 Ảnh thông tin acc</label>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageUpload}
                className="input-field text-sm"
              />
              {uploading && <p className="text-[#c8aa6e] text-sm mt-1">Đang upload ảnh...</p>}
              {uploadImages.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {uploadImages.map((url, i) => (
                    <div key={i} className="relative">
                      <img src={url} alt="" className="w-20 h-20 object-cover rounded-lg border border-[rgba(200,170,110,0.2)]" />
                      <button
                        type="button"
                        onClick={() => setUploadImages(uploadImages.filter((_, idx) => idx !== i))}
                        className="absolute -top-1 -right-1 w-5 h-5 bg-red-600 text-white rounded-full text-xs flex items-center justify-center"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button type="submit" className="btn-primary w-full py-3">🚀 Upload Account</button>
          </form>
        </div>
      )}

      {/* Edit Modal */}
      {showEdit && editAccount && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4" onClick={() => setShowEdit(false)}>
          <div className="card p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-lg font-bold text-[#f0d878] mb-4">✏️ Chỉnh Sửa #{editAccount.id}</h2>
            <form onSubmit={handleEdit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1.5">Tiêu đề</label>
                <input
                  type="text"
                  className="input-field"
                  value={editAccount.title}
                  onChange={(e) => setEditAccount({ ...editAccount, title: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1.5">Giá (VNĐ)</label>
                <input
                  type="number"
                  className="input-field"
                  value={editAccount.price}
                  onChange={(e) => setEditAccount({ ...editAccount, price: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1.5">Danh mục</label>
                <select
                  className="input-field"
                  value={editAccount.categoryId}
                  onChange={(e) => setEditAccount({ ...editAccount, categoryId: e.target.value })}
                >
                  {categories.map((c: any) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1.5">Trạng thái</label>
                <select
                  className="input-field"
                  value={editAccount.status}
                  onChange={(e) => setEditAccount({ ...editAccount, status: e.target.value })}
                >
                  <option value="AVAILABLE">Còn hàng</option>
                  <option value="SOLD">Đã bán</option>
                  <option value="HIDDEN">Ẩn</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1.5">Email đăng nhập</label>
                <input
                  type="text"
                  className="input-field"
                  value={editAccount.loginEmail || ""}
                  onChange={(e) => setEditAccount({ ...editAccount, loginEmail: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1.5">Mật khẩu acc</label>
                <input
                  type="text"
                  className="input-field"
                  value={editAccount.loginPassword || ""}
                  onChange={(e) => setEditAccount({ ...editAccount, loginPassword: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1.5">Mô tả</label>
                <textarea
                  className="input-field h-24 resize-none"
                  value={editAccount.description || ""}
                  onChange={(e) => setEditAccount({ ...editAccount, description: e.target.value })}
                  placeholder="Mô tả thêm về acc..."
                />
              </div>
              <div className="flex gap-3">
                <button type="submit" className="btn-primary flex-1 py-2.5">💾 Lưu</button>
                <button type="button" onClick={() => setShowEdit(false)} className="btn-outline flex-1 py-2.5">
                  Hủy
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Accounts Table */}
      <div className="card overflow-hidden">
        <div className="p-4 border-b border-[rgba(200,170,110,0.1)]">
          <h2 className="text-base font-semibold text-[#f0d878]">📋 Danh Sách Tài Khoản</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[rgba(200,170,110,0.1)]">
                <th className="px-4 py-3 text-left text-[10px] text-[#8b9ab5] uppercase tracking-wider">ID</th>
                <th className="px-4 py-3 text-left text-[10px] text-[#8b9ab5] uppercase tracking-wider">Tiêu đề</th>
                <th className="px-4 py-3 text-left text-[10px] text-[#8b9ab5] uppercase tracking-wider">Giá</th>
                <th className="px-4 py-3 text-left text-[10px] text-[#8b9ab5] uppercase tracking-wider">Level</th>
                <th className="px-4 py-3 text-left text-[10px] text-[#8b9ab5] uppercase tracking-wider">Skin</th>
                <th className="px-4 py-3 text-left text-[10px] text-[#8b9ab5] uppercase tracking-wider">Trạng thái</th>
                <th className="px-4 py-3 text-left text-[10px] text-[#8b9ab5] uppercase tracking-wider">Hành động</th>
              </tr>
            </thead>
            <tbody>
              {accounts.map((acc: any) => (
                <tr key={acc.id} className="border-b border-[rgba(200,170,110,0.05)] hover:bg-[rgba(200,170,110,0.03)] transition-colors">
                  <td className="px-4 py-3 text-sm text-[#c8aa6e] font-semibold">#{acc.id}</td>
                  <td className="px-4 py-3 text-sm text-gray-300 max-w-[200px] truncate">{acc.title}</td>
                  <td className="px-4 py-3 text-sm text-emerald-400 font-semibold">{formatPrice(acc.price)}</td>
                  <td className="px-4 py-3 text-sm text-gray-400">{acc.level}</td>
                  <td className="px-4 py-3 text-sm text-gray-400">{acc.skinsCount}</td>
                  <td className="px-4 py-3">
                    <span className={`text-[10px] font-semibold px-2 py-1 rounded-lg ${
                      acc.status === "AVAILABLE" ? "bg-emerald-900/30 text-emerald-400" :
                      acc.status === "SOLD" ? "bg-red-900/30 text-red-400" :
                      "bg-gray-900/30 text-gray-400"
                    }`}>
                      {acc.status === "AVAILABLE" ? "Còn hàng" : acc.status === "SOLD" ? "Đã bán" : "Ẩn"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button
                        onClick={() => openEdit(acc)}
                        className="text-[10px] font-semibold px-2.5 py-1 rounded-lg bg-[rgba(200,170,110,0.1)] text-[#c8aa6e] border border-[rgba(200,170,110,0.2)] hover:border-[#c8aa6e] transition-all"
                      >
                        Sửa
                      </button>
                      <button
                        onClick={() => deleteAccount(acc.id)}
                        className="text-[10px] font-semibold px-2.5 py-1 rounded-lg bg-red-900/20 text-red-400 border border-red-900/30 hover:border-red-500 transition-all"
                      >
                        Xóa
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {accounts.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-gray-600">
                    Chưa có tài khoản. Bấm &quot;Upload JSON&quot; để thêm.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
