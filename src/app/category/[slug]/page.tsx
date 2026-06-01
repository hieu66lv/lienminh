import prisma from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import { notFound } from "next/navigation";

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  const category = await prisma.category.findUnique({
    where: { slug },
    include: {
      accounts: {
        where: { status: "AVAILABLE" },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!category) notFound();

  const accounts = category.accounts;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#f0d878]">{category.name}</h1>
        {category.description && (
          <p className="text-sm text-gray-500 mt-1">{category.description}</p>
        )}
        <p className="text-xs text-gray-600 mt-2">{accounts.length} tài khoản có sẵn</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {accounts.map((acc) => (
          <AccountCard key={acc.id} account={acc} />
        ))}
      </div>

      {accounts.length === 0 && (
        <div className="text-center py-20 text-gray-600">
          <p>Chưa có tài khoản nào trong danh mục này</p>
          <a href="/" className="text-[#c8aa6e] text-sm hover:text-[#f0d878] mt-2 inline-block">← Về trang chủ</a>
        </div>
      )}
    </div>
  );
}

function AccountCard({ account }: { account: any }) {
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
        <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold ${cls}`}>
          {tierNames[r.tier] || r.tier} {r.division}
        </span>
      );
      break;
    }
  }

  return (
    <a href={`/account/${account.id}`} className="card overflow-hidden group relative">
      {/* Image */}
      {images.length > 0 ? (
        <div className="card-img aspect-[16/10] bg-[#151a30]">
          <img src={images[0]} alt="" className="w-full h-full object-cover" />
        </div>
      ) : (
        <div className="aspect-[16/10] bg-[#151a30] flex items-center justify-center">
          <img
            src={`https://ddragon.leagueoflegends.com/cdn/14.1.1/img/profileicon/${account.profileIconId || 1}.png`}
            alt=""
            className="w-14 h-14 rounded-full border-2 border-[#c8aa6e]"
          />
        </div>
      )}

      <div className="p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <img
              src={`https://ddragon.leagueoflegends.com/cdn/14.1.1/img/profileicon/${account.profileIconId || 1}.png`}
              alt=""
              className="w-8 h-8 rounded-full border-2 border-[rgba(200,170,110,0.3)]"
            />
            <span className="text-sm font-bold text-[#f0d878]">#{account.id}</span>
          </div>
          <span className="text-xs font-semibold px-2 py-0.5 rounded-lg text-white" style={{background: 'linear-gradient(135deg, #c8aa6e, #8b6914)'}}>
            Lv.{account.level}
          </span>
        </div>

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

        <div className="flex items-center justify-between pt-3 border-t border-[rgba(200,170,110,0.1)]">
          <span className="text-base font-bold text-emerald-400">{formatPrice(account.price)}</span>
          <span className="text-[11px] font-medium text-gray-500 group-hover:text-[#c8aa6e] transition-colors">Xem →</span>
        </div>
      </div>
    </a>
  );
}
