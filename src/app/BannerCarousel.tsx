"use client";
import { useState, useEffect } from "react";

interface Banner {
  id: number;
  image: string;
  title: string | null;
  link: string | null;
}

export default function BannerCarousel({ banners }: { banners: Banner[] }) {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (banners.length <= 1) return;
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % banners.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [banners.length]);

  if (banners.length === 0) return null;

  return (
    <div className="mx-auto max-w-6xl px-4 pt-6">
      <div className="relative w-full overflow-hidden rounded-2xl border border-[rgba(200,170,110,0.2)]">
        <div className="relative aspect-[3/1]">
          {banners.map((banner, i) => (
            <div
              key={banner.id}
              className={`absolute inset-0 transition-opacity duration-500 ${
                i === current ? "opacity-100" : "opacity-0 pointer-events-none"
              }`}
            >
              {banner.link ? (
                <a href={banner.link} className="block w-full h-full">
                  <img src={banner.image} alt={banner.title || ""} className="w-full h-full object-cover" />
                </a>
              ) : (
                <img src={banner.image} alt={banner.title || ""} className="w-full h-full object-cover" />
              )}
            </div>
          ))}
        </div>

        {banners.length > 1 && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
            {banners.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrent(i)}
                className={`h-2 rounded-full transition-all ${
                  i === current ? "bg-[#c8aa6e] w-6" : "w-2 bg-white/30 hover:bg-white/50"
                }`}
              />
            ))}
          </div>
        )}

        {banners.length > 1 && (
          <>
            <button
              onClick={() => setCurrent((current - 1 + banners.length) % banners.length)}
              className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-black/50 text-[#c8aa6e] rounded-full flex items-center justify-center hover:bg-black/70 transition-all text-lg font-bold"
            >
              ‹
            </button>
            <button
              onClick={() => setCurrent((current + 1) % banners.length)}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-black/50 text-[#c8aa6e] rounded-full flex items-center justify-center hover:bg-black/70 transition-all text-lg font-bold"
            >
              ›
            </button>
          </>
        )}
      </div>
    </div>
  );
}
