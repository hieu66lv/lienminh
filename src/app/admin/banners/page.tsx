"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function AdminBannersPage() {
  const [banners, setBanners] = useState<any[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const [title, setTitle] = useState("");
  const [link, setLink] = useState("");
  const router = useRouter();

  useEffect(() => {
    const u = JSON.parse(localStorage.getItem("user") || "null");
    if (!u || u.role !== "ADMIN") { router.push("/login"); return; }
    loadBanners();
  }, []);

  async function loadBanners() {
    const resp = await fetch("/api/banners");
    const data = await resp.json();
    setBanners(data.banners || []);
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const token = localStorage.getItem("token");
    const formData = new FormData();
    formData.append("file", file);
    const resp = await fetch("/api/upload-image", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });
    const data = await resp.json();
    if (resp.ok) setImageUrl(data.url);
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!imageUrl) { alert("Chọn ảnh banner"); return; }
    const token = localStorage.getItem("token");
    const resp = await fetch("/api/banners", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ title, image: imageUrl, link }),
    });
    if (resp.ok) {
      alert("✅ Tạo banner thành công");
      setShowAdd(false);
      setImageUrl("");
      setTitle("");
      setLink("");
      loadBanners();
    }
  }

  async function deleteBanner(id: number) {
    if (!confirm("Xóa banner?")) return;
    const token = localStorage.getItem("token");
    await fetch("/api/banners", {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    loadBanners();
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-yellow-400">🖼️ Quản Lý Banner</h1>
        <div className="flex gap-2">
          <a href="/admin" className="text-sm text-gray-400 hover:text-yellow-400">← Dashboard</a>
          <button onClick={() => setShowAdd(!showAdd)} className="btn-gaming text-sm">+ Thêm Banner</button>
        </div>
      </div>

      {showAdd && (
        <div className="card-gaming p-6 mb-6 animate-fade-in">
          <form onSubmit={handleAdd} className="space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Ảnh Banner</label>
              <input type="file" accept="image/*" onChange={handleImageUpload} className="input-gaming text-sm" />
              {imageUrl && <img src={imageUrl} alt="" className="mt-2 w-full h-32 object-cover rounded-lg" />}
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Tiêu đề (tùy chọn)</label>
              <input type="text" className="input-gaming" value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Link (tùy chọn)</label>
              <input type="text" className="input-gaming" placeholder="/category/lien-minh" value={link} onChange={(e) => setLink(e.target.value)} />
            </div>
            <button type="submit" className="btn-gaming w-full py-2.5">Tạo Banner</button>
          </form>
        </div>
      )}

      <div className="space-y-3">
        {banners.map((b: any) => (
          <div key={b.id} className="card-gaming p-4 flex items-center gap-4">
            <img src={b.image} alt="" className="w-40 h-20 object-cover rounded-lg" />
            <div className="flex-1">
              <p className="text-sm text-gray-200">{b.title || "(Không tiêu đề)"}</p>
              <p className="text-xs text-gray-500">{b.link || "Không có link"}</p>
            </div>
            <button onClick={() => deleteBanner(b.id)} className="text-xs px-3 py-1 bg-red-900/30 text-red-400 rounded hover:bg-red-900/50">
              🗑️ Xóa
            </button>
          </div>
        ))}
        {banners.length === 0 && (
          <div className="text-center py-8 text-gray-500">Chưa có banner. Bấm "+ Thêm Banner" để tạo.</div>
        )}
      </div>
    </div>
  );
}
