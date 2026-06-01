"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function AdminSettingsPage() {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    const u = JSON.parse(localStorage.getItem("user") || "null");
    if (!u || u.role !== "ADMIN") { router.push("/login"); return; }
  }, []);

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    // Preview
    const reader = new FileReader();
    reader.onload = (ev) => setPreview(ev.target?.result as string);
    reader.readAsDataURL(file);

    setUploading(true);
    const token = localStorage.getItem("token");
    const formData = new FormData();
    formData.append("file", file);

    try {
      const resp = await fetch("/api/admin/background", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const data = await resp.json();
      if (resp.ok) {
        alert("✅ " + data.message + " Refresh trang để thấy thay đổi.");
      } else {
        alert("❌ " + data.error);
      }
    } catch {
      alert("❌ Lỗi upload");
    }
    setUploading(false);
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-[#f0d878]">Cài Đặt Giao Diện</h1>
        <a href="/admin" className="text-xs text-[#c8aa6e] hover:text-[#f0d878]">← Admin</a>
      </div>

      {/* Background Image */}
      <div className="card p-6 mb-6">
        <h2 className="text-base font-semibold text-[#f0d878] mb-4">Ảnh nền website</h2>
        <p className="text-sm text-gray-500 mb-4">Upload ảnh mới để thay đổi background. Khuyến nghị ảnh tối, kích thước lớn (1920x1080+).</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Current */}
          <div>
            <p className="text-xs text-gray-500 mb-2">Ảnh hiện tại:</p>
            <div className="rounded-xl overflow-hidden border border-[rgba(200,170,110,0.15)] aspect-video">
              <img src={`/bg-lol.png?t=${Date.now()}`} alt="Current BG" className="w-full h-full object-cover" />
            </div>
          </div>

          {/* Preview */}
          <div>
            <p className="text-xs text-gray-500 mb-2">Ảnh mới (preview):</p>
            <div className="rounded-xl overflow-hidden border border-[rgba(200,170,110,0.15)] aspect-video flex items-center justify-center" style={{background: '#151a30'}}>
              {preview ? (
                <img src={preview} alt="Preview" className="w-full h-full object-cover" />
              ) : (
                <span className="text-gray-600 text-sm">Chưa chọn ảnh</span>
              )}
            </div>
          </div>
        </div>

        <div className="mt-4">
          <label className="btn-primary inline-block cursor-pointer text-sm px-4 py-2.5">
            {uploading ? "Đang upload..." : "📷 Chọn ảnh nền mới"}
            <input type="file" accept="image/*" onChange={handleUpload} className="hidden" disabled={uploading} />
          </label>
        </div>
      </div>
    </div>
  );
}
