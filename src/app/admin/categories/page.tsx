"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<any[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [editCat, setEditCat] = useState<any>(null);
  const [form, setForm] = useState({ name: "", slug: "", description: "", sortOrder: "0", image: "" });
  const [uploading, setUploading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const u = JSON.parse(localStorage.getItem("user") || "null");
    if (!u || u.role !== "ADMIN") { router.push("/login"); return; }
    loadCategories();
  }, []);

  async function loadCategories() {
    const resp = await fetch("/api/admin/categories");
    const data = await resp.json();
    setCategories(data.categories || []);
  }

  async function uploadImage(file: File): Promise<string | null> {
    const token = localStorage.getItem("token");
    const formData = new FormData();
    formData.append("file", file);
    setUploading(true);
    try {
      const resp = await fetch("/api/upload-image", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const data = await resp.json();
      setUploading(false);
      if (resp.ok) return data.url;
      alert("❌ " + data.error);
      return null;
    } catch {
      setUploading(false);
      alert("❌ Lỗi upload ảnh");
      return null;
    }
  }

  async function handleAddImage(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await uploadImage(file);
    if (url) setForm({ ...form, image: url });
  }

  async function handleEditImage(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await uploadImage(file);
    if (url) setEditCat({ ...editCat, image: url });
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const resp = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, sortOrder: parseInt(form.sortOrder) || 0 }),
    });
    const data = await resp.json();
    if (resp.ok) {
      alert("✅ Tạo danh mục thành công!");
      setShowAdd(false);
      setForm({ name: "", slug: "", description: "", sortOrder: "0", image: "" });
      loadCategories();
    } else {
      alert("❌ " + data.error);
    }
  }

  async function handleEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editCat) return;
    const resp = await fetch("/api/admin/categories", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: editCat.id,
        name: editCat.name,
        slug: editCat.slug,
        description: editCat.description,
        sortOrder: editCat.sortOrder,
        isActive: editCat.isActive,
        image: editCat.image,
      }),
    });
    const data = await resp.json();
    if (resp.ok) {
      alert("✅ Cập nhật thành công!");
      setEditCat(null);
      loadCategories();
    } else {
      alert("❌ " + data.error);
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("Xác nhận xóa danh mục này?")) return;
    const resp = await fetch(`/api/admin/categories?id=${id}`, { method: "DELETE" });
    const data = await resp.json();
    if (resp.ok) {
      alert("✅ Đã xóa");
      loadCategories();
    } else {
      alert("❌ " + data.error);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-[#f0d878]">Quản Lý Danh Mục</h1>
        <div className="flex gap-2">
          <a href="/admin" className="text-xs text-[#c8aa6e] hover:text-[#f0d878]">← Admin</a>
          <button onClick={() => setShowAdd(!showAdd)} className="btn-primary text-xs">+ Thêm danh mục</button>
        </div>
      </div>

      {/* Add Form */}
      {showAdd && (
        <div className="card p-6 mb-6 animate-fade-in">
          <h2 className="text-base font-semibold text-[#f0d878] mb-4">Thêm danh mục mới</h2>
          <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1.5">Tên</label>
              <input className="input-field" placeholder="Liên Minh Huyền Thoại" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1.5">Slug (URL)</label>
              <input className="input-field" placeholder="lien-minh" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1.5">Mô tả</label>
              <input className="input-field" placeholder="Mô tả ngắn" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1.5">Thứ tự</label>
              <input className="input-field" type="number" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: e.target.value })} />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-400 mb-1.5">📷 Ảnh danh mục</label>
              <div className="flex items-center gap-4">
                <input type="file" accept="image/*" onChange={handleAddImage} className="input-field text-sm flex-1" />
                {form.image && (
                  <img src={form.image} alt="" className="w-16 h-16 rounded-lg object-cover border border-[rgba(200,170,110,0.2)]" />
                )}
              </div>
              {uploading && <p className="text-[#c8aa6e] text-xs mt-1">Đang upload...</p>}
            </div>
            <div className="md:col-span-2">
              <button type="submit" className="btn-primary py-2.5 w-full">Tạo danh mục</button>
            </div>
          </form>
        </div>
      )}

      {/* Categories List */}
      <div className="card overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-[rgba(200,170,110,0.1)]">
              <th className="px-4 py-3 text-left text-[10px] text-[#8b9ab5] uppercase tracking-wider">ID</th>
              <th className="px-4 py-3 text-left text-[10px] text-[#8b9ab5] uppercase tracking-wider">Ảnh</th>
              <th className="px-4 py-3 text-left text-[10px] text-[#8b9ab5] uppercase tracking-wider">Tên</th>
              <th className="px-4 py-3 text-left text-[10px] text-[#8b9ab5] uppercase tracking-wider">Slug</th>
              <th className="px-4 py-3 text-left text-[10px] text-[#8b9ab5] uppercase tracking-wider">Acc</th>
              <th className="px-4 py-3 text-left text-[10px] text-[#8b9ab5] uppercase tracking-wider">Trạng thái</th>
              <th className="px-4 py-3 text-left text-[10px] text-[#8b9ab5] uppercase tracking-wider">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((cat: any) => (
              <tr key={cat.id} className="border-b border-[rgba(200,170,110,0.05)] hover:bg-[rgba(200,170,110,0.03)] transition-colors">
                <td className="px-4 py-3 text-sm text-[#c8aa6e] font-semibold">{cat.id}</td>
                <td className="px-4 py-3">
                  {cat.image ? (
                    <img src={cat.image} alt="" className="w-10 h-10 rounded-lg object-cover border border-[rgba(200,170,110,0.2)]" />
                  ) : (
                    <div className="w-10 h-10 rounded-lg flex items-center justify-center text-gray-600 text-lg" style={{background: '#151a30'}}>🎮</div>
                  )}
                </td>
                <td className="px-4 py-3 text-sm text-gray-200 font-medium">{cat.name}</td>
                <td className="px-4 py-3 text-sm text-gray-400">{cat.slug}</td>
                <td className="px-4 py-3 text-sm text-gray-400">{cat._count?.accounts || 0}</td>
                <td className="px-4 py-3">
                  <span className={`text-[10px] font-semibold px-2 py-1 rounded-lg ${cat.isActive ? "bg-emerald-900/30 text-emerald-400" : "bg-red-900/30 text-red-400"}`}>
                    {cat.isActive ? "Hoạt động" : "Ẩn"}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-1.5">
                    <button onClick={() => setEditCat({...cat})} className="text-[10px] font-semibold px-2 py-1 rounded-lg bg-[rgba(200,170,110,0.1)] text-[#c8aa6e] border border-[rgba(200,170,110,0.2)] hover:border-[#c8aa6e] transition-all">
                      Sửa
                    </button>
                    <button onClick={() => handleDelete(cat.id)} className="text-[10px] font-semibold px-2 py-1 rounded-lg bg-red-900/20 text-red-400 border border-red-900/30 hover:border-red-500 transition-all">
                      Xóa
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {categories.length === 0 && <div className="text-center py-8 text-gray-600 text-sm">Chưa có danh mục</div>}
      </div>

      {/* Edit Modal */}
      {editCat && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4" onClick={() => setEditCat(null)}>
          <div className="card p-6 w-full max-w-md max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-lg font-bold text-[#f0d878] mb-4">Sửa danh mục #{editCat.id}</h2>
            <form onSubmit={handleEdit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1.5">Tên</label>
                <input className="input-field" value={editCat.name} onChange={(e) => setEditCat({...editCat, name: e.target.value})} required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1.5">Slug</label>
                <input className="input-field" value={editCat.slug} onChange={(e) => setEditCat({...editCat, slug: e.target.value})} required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1.5">Mô tả</label>
                <input className="input-field" value={editCat.description || ""} onChange={(e) => setEditCat({...editCat, description: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1.5">Thứ tự</label>
                <input className="input-field" type="number" value={editCat.sortOrder} onChange={(e) => setEditCat({...editCat, sortOrder: parseInt(e.target.value)})} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1.5">📷 Ảnh danh mục</label>
                {editCat.image && (
                  <div className="mb-2">
                    <img src={editCat.image} alt="" className="w-24 h-24 rounded-lg object-cover border border-[rgba(200,170,110,0.2)]" />
                  </div>
                )}
                <input type="file" accept="image/*" onChange={handleEditImage} className="input-field text-sm" />
                {uploading && <p className="text-[#c8aa6e] text-xs mt-1">Đang upload...</p>}
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" checked={editCat.isActive} onChange={(e) => setEditCat({...editCat, isActive: e.target.checked})} />
                <label className="text-sm text-gray-400">Hoạt động</label>
              </div>
              <div className="flex gap-2">
                <button type="submit" className="btn-primary flex-1 py-2.5">Lưu</button>
                <button type="button" onClick={() => setEditCat(null)} className="btn-outline flex-1 py-2.5">Hủy</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
