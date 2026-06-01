import prisma from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import BannerCarousel from "./BannerCarousel";
import LiveTicker from "./LiveTicker";

export default async function HomePage() {
  const categories = await prisma.category.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
    include: { _count: { select: { accounts: { where: { status: "AVAILABLE" } } } } },
  });

  const latestAccounts = await prisma.account.findMany({
    where: { status: "AVAILABLE" },
    orderBy: { createdAt: "desc" },
    take: 12,
    include: { category: true },
  });

  const totalSold = await prisma.account.count({ where: { status: "SOLD" } });
  const totalUsers = await prisma.user.count();
  const banners = await prisma.banner.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } });

  return (
    <div className="pb-20">
      {/* Banner */}
      {banners.length > 0 && (
        <BannerCarousel banners={banners.map(b => ({ id: b.id, image: b.image, title: b.title, link: b.link }))} />
      )}

      {/* Ticker */}
      <LiveTicker />


      <section className="mx-auto max-w-6xl px-4 mt-12">
        <h2 className="section-title text-center mb-6">🎮 Danh Mục Game</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
          {categories.map((cat) => (
            <a key={cat.id} href={`/category/${cat.slug}`} className="card overflow-hidden group">
              {/* Banner Image */}
              <div className="aspect-[16/10] overflow-hidden relative">
                {cat.image ? (
                  <img src={cat.image} alt={cat.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-5xl" style={{background: 'linear-gradient(135deg, #091428, #0a1e3d)'}}>🎮</div>
                )}
              </div>
              {/* Info */}
              <div className="p-4 text-center">
                <h3 className="text-base font-bold text-[#f0d878] mb-2">{cat.name}</h3>
                <div className="flex items-center justify-center gap-4 text-sm text-gray-400 mb-3">
                  <span>Số Tài Khoản: <strong className="text-gray-200">{cat._count.accounts}</strong></span>
                </div>
                <div className="inline-block px-6 py-2 rounded-xl text-xs font-bold text-white border border-[rgba(200,170,110,0.3)] group-hover:border-[#c8aa6e] transition-all" style={{background: 'rgba(200,170,110,0.1)'}}>
                  XEM TẤT CẢ
                </div>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* Latest Accounts */}
      <section className="mx-auto max-w-6xl px-4 mt-14">
        <div className="flex items-center justify-between mb-6">
          <h2 className="section-title">🔥 Mới Nhất</h2>
          <a href="/category/lien-minh" className="text-sm font-medium text-[#c8aa6e] hover:text-[#f0d878] transition-colors">
            Xem tất cả →
          </a>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {latestAccounts.map((acc, idx) => (
            <AccountCard key={acc.id} account={acc} isNew={idx < 3} />
          ))}
        </div>
        {latestAccounts.length === 0 && (
          <div className="text-center py-20 text-gray-600">
            Chưa có tài khoản nào
          </div>
        )}
      </section>

      {/* Stats */}
      <section className="mx-auto max-w-6xl px-4 mt-14 mb-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: "ACC ĐÃ BÁN", value: totalSold },
            { label: "KHÁCH HÀNG", value: totalUsers },
            { label: "DANH MỤC", value: categories.length },
            { label: "HÀI LÒNG", value: "99%" },
          ].map((stat) => (
            <div key={stat.label} className="stat-card">
              <div className="text-xl font-extrabold text-[#f0d878] mb-1">{stat.value}</div>
              <div className="text-[10px] text-[#8b9ab5] uppercase tracking-wider">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function AccountCard({ account, isNew }: { account: any; isNew?: boolean }) {
  const ranked = account.rankedData ? JSON.parse(account.rankedData) : [];
  const images = account.images ? JSON.parse(account.images) : [];

  const tierColors: Record<string, string> = {
    IRON: "bg-gray-800 text-gray-400",
    BRONZE: "bg-orange-900/40 text-orange-400",
    SILVER: "bg-gray-700 text-gray-300",
    GOLD: "bg-yellow-900/40 text-yellow-400",
    PLATINUM: "bg-teal-900/40 text-teal-400",
    EMERALD: "bg-emerald-900/40 text-emerald-400",
    DIAMOND: "bg-blue-900/40 text-blue-400",
    MASTER: "bg-purple-900/40 text-purple-400",
    GRANDMASTER: "bg-red-900/40 text-red-400",
    CHALLENGER: "bg-amber-900/40 text-amber-300",
  };
  const tierNames: Record<string, string> = {
    IRON: "Sắt", BRONZE: "Đồng", SILVER: "Bạc", GOLD: "Vàng",
    PLATINUM: "Bạch Kim", EMERALD: "Lục Bảo", DIAMOND: "Kim Cương",
    MASTER: "Cao Thủ", GRANDMASTER: "Đại Cao Thủ", CHALLENGER: "Thách Đấu",
  };

  let rankBadge = null;
  for (const r of ranked) {
    if (r.tier && r.tier !== "UNRANKED") {
      const cls = tierColors[r.tier] || "bg-gray-800 text-gray-400";
      rankBadge = (
        <span className={`badge-rank ${cls}`}>
          {tierNames[r.tier] || r.tier} {r.division}
        </span>
      );
      break;
    }
  }

  const isHot = account.skinsCount >= 50;

  return (
    <a href={`/account/${account.id}`} className="card overflow-hidden group relative">
      {/* Badge */}
      {isHot && <div className="badge-hot">HOT</div>}
      {!isHot && isNew && <div className="badge-new">MỚI</div>}

      {/* Image */}
      {images.length > 0 ? (
        <div className="card-img aspect-[16/10] bg-[#151a30]">
          <img src={images[0]} alt="" className="w-full h-full object-cover" />
        </div>
      ) : (
        <div className="aspect-[16/10] bg-[#151a30] flex items-center justify-center">
          <img
            src={`https://ddragon.leagueoflegends.com/cdn/14.1.1/img/profileicon/${account.profileIcon || 1}.png`}
            alt=""
            className="w-14 h-14 rounded-full border-2 border-[#c8aa6e]"
          />
        </div>
      )}

      <div className="p-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <img
              src={`https://ddragon.leagueoflegends.com/cdn/14.1.1/img/profileicon/${account.profileIcon || 1}.png`}
              alt=""
              className="w-8 h-8 rounded-full border-2 border-[rgba(200,170,110,0.3)]"
            />
            <span className="text-sm font-bold text-[#f0d878]">#{account.id}</span>
          </div>
          <span className="text-xs font-semibold px-2 py-0.5 rounded-lg" style={{background: 'linear-gradient(135deg, #c8aa6e, #8b6914)', color: '#fff'}}>
            Lv.{account.level}
          </span>
        </div>

        {/* Stats */}
        <div className="flex gap-4 mb-3">
          <div>
            <div className="text-sm font-bold text-[#f0d878]">{account.skinsCount}</div>
            <div className="text-[10px] text-[#8b9ab5] uppercase">Skin</div>
          </div>
          <div>
            <div className="text-sm font-bold text-[#f0d878]">{account.championsCount}</div>
            <div className="text-[10px] text-[#8b9ab5] uppercase">Tướng</div>
          </div>
          <div>
            <div className="text-sm font-bold text-[#f0d878]">{account.companionsCount}</div>
            <div className="text-[10px] text-[#8b9ab5] uppercase">Linh Thú</div>
          </div>
        </div>

        {rankBadge && <div className="mb-3">{rankBadge}</div>}

        {/* Price */}
        <div className="flex items-center justify-between pt-3 border-t border-[rgba(200,170,110,0.1)]">
          <span className="text-base font-bold text-emerald-400">{formatPrice(account.price)}</span>
          <span className="text-[11px] font-medium text-gray-500 group-hover:text-[#c8aa6e] transition-colors">
            Xem →
          </span>
        </div>
      </div>
    </a>
  );
}
